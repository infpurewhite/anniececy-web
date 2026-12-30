/**
 * Page controller: browsing, one card, and comparison, each with its own address.
 *
 * @module main
 */
import { CROP_GROUPS, ORIGINS, REGIONS, filterCrops } from "../../../andean-crops/assets/js/catalogue.js";
import { h } from "../../../andean-crops/assets/js/dom.js";
import { comparison, foodCard } from "./card.js";
import { createContext, initialLanguage, loadData, storeLanguage, translatePage } from "./data.js";
import { createCardTranslator } from "./messages.js";
import { localeFor } from "../../../andean-crops/assets/js/i18n.js";
import { ALL_FOODS, DEFAULT_BROWSE, SORTS, browseAddress, compareAddress, foodAddress, groupsDiffer, parseAddress, selectCrops } from "./state.js";

const $ = (id) => document.getElementById(id);
const FILTERS = Object.freeze({
  group: ["all", ...CROP_GROUPS],
  region: ["all", ...REGIONS],
  origin: ["all", ...ORIGINS],
  sort: SORTS,
});

class CardPage {
  constructor(data, language) {
    this.data = data;
    this.crops = new Map(data.dataset.crops.map((crop) => [crop.id, crop]));
    this.address = parseAddress(new URLSearchParams(window.location.search));
    this.browse = this.address.browse;
    this.picked = this.address.compare.filter((id) => this.crops.has(id));
    this.useLanguage(language);
  }

  useLanguage(language) {
    this.context = createContext(this.data, language);
    /** Cards are built once per language, so sections stay open while filtering. */
    this.cards = new Map();
    this.howUrl = `how-we-score.html?lang=${language}`;
  }

  start() {
    this.bind();
    this.render();
  }

  bind() {
    $("controls").addEventListener("submit", (event) => event.preventDefault());
    $("search").addEventListener("input", () => this.setBrowse({ query: $("search").value }));
    for (const key of Object.keys(FILTERS)) $(key).addEventListener("change", () => this.setBrowse({ [key]: $(key).value }));
    $("preset-all").addEventListener("click", () => this.setBrowse(ALL_FOODS));
    $("preset-native").addEventListener("click", () => this.setBrowse({ ...DEFAULT_BROWSE, sort: this.browse.sort }));
    for (const button of document.querySelectorAll("[data-lang]")) {
      button.addEventListener("click", () => this.setLanguage(button.dataset.lang));
    }
    document.addEventListener("click", (event) => {
      const link = event.target.closest?.("a[data-nav]");
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      this.go(link.getAttribute("href"));
    });
    window.addEventListener("popstate", () => {
      // Following a citation changes only the fragment; the view stays as it is.
      if (window.location.search !== this.search) this.readAddress();
    });
  }

  /** Open an address inside the page and move focus to the new view. */
  go(address) {
    window.history.pushState(null, "", address);
    this.readAddress();
  }

  readAddress() {
    this.address = parseAddress(new URLSearchParams(window.location.search));
    if (this.address.view === "browse") this.browse = this.address.browse;
    if (this.address.view === "compare") this.picked = this.address.compare.filter((id) => this.crops.has(id));
    this.render();
    window.scrollTo(0, 0);
    const target = { food: `name-${this.address.food}`, compare: "compare-title", browse: "page-title" }[this.address.view];
    ($(target) ?? $("page-title")).focus({ preventScroll: true });
  }

  setBrowse(patch) {
    this.browse = { ...this.browse, ...patch };
    window.history.replaceState(null, "", browseAddress(this.browse, this.context.language));
    this.renderBrowse();
  }

  setLanguage(language) {
    if (language === this.context.language) return;
    storeLanguage(language);
    this.useLanguage(language);
    const url = new URL(window.location.href);
    url.searchParams.set("lang", language);
    window.history.replaceState(null, "", url.search.replaceAll("%2C", ","));
    this.render();
  }

  card(id) {
    if (!this.cards.has(id)) {
      this.cards.set(
        id,
        foodCard(this.crops.get(id), this.context, {
          howUrl: this.howUrl,
          onCompare: (picked) => this.toggleCompare(picked),
          onShare: (crop) => this.share(crop),
        }),
      );
    }
    return this.cards.get(id);
  }

  render() {
    const { t, locale, language, dataset } = this.context;
    const { view, food } = this.address;
    translatePage(t, locale, language);
    const { version, date } = dataset.metadata;
    $("footer-data").textContent = t("footer.data", { version, date });
    for (const key of Object.keys(FILTERS)) {
      $(key).replaceChildren(...FILTERS[key].map((value) => h("option", { value }, t(`${key}.${value}`))));
    }
    $("browse").hidden = view !== "browse";
    $("detail").hidden = view === "browse";
    const crop = this.crops.get(food);
    const heading = view === "compare" ? t("compare.title") : view === "food" && crop ? this.context.name(crop) : null;
    document.title = heading ? `${heading} · ${t("title")}` : t("title");
    if (view === "browse") this.renderBrowse();
    else this.renderDetail(crop);
    this.renderPicked();
  }

