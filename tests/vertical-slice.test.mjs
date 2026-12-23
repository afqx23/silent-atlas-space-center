import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');

test('the continuous experience exposes its main landmarks without Next-button navigation', async () => {
  const html = await read('src/index.html');
  for (const landmark of ['id="timeline"', 'id="atlas"', 'id="method"', 'id="evidence-dialog"', 'id="search-dialog"']) {
    assert.match(html, new RegExp(landmark), `missing ${landmark}`);
  }
  assert.doesNotMatch(html, />\s*Next\s*</i);
  assert.match(html, /Skip to the Space Center/);
});

test('the application connects every required graph catalog', async () => {
  const app = await read('src/app.js');
  for (const catalog of [
    'source_registry.json', 'eras.json', 'history_timeline_seed.json', 'missions_seed.json',
    'vehicles_seed.json', 'worlds_seed.json', 'people_seed.json', 'organizations_seed.json'
  ]) assert.match(app, new RegExp(catalog.replace('.', '\\.')));
  assert.match(app, /showModal\(\)/);
  assert.match(app, /IntersectionObserver/);
  assert.match(app, /prefers-reduced-motion/);
  assert.match(app, /ArrowLeft/);
  assert.match(app, /ArrowRight/);
  assert.doesNotMatch(app, /link\?\.scrollIntoView/);
  assert.match(app, /rail\.scrollTo/);
});

test('the stylesheet includes mobile, reduced-motion and increased-contrast modes', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /@media \(max-width: 780px\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /prefers-contrast: more/);
  assert.match(css, /:focus-visible/);
});

test('the Netlify build contains the experience and its governed data', async () => {
  const required = [
    'dist/index.html', 'dist/styles.css', 'dist/app.js', 'dist/data/source_registry.json',
    'dist/data/history_timeline_seed.json', 'dist/data/missions_seed.json'
  ];
  for (const file of required) {
    const stats = await fs.stat(path.join(root, file));
    assert.ok(stats.isFile() && stats.size > 0, `${file} is missing or empty`);
  }
});
