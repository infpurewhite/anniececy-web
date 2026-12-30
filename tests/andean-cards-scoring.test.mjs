// Run with: node --test "tests/*.test.mjs"
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { portionGrams, roundToStep, scoreCrop, scoreCrops } from '../andean-cards/assets/js/scoring.js';
import { SCORING } from '../andean-cards/assets/js/scoring-config.js';

const { daily } = SCORING;
const crop = (values, { id = 'x', group = 'fruit' } = {}) => ({
  id,
  crop_group: group,
  food: { condition: 'fresh' },
  composition: { values: Object.fromEntries(Object.entries(values).map(([key, value]) => [key, { value }])) },
});
/** Values per 100 g that give `percent` of every daily amount in one portion of fruit (140 g). */
const share = (percent) => Object.fromEntries(Object.entries(daily).map(([id, amount]) => [id, (amount * percent) / 140]));

test('stars change at 5, 10, 15 and 20 percent of the daily amount in one portion', () => {
  const stars = (percent) => scoreCrop(crop(share(percent))).nutrients.fibre.stars;
  assert.deepEqual([0, 4.9, 5, 9.9, 10, 14.9, 15, 19.9, 20, 300].map(stars), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
});

test('quinoa worked by hand: 45 g dry, 14.12 g protein and 7 g fibre per 100 g', () => {
  const { nutrients, ratings, overall } = scoreCrop(crop({ energy: 368, protein: 14.12, fibre: 7, iron: 4.57, calcium: 47, zinc: 3.1 }, { group: 'pseudocereal' }));
  assert.equal(nutrients.protein.amount.toFixed(2), '6.35');
  assert.equal(nutrients.protein.percent.toFixed(1), '12.7');
  assert.deepEqual([ratings.protein, ratings.fibre], [3, 3]);
  assert.deepEqual([nutrients.iron.stars, nutrients.calcium.stars, nutrients.zinc.stars], [3, 1, 3]);
  assert.equal(overall, 3);
});

test('a food keeps its stars whatever other foods are in the dataset', () => {
  const food = crop(share(12));
  assert.deepEqual(scoreCrops([food, crop(share(90), { id: 'y' })]).get('x'), scoreCrops([food]).get('x'));
});

test('a missing value is null, never zero or one star, and removes the overall score', () => {
  const { fibre, ...rest } = share(30);
  const score = scoreCrop(crop(rest));
  assert.equal(score.nutrients.fibre, null);
  assert.equal(score.ratings.fibre, null);
  assert.equal(score.overall, null);
  assert.ok(score.highlight, 'the highlight does not need an overall score');
});

test('a reported zero gets one star but is never the highlight', () => {
  const score = scoreCrop(crop({ ...share(1), vitamin_c: 0 }));
  assert.equal(score.nutrients.vitamin_c.stars, 1);
  assert.notEqual(score.highlight.component, 'vitamin_c');
});

test('micronutrients need three of the four components', () => {
  const { zinc, ...three } = share(30);
  const { iron, ...two } = three;
  assert.equal(scoreCrop(crop(three)).ratings.micronutrients, 5);
  assert.equal(scoreCrop(crop(two)).ratings.micronutrients, null);
});

test('energy is labelled by its share of the daily amount', () => {
  assert.deepEqual([4, 5, 19, 20].map((percent) => scoreCrop(crop(share(percent))).energy.label), ['low', 'medium', 'medium', 'high']);
});

test('a food that is not eaten as described gets no stars at all', () => {
  const score = scoreCrop(crop(share(50), { id: 'coffee', group: 'vegetable' }));
  assert.equal(score.portion, null);
  assert.deepEqual(Object.values(score.ratings), [null, null, null]);
  assert.deepEqual([score.overall, score.energy, score.highlight], [null, null, null]);
});

test('an unknown food group is an error, not a silent gap', () => {
  assert.throws(() => portionGrams(crop({}, { group: 'meat' })), RangeError);
});

test('rounding goes to the nearest half, midpoints up', () => {
  assert.deepEqual([2.24, 2.25, 2.74, 2.75].map((n) => roundToStep(n, 0.5)), [2, 2.5, 2.5, 3]);
});

test('every published crop is scored, with stars within range', () => {
  const { crops } = JSON.parse(readFileSync(new URL('../andean-crops/data/andean-crops.json', import.meta.url)));
  const scores = scoreCrops(crops);
  assert.equal(scores.size, crops.length);
  for (const [id, { ratings, overall }] of scores) {
    assert.equal(overall === null, Object.values(ratings).includes(null), id);
    if (overall !== null) assert.ok(overall >= 1 && overall <= 5 && overall % 0.5 === 0, id);
  }
});
