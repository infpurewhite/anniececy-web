/**
 * "How we score" page. Every number comes from the dataset and the scoring config.
 *
 * @module how
 */
import { h } from "../../../andean-crops/assets/js/dom.js";
import { localeFor } from "../../../andean-crops/assets/js/i18n.js";
import { QC_LIMITS, qualityChecks } from "../../../andean-crops/assets/js/nutrition.js";
import { createContext, initialLanguage, loadData, storeLanguage, translatePage } from "./data.js";
import { createCardTranslator } from "./messages.js";
import { PORTIONS, RULES_URL, SCORING, portionType } from "./scoring-config.js";

function content(context) {
  const { t, scores, number, dataset } = context;
  const { crops } = dataset;
  const unscored = crops.filter((crop) => scores.get(crop.id).overall === null);
  const energyWarnings = crops.filter((crop) => qualityChecks(crop).some((check) => check.id === "energy" && check.status === "warn"));
  const micro = SCORING.ratings.micronutrients;
  const levels = [];
  for (let stars = 1; stars <= SCORING.maxStars; stars += SCORING.overallStep) levels.push(stars);
  const paragraph = (key, vars) => h("p", {}, t(key, vars));
  const item = (key, vars) => h("li", {}, t(key, vars));
  const heading = (key) => h("h2", {}, t(key));
  const line = (label, overall) =>
    h("tr", {}, h("th", { scope: "row" }, label), h("td", {}, crops.filter((crop) => scores.get(crop.id).overall === overall).length));
  const marks = SCORING.highlight;
  const table = (heads, rows, caption = null) =>
    h(
      "table",
      { class: "values distribution" },
      caption ? h("caption", {}, caption) : null,
      h("thead", {}, h("tr", {}, heads.map((text) => h("th", { scope: "col" }, text)))),
      h("tbody", {}, rows.map(([first, ...rest]) => h("tr", {}, h("th", { scope: "row" }, first), rest.map((cell) => h("td", {}, cell))))),
    );
  return [
    h("p", { class: "lede" }, t("how.intro")),
    heading("how.stars.title"),
    paragraph("how.stars.text"),
    table([t("how.stars.percent"), t("numbers.stars")], [0, ...SCORING.steps].map((from, index) => {
      const to = SCORING.steps[index];
      const key = from === 0 ? "how.stars.low" : to === undefined ? "how.stars.top" : "how.stars.range";
      return [t(key, { from, to: to ?? "" }), t("rating.of", { stars: index + 1 })];
    })),
    h("p", {}, t("how.stars.source", marks), " ", h("a", { href: RULES_URL, rel: "noopener" }, t("how.stars.link")), "."),
    heading("how.daily.title"),
    table([t("numbers.nutrient"), t("how.daily.title")], Object.entries(SCORING.daily).map(([id, amount]) => [context.label(id), `${number(amount, 0)} ${context.components.get(id).unit}`])),
    heading("how.portions.title"),
    paragraph("how.portions.text"),
    table(
      [t("how.portions.type"), t("numbers.portion"), t("how.portions.foods")],
      Object.entries(PORTIONS).map(([type, grams]) => [t(`portion.${type}`), `${number(grams, grams % 1 ? 1 : 0)} g`, crops.filter((crop) => portionType(crop) === type).length]),
      t("how.portions.caption"),
    ),
    paragraph("how.portions.close"),
    heading("how.ratings.title"),
    h(
      "ul",
      {},
      item("how.ratings.protein"),
      item("how.ratings.fibre"),
      item("how.ratings.micro", { list: context.list(micro.components.map((id) => t(`nutrient.${id}`))), minimum: micro.minimum, count: micro.components.length }),
      item("how.ratings.vitaminA"),
    ),
    heading("how.overall.title"),
    paragraph("how.overall.text", { unscored: unscored.length, total: crops.length, native: unscored.filter((crop) => crop.origin === "native").length }),
    h(
      "table",
      { class: "values distribution" },
      h("caption", {}, t("how.distribution")),
      h("thead", {}, h("tr", {}, h("th", { scope: "col" }, t("how.distribution.stars")), h("th", { scope: "col" }, t("how.distribution.foods")))),
      h(
        "tbody",
        {},
        levels.map((stars) => line(t("rating.of", { stars: number(stars, stars % 1 ? 1 : 0) }), stars)),
        line(t("notEnough"), null),
      ),
    ),
    heading("how.energy.title"),
    paragraph("how.energy.text", { low: SCORING.energySteps[0], high: SCORING.energySteps[1], daily: number(SCORING.daily.energy, 0) }),
    heading("how.badge.title"),
    paragraph("how.badge.text", marks),
    heading("how.limits.title"),
    h(
      "ul",
      {},
      item("how.limits.water"),
      item("how.limits.missing"),
      item("how.limits.energy", { count: energyWarnings.length, tolerance: QC_LIMITS.energyRelativeTolerance * 100 }),
      item("how.limits.scope"),
      item("how.limits.rules"),
      item("how.limits.one"),
    ),
  ];
}

function show(data, language) {
  const context = createContext(data, language);
  translatePage(context.t, context.locale, language);
  document.title = `${context.t("how.title")} · ${context.t("title")}`;
  document.getElementById("how").replaceChildren(...content(context));
}

const language = initialLanguage();
translatePage(createCardTranslator(language), localeFor(language), language);
try {
  const data = await loadData();
  show(data, language);
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.addEventListener("click", () => {
      storeLanguage(button.dataset.lang);
      window.history.replaceState(null, "", `?lang=${button.dataset.lang}`);
      show(data, button.dataset.lang);
    });
  }
} catch (error) {
  console.error("Failed to load the scoring page:", error);
  document.getElementById("how").textContent = createCardTranslator(language)("load.failed", { message: error.message });
}
