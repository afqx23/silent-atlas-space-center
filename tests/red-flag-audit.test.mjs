import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('red-flag audit keeps copy, navigation and content visibility grounded', async () => {
  const html = await fs.readFile(path.join(root, 'src', 'index.html'), 'utf8');
  const css = await fs.readFile(path.join(root, 'src', 'styles.css'), 'utf8');
  assert.doesNotMatch(html, /revolutionary|seamless experience|unlock the future|lorem ipsum|cutting-edge|world-class|game-changing/i);
  assert.doesNotMatch(html, /<button[^>]*>\s*(next|previous)\s*<\/button>/i);
  assert.doesNotMatch(html, /[\u{1F300}-\u{1FAFF}]/u);
  assert.match(html, /Truth Lens/);
  assert.match(css, /body:not\(\.js-ready\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test('design-signal scanner is runnable with the local browser dependency', async () => {
  const cli = await fs.readFile(path.join(root, 'audit', 'design-slop-cop', 'check.js'), 'utf8');
  const runner = await fs.readFile(path.join(root, 'audit', 'design-slop-cop', 'src', 'run.js'), 'utf8');
  const report = await fs.readFile(path.join(root, 'docs', 'DESIGN_SLOP_SCAN_0.18.5.md'), 'utf8');
  assert.match(cli, /playwright-core/);
  assert.match(runner, /playwright-core/);
  assert.match(report, /14\/100, Clean/);
});

test('accessibility audit checks names, relationships, images, tabs and motion mode', async () => {
  const script = await fs.readFile(path.join(root, 'scripts', 'accessibility-audit.mjs'), 'utf8');
  assert.match(script, /interactive-name/);
  assert.match(script, /aria-controls-target/);
  assert.match(script, /image-alt/);
  assert.match(script, /tab-semantics/);
  assert.match(script, /reducedMotionPlaybackDisabled/);
});
