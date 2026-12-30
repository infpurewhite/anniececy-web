/**
 * "How we score" page. Every number comes from the dataset and the scoring config.
 *
 * @module how
 */
import { h } from "../../../andean-crops/assets/js/dom.js";
import { localeFor } from "../../../andean-crops/assets/js/i18n.js";
import { QC_LIMITS, getValue, qualityChecks } from "../../../andean-crops/assets/js/nutrition.js";
import { createContext, initialLanguage, loadData, storeLanguage, translatePage } from "./data.js";
import { createCardTranslator } from "./messages.js";
import { SCORING } from "./scoring-config.js";

function content(context) {
  const { t, scores, number, dataset } = context;
  const { crops } = dataset;
  const unscored = crops.filter((crop) => scores.get(crop.id).overall === null);
  const lightest = crops.reduce((a, b) => (getValue(b, "energy") < getValue(a, "energy") ? b : a));
  const lightEnergy = getValue(lightest, "energy");
  const energyWarnings = crops.filter((crop) => qualityChecks(crop).some((check) => check.id === "energy" && check.status === "warn"));
  const micro = SCORING.ratings.micronutrients;
  const levels = [];
  for (let stars = 1; stars <= SCORING.maxStars; stars += SCORING.overallStep) levels.push(stars);
  const paragraph = (key, vars) => h("p", {}, t(key, vars));
  const item = (key, vars) => h("li", {}, t(key, vars));
  const heading = (key) => h("h2", {}, t(key));
  const line = (label, count) => h("tr", {}, h("th", { scope: "row" }, label), h("td", {}, count));
  return [
    h("p", { class: "lede" }, t("how.intro", { total: crops.length })),
    heading("how.stars.title"),
    paragraph("how.stars.text"),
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
        levels.map((stars) => line(t("rating.of", { stars: number(stars, stars % 1 ? 1 : 0) }), crops.filter((crop) => scores.get(crop.id).overall === stars).length)),
        line(t("notEnough"), unscored.length),
      ),
    ),
    heading("how.energy.title"),
    paragraph("how.energy.text"),
    heading("how.badge.title"),
    paragraph("how.badge.text"),
    heading("how.limits.title"),
    h(
      "ul",
      {},
      item("how.limits.water", { light: context.name(lightest).toLocaleLowerCase(context.locale), lightEnergy: number(lightEnergy, 0), lightAmount: number(10000 / lightEnergy, 0) }),
      item("how.limits.missing"),
      item("how.limits.energy", { count: energyWarnings.length, tolerance: QC_LIMITS.energyRelativeTolerance * 100 }),
      item("how.limits.scope"),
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
