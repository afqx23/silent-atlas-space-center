import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const screenshotDirectory = path.join(root, 'outputs', 'screenshots');
await fs.mkdir(screenshotDirectory, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
});
const report = { generatedAt: new Date().toISOString(), url: 'http://127.0.0.1:4173', checks: [] };

const runViewport = async ({ name, width, height, reducedMotion = 'no-preference' }) => {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
  const page = await context.newPage();
  const consoleProblems = [];
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      const location = message.location()?.url;
      consoleProblems.push(`${message.type()}: ${message.text()}${location ? ` · ${location}` : ''}`);
    }
  });
  page.on('pageerror', (error) => consoleProblems.push(`pageerror: ${error.message}`));
  page.on('response', (response) => {
    if (response.status() >= 400) consoleProblems.push(`http ${response.status()}: ${response.url()}`);
  });

  await page.goto(report.url, { waitUntil: 'networkidle' });
  await page.locator('#investigation').scrollIntoViewIfNeeded();
  if (reducedMotion !== 'reduce') {
    await page.waitForFunction(() => Boolean(customElements.get('model-viewer')));
    await page.waitForTimeout(2500);
  }

  const signalTitle = await page.locator('#signal-title').innerText();
  const initialReadout = await page.locator('#wave-readout').innerText();
  await page.locator('#wave-scrubber').fill('4500');
  const changedReadout = await page.locator('#wave-readout').innerText();
  await page.getByRole('button', { name: 'P phase' }).click();
  const predictionFeedback = await page.locator('#prediction-feedback').innerText();
  await page.locator('.method-drawer summary').click();
  const methodVisible = await page.locator('.method-drawer').getByRole('heading', { name: 'Transformation' }).isVisible();

  await page.locator('#notebook-entry').fill('The displayed P catalog marker precedes the displayed S marker.');
  await page.locator('#save-notebook').click();
  const notebookStatus = await page.locator('#notebook-status').innerText();

  await page.locator('#play-sonification').click();
  await page.waitForFunction(() => document.querySelector('#signal-state')?.textContent?.includes('playing'), null, { timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(900);
  const playingLabel = await page.locator('#play-sonification').innerText();
  const playingState = await page.locator('#signal-state').innerText();
  const playingPosition = Number(await page.locator('#wave-scrubber').inputValue());
  await page.locator('#play-sonification').click();

  await page.locator('#investigation').scrollIntoViewIfNeeded();
  const screenshot = path.join(screenshotDirectory, `${name}-insight.png`);
  await page.screenshot({ path: screenshot, fullPage: false });

  const checks = {
    viewport: `${width}x${height}`,
    reducedMotion,
    signalTitle,
    waveformReadoutChanged: initialReadout !== changedReadout,
    predictionFeedbackCorrect: predictionFeedback.includes('23:27:45 UTC') && predictionFeedback.includes('23:31:20 UTC'),
    methodVisible,
    notebookSaved: notebookStatus.startsWith('Saved locally'),
    sonificationStarted: playingLabel === 'Stop sonification' && playingState.includes('PLAYING'),
    sonificationAdvanced: playingPosition > 0,
    playingPosition,
    modelLoaded: await page.locator('#insight-model').evaluate((element) => element.loaded === true),
    modelFallbackVisible: await page.locator('.insight-model').isVisible(),
    consoleProblems,
    screenshot: path.relative(root, screenshot).replaceAll('\\', '/')
  };
  report.checks.push(checks);
  await context.close();
};

try {
  await runViewport({ name: 'desktop-1440x1100', width: 1440, height: 1100 });
  await runViewport({ name: 'mobile-390x844', width: 390, height: 844 });
  await runViewport({ name: 'reduced-motion-1280x900', width: 1280, height: 900, reducedMotion: 'reduce' });
} finally {
  await browser.close();
}

const failures = report.checks.flatMap((check) => [
  !check.waveformReadoutChanged && `${check.viewport}: waveform scrubber did not update`,
  !check.predictionFeedbackCorrect && `${check.viewport}: prediction feedback missing verified UTC picks`,
  !check.methodVisible && `${check.viewport}: processing disclosure did not open`,
  !check.notebookSaved && `${check.viewport}: notebook did not save locally`,
  !check.sonificationStarted && `${check.viewport}: sonification did not start`,
  !check.sonificationAdvanced && `${check.viewport}: sonification playhead did not advance`,
  !(check.modelLoaded || check.modelFallbackVisible) && `${check.viewport}: neither model nor static fallback was visible`,
  check.consoleProblems.length && `${check.viewport}: ${check.consoleProblems.join(' | ')}`
].filter(Boolean));
report.status = failures.length ? 'failed' : 'passed';
report.failures = failures;
await fs.writeFile(path.join(root, 'outputs', 'insight-browser-report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exitCode = 1;
