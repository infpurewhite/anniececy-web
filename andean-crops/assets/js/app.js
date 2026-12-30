/**
 * Browser controller for the crop explorer. It owns the UI state, binds the
 * controls and renders the dataset; calculations live in nutrition.js and
 * catalogue.js, and interface text in i18n.js.
 *
 * @module app
 */

import { citationAnchor, h, referenceDetails } from "./dom.js";
import {
  BASES,
  effectiveBasis,
  expressValue,
  formatNumber,
  getValue,
  isPending,
  isSupplementary,
  qualityChecks,
  unitLabel,
  verificationSummary,
} from "./nutrition.js";
import {
  CROP_GROUPS,
  DEFAULT_STATE,
  ORIGINS,
  REGIONS,
  SORT_OPTIONS,
  distinctConditions,
  filterCrops,
  normaliseText,
  parseState,
  scientificName,
  serialiseState,
  sortCrops,
} from "./catalogue.js";
import {
  cropSourceIds,
  inTextCitation,
  recordIdentifier,
  referenceSegments,
  sortReferences,
  yearLabels,
} from "./citations.js";
import {
  DATA_LANGUAGE,
  DEFAULT_LANGUAGE,
  createTranslator,
  hasMessage,
  isLanguage,
  localeFor,
} from "./i18n.js";

const BASIS_OPTIONS = Object.freeze([BASES.AS_DESCRIBED, BASES.DRY_MATTER, BASES.PER_ENERGY]);
const VIEW_OPTIONS = Object.freeze(["cards", "table"]);

const HEADLINE_COMPONENTS = Object.freeze(["energy", "protein", "fibre"]);
const DETAIL_COMPONENTS = Object.freeze([
  "carbohydrate_total",
  "fat",
  "water",
  "ash",
  "calcium",
  "iron",
  "zinc",
  "vitamin_a_re",
  "vitamin_a_rae",
  "thiamine",
  "riboflavin",
  "niacin",
  "vitamin_c",
]);
const TABLE_COMPONENTS = Object.freeze([
  "energy",
  "water",
  "protein",
  "fat",
  "carbohydrate_total",
  "fibre",
  "ash",
  "calcium",
  "iron",
  "zinc",
  "vitamin_a_re",
  "vitamin_a_rae",
  "thiamine",
  "riboflavin",
  "niacin",
  "vitamin_c",
]);
/**
 * Components that express one nutrient in different, non-interchangeable ways.
 * A source reports one of them; the crop detail shows the one reported.
 */
const ALTERNATIVE_EXPRESSIONS = Object.freeze([Object.freeze(["vitamin_a_re", "vitamin_a_rae"])]);

/**
 * Detail components for one crop: of each set of alternative expressions, keep
 * those the crop reports, or the first if it reports none.
 *
 * @param {readonly string[]} ids Component identifiers in display order.
 * @param {object} crop Crop record.
 * @returns {string[]}
 */
export function detailComponents(ids, crop) {
  const values = crop.composition.values;
  const hidden = new Set();
  for (const group of ALTERNATIVE_EXPRESSIONS) {
    const reported = group.filter((id) => values[id] !== undefined);
    const keep = reported.length > 0 ? reported : group.slice(0, 1);
    group.filter((id) => !keep.includes(id)).forEach((id) => hidden.add(id));
  }
  return ids.filter((id) => !hidden.has(id));
}

const NOTE_KIND_ORDER = Object.freeze(["bioactive", "antinutrient", "processing", "context"]);

/** Tone of the source-status badge for each verification summary level. */
const STATUS_TONES = Object.freeze({
  verified: "positive",
  corroborated: "positive",
  partial: "caution",
  unverified: "caution",
  pending: "neutral",
});

/** Storage key for the chosen interface language. */
export const LANGUAGE_STORAGE_KEY = "andean-crops-language";

const ELEMENT_IDS = Object.freeze({
  summary: "dataset-summary",
  languageSwitch: "language-switch",
  form: "controls",
  search: "search-input",
  group: "group-select",
  region: "region-select",
  origin: "origin-select",
  basis: "basis-options",
  sort: "sort-select",
  view: "view-options",
  sourcedOnly: "sourced-only",
  reset: "reset-controls",
  basisNote: "basis-note",
  status: "results-status",
  results: "results",
  methods: "methods-content",
  credits: "photo-credits",
  version: "dataset-version",
});

