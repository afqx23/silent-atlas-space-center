import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');

test('the learning hub joins notebook, achievements and assessment without external tracking', async () => {
  const html = await read('src/index.html');
  const app = await read('src/app.js');
  assert.match(html, /id="learning-hub"/);
  assert.match(html, /id="notebook-list"/);
  assert.match(html, /id="achievement-grid"/);
  assert.match(html, /id="evidence-assessment"/);
  assert.equal((html.match(/data-question=/g) ?? []).length, 6);
  assert.match(app, /silent-atlas-learning-profile/);
  assert.match(app, /silent-atlas-evidence-notes/);
  assert.match(html, /No learner result is transmitted/);
});

test('assessment answer key preserves the evidence boundaries of all four investigations', async () => {
  const app = await read('src/app.js');
  assert.match(app, /sonification:[\s\S]*answer: 'transformed'/);
  assert.match(app, /flightlog:[\s\S]*answer: 'metrics'/);
  assert.match(app, /traverse:[\s\S]*answer: 'relative'/);
  assert.match(app, /model:[\s\S]*answer: 'visualization'/);
  assert.match(app, /future:[\s\S]*answer: 'target'/);
  assert.match(app, /apolloSimulation:[\s\S]*answer: 'teaching'/);
  assert.match(app, /score === 6/);
});

test('learning progress provides a reduced-motion and mobile presentation', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /\.learning-dashboard/);
  assert.match(css, /\.assessment-grid/);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*\.achievement-grid, \.assessment-grid/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.assessment-grid fieldset/);
});
