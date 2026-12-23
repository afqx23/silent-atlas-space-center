import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');
const hash = async (relative) => crypto.createHash('sha256').update(await fs.readFile(path.join(root, relative))).digest('hex');

test('Ingenuity bundle preserves every row and NASA flight-log provenance', async () => {
  const data = JSON.parse(await read('data/investigations/ingenuity_flights.json'));
  assert.equal(data.recordType, 'historical-record');
  assert.equal(data.flights.length, 72);
  assert.deepEqual(data.flights.map((flight) => flight.flight), Array.from({ length: 72 }, (_, index) => index + 1));
  assert.equal(data.sourceSha256, 'dcf0b9e59eb8cb805e484c17f9cab8d56b5a03ca92f2facf708be59c45bf4e11');
  assert.equal(await hash('docs/source-records/ingenuity-helicopter-flight-log.pdf'), data.sourceSha256);
  assert.match(data.datePolicy, /Pacific time/);
});

test('mission totals and record flights are calculated from the complete log', async () => {
  const { flights } = JSON.parse(await read('data/investigations/ingenuity_flights.json'));
  const sum = (key) => flights.reduce((total, flight) => total + flight[key], 0);
  assert.equal(sum('horizontalDistanceM'), 16971);
  assert.ok(Math.abs(sum('durationSeconds') - 7731.3) < 0.001);
  assert.equal(Math.max(...flights.map((flight) => flight.maxAltitudeM)), 24);
  assert.equal(flights.find((flight) => flight.maxAltitudeM === 24).flight, 61);
  assert.equal(Math.max(...flights.map((flight) => flight.maxGroundSpeedMps)), 10);
});

test('flight laboratory keeps records, media and visualization classifications distinct', async () => {
  const html = await read('src/index.html');
  const app = await read('src/app.js');
  assert.match(html, /id="flight-lab"/);
  assert.match(html, /Historical camera record/);
  assert.match(html, /A log is not a map/);
  assert.match(html, /does not draw a fabricated traverse line/);
  assert.match(html, /data-flight-metric="maxAltitudeM"/);
  assert.match(app, /flights\.length !== 72/);
  assert.match(app, /flightNumber === 61/);
  assert.match(app, /\.investigation \.prediction-options button/);
  assert.match(app, /setupSpacecraftModel\(\$\('#ingenuity-model-stage'\)\)/);
});

test('verified Ingenuity media and data ship in the Netlify build unchanged', async () => {
  const expected = new Map([
    ['dist/models/ingenuity.glb', '9e5a5398ab335eae7d46335085301ce46fb7de052300b645debe8bac6d39f2b5'],
    ['dist/images/ingenuity-valinor.jpg', 'd18219531c22de81b4401b029554bba468f6a2544108201144ae0a1cc1c6a385'],
    ['dist/video/ingenuity-first-hover.mp4', '92afb0ece77101d0da7221203d9e139b550e36baf38218cc267d3397e7d4826c'],
    ['dist/data/investigations/ingenuity_flights.json', '2c02c4b52542af571081ac8a5cb357d0e236dc922067365915141047c19a6852']
  ]);
  for (const [relative, expectedHash] of expected) {
    assert.equal(await hash(relative), expectedHash, `${relative} checksum changed`);
  }
});
