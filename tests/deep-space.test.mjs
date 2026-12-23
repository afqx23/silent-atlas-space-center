import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');

test('Deep Space is an accessible wing with visible evidence boundaries', async () => {
  const html = await read('src/index.html');
  for (const landmark of [
    'id="tab-deep"', 'id="panel-deep"', 'id="spectrum-stage"', 'id="spectrum-compare"',
    'id="spectrum-answer-options"', 'id="pillars-compare"', 'video/crab-spectrum-36s.mp4'
  ]) assert.match(html, new RegExp(landmark));
  assert.match(html, /assigned colors/i);
  assert.match(html, /not a real-time or natural-color movie/i);
  assert.match(html, /qualitative, not a pixel-calibrated scientific analysis/i);
  assert.equal((html.match(/data-center-wing=/g) || []).length, 7);
  assert.equal((html.match(/data-wing-panel=/g) || []).length, 7);
});

test('deep-sky record preserves five wavelength observations and source-grounded interpretation', async () => {
  const data = JSON.parse(await read('data/deep_sky_observatory.json'));
  assert.match(data.classification_policy, /representational colors/i);
  const crab = data.objects.find((item) => item.id === 'crab_nebula');
  const pillars = data.objects.find((item) => item.id === 'pillars_of_creation');
  assert.deepEqual(crab.wavelengths.map((item) => item.id), ['radio', 'infrared', 'visible', 'ultraviolet', 'xray']);
  assert.equal(crab.distance_light_years, 6500);
  assert.equal(crab.right_ascension, '05h 34m 31.94s');
  assert.match(crab.wavelengths.find((item) => item.id === 'xray').reveals, /high-energy particles/i);
  assert.equal(pillars.views.length, 2);
  assert.deepEqual(pillars.views.find((item) => item.id === 'webb_nircam').filters, ['F090W', 'F187N', 'F200W', 'F335M', 'F444W', 'F470N']);
  assert.equal(data.learning_check.answer, 'xray');
});

test('every governed deep-sky asset is bundled and checksum-verified', async () => {
  const data = JSON.parse(await read('data/deep_sky_observatory.json'));
  assert.equal(data.assets.length, 8);
  for (const asset of data.assets) {
    const buffer = await fs.readFile(path.join(root, 'src', asset.file));
    const hash = crypto.createHash('sha256').update(buffer).digest('hex').toUpperCase();
    assert.equal(buffer.byteLength, asset.bytes, `${asset.id} byte count changed`);
    assert.equal(hash, asset.sha256, `${asset.id} checksum changed`);
    assert.match(asset.url, /^https:\/\/assets\.science\.nasa\.gov\//);
  }
});

test('Deep Space interaction stays local and supports responsive/reduced-motion presentation', async () => {
  const app = await read('src/space-center.js');
  const css = await read('src/styles.css');
  assert.match(app, /createDeepSpaceExperience/);
  assert.match(app, /data\/deep_sky_observatory\.json/);
  assert.match(app, /videoSource\.src = videoSource\.dataset\.src/);
  assert.match(app, /data-spectrum-answer/);
  assert.match(app, /learning_check\.answer/);
  assert.doesNotMatch(app, /fetch\(['"]https?:\/\//);
  assert.match(css, /\.spectrum-workbench/);
  assert.match(css, /\.pillars-observatory/);
  assert.match(css, /@media \(max-width: 980px\)[^]*\.spectrum-workbench/);
  assert.match(css, /@media \(max-width: 680px\)[^]*\.spectrum-film/);
});

test('Netlify build includes the observation record and every reviewed media asset', async () => {
  const data = JSON.parse(await read('data/deep_sky_observatory.json'));
  for (const relative of ['dist/data/deep_sky_observatory.json', ...data.assets.map((asset) => `dist/${asset.file}`)]) {
    const stats = await fs.stat(path.join(root, relative));
    assert.ok(stats.isFile() && stats.size > 0, `${relative} is missing or empty`);
  }
});