/** Interactive explorer bound to the page markup in index.html. */
export class CropExplorer {
  /**
   * @param {Document} doc Document that contains the explorer markup.
   * @param {object} dataset Parsed dataset (data/andean-crops.json).
   * @param {{location?: Location, history?: History, storage?: Storage|null, language?: string,
   *   translations?: Record<string, {strings: Record<string, string>}>}} [env]
   *   Browser objects, the initial interface language and the dataset-text catalogues
   *   (data/translations/<language>.json), injectable for testing.
   */
  constructor(
    doc,
    dataset,
    {
      location = window.location,
      history = window.history,
      storage = null,
      language = DEFAULT_LANGUAGE,
      translations = {},
    } = {},
  ) {
    this.doc = doc;
    this.dataset = dataset;
    this.location = location;
    this.history = history;
    this.storage = storage;
    this.translations = translations;
    this.components = new Map(dataset.components.map((component) => [component.id, component]));
    this.sources = new Map(dataset.sources.map((source) => [source.id, source]));
    this.groups = CROP_GROUPS.filter((group) => dataset.crops.some((crop) => crop.crop_group === group));
    this.regions = REGIONS.filter((region) => dataset.crops.some((crop) => crop.region === region));
    this.state = { ...DEFAULT_STATE };
    this.el = this.queryElements();
    this.useLanguage(isLanguage(language) ? language : DEFAULT_LANGUAGE);
  }

  /** Build controls and static sections, restore state from the URL and render. */
  start() {
    this.state = parseState(new URLSearchParams(this.location.search), this.groups, this.regions);
    this.bindEvents();
    this.renderAll();
  }

  queryElements() {
    const elements = {};
    for (const [key, id] of Object.entries(ELEMENT_IDS)) {
      const element = this.doc.getElementById(id);
      if (!element) throw new Error(`Required element #${id} is missing from the page.`);
      elements[key] = element;
    }
    return elements;
  }

  /** Set the language-dependent helpers without rendering. */
  useLanguage(language) {
    this.language = language;
    this.locale = localeFor(language);
    this.t = createTranslator(language);
    /** Dataset-text catalogue for the language; null when the dataset is already in it. */
    this.catalogue = language === DATA_LANGUAGE ? null : (this.translations[language]?.strings ?? {});
    /** Words used in citations and references. */
    this.terms = {
      and: this.t("ref.and"),
      availableAt: this.t("ref.availableAt"),
      article: this.t("ref.article"),
      noDate: this.t("ref.noDate"),
    };
    this.yearLabels = yearLabels(this.citedSources(), this.terms);
  }

  /**
   * Dataset text in the interface language. The dataset is curated in English;
   * other languages come from data/translations/<language>.json, and a missing
   * entry falls back to the English text (tests check that none is missing).
   *
   * @param {string} value Dataset text.
   * @returns {string}
   */
  text(value) {
    return this.catalogue?.[value] ?? value;
  }

  /**
   * Switch the interface language, remember the choice and re-render.
   *
   * @param {string} language Code from LANGUAGES.
   */
  setLanguage(language) {
    if (!isLanguage(language) || language === this.language) return;
    this.useLanguage(language);
    try {
      this.storage?.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Storage can be unavailable (private mode, blocked site data); the choice is then not remembered.
    }
    this.updateUrl();
    this.renderAll();
  }

  /** Render everything that depends on the language or the state. */
  renderAll() {
    this.translateStaticText();
    this.buildControls();
    this.syncControls();
    this.renderSummary();
    this.renderMethods();
    this.renderCredits();
    this.render();
  }

  /** Translate the static markup (elements carrying data-i18n attributes) and the document language. */
  translateStaticText() {
    const root = this.doc.documentElement;
    root.lang = this.locale;
    for (const element of this.doc.querySelectorAll("[data-i18n]")) {
      element.textContent = this.t(element.dataset.i18n);
    }
    const attributes = { i18nPlaceholder: "placeholder", i18nAriaLabel: "aria-label", i18nContent: "content" };
    for (const [dataKey, attribute] of Object.entries(attributes)) {
      const selector = `[data-${dataKey.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}]`;
      for (const element of this.doc.querySelectorAll(selector)) {
        element.setAttribute(attribute, this.t(element.dataset[dataKey]));
      }
    }
    this.doc.getElementById("map-link")?.setAttribute("href", `map.html?lang=${this.language}`);
    for (const button of this.el.languageSwitch.querySelectorAll("button[data-lang]")) {
      button.setAttribute("aria-pressed", String(button.dataset.lang === this.language));
    }
  }

