/**
 * Star ratings against fixed daily amounts, for one usual portion. Pure functions; no DOM.
 * No food's stars depend on another food. The rules are in scoring-config.js. These are not health ratings.
 *
 * @module scoring
 */
import { getValue } from "../../../andean-crops/assets/js/nutrition.js";
import { PORTIONS, SCORING, portionType } from "./scoring-config.js";

/** Absorbs floating-point error at the edge of a step. */
const EPSILON = 1e-9;

const mean = (numbers) => numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

/** How many of the ascending `steps` a value reaches. */
const stepsReached = (value, steps) => steps.filter((step) => value + EPSILON >= step).length;

/** Round to the nearest step; midpoints round up. */
export function roundToStep(value, step) {
  return Math.floor(value / step + 0.5 + EPSILON) * step;
}

/** Grams in one portion, or null when the food is not eaten as described. */
export function portionGrams(crop) {
  const type = portionType(crop);
  if (type === null) return null;
  const grams = PORTIONS[type];
  if (grams === undefined) throw new RangeError(`No portion for "${crop.id}" (${crop.crop_group}).`);
  return grams;
}

/**
 * @typedef {object} CropScore
 * @property {number|null} portion Grams in one portion; null if the food is not eaten as described.
 * @property {Record<string, {amount: number, percent: number, stars: number}|null>} nutrients
 *   Per component: amount in one portion, percent of the daily amount, and stars. Null if not reported or no portion.
 * @property {Record<string, number|null>} ratings Protein, fibre and micronutrients; null if there is not enough data.
 * @property {Record<string, number|null>} shown The ratings as displayed, to the nearest half star.
 * @property {number|null} overall Overall stars; null if any rating is missing.
 * @property {{amount: number, label: "low"|"medium"|"high"}|null} energy Energy in one portion.
 * @property {{component: string, level: "high"|"good"|"best", percent: number}|null} highlight
 *   Nutrient with the highest percent; shown even when there is no overall score.
 */

/**
 * Score every crop.
 *
 * @param {object[]} crops Crop records.
 * @returns {Map<string, CropScore>} By crop id.
 */
export const scoreCrops = (crops) => new Map(crops.map((crop) => [crop.id, scoreCrop(crop)]));

/** Score one crop. */
export function scoreCrop(crop) {
  const portion = portionGrams(crop);
  const measure = (id) => {
    const value = getValue(crop, id);
    if (value === null || portion === null) return null;
    const amount = (value * portion) / 100;
    return { amount, percent: (amount / SCORING.daily[id]) * 100 };
  };
  const components = Object.values(SCORING.ratings).flatMap((rating) => rating.components);
  const nutrients = Object.fromEntries(
    components.map((id) => {
      const entry = measure(id);
      return [id, entry && { ...entry, stars: stepsReached(entry.percent, SCORING.steps) + 1 }];
    }),
  );
  const ratings = Object.fromEntries(
    Object.entries(SCORING.ratings).map(([id, rule]) => {
      const stars = rule.components.map((component) => nutrients[component]?.stars).filter((n) => n !== undefined);
      return [id, stars.length >= rule.minimum ? mean(stars) : null];
    }),
  );
  const parts = Object.values(ratings);
  const energy = measure("energy");
  return {
    portion,
    nutrients,
    ratings,
    shown: Object.fromEntries(
      Object.entries(ratings).map(([id, stars]) => [id, stars === null ? null : roundToStep(stars, SCORING.overallStep)]),
    ),
    overall: parts.includes(null) ? null : roundToStep(mean(parts), SCORING.overallStep),
    energy: energy && { amount: energy.amount, label: ["low", "medium", "high"][stepsReached(energy.percent, SCORING.energySteps)] },
    highlight: highlight(nutrients),
  };
}

/** Nutrient with the highest percent above zero; an exact tie goes to the one listed first in the config. */
function highlight(nutrients) {
  const [best] = Object.entries(nutrients)
    .filter(([, entry]) => entry !== null && entry.percent > 0)
    .map(([component, { percent }]) => ({ component, percent }))
    .sort((a, b) => b.percent - a.percent);
  if (!best) return null;
  const reached = (percent) => best.percent + EPSILON >= percent;
  return { ...best, level: reached(SCORING.highlight.high) ? "high" : reached(SCORING.highlight.good) ? "good" : "best" };
}
