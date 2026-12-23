import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');

test('S1222a bundle retains its verified scientific metadata and complete render series', async () => {
  const data = JSON.parse(await read('data/investigations/insight_s1222a.json'));
  assert.equal(data.event, 'S1222a');
  assert.equal(data.recordType, 'authentic-measurement');
  assert.equal(data.station, 'ELYSE');
  assert.equal(data.channel, 'BHU');
  assert.equal(data.renderSampleRateHz, 10);
  assert.equal(data.samples.length, 9000);
  assert.equal(data.phasePicksUtc.P, '2022-05-04T23:27:45Z');
  assert.equal(data.phasePicksUtc.S, '2022-05-04T23:31:20Z');
  assert.match(data.processing, /No instrument response was removed/);
  assert.match(data.sonification, /not sound recorded on Mars/);
  assert.match(data.sourceSha256, /^[a-f0-9]{64}$/);
});

test('the investigation labels measurement, visualization and sonification separately', async () => {
  const html = await read('src/index.html');
  assert.match(html, /id="investigation"/);
  assert.match(html, /data-truth="authentic_measurement"/);
  assert.match(html, /data-truth="scientific_visualization"/);
  assert.match(html, /data-truth="interpretation"/);
  assert.match(html, /This is not a microphone recording/);
  assert.match(html, /Predict before revealing/);
  assert.match(html, /Evidence notebook/);
});

test('sonification implementation preserves the documented 50x mapping', async () => {
  const app = await read('src/app.js');
  assert.match(app, /const repeats = 6/);
  assert.match(app, /const playbackSampleRate = 3000/);
  assert.match(app, /createBuffer\(1, data\.samples\.length \* repeats, playbackSampleRate\)/);
  assert.match(app, /phasePicksUtc/);
  assert.match(app, /silent-atlas-evidence-notes/);
  assert.match(app, /import\('\.\/vendor\/model-viewer\.min\.js'\)/);
});

test('the model, photograph, local viewer and investigation data ship in the Netlify build', async () => {
  const files = [
    'dist/models/insight.glb',
    'dist/images/insight-final-selfie.jpg',
    'dist/vendor/model-viewer.min.js',
    'dist/data/investigations/insight_s1222a.json'
  ];
  for (const relative of files) {
    const bytes = await fs.readFile(path.join(root, relative));
    assert.ok(bytes.length > 1000, `${relative} is unexpectedly small`);
  }
  const model = await fs.readFile(path.join(root, 'dist/models/insight.glb'));
  assert.equal(crypto.createHash('sha256').update(model).digest('hex'), '298434c885069f49b9e4f1d178e019c7ec2771fe1a9ce21278c70521eb9caac5');
});
