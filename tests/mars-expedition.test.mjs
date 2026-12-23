import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');

test('Mars Expedition exposes a verified route explorer and evidence records', async () => {
  const html = await read('src/index.html');
  const app = await read('src/space-center.js');
  const css = await read('src/styles.css');
  const traverse = JSON.parse(await read('data/investigations/opportunity_traverse.json'));
  assert.match(html, /id="tab-mars"/);
  assert.match(html, /id="panel-mars"/);
  assert.match(html, /id="mars-expedition-canvas"/);
  assert.match(html, /corrected-local traverse/i);
  assert.match(html, /not a planetary latitude\/longitude/i);
  assert.match(app, /createMarsExpeditionExperience/);
  assert.match(app, /data\/investigations\/opportunity_traverse\.json/);
  assert.match(app, /maximumEndSol/);
  assert.match(css, /\.mars-workbench/);
  assert.match(css, /\.mars-record-card/);
  assert.equal(traverse.maximumEndSol, 5081);
  assert.equal(traverse.renderedPoints, 1159);
  assert.equal(traverse.points.at(-1).endSol, 5081);
});

test('Mars Expedition ships the governed source record in the deployment', async () => {
  const source = await fs.stat(path.join(root, 'data/investigations/opportunity_traverse.json'));
  const dist = await fs.stat(path.join(root, 'dist/data/investigations/opportunity_traverse.json'));
  assert.ok(source.size > 100000);
  assert.equal(dist.size, source.size);
});