  buildControls() {
    this.el.group.replaceChildren(
      h("option", { value: "all" }, this.t("group.all")),
      ...this.groups.map((group) => h("option", { value: group }, this.t(`group.${group}`))),
    );
    this.el.region.replaceChildren(
      h("option", { value: "all" }, this.t("region.all")),
      ...this.regions.map((region) => h("option", { value: region }, this.t(`region.${region}`))),
    );
    this.el.origin.replaceChildren(
      h("option", { value: "all" }, this.t("origin.all")),
      ...ORIGINS.map((origin) => h("option", { value: origin }, this.t(`origin.${origin}`))),
    );
    this.el.sort.replaceChildren(
      ...Object.keys(SORT_OPTIONS)
        .filter((key) => {
          const { component } = SORT_OPTIONS[key];
          return !component || this.components.has(component);
        })
        .map((key) => h("option", { value: key }, this.t(`sort.${key}`))),
    );
    this.el.basis.replaceChildren(
      ...BASIS_OPTIONS.map((value) => segmentedOption("basis", value, this.t(`basis.${value}`))),
    );
    this.el.view.replaceChildren(
      ...VIEW_OPTIONS.map((value) => segmentedOption("view", value, this.t(`view.${value}`))),
    );
  }

  syncControls() {
    const { search, group, region, origin, sort, form, sourcedOnly } = this.el;
    search.value = this.state.query;
    group.value = this.state.group;
    region.value = this.state.region;
    origin.value = this.state.origin;
    sort.value = this.state.sort;
    sourcedOnly.checked = this.state.sourcedOnly;
    for (const name of ["basis", "view"]) {
      for (const input of form.querySelectorAll(`input[name="${name}"]`)) {
        input.checked = input.value === this.state[name];
      }
    }
  }

