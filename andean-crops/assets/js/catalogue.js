/**
 * Searching, filtering, sorting and URL state for the crop catalogue.
 * Pure functions only; no DOM access.
 *
 * @module catalogue
 */

import { BASES, effectiveBasis, expressValue, verificationSummary } from "./nutrition.js";
import { MESSAGES } from "./i18n.js";

/** Crop groups in display order. Labels are in the i18n catalogue ("group.<code>"). */
export const CROP_GROUPS = Object.freeze([
  "pseudocereal",
  "cereal",
  "grain_legume",
  "oilseed",
  "root_tuber",
  "fruit",
  "vegetable",
  "cyanobacterium",
]);

/** Natural regions in display order. Labels are in the i18n catalogue ("region.<code>"). */
export const REGIONS = Object.freeze(["andes", "amazonia"]);

/** Origin codes in display order. Labels are in the i18n catalogue ("origin.<code>"). */
export const ORIGINS = Object.freeze(["native", "introduced", "unresolved"]);

/** Food conditions. Labels are in the i18n catalogue ("condition.<code>"). */
export const CONDITIONS = Object.freeze(["dry", "dried", "fresh", "cooked"]);

/**
 * Sort options. Components are sorted in the stated direction on the active
 * basis; records without a value on that basis are placed last. Labels are in
 * the i18n catalogue ("sort.<key>").
 */
export const SORT_OPTIONS = Object.freeze({
  name: Object.freeze({}),
  "protein-desc": Object.freeze({ component: "protein", direction: "desc" }),
  "fibre-desc": Object.freeze({ component: "fibre", direction: "desc" }),
  "fat-desc": Object.freeze({ component: "fat", direction: "desc" }),
  "iron-desc": Object.freeze({ component: "iron", direction: "desc" }),
  "calcium-desc": Object.freeze({ component: "calcium", direction: "desc" }),
  "zinc-desc": Object.freeze({ component: "zinc", direction: "desc" }),
  "vitamin-c-desc": Object.freeze({ component: "vitamin_c", direction: "desc" }),
  "energy-asc": Object.freeze({ component: "energy", direction: "asc" }),
});

/** Default UI state. */
export const DEFAULT_STATE = Object.freeze({
  query: "",
  group: "all",
  region: "all",
  origin: "all",
  basis: BASES.AS_DESCRIBED,
  sort: "name",
  view: "cards",
  sourcedOnly: false,
});

const VIEWS = new Set(["cards", "table"]);
const MAX_QUERY_LENGTH = 100;

/**
 * Lower-case text and strip diacritics so that "canihua" matches "Cañihua".
 *
 * @param {string} text Input text.
 * @returns {string}
 */
