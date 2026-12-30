/**
 * Star ratings, relative to the crops in the dataset. Pure functions; no DOM.
 * The rules are in scoring-config.js. These are not health ratings.
 *
 * @module scoring
 */
import { BASES, expressValue, getValue } from "../../../andean-crops/assets/js/nutrition.js";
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
 * @property {Record<string, {value: number, stars: number, share: number, tied: number}|null>} nutrients
 *   Per component: value on the basis, stars, share of crops ranked below, and crops with the same value. Null if not reported.
 * @property {Record<string, number|null>} ratings Protein, fibre and micronutrients; null if there is not enough data.
 * @property {number|null} overall Overall stars; null if any rating is missing.
 * @property {"low"|"medium"|"high"|null} energy Energy label within the food-condition pool.
 * @property {{component: string, level: "veryHigh"|"high"|"best", stars: number, share: number}|null} highlight
 *   Best-ranked nutrient; shown even when there is no overall score.
 */

/**
 * Score every crop against all the others.
 *
 * @param {object[]} crops All crop records (never a filtered list: scores are relative to the whole dataset).
 * @param {{basis?: string, config?: typeof SCORING}} [options] Basis for the ranks; per 100 kcal unless stated.
 * @returns {Map<string, CropScore>} By crop id.
 */
export function scoreCrops(crops, { basis = BASES.PER_ENERGY, config = SCORING } = {}) {
  const components = Object.values(config.ratings).flatMap((rating) => rating.components);
  const reported = (read) => crops.map(read).filter((value) => value !== null);
  const populations = Object.fromEntries(
    components.map((id) => [id, reported((crop) => expressValue(crop, id, basis))]),
  );
  const poolOf = (crop) =>
    Object.keys(config.energy.pools).find((id) => config.energy.pools[id].includes(crop.food.condition));
  const energyPools = Object.fromEntries(
    Object.keys(config.energy.pools).map((pool) => [
      pool,
      reported((crop) => (poolOf(crop) === pool ? getValue(crop, "energy") : null)),
    ]),
  );

  return new Map(
    crops.map((crop) => {
      const nutrients = Object.fromEntries(
        components.map((id) => {
          const value = expressValue(crop, id, basis);
          if (value === null) return [id, null];
          const values = populations[id];
          return [
            id,
            {
              value,
              stars: band(value, values, config.maxStars) + 1,
              share: shareBelow(value, values),
              tied: values.filter((other) => other === value).length - 1,
            },
          ];
        }),
      );
      const ratings = Object.fromEntries(
        Object.entries(config.ratings).map(([id, rule]) => {
          const stars = rule.components.map((c) => nutrients[c]?.stars).filter((s) => s !== undefined);
          return [id, stars.length >= rule.minimum ? mean(stars) : null];
        }),
      );
      const parts = Object.values(ratings);
      const energy = getValue(crop, "energy");
      const pool = energyPools[poolOf(crop)];
      return [
        crop.id,
        {
          nutrients,
          ratings,
          overall: parts.includes(null) ? null : roundToStep(mean(parts), config.overallStep),
          energy:
            energy === null || !pool ? null : config.energy.labels[band(energy, pool, config.energy.labels.length)],
          highlight: highlight(nutrients, config),
        },
      ];
    }),
  );
}

/** Best-ranked nutrient above zero; an exact tie goes to the one listed first in the config. */
function highlight(nutrients, config) {
  let best = null;
  for (const [component, entry] of Object.entries(nutrients)) {
    if (entry === null || entry.value === 0) continue;
    if (best === null || entry.share > best.share) best = { component, stars: entry.stars, share: entry.share };
  }
  if (best === null) return null;
  const { veryHigh, high } = config.highlight;
  return { ...best, level: best.stars >= veryHigh ? "veryHigh" : best.stars >= high ? "high" : "best" };
}
