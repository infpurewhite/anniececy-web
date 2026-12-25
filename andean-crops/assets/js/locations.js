/**
 * Crop locations: selection, grouping and map projection.
 * Pure functions only; no DOM access.
 *
 * @module locations
 */

/** Kinds of evidence, strongest statement about cultivation first. */
export const EVIDENCE = Object.freeze(["grown", "wild", "use"]);

/** Kinds of location, most precise first. */
export const LOCATION_KINDS = Object.freeze(["place", "region", "department", "country"]);

/** Map window in degrees: [west, south, east, north]. */
export const BOUNDS = Object.freeze([-69.9, -23.1, -57.2, -9.5]);

/** SVG units per degree of latitude. */
const SCALE = 50;

/** East–west shrinkage at the middle latitude of Bolivia. */
const X_FACTOR = Math.cos((((BOUNDS[1] + BOUNDS[3]) / 2) * Math.PI) / 180);

/** Size of the projected map in SVG units. */
export const MAP_SIZE = Object.freeze([
  Math.round((BOUNDS[2] - BOUNDS[0]) * SCALE * X_FACTOR),
  Math.round((BOUNDS[3] - BOUNDS[1]) * SCALE),
]);

/**
 * Equirectangular projection to SVG units.
 *
 * @param {[number, number]} point Longitude and latitude in degrees.
 * @returns {[number, number]}
 */
export function project([lon, lat]) {
  return [(lon - BOUNDS[0]) * SCALE * X_FACTOR, (BOUNDS[3] - lat) * SCALE];
}

/**
 * Radii of an oval given in degrees, in SVG units.
 *
 * @param {[number, number]} radius Longitude and latitude radii in degrees.
 * @returns {[number, number]}
 */
export function projectRadius([lon, lat]) {
  return [lon * SCALE * X_FACTOR, lat * SCALE];
}

/**
 * SVG path data for the rings of a department.
 *
 * @param {Array<Array<[number, number]>>} rings Closed rings of longitude and latitude.
 * @returns {string}
 */
export function ringsToPath(rings) {
  return rings
    .map((ring) => `M${ring.map((point) => project(point).map((n) => n.toFixed(1)).join(",")).join("L")}Z`)
    .join("");
}

/** Lower limits of the shading classes, as shares of the national area. */
export const SHARE_CLASSES = Object.freeze([0, 0.05, 0.2, 0.5]);

/**
 * Shading class of a department's share of the national area.
 *
 * @param {number} share Share between 0 and 1.
 * @returns {number} Class from 1 (smallest) to 4.
 */
export function shareClass(share) {
  return SHARE_CLASSES.filter((limit) => share >= limit).length;
}

/**
 * Add one "grown" occurrence per crop and department of the area statistics.
 *
 * @param {object} data Location data as stored.
 * @returns {object} Copy whose occurrences include the statistics, each with
 *   the area in hectares, the share of the national area and INE's crop name.
 */
export function withStatistics(data) {
  const { source, crops } = data.statistics;
  const added = crops.flatMap(({ crop, category, area_ha: areas }) => {
    const total = Object.values(areas).reduce((sum, area) => sum + area, 0);
    return Object.entries(areas).map(([location, area]) => ({
      crop, location, evidence: "grown", source, category, area, share: area / total,
    }));
  });
  return { ...data, occurrences: [...added, ...data.occurrences] };
}

/**
 * Occurrences grouped by location, most precise location first; departments by area.
 *
 * @param {{locations: object[], occurrences: object[]}} data Location data.
 * @param {string|null} [cropId] Keep one crop only.
 * @returns {Array<{location: object, occurrences: object[]}>}
 */
export function groupByLocation(data, cropId = null) {
  const kept = data.occurrences.filter((o) => cropId === null || o.crop === cropId);
  return data.locations
    .map((location) => ({ location, occurrences: kept.filter((o) => o.location === location.id) }))
    .filter((group) => group.occurrences.length > 0)
    .sort((a, b) =>
      LOCATION_KINDS.indexOf(a.location.kind) - LOCATION_KINDS.indexOf(b.location.kind) ||
      (cropId === null ? 0 : (b.occurrences[0].area ?? 0) - (a.occurrences[0].area ?? 0)));
}

