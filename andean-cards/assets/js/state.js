/**
 * What the page shows, as pure functions: address state, filtering, sorting
 * and which notes a card may show. No DOM access.
 *
 * @module state
 */
import { CROP_GROUPS, ORIGINS, REGIONS, filterCrops } from "../../../andean-crops/assets/js/catalogue.js";
import { getValue } from "../../../andean-crops/assets/js/nutrition.js";
import { poolOf } from "./scoring.js";

/** The page opens on native fruits. */
export const DEFAULT_BROWSE = Object.freeze({ query: "", group: "fruit", region: "all", origin: "native", sort: "name" });
/** The "show all foods" preset. */
export const ALL_FOODS = Object.freeze({ query: "", group: "all", region: "all", origin: "all" });

export const SORTS = Object.freeze(["name", "overall", "protein", "fibre", "micronutrients", "energy"]);

const PARAMETERS = Object.freeze({ query: "q", group: "group", region: "region", origin: "origin", sort: "sort" });
const VALID = Object.freeze({ group: ["all", ...CROP_GROUPS], region: ["all", ...REGIONS], origin: ["all", ...ORIGINS], sort: SORTS });

/**
 * Read the address: one card (?food=), a comparison (?compare=a,b) or the browsing view.
 *
 * @param {URLSearchParams} params URL parameters.
 * @returns {{view: "food"|"compare"|"browse", food: string|null, compare: string[], browse: typeof DEFAULT_BROWSE}}
 */
export function parseAddress(params) {
  const browse = { ...DEFAULT_BROWSE, query: (params.get("q") ?? "").slice(0, 100) };
  for (const [key, valid] of Object.entries(VALID)) {
    const value = params.get(PARAMETERS[key]);
    if (valid.includes(value)) browse[key] = value;
  }
  const food = params.get("food");
  const compare = params.has("compare") ? [...new Set(params.get("compare").split(",").filter(Boolean))].slice(0, 2) : [];
  return { view: food ? "food" : params.has("compare") ? "compare" : "browse", food, compare, browse };
}

/** Address of the browsing view, without default values. */
export function browseAddress(browse, language) {
  const params = new URLSearchParams();
  for (const [key, name] of Object.entries(PARAMETERS)) {
    if (browse[key] !== DEFAULT_BROWSE[key]) params.set(name, browse[key]);
  }
  params.set("lang", language);
  return `?${params}`;
}

/** Shareable address of one card. */
export const foodAddress = (id, language) => `?${new URLSearchParams({ food: id, lang: language })}`;

/** Shareable address of a comparison. */
export const compareAddress = (ids, language) => `?compare=${ids.map(encodeURIComponent).join(",")}&lang=${language}`;

/**
 * Filter and sort. Foods without the chosen rating always come last, and equal stars are ordered by name.
 *
 * @param {object[]} crops Crop records.
 * @param {typeof DEFAULT_BROWSE} browse Browsing state.
 * @param {{scores: Map<string, object>, name: (crop: object) => string, locale: string, translate: (text: string) => string}} context
 * @returns {object[]}
 */
export function selectCrops(crops, browse, { scores, name, locale, translate }) {
  const byName = (a, b) => name(a).localeCompare(name(b), locale, { sensitivity: "base" });
  const found = filterCrops(crops, browse, { translate });
  if (browse.sort === "name") return found.sort(byName);
  const key = (crop) => {
    if (browse.sort === "energy") {
      const energy = getValue(crop, "energy");
      return energy === null ? null : -energy;
    }
    const score = scores.get(crop.id);
    return browse.sort === "overall" ? score.overall : score.shown[browse.sort];
  };
  return found.sort((a, b) => {
    const [x, y] = [key(a), key(b)];
    if (x === null || y === null) return (x === null) - (y === null) || byName(a, b);
    return y - x || byName(a, b);
  });
}

/** Whether two foods were measured in different states (dry, dried, fresh or cooked). */
export const statesDiffer = (a, b) => a.food.condition !== b.food.condition;

/** Whether two foods were ranked in different groups, so that their stars mean different things. */
export const groupsDiffer = (a, b) => poolOf(a) !== poolOf(b);

/** Note kinds that cards show, in order: where it grows, use and origin, then processing and safety. */
export const NOTE_KINDS = Object.freeze(["context", "processing", "antinutrient"]);

/** Cards make no medical or health claims, so notes that touch on them stay in the explorer. English source text is tested. */
const MEDICAL = /medicin|remed(?:y|ies)|health|pandemic|\binfusion\b/i;

/**
 * Notes that a card may show.
 *
 * @param {object} crop Crop record.
 * @returns {{shown: object[], hidden: number}}
 */
export function cardNotes(crop) {
  const shown = crop.notes.filter((note) => NOTE_KINDS.includes(note.kind) && !MEDICAL.test(note.text));
  return { shown, hidden: crop.notes.length - shown.length };
}
