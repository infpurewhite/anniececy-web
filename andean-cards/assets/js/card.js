/**
 * Markup of a food card and of the comparison table.
 *
 * @module card
 */
import { cropSourceIds, inTextCitation, recordIdentifier, referenceSegments, sortReferences } from "../../../andean-crops/assets/js/citations.js";
import { detailComponents } from "../../../andean-crops/assets/js/app.js";
import { citationAnchor, h, referenceDetails } from "../../../andean-crops/assets/js/dom.js";
import { DATA_LANGUAGE } from "../../../andean-crops/assets/js/i18n.js";
import { getValue, isSupplementary, qualityChecks } from "../../../andean-crops/assets/js/nutrition.js";
import { scientificName } from "../../../andean-crops/assets/js/catalogue.js";
import { EXPLORER_URL } from "./data.js";
import { SCORING, SMALL_TYPES, portionType } from "./scoring-config.js";
import { NOTE_KINDS, cardNotes, foodAddress, statesDiffer } from "./state.js";

const SVG = "http://www.w3.org/2000/svg";
const STAR = "M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.1 4.7 18l1.1-6L1.4 7.8l6-.8Z";
const ICONS = Object.freeze({
  protein: "M12 3c4 0 7 3.4 7 8.5S16 21 12 21s-7-4.4-7-9.500S8 3 12 3ZM12 7v10M9 10l3 2 3-2",
  fibre: "M12 21V8M12 12c-4 0-6-2-6-6 4 0 6 2 6 6ZM12 16c4 0 6-2 6-6-4 0-6 2-6 6Z",
  micronutrients: "M10 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM19 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM20 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM8.500 17a1.500 1.500 0 1 1-3 0 1.500 1.500 0 0 1 3 0Z",
  energy: "M13 3 6 14h5l-1 7 8-12h-6l1-6Z",
});
/** Components with stars. */
const SCORED = Object.freeze(Object.values(SCORING.ratings).flatMap((rating) => rating.components));

function svg(className, viewBox, paths) {
  const element = document.createElementNS(SVG, "svg");
  element.setAttribute("viewBox", viewBox);
  element.setAttribute("class", className);
  element.setAttribute("aria-hidden", "true");
  for (const [d, pathClass] of paths) {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", d);
    if (pathClass) path.setAttribute("class", pathClass);
    element.append(path);
  }
  return element;
}

/** Decimals that keep small amounts readable: 0.04, 6.4, 120. */
const decimalsFor = (amount) => (amount >= 100 ? 0 : amount >= 1 || amount === 0 ? 1 : 2);

const grams = (score, context) => context.number(score.portion, score.portion % 1 ? 1 : 0);

const percentText = (percent, context) => context.t("rating.percent", { percent: context.number(percent, percent > 0 && percent < 1 ? 1 : 0) });

const starsText = (context, stars) => context.t("rating.of", { stars: context.number(stars, stars % 1 ? 1 : 0) });

/** Star drawing; decorative, because the number is always written next to it. */
function starRow(stars) {
  return h(
    "span",
    { class: "stars", "aria-hidden": "true" },
    Array.from({ length: SCORING.maxStars }, (_, index) => {
      const fill = stars - index;
      const paths = [[STAR, "star-off"]];
      if (fill >= 1) paths.push([STAR, "star-on"]);
      else if (fill > 0) paths.push([STAR, "star-on star-half"]);
      return svg("star", "0 0 20 20", paths);
    }),
  );
}

const starsWord = (context) => h("span", { class: "visually-hidden" }, ` ${context.t("rating.starsWord")}`);

function photo(crop, context, { eager = false } = {}) {
  const { image } = crop;
  return h("img", {
    class: "photo",
    src: new URL(image.file, EXPLORER_URL).href,
    alt: context.text(image.alt),
    width: image.width,
    height: image.height,
    loading: eager ? "eager" : "lazy",
    decoding: "async",
  });
}

function photoCredit(crop, { t, text }) {
  const { credit } = crop.image;
  const licence = text(credit.licence);
  return h(
    "p",
    { class: "credit" },
    t("photo.caption", { author: credit.author }),
    credit.licence_url ? h("a", { href: credit.licence_url, rel: "license noopener" }, licence) : licence,
    " · ",
    h("a", { href: credit.source_url, rel: "noopener" }, "Wikimedia Commons"),
  );
}

