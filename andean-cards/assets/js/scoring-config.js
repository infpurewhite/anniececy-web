/**
 * Every rule behind the stars, in one place. Change a rule here, not in scoring.js.
 *
 * @module scoring-config
 */
import { BASES } from "../../../andean-crops/assets/js/nutrition.js";

export const SCORING = Object.freeze({
  /**
   * Foods are ranked by weight (values per 100 g) and only against foods of the same group, because
   * drying removes water and makes every value per 100 g look higher.
   */
  basis: BASES.AS_DESCRIBED,
  pools: Object.freeze({
    moist: Object.freeze(["fresh", "cooked"]),
    dry: Object.freeze(["dry", "dried"]),
  }),
  /** Stars are quintiles within the group: 1 (lowest fifth) to 5 (highest fifth). */
  maxStars: 5,
  /** Ratings that make up the overall score, in display order; unweighted. */
  ratings: Object.freeze({
    protein: Object.freeze({ components: Object.freeze(["protein"]), minimum: 1 }),
    fibre: Object.freeze({ components: Object.freeze(["fibre"]), minimum: 1 }),
    // Vitamin A is left out: its two units (RE and RAE) are not directly comparable.
    micronutrients: Object.freeze({
      components: Object.freeze(["iron", "calcium", "zinc", "vitamin_c"]),
      minimum: 3,
    }),
  }),
  /** The overall score is rounded to this step; exact midpoints round up. */
  overallStep: 0.5,
  /** Energy label: thirds of kcal per 100 g within the same group. */
  energy: Object.freeze({ labels: Object.freeze(["low", "medium", "high"]) }),
  /** Highlight badge: "high" and "very high" need these stars; below that the wording is neutral. */
  highlight: Object.freeze({ veryHigh: 5, high: 4 }),
});

/**
 * Herbs, spices and seasonings, by crop id. Their stars are for 100 g, far more than people eat, so
 * their cards say so. It does not change the score. The dataset has no field for this.
 */
export const USED_IN_SMALL_AMOUNTS = Object.freeze([
  "achiote", "anise", "basil", "coriander", "cumin", "garlic", "ginger", "huacatay", "oregano",
  "paico", "parsley", "peppermint", "rosemary", "spearmint", "thyme", "turmeric",
]);
