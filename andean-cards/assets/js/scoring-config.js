/**
 * Every rule behind the stars, in one place. Change a rule here, not in scoring.js.
 *
 * @module scoring-config
 */
export const SCORING = Object.freeze({
  /** Stars are quintiles of the values per 100 kcal: 1 (lowest fifth) to 5 (highest fifth). */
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
  /** Energy label: thirds of kcal per 100 g within each pool of food conditions. */
  energy: Object.freeze({
    labels: Object.freeze(["low", "medium", "high"]),
    pools: Object.freeze({
      moist: Object.freeze(["fresh", "cooked"]),
      dry: Object.freeze(["dry", "dried"]),
    }),
  }),
  /**
   * Highlight badge. "High" (4 stars) and "very high" (5) are said only of a nutrient that also
   * reaches `guard` stars per 100 g, so that watery foods are not praised for tiny amounts.
   * Other foods get the neutral "best-ranked" wording.
   */
  highlight: Object.freeze({ veryHigh: 5, high: 4, guard: 4 }),
});