function overallBlock(score, context) {
  const { t } = context;
  if (score.overall === null) {
    const missing = Object.keys(score.ratings).filter((id) => score.ratings[id] === null);
    return h(
      "div",
      { class: "ticket ticket--none" },
      h("strong", {}, t("notEnough")),
      score.portion === null ? h("span", { class: "ticket__why" }, t("notEnough.portion")) : h("span", { class: "ticket__why" }, t("notEnough.why", { list: context.list(missing.map((id) => t(`rating.${id}`).toLocaleLowerCase(context.locale))) })),
    );
  }
  const [number, ...rest] = starsText(context, score.overall).split(" ");
  return h(
    "div",
    { class: "ticket" },
    h("span", { class: "visually-hidden" }, `${t("rating.overall")}: `),
    h("span", { class: "ticket__score" }, h("strong", {}, number), ` ${rest.join(" ")}`, starsWord(context)),
    starRow(score.overall),
    h("span", { class: "ticket__basis" }, t("rating.basis", { grams: grams(score, context) })),
  );
}

/** Value under a rating: the amount behind the stars, or how many micronutrients are reported. */
function ratingDetail(crop, score, id, context) {
  if (score.portion === null) return null;
  const { components } = SCORING.ratings[id];
  if (components.length > 1) {
    return context.t("rating.micro", { count: components.filter((component) => score.nutrients[component]).length });
  }
  const entry = score.nutrients[components[0]];
  if (entry === null) return null;
  const { unit } = context.components.get(components[0]);
  const value = `${context.number(entry.amount, decimalsFor(entry.amount))} ${unit} · ${percentText(entry.percent, context)}`;
  return isSupplementary(crop, components[0]) ? `${value} · ${context.t("value.otherSource")}` : value;
}

function ratingValue(stars, score, context) {
  if (stars === null) return h("span", { class: "missing" }, context.t(score.portion === null ? "notRated" : "missing"));
  return h("span", { class: "row__score" }, starRow(stars), h("span", { class: "row__number" }, starsText(context, stars), starsWord(context)));
}

/** Energy in one portion with its label; per 100 g when the food has no portion. */
function energyParts(crop, score, context) {
  if (score.energy === null) return { label: context.t("notRated"), value: `${context.number(getValue(crop, "energy"), 0)} kcal/100 g` };
  return { label: context.t(`energy.${score.energy.label}`), value: `${context.number(score.energy.amount, 0)} kcal` };
}

function row(icon, level, label, detail, value) {
  return h(
    "li",
    { class: `row row--${level}` },
    h("span", { class: "row__icon" }, svg("icon", "0 0 24 24", [[ICONS[icon]]])),
    h("span", { class: "row__label" }, h("strong", {}, label), detail ? h("small", {}, detail) : null),
    value,
  );
}

const usedInSmallAmounts = (crop) => SMALL_TYPES.includes(portionType(crop));

function badgeText({ highlight }, context) {
  if (!highlight) return null;
  const { level, component, percent } = highlight;
  return context.t(`badge.${level}`, { nutrient: context.t(`nutrient.${component}`), percent: percentText(percent, context) });
}

/** "45 g, dry grains": the portion and the type of food it is set for. */
function portionText(crop, score, context) {
  if (score.portion === null) return context.t("notEnough.portion");
  return context.t("portion.text", { grams: grams(score, context), type: context.t(`portion.${portionType(crop)}`) });
}

const typeLine = (crop, { t }) => [t(`group.${crop.crop_group}`), t(`region.${crop.region}`), t(`origin.${crop.origin}`)].join(" · ");

/**
 * One card: the quick read (step 1) and three expandable sections (steps 2 to 4).
 *
 * @param {object} crop Crop record.
 * @param {ReturnType<import("./data.js").createContext>} context Language context.
 * @param {{howUrl: string, onCompare: (id: string) => void, onShare: (crop: object) => void}} actions
 * @returns {HTMLElement}
 */
