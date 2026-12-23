import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('reveal motion cannot hide the document when JavaScript is unavailable', async () => {
  const css = await fs.readFile(path.join(root, 'src', 'styles.css'), 'utf8');
  const js = await fs.readFile(path.join(root, 'src', 'app.js'), 'utf8');
  assert.match(js, /document\.body\.classList\.add\('js-ready'\)/);
  assert.match(css, /body:not\(\.js-ready\) \.manifesto-line span/);
  assert.match(css, /body:not\(\.js-ready\) \.assessment-grid fieldset/);
  assert.match(css, /opacity: 1;\s*transform: none;/);
});
