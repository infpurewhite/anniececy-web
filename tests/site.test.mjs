// Run with: node --test "tests/*.test.mjs"
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const html = read('index.html');
const js = read('assets/js/site.js');

test('every translated element has English text, and no English text is unused', () => {
  const used = new Set([...html.matchAll(/data-i18n(?:-label|-alt)?="([^"]+)"/g)].map((m) => m[1]));
  used.add('meta.title').add('meta.description');
  const english = new Set([...js.matchAll(/^ {4}'([^']+)': '/gm)].map((m) => m[1]));
  assert.deepEqual([...used].filter((key) => !english.has(key)), [], 'missing in English');
  assert.deepEqual([...english].filter((key) => !used.has(key)), [], 'not used in index.html');
});

test('local links, images and anchors exist', () => {
  for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(target)) continue;
    if (target.startsWith('#')) {
      assert.ok(html.includes(`id="${target.slice(1)}"`), `no element for ${target}`);
    } else {
      const path = decodeURIComponent(target.split('?')[0]);
      assert.ok(existsSync(new URL(path, root)), `missing file ${path}`);
    }
  }
  for (const [, name] of html.matchAll(/data-shot="([^"]+)"/g)) {
    for (const lang of ['es', 'en']) {
      assert.ok(existsSync(new URL(`assets/img/${name}-${lang}.webp`, root)), `missing ${name}-${lang}`);
    }
  }
});

test('nothing loads from another host', () => {
  const loads = [...html.matchAll(/<(?:script|img)[^>]+src="(https?:[^"]+)"|<link rel="(?:stylesheet|preload)"[^>]+href="(https?:[^"]+)"/g)];
  assert.deepEqual(loads.map((m) => m[1] || m[2]), []);
  assert.doesNotMatch(read('assets/css/site.css'), /url\("?https?:/);
});

test('crop counts match the published dataset', () => {
  const { crops } = JSON.parse(read('andean-crops/data/andean-crops.json'));
  const withData = crops.filter((crop) => Object.keys(crop.composition?.values ?? {}).length > 0);
  for (const text of [html, js]) {
    assert.match(text, new RegExp(`\\b${crops.length} (alimentos|Andean)`));
    assert.match(text, new RegExp(`\\b${withData.length} (de ellos|con datos nutricionales|of them)`));
  }
});
