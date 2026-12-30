// Run with: node --test "tests/*.test.mjs"
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { cropSourceIds } from '../andean-crops/assets/js/citations.js';
import { hasMessage } from '../andean-crops/assets/js/i18n.js';
import { isSupplementary } from '../andean-crops/assets/js/nutrition.js';
import { CARD_MESSAGES, createCardTranslator } from '../andean-cards/assets/js/messages.js';
import { portionGrams, scoreCrops } from '../andean-cards/assets/js/scoring.js';
import { PORTIONS, SCORING, SMALL_TYPES, portionType } from '../andean-cards/assets/js/scoring-config.js';
import { ALL_FOODS, DEFAULT_BROWSE, SORTS, browseAddress, cardNotes, compareAddress, foodAddress, parseAddress, selectCrops, statesDiffer } from '../andean-cards/assets/js/state.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const { crops } = JSON.parse(read('andean-crops/data/andean-crops.json'));
const scores = scoreCrops(crops);
const byId = (id) => crops.find((crop) => crop.id === id);
const context = { scores, name: (crop) => crop.names.common, locale: 'en-GB', translate: (text) => text };
const pages = ['andean-cards/index.html', 'andean-cards/how-we-score.html'];
const scripts = readdirSync(new URL('andean-cards/assets/js/', root)).map((name) => `andean-cards/assets/js/${name}`);

test('both languages have the same messages and placeholders', () => {
  const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(Object.keys(CARD_MESSAGES.es).sort(), Object.keys(CARD_MESSAGES.en).sort());
  for (const [key, text] of Object.entries(CARD_MESSAGES.en)) {
    assert.deepEqual(placeholders(CARD_MESSAGES.es[key]), placeholders(text), key);
  }
});

test('every literal message key exists in both languages', () => {
  const keys = [
    ...scripts.flatMap((path) => [...read(path).matchAll(/\b(?:t|paragraph|item|heading|term)\("([a-z][\w.-]+)"/gi)].map((m) => m[1])),
    ...pages.flatMap((path) => [...read(path).matchAll(/data-t(?:-label|-placeholder)?="([^"]+)"/g)].map((m) => m[1])),
    ...SORTS.map((sort) => `sort.${sort}`),
  ];
  assert.ok(keys.length > 50);
  for (const language of ['en', 'es']) {
    for (const key of keys) assert.ok(key in CARD_MESSAGES[language] || hasMessage(language, key), `${language}: ${key}`);
  }
  assert.equal(createCardTranslator('es')('group.fruit'), 'Fruta');
});

test('the page opens on native fruits, and defaults stay out of the address', () => {
  const { view, browse } = parseAddress(new URLSearchParams(''));
  assert.equal(view, 'browse');
  const found = selectCrops(crops, browse, context);
  assert.ok(found.length > 0 && found.every((crop) => crop.crop_group === 'fruit' && crop.origin === 'native'));
  assert.equal(browseAddress(DEFAULT_BROWSE, 'en'), '?lang=en');
  assert.equal(selectCrops(crops, { ...DEFAULT_BROWSE, ...ALL_FOODS }, context).length, crops.length);
});

test('addresses survive a round trip and ignore invalid values', () => {
  const browse = { query: 'papa', group: 'all', region: 'andes', origin: 'unresolved', sort: 'energy' };
  assert.deepEqual(parseAddress(new URLSearchParams(browseAddress(browse, 'es'))).browse, browse);
  assert.equal(parseAddress(new URLSearchParams(foodAddress('camu-camu', 'es'))).food, 'camu-camu');
  assert.deepEqual(parseAddress(new URLSearchParams(compareAddress(['quinoa', 'tarwi'], 'en'))).compare, ['quinoa', 'tarwi']);
  assert.deepEqual(parseAddress(new URLSearchParams('group=x&sort=y')).browse, DEFAULT_BROWSE);
});

test('foods without the chosen rating come last in every order', () => {
  for (const sort of ['overall', 'protein', 'fibre', 'micronutrients']) {
    const values = selectCrops(crops, { ...DEFAULT_BROWSE, ...ALL_FOODS, sort }, context).map((crop) =>
      sort === 'overall' ? scores.get(crop.id).overall : scores.get(crop.id).shown[sort]);
    const gap = values.indexOf(null);
    assert.ok(gap === -1 || values.slice(gap).every((value) => value === null), sort);
    const reported = values.filter((value) => value !== null);
    assert.deepEqual(reported, [...reported].sort((a, b) => b - a), sort);
  }
});

test('comparing foods in different states is detected', () => {
  assert.equal(statesDiffer(byId('quinoa'), byId('tarwi')), true);
  assert.equal(statesDiffer(byId('lucuma'), byId('aguaje')), false);
});

test('cards show no notes about medicine or health, and count what they leave out', () => {
  for (const crop of crops) {
    const { shown, hidden } = cardNotes(crop);
    assert.equal(shown.length + hidden, crop.notes.length);
    for (const { text } of shown) assert.doesNotMatch(text, /medic|remed|health|cure|disease of people|therap|fever|pain\b/i, crop.id);
  }
});

test('the badge names the nutrient with the highest share of its daily amount', () => {
  for (const [id, { highlight, nutrients }] of scores) {
    const percents = Object.values(nutrients).filter(Boolean).map((n) => n.percent);
    if (percents.length === 0) {
      assert.equal(highlight, null, id);
      continue;
    }
    assert.equal(highlight.percent, Math.max(...percents), id);
    assert.equal(highlight.level === 'high', highlight.percent >= SCORING.highlight.high, id);
    assert.equal(highlight.level === 'best', highlight.percent < SCORING.highlight.good, id);
  }
});

test('every food has a portion with a name in both languages, except raw coffee beans', () => {
  for (const crop of crops) {
    const type = portionType(crop);
    if (crop.id === 'coffee') assert.equal(portionGrams(crop), null);
    else assert.ok(portionGrams(crop) > 0 && `portion.${type}` in CARD_MESSAGES.en && `portion.${type}` in CARD_MESSAGES.es, crop.id);
    assert.ok(crop.image.credit.author && crop.image.credit.licence, crop.id);
    assert.ok(existsSync(new URL(`andean-crops/${crop.image.file}`, root)), crop.id);
  }
  const used = new Set(crops.map(portionType));
  for (const type of Object.keys(PORTIONS)) assert.ok(used.has(type), `unused portion: ${type}`);
});

test('local files linked from the card pages exist, and nothing loads from another host', () => {
  for (const path of pages) {
    for (const [, target] of read(path).matchAll(/(?:href|src)="([^"#?]+)[^"]*"/g)) {
      assert.doesNotMatch(target, /^https?:/);
      assert.ok(existsSync(new URL(target, new URL(path, root))), `${path}: ${target}`);
    }
  }
});

test('every crop the dataset describes as used in small amounts has a small portion', () => {
  const described = crops.filter((crop) => /small amounts/i.test(crop.food.note ?? ''));
  assert.ok(described.length > 0);
  for (const crop of described) assert.ok(SMALL_TYPES.includes(portionType(crop)), crop.id);
});

test('a value from a second source counts for the stars and has its own citation on the card', () => {
  const crop = byId('tree-tomato');
  const { source, source_record: record, note } = crop.composition.values.fibre;
  assert.ok(source && source !== crop.composition.source && record && note);
  assert.ok(isSupplementary(crop, 'fibre'));
  assert.ok(cropSourceIds(crop).includes(source));
  assert.notEqual(scores.get('tree-tomato').ratings.fibre, null);
  assert.equal(isSupplementary(crop, 'protein'), false);
});
