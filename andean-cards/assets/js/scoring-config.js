/**
 * Every rule behind the stars, in one place. Change a rule here, not in scoring.js.
 *
 * Portions, daily amounts and the 10 % and 20 % marks come from the United States food labelling rules,
 * 21 CFR 101.9, 101.12 and 101.54, read at ecfr.gov as in force on 28 December 2026.
 *
 * @module scoring-config
 */
export const RULES_URL = "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-101";

/** Grams of the food as described that people usually eat at one time, by type of food (21 CFR 101.12(b)). */
export const PORTIONS = Object.freeze({
  grain: 45,
  oats: 40,
  flour: 30,
  beansDry: 35,
  beansCooked: 90,
  nuts: 30,
  roots: 110,
  fruit: 140,
  ingredientFruit: 50,
  watermelon: 280,
  juice: 240,
  vegetable: 85,
  driedVegetable: 5,
  flavouring: 4,
  spice: 0.5,
});

/** Type of food by crop group. */
const GROUP_TYPES = Object.freeze({
  pseudocereal: "grain",
  cereal: "grain",
  grain_legume: "beansDry",
  oilseed: "nuts",
  root_tuber: "roots",
  fruit: "fruit",
  vegetable: "vegetable",
  cyanobacterium: "driedVegetable",
});

/** Crops whose type is not that of their group. Null: the food is not eaten as described, so it has no portion. */
const CROP_TYPES = Object.freeze({
  oats: "oats",
  "purple-corn": "flour",
  tarwi: "beansCooked",
  peanut: "nuts",
  pea: "vegetable",
  beetroot: "vegetable",
  maca: "flour",
  chuno: "flour",
  avocado: "ingredientFruit",
  lemon: "ingredientFruit",
  lime: "ingredientFruit",
  tamarind: "ingredientFruit",
  watermelon: "watermelon",
  asai: "juice",
  coffee: null,
  "aji-amarillo": "flavouring",
  rocoto: "flavouring",
  cumbaro: "flavouring",
  basil: "flavouring",
  coriander: "flavouring",
  garlic: "flavouring",
  ginger: "flavouring",
  huacatay: "flavouring",
  paico: "flavouring",
  parsley: "flavouring",
  peppermint: "flavouring",
  rosemary: "flavouring",
  spearmint: "flavouring",
  thyme: "flavouring",
  turmeric: "flavouring",
  achiote: "spice",
  anise: "spice",
  cumin: "spice",
  oregano: "spice",
});

/** Types eaten in small amounts; their cards say so. */
export const SMALL_TYPES = Object.freeze(["flavouring", "spice", "driedVegetable"]);

/** Type of food of a crop, or null when it has no portion. */
export const portionType = (crop) => (Object.hasOwn(CROP_TYPES, crop.id) ? CROP_TYPES[crop.id] : GROUP_TYPES[crop.crop_group]);

export const SCORING = Object.freeze({
  /** Daily amounts for people aged 4 and over (21 CFR 101.9(c)), in the unit of each component. */
  daily: Object.freeze({ energy: 2000, protein: 50, fibre: 28, iron: 18, calcium: 1300, zinc: 11, vitamin_c: 90 }),
  /**
   * Percent of the daily amount in one portion needed for 2, 3, 4 and 5 stars. The rules call 10 % a
   * "good source" and 20 % "high" (21 CFR 101.54); the steps at 5 % and 15 % are ours.
   */
  steps: Object.freeze([5, 10, 15, 20]),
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
  /** Energy label, in percent of the daily amount in one portion: below the first is low, from the second is high. */
  energySteps: Object.freeze([5, 20]),
  /** Highlight badge, in percent of the daily amount in one portion. */
  highlight: Object.freeze({ high: 20, good: 10 }),
});