export function foodCard(crop, context, { howUrl, onCompare, onShare }) {
  const { t } = context;
  const score = context.scores.get(crop.id);
  const name = context.name(crop);
  const headingId = `name-${crop.id}`;
  const energy = energyParts(crop, score, context);
  return h(
    "article",
    { class: "card", id: `card-${crop.id}`, "aria-labelledby": headingId },
    h(
      "div",
      { class: "card__face" },
      photo(crop, context),
      h(
        "div",
        { class: "card__head" },
        h("h2", { class: "card__name", id: headingId, tabindex: "-1" }, h("a", { href: foodAddress(crop.id, context.language), dataset: { nav: "" } }, name)),
        h("p", { class: "card__type" }, typeLine(crop, context)),
      ),
      overallBlock(score, context),
      h("p", { class: "card__measured" }, h("strong", {}, t("card.measured")), ` ${context.text(crop.food.description)}`),
      h("p", { class: "card__measured" }, h("strong", {}, t("card.portion")), ` ${portionText(crop, score, context)}`),
      crop.composition.match === "proxy" ? h("p", { class: "card__proxy" }, h("span", { "aria-hidden": "true" }, "⚠ "), t("card.proxy")) : null,
      usedInSmallAmounts(crop) ? h("p", { class: "card__small" }, t("card.smallAmounts")) : null,
      score.highlight ? h("p", { class: `badge badge--${score.highlight.level}` }, badgeText(score, context)) : null,
      h(
        "ul",
        { class: "rows", role: "list" },
        Object.keys(SCORING.ratings).map((id) =>
          row(id, Math.floor(score.shown[id] ?? 0), t(`rating.${id}`), ratingDetail(crop, score, id, context), ratingValue(score.shown[id], score, context)),
        ),
        row(
          "energy",
          "energy",
          t("energy"),
          null,
          h("span", { class: "row__score" }, h("strong", {}, energy.label), h("span", { class: "row__number" }, energy.value)),
        ),
      ),
      h("p", { class: "card__relative" }, t("card.relative"), " ", h("a", { href: howUrl }, t("nav.how"))),
      h(
        "div",
        { class: "card__actions" },
        h("button", { type: "button", class: "button", dataset: { compare: crop.id }, "aria-pressed": "false", "aria-label": t("card.compareName", { name }), onclick: () => onCompare(crop.id) }, t("card.compare")),
        h("button", { type: "button", class: "button", "aria-label": t("card.shareName", { name }), onclick: () => onShare(crop) }, t("card.share")),
      ),
    ),
    h("div", { class: "card__steps" }, numbersSection(crop, score, context), moreSection(crop, context), referencesSection(crop, context)),
    photoCredit(crop, context),
  );
}

function valueCell(value, decimals, unit, context) {
  return value === null ? h("td", { class: "missing" }, context.t("missing")) : h("td", {}, `${context.number(value, decimals)} ${unit}`);
}

/** Table cell of a component; says so when the value comes from a second source. */
function componentCell(crop, id, context) {
  const { decimals, unit } = context.components.get(id);
  const cell = valueCell(getValue(crop, id), decimals, unit, context);
  if (isSupplementary(crop, id)) cell.append(" ", h("small", {}, context.t("value.otherSource")));
  return cell;
}

/** Table cell of the amount in one portion, with its share of the daily amount. */
function portionCell(id, score, context) {
  const entry = id === "energy" ? score.energy : score.nutrients[id];
  if (!entry) return h("td", {}, "–");
  const amount = `${context.number(entry.amount, id === "energy" ? 0 : decimalsFor(entry.amount))} ${context.components.get(id).unit}`;
  return h("td", {}, amount, entry.percent === undefined ? null : [" ", h("small", {}, percentText(entry.percent, context))]);
}

/** Citation and record of a source, with the record name in the page language where possible. */
function sourceLine(sourceId, record, crop, context) {
  const source = context.sources.get(sourceId);
  const sameLanguage = (source.language ?? DATA_LANGUAGE) === context.language;
  return [citation(source.id, crop.id, context), `, ${sameLanguage ? record : recordIdentifier(record)}`];
}

