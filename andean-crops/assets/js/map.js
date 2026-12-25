/**
 * Map page: draws Bolivia and the places where sources record each crop.
 *
 * @module map
 */

import { LANGUAGE_STORAGE_KEY } from "./app.js";
import { inTextCitation, referenceSegments, sortReferences, yearLabels } from "./citations.js";
import { citationAnchor, h, referenceDetails } from "./dom.js";
import { formatNumber } from "./nutrition.js";
import { createTranslator, isLanguage, localeFor, resolveLanguage } from "./i18n.js";
import {
  EVIDENCE, MAP_SIZE, SHARE_CLASSES, groupByLocation, mappedCrops, nationalOnlyCrops, project, projectRadius, ringsToPath,
  shareClass, strongestEvidence, withStatistics,
} from "./locations.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const byId = (id) => document.getElementById(id);

/** Create an SVG element; text is inserted as a text node. */
function svg(tag, attributes = {}, ...children) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  element.append(...children);
  return element;
}

async function loadJson(path) {
  const response = await fetch(new URL(`../../data/${path}`, import.meta.url));
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

function stored() {
  try {
    return window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch {
    return null;
  }
}

class CropMap {
  constructor(dataset, stored, language) {
    const data = withStatistics(stored);
    this.data = data;
    this.crops = new Map(dataset.crops.map((crop) => [crop.id, crop]));
    this.locations = new Map(data.locations.map((location) => [location.id, location]));
    this.mapped = mappedCrops(data);
    this.national = nationalOnlyCrops(data);
    const cited = new Set(data.occurrences.map((o) => o.source));
    this.sources = new Map([...dataset.sources, ...data.sources].filter((s) => cited.has(s.id)).map((s) => [s.id, s]));
    // Label years from the whole dataset, so that "2017a" means the same on both pages.
    this.allSources = [...dataset.sources, ...data.sources];
    const params = new URLSearchParams(window.location.search);
    this.crop = this.crops.has(params.get("crop")) ? params.get("crop") : null;
    this.location = null;
    this.setLanguage(language);

    byId("crop-select").addEventListener("change", (event) => this.select({ crop: event.target.value || null }));
    byId("language-switch").addEventListener("click", (event) => {
      const next = event.target.closest("[data-lang]")?.dataset.lang;
      if (!isLanguage(next) || next === this.language) return;
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
      } catch {
        // Storage can be unavailable; the choice is then not remembered.
      }
      this.setLanguage(next);
      this.updateUrl();
    });
  }

  setLanguage(language) {
    this.language = language;
    this.locale = localeFor(language);
    this.t = createTranslator(language);
    this.terms = {
      and: this.t("ref.and"),
      availableAt: this.t("ref.availableAt"),
      article: this.t("ref.article"),
      noDate: this.t("ref.noDate"),
    };
    this.years = yearLabels(this.allSources, this.terms);
    this.renderStatic();
    this.render();
  }

  /** Show one crop, one location, or (with neither) everything. */
  select({ crop = null, location = null }) {
    this.crop = crop;
    this.location = location;
    this.updateUrl();
    this.render();
  }

  updateUrl() {
    const params = new URLSearchParams({ lang: this.language });
    if (this.crop) params.set("crop", this.crop);
    window.history.replaceState(null, "", `?${params}`);
  }

  cropName(id) {
    const { names } = this.crops.get(id);
    return this.language === "es" ? names.es : names.common;
  }

  placeName(location) {
    return location.names[this.language];
  }

  sortedCrops(ids) {
    return [...ids].sort((a, b) => this.cropName(a).localeCompare(this.cropName(b), this.locale));
  }

  renderStatic() {
    document.documentElement.lang = this.locale;
    document.title = this.t("map.metaTitle");
    for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = this.t(el.dataset.i18n);
    for (const el of document.querySelectorAll("[data-i18n-aria-label]")) {
      el.setAttribute("aria-label", this.t(el.dataset.i18nAriaLabel));
    }
    for (const el of document.querySelectorAll("[data-i18n-content]")) el.content = this.t(el.dataset.i18nContent);
    for (const button of document.querySelectorAll("[data-lang]")) {
      button.setAttribute("aria-pressed", String(button.dataset.lang === this.language));
    }
    byId("map-lede").textContent = this.t("map.lede", {
      mapped: this.mapped.size, national: this.national.size, total: this.crops.size,
    });

    const option = (id) => h("option", { value: id }, this.cropName(id));
    const unmapped = [...this.crops.keys()].filter((id) => !this.mapped.has(id) && !this.national.has(id));
    byId("crop-select").replaceChildren(
      h("option", { value: "" }, this.t("map.allCrops")),
      h("optgroup", { label: this.t("map.withLocation") }, this.sortedCrops(this.mapped).map(option)),
      h("optgroup", { label: this.t("map.nationalOnly") }, this.sortedCrops(this.national).map(option)),
      h("optgroup", { label: this.t("map.withoutLocation") }, this.sortedCrops(unmapped).map(option)),
    );
  }

  render() {
    byId("crop-select").value = this.crop ?? "";
    this.renderMap();
    this.renderLegend();
    this.renderPanel();
  }

  renderMap() {
    const groups = new Map(groupByLocation(this.data, this.crop).map((g) => [g.location.id, g.occurrences]));
    const layers = { department: [], region: [], place: [] };
    for (const location of this.data.locations) {
      if (location.kind === "country") continue;
      const occurrences = groups.get(location.id);
      if (location.kind !== "department" && !occurrences) continue;
      layers[location.kind].push(this.shape(location, occurrences));
    }
    const labels = this.data.locations
      .filter((location) => location.kind === "department" || (location.kind === "region" && groups.has(location.id)))
      .map((location) => {
        const [x, y] = project(location.label ?? location.centre);
        const attributes = { x, y, class: `map-label map-label--${location.kind}`, "aria-hidden": "true" };
        return svg("text", attributes, this.placeName(location));
      });
    const map = byId("map");
    map.setAttribute("viewBox", `0 0 ${MAP_SIZE.join(" ")}`);
    map.replaceChildren(...layers.department, ...layers.region, ...labels, ...layers.place);
  }

  /** One location as a focusable shape; without occurrences it is only an outline. */
  shape(location, occurrences) {
    let node;
    if (location.kind === "department") node = svg("path", { d: ringsToPath(location.rings) });
    else {
      const [cx, cy] = project(location.centre);
      if (location.kind === "region") {
        const [rx, ry] = projectRadius(location.radius);
        node = svg("ellipse", { cx, cy, rx, ry });
      } else node = svg("circle", { cx, cy, r: 7 });
    }
    const classes = ["map-shape", `map-shape--${location.kind}`];
    const share = occurrences?.[0].share;
    if (this.crop && share) classes.push(`map-shape--share-${shareClass(share)}`);
    else if (this.crop && occurrences) classes.push(`map-shape--${strongestEvidence(occurrences)}`);
    if (location.id === this.location) classes.push("map-shape--selected");
    node.setAttribute("class", classes.join(" "));
    if (!occurrences) return node;

    const count = new Set(occurrences.map((o) => o.crop)).size;
    const name = this.placeName(location);
    const label = this.crop
      ? `${name}: ${this.evidenceText(occurrences.find((o) => o.evidence === strongestEvidence(occurrences)))}`
      : this.t(count === 1 ? "map.countOne" : "map.count", { place: name, count });
    const open = () => {
      this.select({ location: location.id });
      byId("map-panel").focus({ preventScroll: true });
    };
    for (const [key, value] of Object.entries({ role: "button", tabindex: 0, "aria-label": label })) {
      node.setAttribute(key, value);
    }
    node.append(svg("title", {}, label));
    node.addEventListener("click", open);
    node.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      open();
    });
    return node;
  }

  /** Kind of evidence, or the cultivated area where statistics give one. */
  evidenceText({ evidence, area, share }) {
    if (area === undefined) return this.t(`map.evidence.${evidence}`);
    return this.t("map.area", {
      area: formatNumber(area, area < 10 ? 1 : 0, this.locale),
      share: share < 0.01 ? `<${formatNumber(1, 0, this.locale)}` : formatNumber(share * 100, 0, this.locale),
    });
  }

  renderLegend() {
    const item = (modifier, key) =>
      h("li", {}, h("span", { class: `map-key map-key--${modifier}`, "aria-hidden": "true" }), this.t(key));
    const kinds = [item("place", "map.key.place"), item("region", "map.key.region"), item("department", "map.key.department")];
    const evidence = this.crop ? EVIDENCE.map((kind) => item(kind, `map.evidence.${kind}`)) : [];
    const hasArea = this.crop && this.data.occurrences.some((o) => o.crop === this.crop && o.area);
    const percent = (limit) => `${limit * 100} %`;
    const shares = hasArea
      ? SHARE_CLASSES.map((limit, i) => {
          const next = SHARE_CLASSES[i + 1];
          const range = next ? `${percent(limit)}–${percent(next)}` : `≥${percent(limit)}`;
          return h("li", {}, h("span", { class: `map-key map-key--share-${i + 1}`, "aria-hidden": "true" }), range);
        })
      : [];
    byId("map-legend").replaceChildren(
      ...kinds,
      ...evidence,
      ...(hasArea ? [h("li", { class: "map-legend__title" }, this.t("map.shareTitle"))] : []),
      ...shares,
    );
  }

  renderPanel() {
    const content = this.crop ? this.cropPanel() : this.location ? this.locationPanel() : this.overviewPanel();
    byId("map-panel").replaceChildren(...content);
  }

  citation(occurrence) {
    const source = this.sources.get(occurrence.source);
    const page = occurrence.page ? this.t("map.page", { page: occurrence.page }) : "";
    return [
      " (",
      citationAnchor("map", source.id, inTextCitation(source, this.years.get(source.id), this.terms)),
      `${page})`,
    ];
  }

  /** Expandable list with the full references of the occurrences shown in the panel. */
  sourcesList(occurrences) {
    const sources = [...new Set(occurrences.map((o) => o.source))].map((id) => this.sources.get(id));
    return referenceDetails("map", this.t("sources.title", { count: sources.length }), sortReferences(sources).map((source) => ({
      id: source.id,
      segments: referenceSegments(source, this.years.get(source.id), { terms: this.terms }),
    })));
  }

  cropPanel() {
    const groups = groupByLocation(this.data, this.crop);
    const heading = h("h2", {}, this.cropName(this.crop));
    const category = this.data.occurrences.find((o) => o.crop === this.crop && o.category)?.category;
    const combined = category?.includes("/")
      ? h("p", { class: "map-muted" }, this.t("map.category", { category }))
      : null;
    if (groups.length === 0) return [heading, h("p", {}, this.t("map.none")), this.resetButton()];
    const items = groups.map(({ location, occurrences }) =>
      h("li", {},
        this.placeButton(location),
        location.position === "approximate" ? h("span", { class: "map-muted" }, ` ${this.t("map.approximate")}`) : null,
        h("ul", {}, occurrences.map((o) => h("li", {}, this.evidenceText(o), this.citation(o)))),
      ));
    const national = this.national.has(this.crop) ? h("p", { class: "map-muted" }, this.t("map.nationalHint")) : null;
    const sources = this.sourcesList(groups.flatMap((group) => group.occurrences));
    return [heading, combined, national, h("ul", { class: "map-list" }, items), sources, this.resetButton()].filter(Boolean);
  }

  locationPanel() {
    const location = this.locations.get(this.location);
    const [group] = groupByLocation(this.data).filter((g) => g.location.id === location.id);
    const ids = this.sortedCrops(new Set(group.occurrences.map((o) => o.crop)));
    return [
      h("h2", {}, this.placeName(location)),
      h("p", { class: "map-muted" }, this.t(`map.kind.${location.kind}`)),
      h("ul", { class: "map-list" }, ids.map((id) =>
        h("li", {}, this.cropButton(id),
          h("ul", {}, group.occurrences.filter((o) => o.crop === id)
            .map((o) => h("li", {}, this.evidenceText(o), this.citation(o))))))),
      this.sourcesList(group.occurrences),
      this.resetButton(),
    ];
  }

  overviewPanel() {
    return [
      h("h2", {}, this.t("map.overview")),
      h("p", { class: "map-muted" }, this.t("map.overviewHint")),
      groupByLocation(this.data).map(({ location, occurrences }) =>
        h("details", {},
          h("summary", {}, `${this.placeName(location)} (${new Set(occurrences.map((o) => o.crop)).size})`),
          h("div", { class: "map-chips" },
            this.sortedCrops(new Set(occurrences.map((o) => o.crop))).map((id) => this.cropButton(id))))),
    ].flat();
  }

  cropButton(id) {
    return h("button", { type: "button", class: "map-link", onclick: () => this.select({ crop: id }) }, this.cropName(id));
  }

  placeButton(location) {
    return h("button", { type: "button", class: "map-link", onclick: () => this.select({ location: location.id }) },
      this.placeName(location));
  }

  resetButton() {
    return h("button", { type: "button", class: "button button--quiet", onclick: () => this.select({}) }, this.t("map.showAll"));
  }
}

const language = resolveLanguage({
  requested: new URLSearchParams(window.location.search).get("lang"),
  stored: stored(),
  preferred: navigator.languages ?? [navigator.language],
});

try {
  const [dataset, data] = await Promise.all([loadJson("andean-crops.json"), loadJson("crop-locations.json")]);
  new CropMap(dataset, data, language);
} catch (error) {
  console.error("Failed to start the crop map:", error);
  byId("map-panel").textContent = createTranslator(language)("load.failed", { message: error.message });
}