  bindEvents() {
    const { form, search, group, region, origin, sort, sourcedOnly, reset, languageSwitch } = this.el;
    form.addEventListener("submit", (event) => event.preventDefault());
    search.addEventListener("input", () => this.setState({ query: search.value }));
    group.addEventListener("change", () => this.setState({ group: group.value }));
    region.addEventListener("change", () => this.setState({ region: region.value }));
    origin.addEventListener("change", () => this.setState({ origin: origin.value }));
    sort.addEventListener("change", () => this.setState({ sort: sort.value }));
    sourcedOnly.addEventListener("change", () => this.setState({ sourcedOnly: sourcedOnly.checked }));
    form.addEventListener("change", (event) => {
      const { name, value } = event.target;
      if (name === "basis" || name === "view") this.setState({ [name]: value });
    });
    reset.addEventListener("click", () => this.resetState());
    languageSwitch.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-lang]");
      if (button) this.setLanguage(button.dataset.lang);
    });
  }

  resetState() {
    this.state = { ...DEFAULT_STATE };
    this.syncControls();
    this.updateUrl();
    this.render();
  }

  setState(patch) {
    this.state = { ...this.state, ...patch };
    this.updateUrl();
    this.render();
  }

  updateUrl() {
    const params = serialiseState(this.state);
    if (this.language !== DEFAULT_LANGUAGE) params.set("lang", this.language);
    const query = params.toString();
    const url = `${this.location.pathname}${query ? `?${query}` : ""}${this.location.hash}`;
    this.history.replaceState(null, "", url);
  }

  render() {
    const filtered = filterCrops(this.dataset.crops, this.state, { translate: (value) => this.text(value) });
    const crops = sortCrops(filtered, this.state.sort, this.state.basis, {
      name: (crop) => this.cropName(crop),
      locale: this.locale,
    });
    this.renderStatus(crops.length);
    this.renderBasisNote(crops);
    let content;
    if (crops.length === 0) content = this.emptyState();
    else if (this.state.view === "table") content = this.table(crops);
    else content = h("div", { class: "card-grid" }, crops.map((crop) => this.card(crop)));
    this.el.results.replaceChildren(content);
  }

  /** Crop name in the interface language (Spanish name where the dataset has one). */
  cropName(crop) {
    return this.language === "es" && crop.names.es ? crop.names.es : crop.names.common;
  }

  /**
   * Other names of a crop in the interface language, without the displayed one
   * or duplicates (compared ignoring case, accents, spaces and hyphens). English
   * synonyms appear only in English; local names (Spanish, Quechua, Aymara and
   * others) in both languages.
   */
  otherNames(crop) {
    const key = (name) => normaliseText(name).replace(/[^\p{L}\p{N}]+/gu, "");
    const seen = new Set([key(this.cropName(crop))]);
    const names = [];
    const candidates =
      this.language === "es"
        ? crop.names.alternative
        : [...(crop.names.alternative_en ?? []), crop.names.es, ...crop.names.alternative];
    for (const name of candidates) {
      if (!name || seen.has(key(name))) continue;
      seen.add(key(name));
      names.push(name);
    }
    return names;
  }

  /** Component label in the interface language; English labels come from the dataset. */
  componentLabel(componentId) {
    const key = `component.${componentId}`;
    return hasMessage(this.language, key) ? this.t(key) : this.components.get(componentId).label;
  }

  /** Components from a list that exist in the dataset. */
  available(componentIds) {
    return componentIds.filter((id) => this.components.has(id));
  }

  formatNumber(value, decimals) {
    return formatNumber(value, decimals, this.locale);
  }

  renderStatus(count) {
    const total = this.dataset.crops.length;
    const query = this.state.query.trim();
    const one = count === 1 ? "One" : "";
    this.el.status.textContent = query
      ? this.t(`status.showingQuery${one}`, { count, total, query })
      : this.t(`status.showing${one}`, { count, total });
  }

  renderBasisNote(crops) {
    const note = this.el.basisNote;
    let message = null;
    if (this.state.basis === BASES.AS_DESCRIBED && distinctConditions(crops).length > 1) {
      message = this.t("basisNote.mixed");
    } else if (this.state.basis === BASES.DRY_MATTER) {
      const withWater = crops.filter((crop) => getValue(crop, "water") !== null).length;
      message = this.t("basisNote.dryMatter", { withWater, count: crops.length });
    } else if (this.state.basis === BASES.PER_ENERGY) {
      message = this.t("basisNote.perEnergy");
    }
    note.hidden = message === null;
    note.textContent = message ?? "";
  }

  emptyState() {
    return h(
      "div",
      { class: "empty-state" },
      h("h2", {}, this.t("empty.title")),
      h("p", {}, this.t("empty.body")),
      h("button", { type: "button", class: "button", onclick: () => this.resetState() }, this.t("empty.clear")),
    );
  }

  /**
   * Value of a component as displayed: on the active basis, except energy
   * per 100 kcal, which is shown per 100 g as described.
   */
  displayValue(crop, componentId) {
    const component = this.components.get(componentId);
    const basis = effectiveBasis(componentId, this.state.basis);
    const value = expressValue(crop, componentId, basis);
    const decimals = component.decimals + (basis === BASES.PER_ENERGY ? 1 : 0);
    const unit = unitLabel(component.unit, basis, this.t("unit.dryMatter"));
    return { component, basis, value, decimals, unit };
  }

  missingReason(crop, componentId, basis) {
    if (isPending(crop)) return this.t("missing.pending");
    if (getValue(crop, componentId) === null) return this.t("missing.notReported");
    if (isSupplementary(crop, componentId)) return this.t("missing.otherSource");
    if (basis === BASES.DRY_MATTER && componentId === "water") return this.t("missing.waterDryMatter");
    if (basis === BASES.DRY_MATTER) return this.t("missing.noWater");
    return this.t("missing.notAvailable");
  }

  valueNode(crop, componentId, { withUnit = true } = {}) {
    const { value, decimals, unit, basis } = this.displayValue(crop, componentId);
    if (value === null) {
      const reason = this.missingReason(crop, componentId, basis);
      return h(
        "span",
        { class: "value value--missing", title: reason },
        h("span", { "aria-hidden": "true" }, "–"),
        h("span", { class: "visually-hidden" }, reason),
      );
    }
    const entry = crop.composition.values[componentId];
    const unverified = entry.verification === "unverified";
    return h(
      "span",
      {
        class: `value${unverified ? " value--unverified" : ""}`,
        title:
          [unverified ? this.t("value.unverified") : null, entry.note ? this.text(entry.note) : null]
            .filter(Boolean)
            .join(" ") || null,
      },
      h("data", { value: String(value) }, this.formatNumber(value, decimals)),
      withUnit ? [" ", h("span", { class: "unit" }, unit)] : null,
      isSupplementary(crop, componentId)
        ? [h("sup", { "aria-hidden": "true" }, "†"), h("span", { class: "visually-hidden" }, ` (${this.t("value.otherSource")})`)]
        : null,
    );
  }

  card(crop) {
    const summary = verificationSummary(crop);
    const headingId = `crop-${crop.id}-name`;
    const otherNames = this.otherNames(crop);
    return h(
      "article",
      { class: "crop-card", id: `crop-${crop.id}`, "aria-labelledby": headingId },
      this.figure(crop),
      h(
        "header",
        { class: "crop-card__header" },
        h(
          "div",
          { class: "crop-card__tags" },
          h(
            "span",
            { class: "crop-card__classes" },
            h("span", { class: `tag tag--${crop.crop_group}` }, this.t(`group.${crop.crop_group}`)),
            h("span", { class: `tag tag--region tag--${crop.region}` }, this.t(`region.${crop.region}`)),
          ),
          this.statusBadge(summary.level),
        ),
        h("h2", { class: "crop-card__name", id: headingId }, this.cropName(crop)),
        otherNames.length > 0
          ? h("p", { class: "crop-card__alt" }, h("span", { class: "crop-card__alt-label" }, this.t("card.otherNames")), " ", otherNames.join(" · "))
          : null,
        h("p", { class: "crop-card__taxon" }, taxonNode(crop, true), h("span", { class: "family" }, crop.taxon.family)),
        h(
          "p",
          { class: "crop-card__food" },
          h("span", { class: `condition condition--${crop.food.condition}` }, this.t(`condition.${crop.food.condition}`)),
          " ",
          this.text(crop.food.description),
        ),
      ),
      crop.flags.length > 0
        ? h(
            "ul",
            { class: "flags" },
            crop.flags.map((flag) => h("li", { class: "flag" }, this.text(flag.text))),
          )
        : null,
      isPending(crop) ? this.pendingPanel(crop) : this.valuesSection(crop),
      this.notesSection(crop),
      this.sourcesList(crop.id, "sources.title", cropSourceIds(crop)),
      this.provenance(crop, summary),
    );
  }

  statusBadge(level) {
    return h("span", { class: `status status--${STATUS_TONES[level]}` }, this.t(`badge.${level}`));
  }

  pendingPanel(crop) {
    return h(
      "div",
      { class: "pending" },
      h("p", { class: "pending__title" }, this.t("pending.title")),
      h("p", {}, this.text(crop.composition.note)),
    );
  }

  figure(crop) {
    const { image } = crop;
    if (!image) return null;
    const { credit } = image;
    return h(
      "figure",
      { class: "crop-card__media" },
      h("img", {
        src: image.file,
        alt: this.text(image.alt),
        width: image.width,
        height: image.height,
        loading: "lazy",
        decoding: "async",
      }),
      h(
        "figcaption",
        {},
        this.t("photo.caption", { author: credit.author }),
        licenceNode(credit, this.text(credit.licence)),
        " · ",
        h("a", { href: credit.source_url, rel: "noopener" }, "Wikimedia Commons"),
      ),
    );
  }

  valuesSection(crop) {
    return [
      h(
        "dl",
        { class: "metrics" },
        HEADLINE_COMPONENTS.map((id) => {
          const { basis } = this.displayValue(crop, id);
          const label = this.componentLabel(id);
          const term = basis === this.state.basis ? label : this.t("metric.per100g", { label });
          return h("div", { class: "metric" }, h("dt", {}, term), h("dd", {}, this.valueNode(crop, id)));
        }),
      ),
      h(
        "dl",
        { class: "detail-list" },
        detailComponents(this.available(DETAIL_COMPONENTS), crop).map((id) =>
          h("div", {}, h("dt", {}, this.componentLabel(id)), h("dd", {}, this.valueNode(crop, id))),
        ),
      ),
    ];
  }

  notesSection(crop) {
    if (crop.notes.length === 0) return null;
    return h(
      "section",
      { class: "notes", "aria-label": this.t("notes.label", { name: this.cropName(crop) }) },
      NOTE_KIND_ORDER.map((kind) => {
        const notes = crop.notes.filter((note) => note.kind === kind);
        if (notes.length === 0) return null;
        return [
          h("h3", { class: "notes__heading" }, this.t(`noteKind.${kind}`)),
          h("ul", { class: "notes__list" }, notes.map((note) => this.noteItem(note, crop.id))),
        ];
      }),
    );
  }

  noteItem(note, scope) {
    return h(
      "li",
      {},
      this.text(note.text),
      " ",
      this.citationGroup(note.refs, scope),
      note.refs.length > 0 && !note.checked
        ? [" ", h("span", { class: "note-flag", title: this.t("note.uncheckedTitle") }, this.t("note.unchecked"))]
        : null,
    );
  }

  /** In-text citation linked to the full reference in the expandable list named by the scope. */
  citationLink(sourceId, scope) {
    const text = inTextCitation(this.sources.get(sourceId), this.yearLabels.get(sourceId), this.terms);
    return citationAnchor(scope, sourceId, text);
  }

  citationGroup(refs, scope) {
    if (refs.length === 0) return h("span", { class: "citation-needed" }, this.t("citation.needed"));
    const links = refs.flatMap((id, index) => (index === 0 ? [] : ["; "]).concat(this.citationLink(id, scope)));
    return h("span", { class: "citation-group" }, "(", links, ")");
  }

  /** Expandable list with the full references of one crop or section; null when it cites none. */
  sourcesList(scope, titleKey, sourceIds) {
    const sources = sourceIds.map((id) => this.sources.get(id)).filter((source) => source && source.type !== "internal");
    if (sources.length === 0) return null;
    const options = { terms: this.terms, translate: (value) => this.text(value) };
    return referenceDetails(
      scope,
      this.t(titleKey, { count: sources.length }),
      sortReferences(sources).map((source) => ({
        id: source.id,
        segments: referenceSegments(source, this.yearLabels.get(source.id), options),
      })),
    );
  }

  /**
   * Source record as shown: with its quoted name when the name is in the
   * interface language (the source's language, or the dataset's if unstated),
   * otherwise by identifier only, so that each page stays in one language.
   */
  sourceRecord(record, source) {
    return (source.language ?? DATA_LANGUAGE) === this.language ? record : recordIdentifier(record);
  }

  /** Definition-list row. */
  provenanceRow(term, description) {
    return h("div", {}, h("dt", {}, term), h("dd", {}, description));
  }

  /** One row per value taken from a second source: component, citation, record and how it was measured. */
  supplementaryRows(crop) {
    return Object.entries(crop.composition.values)
      .filter(([id]) => isSupplementary(crop, id))
      .map(([id, entry]) =>
        this.provenanceRow(this.t("provenance.otherSource", { component: this.componentLabel(id) }), [
          this.citationLink(entry.source, crop.id),
          `, ${this.sourceRecord(entry.source_record, this.sources.get(entry.source))}. `,
          this.text(entry.note),
        ]),
      );
  }

  provenance(crop, summary) {
    const taxonomyRow = crop.taxon.note
      ? this.provenanceRow(this.t("provenance.taxonomy"), this.text(crop.taxon.note))
      : null;
    if (isPending(crop)) {
      return h(
        "details",
        { class: "provenance" },
        h("summary", {}, this.t("provenance.title")),
        h(
          "dl",
          { class: "provenance__list" },
          this.provenanceRow(this.t("provenance.composition"), [
            this.t("provenance.pending"),
            " ",
            this.text(crop.composition.note),
          ]),
          taxonomyRow,
        ),
      );
    }
    const source = this.sources.get(crop.composition.source);
    const sourceNode =
      source.type === "internal"
        ? this.t("provenance.notDocumented")
        : [
            this.citationLink(source.id, crop.id),
            crop.composition.source_record ? `, ${this.sourceRecord(crop.composition.source_record, source)}` : null,
          ];
    const identified = summary.verified + summary.corroborated;
    const rows = [
      this.provenanceRow(this.t("provenance.source"), sourceNode),
      ...this.supplementaryRows(crop),
      this.provenanceRow(this.t("provenance.match"), this.t(`match.${crop.composition.match}`)),
      this.provenanceRow(
        this.t("provenance.verification"),
        this.t("provenance.verificationText", { identified, total: summary.total, verified: summary.verified }),
      ),
      crop.food.note ? this.provenanceRow(this.t("provenance.foodNote"), this.text(crop.food.note)) : null,
      taxonomyRow,
    ];

    return h(
      "details",
      { class: "provenance" },
      h("summary", {}, this.t("provenance.titleWithChecks")),
      h("dl", { class: "provenance__list" }, rows),
      h("h3", { class: "provenance__heading" }, this.t("checks.heading")),
      h(
        "ul",
        { class: "checks" },
        qualityChecks(crop).map((check) =>
          h(
            "li",
            { class: `check check--${check.status}` },
            h("span", { class: "check__status" }, this.t(`checkStatus.${check.status}`)),
            h("span", { class: "check__label" }, this.t(`check.${check.id}`)),
            h("span", { class: "check__detail" }, describeCheck(check, this.t, this.locale)),
          ),
        ),
      ),
    );
  }

  table(crops) {
    const basis = this.state.basis;
    const columns = this.available(TABLE_COMPONENTS).filter((id) => !(id === "water" && basis === BASES.DRY_MATTER));
    const sortOption = SORT_OPTIONS[this.state.sort];
    const basisLabel = this.t(`basis.${basis}`).toLocaleLowerCase(this.locale);

    const headerCells = columns.map((id) => {
      const { unit } = this.displayValue(crops[0], id);
      const sorted = sortOption.component === id;
      const label = this.componentLabel(id);
      const shortKey = `table.${id}`;
      return h(
        "th",
        {
          scope: "col",
          class: "num",
          "aria-sort": sorted ? (sortOption.direction === "asc" ? "ascending" : "descending") : null,
        },
        hasMessage(DEFAULT_LANGUAGE, shortKey) ? h("abbr", { title: label }, this.t(shortKey)) : label,
        h("span", { class: "unit" }, unit),
      );
    });

    const rows = crops.map((crop) =>
      h(
        "tr",
        {},
        h(
          "th",
          { scope: "row" },
          crop.image
            ? h("img", {
                class: "table-thumb",
                src: crop.image.file,
                alt: "",
                width: 56,
                height: 42,
                loading: "lazy",
                decoding: "async",
              })
            : null,
          h("span", { class: "table-name" }, this.cropName(crop)),
          h("span", { class: "table-taxon" }, taxonNode(crop, false)),
        ),
        h("td", {}, this.t(`condition.${crop.food.condition}`)),
        columns.map((id) => h("td", { class: "num" }, this.valueNode(crop, id, { withUnit: false }))),
        h("td", {}, this.statusBadge(verificationSummary(crop).level)),
      ),
    );

    return h(
      "div",
      { class: "table-wrap", role: "region", "aria-label": this.t("table.label"), tabindex: "0" },
      h(
        "table",
        { class: "data-table" },
        h(
          "caption",
          {},
          this.t(crops.length === 1 ? "table.captionOne" : "table.caption", { count: crops.length, basis: basisLabel }),
        ),
        h(
          "thead",
          {},
          h(
            "tr",
            {},
            h("th", { scope: "col", "aria-sort": sortOption.component ? null : "ascending" }, this.t("table.crop")),
            h("th", { scope: "col" }, this.t("table.state")),
            headerCells,
            h("th", { scope: "col" }, this.t("table.status")),
          ),
        ),
        h("tbody", {}, rows),
      ),
    );
  }

  renderSummary() {
    const { crops } = this.dataset;
    const values = crops.flatMap((crop) => Object.values(crop.composition.values));
    const identified = values.filter((entry) => entry.verification !== "unverified").length;
    const withData = crops.filter((crop) => !isPending(crop)).length;
    const items = [
      [String(crops.length), this.t("summary.crops")],
      [String(withData), this.t("summary.withData")],
      [`${identified}/${values.length}`, this.t("summary.values")],
      [String(this.citedSources().length), this.t("summary.references")],
    ];
    this.el.summary.replaceChildren(
      ...items.map(([value, label]) => h("div", { class: "summary__item" }, h("dt", {}, label), h("dd", {}, value))),
    );
    const { version, date } = this.dataset.metadata;
    this.el.version.textContent = `${version} (${date})`;
  }

  /** Sources cited by methods, notes or composition records, excluding internal markers. */
  citedSources() {
    const ids = new Set();
    for (const method of this.dataset.metadata.methods) method.refs.forEach((id) => ids.add(id));
    for (const crop of this.dataset.crops) cropSourceIds(crop).forEach((id) => ids.add(id));
    return [...ids].map((id) => this.sources.get(id)).filter((source) => source && source.type !== "internal");
  }

  renderMethods() {
    const { metadata } = this.dataset;
    this.el.methods.replaceChildren(
      h("p", {}, this.text(metadata.basis)),
      h(
        "ul",
        { class: "methods-list" },
        metadata.methods.map((method) =>
          h("li", {}, this.text(method.text), method.refs.length > 0 ? [" ", this.citationGroup(method.refs, "methods")] : null),
        ),
      ),
      this.sourcesList("methods", "sources.methods", [...new Set(metadata.methods.flatMap((method) => method.refs))]),
      h("h3", {}, this.t("methods.levels")),
      h(
        "dl",
        { class: "definition-list" },
        Object.entries(metadata.verification_levels).map(([level, text]) =>
          h("div", {}, h("dt", {}, this.t(`level.${level}`)), h("dd", {}, this.text(text))),
        ),
      ),
    );
  }

  renderCredits() {
    const withImages = this.dataset.crops.filter((crop) => crop.image);
    this.el.credits.replaceChildren(...withImages.map((crop) => this.creditItem(crop)));
  }

  creditItem(crop) {
    const { credit } = crop.image;
    return h(
      "li",
      {},
      `${this.cropName(crop)}: `,
      h("a", { href: credit.source_url, rel: "noopener" }, credit.title.replace(/^File:/, "")),
      this.t("credits.by", { author: credit.author }),
      licenceNode(credit, this.text(credit.licence)),
      this.t("credits.via"),
    );
  }
}