/** Step 2: values, food state, source record, verification and warnings. */
function numbersSection(crop, score, context) {
  const { t, components } = context;
  const { composition, food } = crop;
  const scoredRows = ["energy", ...SCORED].map((id) => {
    return h(
      "tr",
      {},
      h("th", { scope: "row" }, context.label(id)),
      componentCell(crop, id, context),
      portionCell(id, score, context),
      h("td", { class: "values__stars" }, score.nutrients[id] ? starsText(context, score.nutrients[id].stars) : "–"),
    );
  });
  const others = detailComponents([...components.keys()].filter((id) => id !== "energy" && !SCORED.includes(id)), crop);
  const entries = Object.entries(composition.values);
  const byLevel = Object.entries(context.dataset.metadata.verification_levels)
    .map(([level, text]) => ({ text: context.text(text), count: entries.filter(([, entry]) => entry.verification === level).length }))
    .filter(({ count }) => count > 0);

  const energyCheck = qualityChecks(crop).find((check) => check.id === "energy" && check.status === "warn");
  const warnings = [
    ...crop.flags.map((flag) => context.text(flag.text)),
    energyCheck
      ? t("numbers.energy", {
          // Difference relative to the recalculated value, so that "lower than" reads correctly.
          percent: context.number(Math.abs(energyCheck.details.reported / energyCheck.details.calculated - 1) * 100, 0),
          direction: t(energyCheck.details.reported < energyCheck.details.calculated ? "direction.lower" : "direction.higher"),
        })
      : null,
    ...entries.filter(([, entry]) => entry.note).map(([id, entry]) => `${context.label(id)}: ${context.text(entry.note)}`),
  ].filter(Boolean);

  const term = (key, value) => [h("dt", {}, t(key)), h("dd", {}, value)];
  return h(
    "details",
    { class: "step" },
    h("summary", {}, t("step.numbers")),
    h(
      "table",
      { class: "values" },
      h("caption", {}, t("numbers.scored")),
      h("thead", {}, h("tr", {}, h("th", { scope: "col" }, t("numbers.nutrient")), h("th", { scope: "col" }, "100 g"), h("th", { scope: "col" }, score.portion === null ? t("numbers.portion") : `${grams(score, context)} g`), h("th", { scope: "col" }, t("numbers.stars")))),
      h("tbody", {}, scoredRows),
    ),
    warnings.length > 0 ? h("div", { class: "warning" }, h("h3", {}, t("numbers.warning")), h("ul", {}, warnings.map((text) => h("li", {}, text)))) : null,
    h(
      "dl",
      { class: "facts" },
      term("numbers.state", t(`condition.${food.condition}`)),
      term("numbers.food", context.text(food.description)),
      food.note ? term("numbers.good", context.text(food.note)) : null,
      term("numbers.source", sourceLine(composition.source, composition.source_record, crop, context)),
      entries
        .filter(([id]) => isSupplementary(crop, id))
        .map(([id, entry]) => [
          h("dt", {}, t("numbers.otherSource", { component: context.label(id) })),
          h("dd", {}, sourceLine(entry.source, entry.source_record, crop, context)),
        ]),
      term("numbers.match", t(`match.${composition.match}`)),
      term("numbers.checked", byLevel.map(({ text, count }) => h("p", {}, t("numbers.checkedCount", { count, total: entries.length, text })))),
    ),
    h(
      "table",
      { class: "values" },
      h("caption", {}, t("numbers.other")),
      h(
        "tbody",
        {},
        others.map((id) => h("tr", {}, h("th", { scope: "row" }, context.label(id)), componentCell(crop, id, context))),
      ),
    ),
  );
}

function citation(sourceId, scope, { sources, years, terms }) {
  return citationAnchor(scope, sourceId, inTextCitation(sources.get(sourceId), years.get(sourceId), terms));
}

/** Step 3: notes with short citations. */
function moreSection(crop, context) {
  const { t } = context;
  const { shown, hidden } = cardNotes(crop);
  const explorer = new URL(EXPLORER_URL);
  explorer.search = new URLSearchParams({ q: scientificName(crop), lang: context.language });
  return h(
    "details",
    { class: "step" },
    h("summary", {}, t("step.more")),
    shown.length === 0 ? h("p", {}, t("more.none")) : null,
    NOTE_KINDS.map((kind) => {
      const notes = shown.filter((note) => note.kind === kind);
      if (notes.length === 0) return null;
      return [
        h("h3", {}, t(`more.${kind}`)),
        h(
          "ul",
          { class: "notes" },
          notes.map((note) =>
            h(
              "li",
              {},
              context.text(note.text),
              " ",
              note.refs.length === 0
                ? t("citation.needed")
                : ["(", note.refs.flatMap((id, index) => [index > 0 ? "; " : null, citation(id, crop.id, context)]), ")"],
              note.refs.length > 0 && !note.checked ? ` [${t("note.unchecked")}]` : null,
            ),
          ),
        ),
      ];
    }),
    h(
      "p",
      { class: "step__foot" },
      hidden > 0 ? `${t(hidden === 1 ? "more.hiddenOne" : "more.hidden", { count: hidden })} ` : null,
      h("a", { href: explorer.href }, t("more.explorer")),
    ),
  );
}

