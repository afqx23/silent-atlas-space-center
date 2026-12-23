import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');
const hash = async (relative) => crypto.createHash('sha256').update(await fs.readFile(path.join(root, relative))).digest('hex');

test('Opportunity traverse preserves the PDS product identity and raw source records', async () => {
  const data = JSON.parse(await read('data/investigations/opportunity_traverse.json'));
  assert.equal(data.recordType, 'historical-record');
  assert.equal(data.sourceFile, 'MERB_traverse_5130.csv');
  assert.equal(data.rawRows, 21104);
  assert.equal(data.maximumEndSol, 5081);
  assert.equal(data.renderedPoints, 1159);
  assert.equal(data.points.length, 1159);
  assert.equal(await hash('docs/source-records/MERB_traverse_5130.csv'), data.sourceSha256.toLowerCase());
  assert.equal(await hash('docs/source-records/MERB_traverse_5130.lbl'), data.labelSha256.toLowerCase());
  assert.match(data.coordinatePolicy, /not latitude\/longitude/i);
});

test('browser traverse points remain ordered, bounded and unchanged', async () => {
  const data = JSON.parse(await read('data/investigations/opportunity_traverse.json'));
  assert.ok(data.points.every((point, index) => index === 0 || point.endSol >= data.points[index - 1].endSol));
  assert.deepEqual(data.points[0], { site: '0', drive: '0', startSol: 1, endSol: 1, x: 0, y: 0 });
  assert.deepEqual(data.points.at(-1), { site: '210', drive: '277', startSol: 5076, endSol: 5081, x: 10464.54901, y: -22687.55553 });
  for (const point of data.points) {
    assert.ok(point.x >= data.bounds.minX && point.x <= data.bounds.maxX);
    assert.ok(point.y >= data.bounds.minY && point.y <= data.bounds.maxY);
  }
});

test('Opportunity interface separates local coordinates, mission context and visualizations', async () => {
  const html = await read('src/index.html');
  const app = await read('src/app.js');
  assert.match(html, /id="traverse-lab"/);
  assert.match(html, /Corrected local X\/Y frame · not latitude\/longitude/);
  assert.match(html, /shape-preserving vertices/);
  assert.match(html, /was not a literal message sent by Opportunity/);
  assert.match(html, /Scientific visualization/);
  assert.match(app, /points\.length !== data\.renderedPoints/);
  assert.match(app, /data\.bounds\.maxX - data\.bounds\.minX/);
  assert.match(app, /setupSpacecraftModel\(\$\('#opportunity-model-stage'\)\)/);
  assert.match(app, /Opportunity historical traverse/);
});

test('verified Opportunity assets ship in the Netlify build unchanged', async () => {
  const expected = new Map([
    ['dist/data/investigations/opportunity_traverse.json', 'bf060be2709559c5159202a1f98f3ced3996b9a98e2929429eae3737f53a631c'],
    ['dist/images/opportunity-last.jpg', '3119f874eaa69e3acdcc178dcb7839a3069c3bd83121633dcd7857c824d1bb42'],
    ['dist/models/opportunity.glb', '95c852efb385b55bea3104a0fca2730cd2ef25353af4d38273d3f0bda5c68c31'],
    ['dist/video/opportunity-long-tracks-720.m4v', 'd8db360e3f2ea8ef1e2def1177c1923ff052bd1bee65d3bffed3b6591bb904c6']
  ]);
  for (const [relative, expectedHash] of expected) {
    assert.equal(await hash(relative), expectedHash, `${relative} checksum changed`);
  }
});
