import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');

test('Space Center keeps its core explorer wings without Next-button storytelling', async () => {
  const html = await read('src/index.html');
  for (const landmark of [
    'id="space-center"', 'role="tablist"', 'id="panel-solar"', 'id="panel-orbits"',
    'id="panel-museum"', 'id="solar-system-canvas"', 'id="orbit-canvas"'
  ]) assert.match(html, new RegExp(landmark));
  assert.match(html, /id="orbit-updated"[^>]*role="status"/);
  assert.match(html, /id="orbit-time"[^>]*type="datetime-local"/);
  assert.match(html, /data-orbit-offset="-15"/);
  assert.match(html, /id="orbit-playback"[^>]*aria-pressed="false"/);
  assert.match(html, /id="orbit-time-label"[^>]*role="status"/);
  assert.match(html, /SGP4 prediction/);
  assert.match(html, /not live spacecraft telemetry/i);
  assert.match(html, /does not claim current planetary longitude/i);
  assert.doesNotMatch(html, />\s*Next\s*</i);
});

test('planet model has eight reviewed physical records and an honest scale policy', async () => {
  const data = JSON.parse(await read('data/planetary_explorer.json'));
  assert.equal(data.truth_type, 'scientific_visualization');
  assert.equal(data.bodies.length, 8);
  assert.deepEqual(data.bodies.map((body) => body.id), ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']);
  assert.match(data.time_policy, /not a JPL ephemeris/i);
  assert.match(data.scale_policy, /independently compressed/i);
  for (const body of data.bodies) {
    assert.ok(body.radius_km > 0);
    assert.ok(body.semi_major_axis_au > 0);
    assert.ok(body.orbital_period_days > 0);
  }
});

test('orbit layer uses a timestamped modern OMM snapshot without duplicate catalog IDs', async () => {
  const data = JSON.parse(await read('data/live/satellites_omm.json'));
  assert.equal(data.source_id, 'celestrak_gp');
  assert.match(data.source_format, /OMM JSON/);
  assert.match(data.position_policy, /not live spacecraft telemetry/i);
  assert.ok(Date.parse(data.retrieved_at));
  assert.ok(data.records.length >= 100);
  assert.equal(data.record_count, data.records.length);
  const ids = new Set();
  for (const record of data.records) {
    for (const field of ['OBJECT_NAME', 'EPOCH', 'NORAD_CAT_ID', 'MEAN_MOTION', 'ECCENTRICITY']) assert.notEqual(record[field], undefined);
    assert.ok(!ids.has(record.NORAD_CAT_ID), `duplicate NORAD ID ${record.NORAD_CAT_ID}`);
    ids.add(record.NORAD_CAT_ID);
  }
});

test('interactive code is local-first, reduced-motion aware and calculates rather than invents orbit positions', async () => {
  const app = await read('src/space-center.js');
  assert.match(app, /vendor\/three\.module\.js/);
  assert.match(app, /json2satrec/);
  assert.match(app, /propagate\(/);
  assert.match(app, /eciToGeodetic/);
  assert.match(app, /prefers-reduced-motion/);
  assert.match(app, /IntersectionObserver/);
  assert.match(app, /visibilitychange/);
  assert.match(app, /data\/live\/satellites_omm\.json/);
  assert.match(app, /refresh required for current accuracy/i);
  assert.match(app, /panel-orbits.*is-stale|is-stale.*panel-orbits/i);
  assert.match(app, /state\.currentDate/);
  assert.match(app, /data-orbit-offset/);
  assert.match(app, /Manual prediction/);
  assert.match(app, /bounded two-hour SGP4 prediction arc/);
  assert.match(app, /prefers-reduced-motion/);
  assert.match(app, /space-center-\(solar\|orbits\|sky\|deep\|mars\|launches\)/);
  assert.match(app, /history\.replaceState/);
  assert.doesNotMatch(app, /fetch\(['"]https?:\/\//);
});

test('Space Center presentation supports mobile and reduced motion', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /\.space-center/);
  assert.match(css, /@media \(max-width: 980px\)[\s\S]*\.solar-panel/);
  assert.match(css, /@media \(max-width: 680px\)[\s\S]*\.center-tabs/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.museum-portals/);
});

test('deployment build includes the two explorers and their governed local data', async () => {
  for (const file of [
    'dist/space-center.js', 'dist/vendor/three.module.js', 'dist/vendor/satellite/io.js',
    'dist/data/planetary_explorer.json', 'dist/data/live/satellites_omm.json'
  ]) {
    const stats = await fs.stat(path.join(root, file));
    assert.ok(stats.isFile() && stats.size > 0, `${file} is missing or empty`);
  }
});

test('orbit data bake retries transient provider failures without fabricating a snapshot', async () => {
  const script = await read('scripts/bake-orbit-data.mjs');
  assert.match(script, /attempt < 3/);
  assert.match(script, /retry-after/i);
  assert.match(script, /response\.ok/);
});

test('orbit browser QA exercises live and manual prediction time modes', async () => {
  const script = await read('scripts/capture-space-center.mjs');
  assert.match(script, /data-orbit-offset="15"/);
  assert.match(script, /Manual prediction/);
  assert.match(script, /Live prediction/);
  assert.match(script, /prediction-time controls did not switch modes/);
});