export function normaliseText(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/**
 * Scientific name without authority, e.g. "Chenopodium quinoa" or
 * "Passiflora tripartita var. mollissima".
 *
 * @param {object} crop Crop record.
 * @returns {string}
 */
export function scientificName(crop) {
  const { genus, species, infraspecific } = crop.taxon;
  return infraspecific ? `${genus} ${species} ${infraspecific}` : `${genus} ${species}`;
}

/**
 * Concatenate the searchable fields of a crop record: names in every
 * language, taxonomy, the crop-group and region labels in every interface
 * language, and the note text both as curated and as translated for the interface.
 *
 * @param {object} crop Crop record.
 * @param {(text: string) => string} [translate] Translator for dataset text.
 * @returns {string} Normalised text.
 */
export function searchableText(crop, translate = (text) => text) {
  return normaliseText(
    [
      crop.names.common,
      crop.names.es,
      ...(crop.names.alternative_en ?? []),
      ...crop.names.alternative,
      scientificName(crop),
      crop.taxon.family,
      crop.crop_group,
      ...Object.values(MESSAGES).map((messages) => messages[`group.${crop.crop_group}`]),
      ...Object.values(MESSAGES).map((messages) => messages[`region.${crop.region}`]),
      crop.edible_part,
      ...crop.notes.flatMap((note) => [note.text, translate(note.text)]),
    ].join(" "),
  );
}

/**
 * Whether a crop has values and every one of them has an identified source.
 *
 * @param {object} crop Crop record.
 * @returns {boolean}
 */
export function hasIdentifiedSource(crop) {
  const summary = verificationSummary(crop);
  return summary.total > 0 && summary.unverified === 0;
}

/**
 * Filter crops by free-text query, crop group, region, origin and source status.
 * All query terms must match (logical AND).
 *
 * @param {object[]} crops Crop records.
 * @param {{query?: string, group?: string, region?: string, origin?: string, sourcedOnly?: boolean}} criteria Filter criteria.
 * @param {{translate?: (text: string) => string}} [options] Translator for dataset text, so
 *   that searches in the interface language match translated notes.
 * @returns {object[]} New array.
 */
export function filterCrops(
  crops,
  { query = "", group = "all", region = "all", origin = "all", sourcedOnly = false } = {},
  { translate } = {},
) {
  const terms = normaliseText(query).split(/\s+/).filter(Boolean);
  return crops.filter((crop) => {
    if (group !== "all" && crop.crop_group !== group) return false;
    if (region !== "all" && crop.region !== region) return false;
    if (origin !== "all" && crop.origin !== origin) return false;
    if (sourcedOnly && !hasIdentifiedSource(crop)) return false;
    if (terms.length === 0) return true;
    const haystack = searchableText(crop, translate);
    return terms.every((term) => haystack.includes(term));
  });
}

/**
 * Sort crops by name or by a component on the given basis (energy falls back
 * to the as-described basis when sorting per 100 kcal). Missing values sort
 * last; ties are broken by name.
 *
 * @param {object[]} crops Crop records.
 * @param {string} sortKey Key of {@link SORT_OPTIONS}.
 * @param {string} basis One of BASES.
 * @param {{name?: (crop: object) => string, locale?: string}} [naming] Displayed
 *   name and collation locale (default: English common name, en-GB).
 * @returns {object[]} New array.
 * @throws {RangeError} If the sort key is unknown.
 */
export function sortCrops(crops, sortKey, basis, { name = (crop) => crop.names.common, locale = "en-GB" } = {}) {
  const option = SORT_OPTIONS[sortKey];
  if (!option) throw new RangeError(`Unknown sort key: ${sortKey}`);
  const byName = (a, b) => name(a).localeCompare(name(b), locale, { sensitivity: "base" });
  if (!option.component) return [...crops].sort(byName);

  const sign = option.direction === "asc" ? 1 : -1;
  const sortBasis = effectiveBasis(option.component, basis);
  const keyed = crops.map((crop) => ({ crop, value: expressValue(crop, option.component, sortBasis) }));
  keyed.sort((a, b) => {
    if (a.value === null && b.value === null) return byName(a.crop, b.crop);
    if (a.value === null) return 1;
    if (b.value === null) return -1;
    return sign * (a.value - b.value) || byName(a.crop, b.crop);
  });
  return keyed.map(({ crop }) => crop);
}

/**
 * Distinct food conditions among crops (used to warn about mixed states).
 *
 * @param {object[]} crops Crop records.
 * @returns {string[]} Sorted condition codes.
 */
export function distinctConditions(crops) {
  return [...new Set(crops.map((crop) => crop.food.condition))].sort();
}

/**
 * Parse UI state from URL search parameters, falling back to defaults for
 * missing or invalid entries.
 *
 * @param {URLSearchParams} params URL search parameters.
 * @param {string[]} groups Valid crop-group codes.
 * @param {readonly string[]} [regions] Valid region codes.
 * @returns {typeof DEFAULT_STATE}
 */
export function parseState(params, groups, regions = REGIONS) {
  const pick = (key, valid) => {
    const value = params.get(key);
    return value !== null && valid(value) ? value : DEFAULT_STATE[key];
  };
  return {
    query: (params.get("q") ?? DEFAULT_STATE.query).slice(0, MAX_QUERY_LENGTH),
    group: pick("group", (v) => v === "all" || groups.includes(v)),
    region: pick("region", (v) => v === "all" || regions.includes(v)),
    origin: pick("origin", (v) => v === "all" || ORIGINS.includes(v)),
    basis: pick("basis", (v) => Object.values(BASES).includes(v)),
    sort: pick("sort", (v) => Object.hasOwn(SORT_OPTIONS, v)),
    view: pick("view", (v) => VIEWS.has(v)),
    sourcedOnly: params.get("sourced") === "1",
  };
}

/**
 * Serialise UI state to URL search parameters, omitting default values.
 *
 * @param {typeof DEFAULT_STATE} state UI state.
 * @returns {URLSearchParams}
 */
export function serialiseState(state) {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  for (const key of ["group", "region", "origin", "basis", "sort", "view"]) {
    if (state[key] !== DEFAULT_STATE[key]) params.set(key, state[key]);
  }
  if (state.sourcedOnly) params.set("sourced", "1");
  return params;
}
