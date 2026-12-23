import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFile(path.join(root, relative), 'utf8');

test('the cinematic shell uses authored archive language and preserves the evidence-first entry point', async () => {
  const html = await read('src/index.html');
  assert.match(html, /The evidence/);
  assert.match(html, /Enter the archive/);
  assert.match(html, /authentic scientific evidence/);
  assert.doesNotMatch(html, /Unlock the future|Revolutionary platform|Seamless experience/i);
});

test('the authored cinematic system defines restrained exhibit tokens and motion fallbacks', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /0\.11 authored cinematic system/);
  assert.match(css, /--signal:/);
  assert.match(css, /border-radius: \.3rem/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.hero-copy \{ width: min\(54rem/);
});

test('primary controls use an accessible magnetic micro-interaction', async () => {
  const html = await read('src/index.html');
  const app = await read('src/app.js');
  const css = await read('src/styles.css');
  assert.match(html, /id="lens-button"[^>]*data-magnetic/);
  assert.match(html, /class="primary-action"[^>]*data-magnetic/);
  assert.match(app, /const setupMagneticControls = \(\) =>/);
  assert.match(app, /prefers-reduced-motion/);
  assert.match(app, /pointermove/);
  assert.match(css, /\[data-magnetic\]/);
  assert.match(css, /\.is-pressed/);
});
