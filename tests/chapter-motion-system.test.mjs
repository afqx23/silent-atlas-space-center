import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('chapter motion is progressive and has a reduced-motion fallback', async () => {
  const css = await fs.readFile(path.join(root, 'src', 'styles.css'), 'utf8');
  assert.match(css, /0\.13 chapter motion/);
  assert.match(css, /@supports \(animation-timeline: view\(\)\)/);
  assert.match(css, /animation-range: entry 0% cover 34%/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.insight-cinema/);
  assert.match(css, /\.apollo-photo-exhibit/);
});
