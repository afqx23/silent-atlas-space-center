import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('mission films expose evidence-led states for InSight and Ingenuity', async () => {
  const html = await fs.readFile(path.join(root, 'src', 'index.html'), 'utf8');
  const app = await fs.readFile(path.join(root, 'src', 'app.js'), 'utf8');
  const css = await fs.readFile(path.join(root, 'src', 'styles.css'), 'utf8');
  assert.match(html, /id="insight-film"[^>]*data-film-state="silence"/);
  assert.match(html, /data-insight-beat="signal"/);
  assert.match(html, /id="ingenuity-film"[^>]*data-film-state="lift"/);
  assert.match(html, /data-ingenuity-beat="record"/);
  assert.match(html, /id="opportunity-film"[^>]*data-film-state="departure"/);
  assert.match(html, /data-opportunity-beat="last-frame"/);
  assert.match(html, /id="apollo-film"[^>]*data-film-state="landing"/);
  assert.match(html, /data-apollo-beat="field"/);
  for (const film of ['insight', 'ingenuity', 'opportunity', 'apollo']) {
    assert.match(html, new RegExp(`id="${film}-film-truth"`));
  }
  assert.match(app, /const setupMissionFilm = \(\) =>/);
  assert.match(app, /const setupIngenuityFilm = \(\) =>/);
  assert.match(app, /const setupOpportunityFilm = \(\) =>/);
  assert.match(app, /const setupApolloFilm = \(\) =>/);
  assert.match(app, /cameraOrbit/);
  assert.match(app, /Authentic measurement/);
  assert.match(app, /Historical record/);
  assert.match(app, /Teaching interpretation/);
  assert.match(app, /event\.key === 'ArrowRight'/);
  assert.match(app, /beats\[next\]\.focus\(\)/);
  assert.match(app, /--film-progress/);
  assert.match(app, /prefers-reduced-motion/);
  assert.match(css, /\.mission-film/);
  assert.match(css, /\.ingenuity-film/);
  assert.match(css, /\.chapter-dock nav \{ display: grid; grid-template-columns: repeat\(4, 1fr\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /mission-film::after/);
  assert.match(css, /--film-photo: url\('images\/insight-final-selfie\.jpg'\)/);
  assert.match(css, /--film-photo: url\('images\/apollo15\.jpg'\)/);
  assert.match(css, /clip-path: inset\(0 100% 0 0\)/);
  assert.match(css, /clip-path: inset\(0 0 0 0\)/);
  assert.match(css, /scroll-snap-type: x mandatory/);
  assert.match(css, /scroll-snap-type: none/);
});
