import { strict as assert } from 'node:assert';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const css = fs.readFileSync(path.join(here, '..', 'src', 'styles.css'), 'utf8');
const html = fs.readFileSync(path.join(here, '..', 'src', 'index.html'), 'utf8');

test('mission rooms keep distinct visual languages and accessible fallbacks', () => {
  assert.match(css, /\/\* 0\.12 mission rooms/);
  assert.match(css, /\.investigation\s*\{/);
  assert.match(css, /\.flight-lab\s*\{/);
  assert.match(css, /\.traverse-lab\s*\{/);
  assert.match(css, /\.lunar-expedition\s*\{/);
  assert.match(css, /\.deep-space-cinema \.spectrum-workbench/);
  assert.match(css, /\.mars-panel \.mars-heading::after/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(html, /class="insight-cinema"/);
  assert.match(html, /class="flight-cinema"/);
  assert.match(html, /class="opportunity-cinema"/);
  assert.match(html, /id="lunar-expedition"/);
});

test('mission rooms use open editorial surfaces instead of rounded dashboard tiles', () => {
  assert.match(css, /0\.24 mission-room surfaces/);
  assert.match(css, /0\.23 action language/);
  assert.match(css, /\.method-drawer/);
  assert.match(css, /border-top: 1px solid var\(--editorial-rail-strong\)/);
  assert.match(css, /border-radius: 0/);
});

test('observatory wall keeps explanatory panels flat and readable', () => {
  assert.match(css, /0\.25 flat observatory wall/);
  assert.match(css, /\.space-center \.center-ledger/);
  assert.match(css, /\.mission-map-card/);
  assert.match(css, /0\.26 legibility pass/);
  assert.match(css, /--muted: #c7c6bd/);
  assert.match(css, /--dim: #bac0c4/);
});

test('archive reading path uses ruled rows instead of dashboard tiles', () => {
  assert.match(css, /0\.27 archive surface pass/);
  assert.match(css, /\.event-card/);
  assert.match(css, /\.constellation-node/);
  assert.match(css, /\.sky-object-card/);
  assert.match(css, /\.launch-card/);
  assert.match(css, /\.lens-button/);
  assert.match(css, /border-radius: 0/);
});

test('space-center controls stay on the open editorial wall', () => {
  assert.match(css, /0\.28 control rails/);
  assert.match(css, /\.orbit-time-controls/);
  assert.match(css, /\.view-controls/);
  assert.match(css, /\.orbit-filters/);
  assert.match(css, /\.planet-dock button/);
});

test('mission-room explanations stay on the sitewide editorial wall', () => {
  assert.match(css, /0\.29 sitewide mission-room wall/);
  assert.match(css, /\.flight-console/);
  assert.match(css, /\.traverse-console/);
  assert.match(css, /\.evidence-assessment/);
  assert.match(css, /\.method-drawer/);
});

test('Apollo simulation chrome stays open over the exhibit', () => {
  assert.match(css, /0\.30 Apollo simulation chrome/);
  assert.match(css, /\.lunar-expedition \.lunar-mission-panel/);
  assert.match(css, /\.lunar-expedition \.lunar-start-card/);
  assert.match(css, /background: transparent/);
});