function licenceNode(credit, label = credit.licence) {
  return credit.licence_url ? h("a", { href: credit.licence_url, rel: "license noopener" }, label) : label;
}

function segmentedOption(name, value, label) {
  const id = `${name}-${value}`;
  return h(
    "span",
    { class: "segmented__option" },
    h("input", { type: "radio", name, id, value }),
    h("label", { for: id }, label),
  );
}

function taxonNode(crop, withAuthority) {
  const { genus, species, infraspecific, authority } = crop.taxon;
  const parts = [h("i", {}, `${genus} ${species}`)];
  if (infraspecific) {
    const [rank, epithet] = infraspecific.split(" ");
    parts.push(` ${rank} `, h("i", {}, epithet));
  }
  if (withAuthority) parts.push(` ${authority}`);
  return h("span", { class: "taxon", title: scientificName(crop) }, parts);
}

function formatSignedPercent(fraction, locale) {
  const percent = fraction * 100;
  const sign = percent > 0 ? "+" : percent < 0 ? "−" : "±";
  return `${sign}${formatNumber(Math.abs(percent), 1, locale)} %`;
}

/**
 * One-line description of a quality-check outcome.
 *
 * @param {import("./nutrition.js").QualityCheck} check Check outcome.
 * @param {(key: string, vars?: object) => string} [t] Translator (default English).
 * @param {string} [locale] Number-formatting locale.
 * @returns {string}
 */
export function describeCheck(check, t = createTranslator(DEFAULT_LANGUAGE), locale = localeFor(DEFAULT_LANGUAGE)) {
  if (check.status === "not-applicable") {
    const key = `checkMissing.${check.id}`;
    return hasMessage(DEFAULT_LANGUAGE, key) ? t(key) : check.message;
  }
  const d = check.details;
  const n = (value, decimals) => formatNumber(value, decimals, locale);
  switch (check.id) {
    case "energy":
      return t("checkDetail.energy", {
        reported: n(d.reported, 0),
        calculated: n(d.calculated, 0),
        difference: formatSignedPercent(d.relativeDifference, locale),
        tolerance: n(d.tolerance * 100, 0),
      });
    case "proximate-sum":
      return t("checkDetail.proximate-sum", { sum: n(d.sum, 1), min: d.min, max: d.max });
    case "fibre-within-carbohydrate":
      return t("checkDetail.fibre-within-carbohydrate", { fibre: n(d.fibre, 1), carbohydrate: n(d.carbohydrate, 1) });
    case "macronutrient-total":
      return t("checkDetail.macronutrient-total", { total: n(d.total, 1) });
    default:
      return check.message;
  }
}
