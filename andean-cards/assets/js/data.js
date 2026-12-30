/**
 * Loading and language handling shared by the cards and the scoring page.
 *
 * @module data
 */
import { LANGUAGE_STORAGE_KEY } from "../../../andean-crops/assets/js/app.js";
import { cropSourceIds, yearLabels } from "../../../andean-crops/assets/js/citations.js";
import { DATA_LANGUAGE, LANGUAGES, hasMessage, localeFor, resolveLanguage } from "../../../andean-crops/assets/js/i18n.js";
import { formatNumber } from "../../../andean-crops/assets/js/nutrition.js";
import { createCardTranslator } from "./messages.js";
import { scoreCrops } from "./scoring.js";

/** Folder of the explorer, whose dataset and photos the cards read. */
export const EXPLORER_URL = new URL("../../../andean-crops/", import.meta.url);

async function loadJson(path) {
  const response = await fetch(new URL(path, EXPLORER_URL), { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

/**
 * Dataset, translations and scores. A missing translation file falls back to English text.
 *
 * @returns {Promise<{dataset: object, translations: Record<string, object>, scores: Map<string, object>}>}
 */
export async function loadData() {
  const others = LANGUAGES.filter((language) => language !== DATA_LANGUAGE);
  const [dataset, ...catalogues] = await Promise.all([
    loadJson("data/andean-crops.json"),
    ...others.map((language) =>
      loadJson(`data/translations/${language}.json`).catch((error) => {
        console.warn(`Dataset text in "${language}" is unavailable; showing English.`, error);
        return { strings: {} };
      }),
    ),
  ]);
  const translations = Object.fromEntries(others.map((language, index) => [language, catalogues[index].strings]));
  return { dataset, translations, scores: scoreCrops(dataset.crops) };
}

/** Language from the address, the choice stored by the explorer, or the browser. */
export function initialLanguage() {
  let stored = null;
  try {
    stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch {
    // Storage is blocked: use the address or the browser's languages.
  }
  return resolveLanguage({
    requested: new URLSearchParams(window.location.search).get("lang"),
    stored,
    preferred: navigator.languages ?? [navigator.language],
  });
}

/** Remember the language for the cards and the explorer. */
export function storeLanguage(language) {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Storage is blocked: the choice still applies to this page and its links.
  }
}

/**
 * Everything needed to write a card in one language.
 *
 * @param {Awaited<ReturnType<typeof loadData>>} data Loaded data.
 * @param {string} language "en" or "es".
 */
export function createContext({ dataset, translations, scores }, language) {
  const t = createCardTranslator(language);
  const locale = localeFor(language);
  const sources = new Map(dataset.sources.map((source) => [source.id, source]));
  const components = new Map(dataset.components.map((component) => [component.id, component]));
  const strings = translations[language] ?? {};
  const terms = {
    and: t("ref.and"),
    availableAt: t("ref.availableAt"),
    article: t("ref.article"),
    noDate: t("ref.noDate"),
  };
  // The same works as in the explorer, so that "2012a" means the same on both pages.
  const cited = new Set([
    ...dataset.metadata.methods.flatMap((method) => method.refs),
    ...dataset.crops.flatMap(cropSourceIds),
  ]);
  const citable = [...cited].map((id) => sources.get(id)).filter((source) => source && source.type !== "internal");
  return {
    dataset,
    scores,
    language,
    locale,
    t,
    terms,
    sources,
    components,
    years: yearLabels(citable, terms),
    text: (value) => strings[value] ?? value,
    name: (crop) => (language === "es" && crop.names.es ? crop.names.es : crop.names.common),
    label: (id) => (hasMessage(language, `component.${id}`) ? t(`component.${id}`) : components.get(id).label),
    number: (value, decimals) => formatNumber(value, decimals, locale),
    list: (items) => new Intl.ListFormat(locale, { type: "conjunction" }).format(items),
  };
}

/** Translate the static markup and the document language. */
export function translatePage(t, locale, language) {
  document.documentElement.lang = locale;
  for (const element of document.querySelectorAll("[data-t]")) element.textContent = t(element.dataset.t);
  for (const element of document.querySelectorAll("[data-t-label]")) element.setAttribute("aria-label", t(element.dataset.tLabel));
  for (const element of document.querySelectorAll("[data-t-placeholder]")) element.placeholder = t(element.dataset.tPlaceholder);
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  }
  for (const link of document.querySelectorAll("a[data-keep-lang]")) {
    const url = new URL(link.href);
    url.searchParams.set("lang", language);
    link.href = url.href;
  }
}