  renderBrowse() {
    this.search = window.location.search;
    const { t, scores, name, locale, text } = this.context;
    const all = this.data.dataset.crops;
    const found = selectCrops(all, this.browse, { scores, name, locale, translate: text });
    if ($("search").value !== this.browse.query) $("search").value = this.browse.query;
    for (const key of Object.keys(FILTERS)) $(key).value = this.browse[key];

    const isPreset = (preset) => Object.keys(ALL_FOODS).every((key) => this.browse[key] === preset[key]);
    $("preset-all").textContent = t("preset.all", { total: all.length });
    $("preset-all").hidden = isPreset(ALL_FOODS);
    $("preset-native").hidden = isPreset(DEFAULT_BROWSE);

    const unscored = found.filter((crop) => scores.get(crop.id).overall === null).length;
    const key = found.length === 0 ? "status.none" : isPreset(DEFAULT_BROWSE) ? "status.native" : "status.some";
    $("status").textContent = t(key, { count: found.length, total: all.length, unscored });

    const byStars = !["name", "energy"].includes(this.browse.sort);
    $("group-note").hidden = !(byStars && found.some((crop) => groupsDiffer(crop, found[0])));

    // The page opens filtered, so a search says when other foods match too.
    const everywhere = this.browse.query ? filterCrops(all, { query: this.browse.query }, { translate: text }).length : 0;
    $("search-all").replaceChildren(
      ...(everywhere > found.length
        ? [h("button", { type: "button", class: "button button--strong", onclick: () => {
            this.setBrowse({ ...ALL_FOODS, query: this.browse.query });
            $("search").focus();
          } }, t("status.searchAll", { count: everywhere }))]
        : []),
    );
    $("cards").replaceChildren(...found.map((crop) => this.card(crop.id)));
    this.markPicked();
  }

  renderDetail(crop) {
    this.search = window.location.search;
    const { t, language } = this.context;
    const back = h("p", {}, h("a", { class: "back", href: browseAddress(this.browse, language), dataset: { nav: "" } }, "← ", t("nav.cards")));
    let content;
    if (this.address.view === "food") {
      content = crop ? [h("div", { class: "single" }, this.card(crop.id))] : [h("p", {}, t("single.missing"))];
    } else {
      const pair = this.address.compare.map((id) => this.crops.get(id)).filter(Boolean);
      content = [
        h("h2", { id: "compare-title", tabindex: "-1" }, t("compare.title")),
        ...(pair.length === 2 ? comparison(pair, this.context, { howUrl: this.howUrl }) : [h("p", {}, t("compare.needTwo"))]),
      ];
    }
    $("detail").replaceChildren(back, ...content);
    this.markPicked();
  }

  toggleCompare(id) {
    if (this.picked.includes(id)) this.picked = this.picked.filter((other) => other !== id);
    else if (this.picked.length < 2) this.picked = [...this.picked, id];
    else {
      this.announce(this.context.t("compare.full"));
      return;
    }
    this.announce("");
    this.renderPicked();
  }

  markPicked() {
    for (const button of document.querySelectorAll("[data-compare]")) {
      button.setAttribute("aria-pressed", String(this.picked.includes(button.dataset.compare)));
    }
  }

  renderPicked() {
    const { t, name, language } = this.context;
    this.markPicked();
    const bar = $("compare-bar");
    bar.hidden = this.picked.length === 0 || this.address.view === "compare";
    document.documentElement.classList.toggle("has-bar", !bar.hidden);
    $("compare-picks").replaceChildren(
      ...this.picked.map((id) => {
        const label = name(this.crops.get(id));
        return h("li", {}, h("button", { type: "button", class: "pick", "aria-label": t("compare.remove", { name: label }), onclick: () => {
          this.toggleCompare(id);
          (bar.hidden ? document.querySelector(`[data-compare="${id}"]`) : bar.querySelector("button"))?.focus();
        } }, label, h("span", { "aria-hidden": "true" }, " ×")));
      }),
    );
    $("compare-next").replaceChildren(
      this.picked.length === 2
        ? h("a", { class: "button button--strong", href: compareAddress(this.picked, language), dataset: { nav: "" } }, t("compare.go"))
        : h("span", {}, t("compare.pickOne")),
    );
  }

  async share(crop) {
    const { t, name, language } = this.context;
    const url = new URL(foodAddress(crop.id, language), window.location.href).href;
    try {
      if (navigator.share) await navigator.share({ title: `${name(crop)} · ${t("title")}`, url });
      else {
        await navigator.clipboard.writeText(url);
        this.announce(t("share.copied"));
      }
    } catch (error) {
      if (error.name !== "AbortError") this.announce(t("share.manual", { url }));
    }
  }

  /** Short message at the bottom of the screen, also read out by screen readers. */
  announce(message) {
    $("toast").textContent = message;
    window.clearTimeout(this.toastTimer);
    if (message) this.toastTimer = window.setTimeout(() => ($("toast").textContent = ""), 10000);
  }
}

const language = initialLanguage();
translatePage(createCardTranslator(language), localeFor(language), language);
try {
  new CardPage(await loadData(), language).start();
} catch (error) {
  console.error("Failed to start the food cards:", error);
  $("status").textContent = createCardTranslator(language)("load.failed", { message: error.message });
}
