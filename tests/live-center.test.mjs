import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');

test('mission control adds accessible Sky Tonight and Launch Board wings', async () => {
  const html = await read('src/index.html');
  for (const landmark of [
    'id="tab-sky"', 'id="panel-sky"', 'id="sky-canvas"', 'id="sky-geolocate"',
    'id="tab-launches"', 'id="panel-launches"', 'id="launch-countdown"', 'id="launch-list"'
  ]) assert.match(html, new RegExp(landmark));
  assert.match(html, /id="launch-updated"[^>]*role="status"/);
  assert.match(html, /Astronomy Engine model calculation/);
  assert.match(html, /countdown reaching zero does not prove liftoff/i);
  assert.doesNotMatch(html, />\s*Next\s*</i);
});

test('cached launch schedule is timestamped, normalized and never treats plans as outcomes', async () => {
  const data = JSON.parse(await read('data/live/upcoming_launches.json'));
  assert.equal(data.source_id, 'launch_library_2');
  assert.equal(data.api_version, '2.3.0');
  assert.equal(data.record_count, data.launches.length);
  assert.ok(data.launches.length >= 10);
  assert.ok(Date.parse(data.retrieved_at));
  assert.match(data.schedule_policy, /may change/i);
  assert.match(data.schedule_policy, /does not prove/i);
  assert.match(data.media_policy, /licenses vary/i);
  for (const launch of data.launches) {
    assert.ok(launch.id && launch.name && Date.parse(launch.net));
    assert.ok(launch.status?.name);
    assert.ok(launch.rocket || launch.mission || launch.pad);
    assert.equal('image' in launch, false);
  }
});

test('sky observatory uses the vendored scientific engine and only explicit geolocation', async () => {
  const app = await read('src/space-center.js');
  const html = await read('src/index.html');
  assert.match(html, /vendor\/astronomy\.browser\.min\.js/);
  assert.match(app, /Astronomy\.Equator/);
  assert.match(app, /Astronomy\.Horizon/);
  assert.match(app, /Astronomy\.SearchRiseSet/);
  assert.match(app, /Astronomy\.MoonPhase/);
  assert.match(app, /navigator\.geolocation\.getCurrentPosition/);
  assert.match(app, /#sky-geolocate[^]*addEventListener\('click'/);
  assert.doesNotMatch(app, /watchPosition/);
  const runtime = await fs.stat(path.join(root, 'src/vendor/astronomy.browser.min.js'));
  const license = await read('src/vendor/licenses/ASTRONOMY-ENGINE-LICENSE.txt');
  assert.ok(runtime.size > 100_000);
  assert.match(license, /MIT License/);
  assert.match(license, /Don Cross/);
});

test('live-data visitors use bundled snapshots rather than third-party runtime requests', async () => {
  const app = await read('src/space-center.js');
  assert.match(app, /data\/live\/upcoming_launches\.json/);
  assert.match(app, /data\/live\/satellites_omm\.json/);
  assert.doesNotMatch(app, /fetch\(['"]https?:\/\//);
  assert.match(app, /scheduled time passed; outcome not inferred/i);
  assert.match(app, /snapshot stale/i);
  assert.match(app, /refresh required for current status/i);
  assert.match(app, /panel-launches.*is-stale|is-stale.*panel-launches/i);
});

test('Sky and Launch views have responsive presentation and deployment assets', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /\.sky-workbench/);
  assert.match(css, /\.launch-panel/);
  assert.match(css, /@media \(max-width: 980px\)[^]*\.sky-workbench/);
  assert.match(css, /@media \(max-width: 680px\)[^]*\.launch-list/);
  for (const file of [
    'dist/vendor/astronomy.browser.min.js',
    'dist/vendor/licenses/ASTRONOMY-ENGINE-LICENSE.txt',
    'dist/data/live/upcoming_launches.json'
  ]) {
    const stats = await fs.stat(path.join(root, file));
    assert.ok(stats.isFile() && stats.size > 0, `${file} is missing or empty`);
  }
});
