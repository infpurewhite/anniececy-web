// Run with: node --test "tests/*.test.mjs"
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { roundToStep, scoreCrops } from '../andean-cards/assets/js/scoring.js';

const crop = (id, values, { condition = 'fresh', energy = 100 } = {}) => ({
  id,
  food: { condition },
  composition: {
    values: Object.fromEntries(Object.entries({ energy, ...values }).map(([key, value]) => [key, { value }])),
  },
});
const full = (n) => ({ protein: n, fibre: n, iron: n, calcium: n, zinc: n, vitamin_c: n });
const ladder = Array.from({ length: 10 }, (_, i) => crop(`c${i}`, full(i + 1)));

test('quintiles give two crops in ten to each star level', () => {
  const scores = scoreCrops(ladder);
  assert.deepEqual(ladder.map((c) => scores.get(c.id).ratings.protein), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
  assert.equal(scores.get('c9').overall, 5);
});

test('ranks use values by weight, whatever the energy', () => {
  const stars = (energy) => scoreCrops([...ladder, crop('x', full(5), { energy })]).get('x').ratings.protein;
  assert.equal(stars(10), stars(500));
});

test('fresh and dry foods are ranked separately', () => {
  const dry = ladder.map((c, i) => crop(`d${i}`, full((i + 1) * 100), { condition: i % 2 ? 'dry' : 'dried' }));
  const alone = scoreCrops(ladder);
  const together = scoreCrops([...ladder, ...dry]);
  for (const c of ladder) assert.deepEqual(together.get(c.id), alone.get(c.id));
  assert.equal(together.get('d0').overall, 1);
  assert.equal(together.get('d9').overall, 5);
});

test('an unknown food condition is an error, not a silent gap', () => {
  assert.throws(() => scoreCrops([crop('odd', full(1), { condition: 'frozen' })]), RangeError);
});

test('tied values get the same stars', () => {
  const scores = scoreCrops([1, 1, 1, 1, 2].map((n, i) => crop(`t${i}`, full(n))));
  assert.deepEqual([0, 1, 2, 3].map((i) => scores.get(`t${i}`).ratings.fibre), [1, 1, 1, 1]);
});

test('a missing value is null, never zero or one star, and removes the overall score', () => {
  const { fibre, ...rest } = full(9);
  const score = scoreCrops([...ladder, crop('gap', rest)]).get('gap');
  assert.equal(score.nutrients.fibre, null);
  assert.equal(score.ratings.fibre, null);
  assert.equal(score.overall, null);
  assert.ok(score.highlight, 'the highlight does not need an overall score');
});

test('a reported zero is ranked but is never the highlight', () => {
  const score = scoreCrops([...ladder, crop('zero', { ...full(1), vitamin_c: 0 })]).get('zero');
  assert.equal(score.nutrients.vitamin_c.stars, 1);
  assert.notEqual(score.highlight.component, 'vitamin_c');
});

test('micronutrients need three of the four components', () => {
  const { zinc, ...three } = full(9);
  const { iron, ...two } = three;
  const scores = scoreCrops([...ladder, crop('three', three), crop('two', two)]);
  assert.notEqual(scores.get('three').ratings.micronutrients, null);
  assert.equal(scores.get('two').ratings.micronutrients, null);
});

test('energy thirds are taken within each pool of food conditions', () => {
  const make = (condition, energies) =>
    energies.map((energy) => crop(`${condition}${energy}`, full(1), { condition, energy }));
  const scores = scoreCrops([...make('fresh', [10, 50, 90]), ...make('dry', [300, 350, 600])]);
  assert.deepEqual([...scores.values()].map((s) => s.energy), ['low', 'medium', 'high', 'low', 'medium', 'high']);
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
