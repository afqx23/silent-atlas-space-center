import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('editorial art direction uses an authentic exhibit and safe motion fallback', async () => {
  const html = await fs.readFile(path.join(root, 'src', 'index.html'), 'utf8');
  const js = await fs.readFile(path.join(root, 'src', 'app.js'), 'utf8');
  const css = await fs.readFile(path.join(root, 'src', 'styles.css'), 'utf8');
  assert.match(html, /class="hero-exhibit"/);
  assert.match(html, /src="images\/apollo15\.jpg"/);
  assert.match(html, /alt="Astronaut David Scott works beside the Apollo 15 Lunar Roving Vehicle/);
  assert.match(html, /class="hero-exhibit-rail"/);
  assert.equal((html.match(/data-exhibit-id="/g) ?? []).length, 4);
  for (const asset of ['apollo15', 'insight', 'ingenuity', 'opportunity']) {
    assert.match(html, new RegExp(`data-exhibit-id="${asset}"`));
  }
  assert.match(html, /id="editorial-cursor"/);
  assert.match(js, /const setupEditorialCursor = \(\) =>/);
  assert.match(js, /setupEditorialCursor\(\);/);
  assert.match(js, /const setupHeroExhibit = \(\) =>/);
  assert.match(js, /images\/insight-final-selfie\.jpg/);
  assert.match(js, /images\/ingenuity-valinor\.jpg/);
  assert.match(js, /images\/opportunity-last\.jpg/);
  assert.match(js, /setupHeroExhibit\(\);/);
  assert.match(css, /\.hero-exhibit \{/);
  assert.match(css, /\.hero-exhibit-rail \{/);
  assert.match(css, /\.hero-exhibit\.is-switching img/);
  assert.match(css, /\.editorial-cursor\.is-active/);
  assert.match(css, /@media \(hover: none\), \(pointer: coarse\), \(prefers-reduced-motion: reduce\)/);
});