/** Step 4: full references of what the card shows. */
function referencesSection(crop, context) {
  const ids = cropSourceIds({ ...crop, notes: cardNotes(crop).shown });
  const sources = sortReferences(ids.map((id) => context.sources.get(id)).filter((source) => source && source.type !== "internal"));
  const options = { terms: context.terms, translate: context.text };
  const details = referenceDetails(
    crop.id,
    context.t("step.references", { count: sources.length }),
    sources.map((source) => ({ id: source.id, segments: referenceSegments(source, context.years.get(source.id), options) })),
  );
  details.classList.add("step");
  return details;
}

/**
 * Two foods side by side, with a warning when their food states differ.
 *
 * @param {[object, object]} crops Crop records.
 * @param {ReturnType<import("./data.js").createContext>} context Language context.
 * @param {{howUrl: string}} options
 * @returns {Node[]}
 */
export function comparison(crops, context, { howUrl }) {
  const { t } = context;
  const scores = crops.map((crop) => context.scores.get(crop.id));
  const state = (crop) => t(`condition.${crop.food.condition}`).toLocaleLowerCase(context.locale);
  const line = (label, cells) => h("tr", {}, h("th", { scope: "row" }, label), cells.map((cell) => h("td", {}, cell)));
  const [first, second] = crops;
  return [
    statesDiffer(first, second)
      ? h(
          "div",
          { class: "warning", role: "note" },
          h("h3", {}, h("span", { "aria-hidden": "true" }, "⚠ "), t("compare.warnTitle")),
          h("p", {}, t("compare.warn", { first: context.name(first), firstState: state(first), second: context.name(second), secondState: state(second) })),
        )
      : null,
    h(
      "table",
      { class: "compare" },
      h("caption", { class: "visually-hidden" }, t("compare.caption")),
      h(
        "thead",
        {},
        h(
          "tr",
          {},
          h("th", { scope: "col" }, h("span", { class: "visually-hidden" }, t("compare.what"))),
          crops.map((crop) =>
            h("th", { scope: "col" }, photo(crop, context, { eager: true }), h("a", { href: foodAddress(crop.id, context.language), dataset: { nav: "" } }, context.name(crop))),
          ),
        ),
      ),
      h(
        "tbody",
        {},
        line(t("numbers.state"), crops.map((crop) => [h("strong", {}, t(`condition.${crop.food.condition}`)), h("small", {}, context.text(crop.food.description)), usedInSmallAmounts(crop) ? h("small", { class: "small-amounts" }, t("card.smallAmounts")) : null])),
        line(t("numbers.portion"), crops.map((crop, index) => portionText(crop, scores[index], context))),
        line(
          t("rating.overall"),
          scores.map((score) => (score.overall === null ? h("span", { class: "missing" }, t("notEnough")) : ratingValue(score.overall, score, context))),
        ),
        Object.keys(SCORING.ratings).map((id) =>
          line(t(`rating.${id}`), crops.map((crop, index) => [ratingValue(scores[index].shown[id], scores[index], context), h("small", {}, ratingDetail(crop, scores[index], id, context))])),
        ),
        line(
          t("energy"),
          crops.map((crop, index) => {
            const energy = energyParts(crop, scores[index], context);
            return [h("strong", {}, energy.label), h("small", {}, energy.value)];
          }),
        ),
        line(t("compare.best"), crops.map((crop, index) => badgeText(scores[index], context))),
        line(t("numbers.match"), crops.map((crop) => t(`match.${crop.composition.match}`))),
        line(t("photo.label"), crops.map((crop) => photoCredit(crop, context))),
      ),
    ),
    h("p", { class: "card__relative" }, t("compare.relative"), " ", h("a", { href: howUrl }, t("nav.how"))),
  ].filter(Boolean);
}
