/**
 * Star ratings, relative to the crops in the dataset. Pure functions; no DOM.
 * The rules are in scoring-config.js. These are not health ratings.
 *
 * @module scoring
 */
import { expressValue, getValue } from "../../../andean-crops/assets/js/nutrition.js";
import { SCORING } from "./scoring-config.js";

/** Share of the values strictly below `value`, so tied values always get the same share. */
function shareBelow(value, values) {
  return values.filter((other) => other < value).length / values.length;
}

/** One of `count` equal-sized bands, 0-based; ties share the lower band. */
function band(value, values, count) {
  const below = values.filter((other) => other < value).length;
  return Math.min(count - 1, Math.floor((below * count) / values.length));
}

const mean = (numbers) => numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

/** Round to the nearest step; midpoints round up. The epsilon absorbs floating-point error. */
export function roundToStep(value, step) {
  return Math.floor(value / step + 0.5 + 1e-9) * step;
}

/**
 * @typedef {object} CropScore
 * @property {Record<string, {value: number, stars: number, share: number}|null>} nutrients
 *   Per component: value on the basis, stars, and share of the group ranked below. Null if not reported.
 * @property {Record<string, number|null>} ratings Protein, fibre and micronutrients; null if there is not enough data.
 * @property {Record<string, number|null>} shown The ratings as displayed, to the nearest half star.
 * @property {number|null} overall Overall stars; null if any rating is missing.
 * @property {"low"|"medium"|"high"|null} energy Energy label within the food-condition pool.
 * @property {{component: string, level: "veryHigh"|"high"|"best", stars: number, share: number}|null} highlight
 *   Best-ranked nutrient; shown even when there is no overall score.
 */

/** Group of foods that a crop is ranked with ("moist" or "dry"), or undefined for an unknown condition. */
export const poolOf = (crop, config = SCORING) =>
  Object.keys(config.pools).find((id) => config.pools[id].includes(crop.food.condition));

/**
 * Score every crop against the others in its group.
 *
 * @param {object[]} crops All crop records (never a filtered list: scores are relative to the whole dataset).
 * @param {{config?: typeof SCORING}} [options] Scoring rules.
 * @returns {Map<string, CropScore>} By crop id.
 */
export function scoreCrops(crops, { config = SCORING } = {}) {
  const components = Object.values(config.ratings).flatMap((rating) => rating.components);
  const populations = Object.fromEntries(
    Object.keys(config.pools).map((pool) => {
      const members = crops.filter((crop) => poolOf(crop, config) === pool);
      const reported = (read) => members.map(read).filter((value) => value !== null);
      return [
        pool,
        {
          energy: reported((crop) => getValue(crop, "energy")),
          nutrients: Object.fromEntries(
            components.map((id) => [id, reported((crop) => expressValue(crop, id, config.basis))]),
          ),
        },
      ];
    }),
  );
  return new Map(crops.map((crop) => [crop.id, scoreCrop(crop, populations[poolOf(crop, config)], components, config)]));
}

/** Score one crop against the values of its group. */
function scoreCrop(crop, population, components, config) {
  if (!population) throw new RangeError(`No group for food condition "${crop.food.condition}" (${crop.id}).`);
  const nutrients = Object.fromEntries(
    components.map((id) => {
      const value = expressValue(crop, id, config.basis);
      if (value === null) return [id, null];
      const values = population.nutrients[id];
      return [id, { value, stars: band(value, values, config.maxStars) + 1, share: shareBelow(value, values) }];
    }),
  );
  const ratings = Object.fromEntries(
    Object.entries(config.ratings).map(([id, rule]) => {
      const stars = rule.components.map((component) => nutrients[component]?.stars).filter((n) => n !== undefined);
      return [id, stars.length >= rule.minimum ? mean(stars) : null];
    }),
  );
  const parts = Object.values(ratings);
  const energy = getValue(crop, "energy");
  const { labels } = config.energy;
  return {
    nutrients,
    ratings,
    shown: Object.fromEntries(
      Object.entries(ratings).map(([id, stars]) => [id, stars === null ? null : roundToStep(stars, config.overallStep)]),
    ),
    overall: parts.includes(null) ? null : roundToStep(mean(parts), config.overallStep),
    energy: energy === null ? null : labels[band(energy, population.energy, labels.length)],
    highlight: highlight(nutrients, config),
  };
}

/** Best-ranked nutrient above zero; an exact tie goes to the one listed first in the config. */
function highlight(nutrients, config) {
  const [best] = Object.entries(nutrients)
    .filter(([, entry]) => entry !== null && entry.value > 0)
    .map(([component, { stars, share }]) => ({ component, stars, share }))
    .sort((a, b) => b.share - a.share);
  if (!best) return null;
  const { veryHigh, high } = config.highlight;
  return { ...best, level: best.stars >= veryHigh ? "veryHigh" : best.stars >= high ? "high" : "best" };
}
