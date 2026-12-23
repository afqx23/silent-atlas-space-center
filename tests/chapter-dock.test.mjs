import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('chapter dock provides continuous mission navigation without next buttons', async () => {
  const html = await fs.readFile(path.join(root, 'src', 'index.html'), 'utf8');
  const js = await fs.readFile(path.join(root, 'src', 'app.js'), 'utf8');
  const css = await fs.readFile(path.join(root, 'src', 'styles.css'), 'utf8');
  assert.match(html, /class="chapter-dock"/);
  assert.match(html, /data-chapter="investigation"/);
  assert.match(html, /data-chapter="flight-lab"/);
  assert.match(html, /data-chapter="traverse-lab"/);
  assert.match(html, /data-chapter="lunar-expedition"/);
  assert.match(html, /aria-label="Chapter 1: InSight"/);
  assert.match(html, /<strong>InSight<\/strong>/);
  assert.match(js, /const chapterLinks = new Map/);
  assert.match(js, /aria-current/);
  assert.match(css, /chapter rail — replace the persistent label stack/);
  assert.match(css, /\.chapter-dock \{\n  left: \.8rem;\n  width: 2\.9rem;/);
  assert.match(css, /\.chapter-dock a:hover strong/);
});