/**
 * Strongest kind of evidence among occurrences.
 *
 * @param {object[]} occurrences At least one occurrence.
 * @returns {string}
 */
export function strongestEvidence(occurrences) {
  return EVIDENCE.find((kind) => occurrences.some((o) => o.evidence === kind));
}

/**
 * Identifiers of the crops with at least one location that can be drawn.
 *
 * @param {{locations: object[], occurrences: object[]}} data Location data.
 * @returns {Set<string>}
 */
export function mappedCrops(data) {
  const countries = new Set(data.locations.filter((l) => l.kind === "country").map((l) => l.id));
  return new Set(data.occurrences.filter((o) => !countries.has(o.location)).map((o) => o.crop));
}

/**
 * Identifiers of the crops recorded only for the country as a whole.
 *
 * @param {{locations: object[], occurrences: object[]}} data Location data.
 * @returns {Set<string>}
 */
export function nationalOnlyCrops(data) {
  const mapped = mappedCrops(data);
  return new Set(data.occurrences.map((o) => o.crop).filter((crop) => !mapped.has(crop)));
}

/**
 * Check location data against the dataset.
 *
 * @param {object} data Location data (data/crop-locations.json).
 * @param {object} dataset Dataset (data/andean-crops.json).
 * @returns {string[]} Error messages (empty if valid).
 */
export function validateLocations(data, dataset) {
  const errors = [];
  const crops = new Set(dataset.crops.map((c) => c.id));
  const sources = new Set([...dataset.sources, ...data.sources].map((s) => s.id));
  const locations = new Set();
  const inside = ([lon, lat]) => lon >= BOUNDS[0] && lon <= BOUNDS[2] && lat >= BOUNDS[1] && lat <= BOUNDS[3];
  for (const location of data.locations) {
    const where = `location "${location.id}"`;
    if (locations.has(location.id)) errors.push(`${where}: duplicate id`);
    locations.add(location.id);
    if (!LOCATION_KINDS.includes(location.kind)) errors.push(`${where}: unknown kind "${location.kind}"`);
    if (!location.names?.en || !location.names?.es) errors.push(`${where}: needs an English and a Spanish name`);
    if (location.kind === "country") continue; // Recorded nationally; not drawn.
    const points = location.kind === "department" ? (location.rings ?? []).flat() : [location.centre ?? []];
    if (points.length === 0 || !points.every(inside)) errors.push(`${where}: missing or outside the map`);
  }
  const seen = new Set();
  data.occurrences.forEach((o, index) => {
    const where = `occurrence ${index + 1} (${o.crop}, ${o.location})`;
    if (!crops.has(o.crop)) errors.push(`${where}: unknown crop`);
    if (!locations.has(o.location)) errors.push(`${where}: unknown location`);
    if (!sources.has(o.source)) errors.push(`${where}: unknown source "${o.source}"`);
    if (!EVIDENCE.includes(o.evidence)) errors.push(`${where}: unknown evidence "${o.evidence}"`);
    if (o.page !== undefined && !(Number.isInteger(o.page) && o.page > 0)) errors.push(`${where}: invalid page`);
    const key = [o.crop, o.location, o.evidence, o.source].join("|");
    if (seen.has(key)) errors.push(`${where}: duplicate`);
    seen.add(key);
  });
  const departments = new Set(data.locations.filter((l) => l.kind === "department").map((l) => l.id));
  if (!sources.has(data.statistics.source)) errors.push(`statistics: unknown source "${data.statistics.source}"`);
  for (const { crop, area_ha: areas } of data.statistics.crops) {
    const where = `statistics (${crop})`;
    if (!crops.has(crop)) errors.push(`${where}: unknown crop`);
    for (const [id, area] of Object.entries(areas)) {
      if (!departments.has(id)) errors.push(`${where}: unknown department "${id}"`);
      if (!(area > 0)) errors.push(`${where}: area in "${id}" must be positive`);
    }
  }
  return errors;
}
