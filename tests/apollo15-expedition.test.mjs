import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');
const hash = async (relative) => crypto.createHash('sha256').update(await fs.readFile(path.join(root, relative))).digest('hex');

test('Apollo 15 record keeps verified history separate from gameplay', async () => {
  const data = JSON.parse(await read('data/investigations/apollo15_field_science.json'));
  assert.equal(data.recordType, 'historical-context-plus-teaching-simulation');
  assert.equal(data.historicalRecord.excursions, 3);
  assert.equal(data.historicalRecord.totalDistanceKm, 27.8);
  assert.equal(data.historicalRecord.drivingDuration, '3 hours 2 minutes');
  assert.deepEqual(data.historicalRecord.geologyObjectives, ['mare plain', 'Hadley Rille', 'Apennine Front']);
  assert.equal(data.simulation.truthType, 'simulation');
  assert.match(data.simulation.disclosure, /not a reconstruction/i);
  assert.match(data.simulation.disclosure, /not NASA telemetry/i);
  assert.equal(data.simulation.stations.length, 3);
});

test('Apollo image is the reviewed NASA mission asset', async () => {
  const data = JSON.parse(await read('data/investigations/apollo15_field_science.json'));
  assert.equal(data.photograph.identifier, 'AS15-85-11451');
  assert.equal(await hash('src/images/apollo15.jpg'), data.photograph.sha256);
  assert.equal(await hash('dist/images/apollo15.jpg'), data.photograph.sha256);
});

test('Lunar Expedition provides real controls and a non-timed accessible alternative', async () => {
  const html = await read('src/index.html');
  const app = await read('src/app.js');
  for (const landmark of ['id="lunar-expedition"', 'id="lunar-drive-canvas"', 'id="scan-lunar-station"', 'id="science-station-grid"', 'id="lunar-debrief"']) {
    assert.match(html, new RegExp(landmark));
  }
  assert.match(html, /Teaching simulation/);
  assert.match(html, /not Apollo telemetry/);
  assert.match(app, /pointerdown/);
  assert.match(app, /ArrowLeft/);
  assert.match(app, /terrainHeight/);
  assert.match(app, /observeStation/);
  assert.match(app, /reducedMotion/);
  assert.doesNotMatch(html, />\s*Next\s*</i);
});

test('Apollo experience is responsive and included in the Truth Lens', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /truth-chip\[data-truth="simulation"\]/);
  assert.match(css, /@media \(max-width: 780px\)[\s\S]*\.lunar-game-layout/);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*\.lunar-drive-stage/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.apollo-photo-exhibit/);
});
