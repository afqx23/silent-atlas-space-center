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
    if (['error', 'warning'].includes(message.type())) consoleProblems.push(`${message.type()}: ${message.text()}`);
  });
  page.on('pageerror', (error) => consoleProblems.push(`pageerror: ${error.message}`));
  page.on('response', (response) => {
    if (response.status() >= 400) consoleProblems.push(`http ${response.status()}: ${response.url()}`);
  });

  await page.goto(report.url, { waitUntil: 'networkidle' });
  await page.locator('#flight-lab').scrollIntoViewIfNeeded();
  if (reducedMotion !== 'reduce') {
    await page.waitForFunction(() => Boolean(customElements.get('model-viewer')));
    await page.waitForTimeout(1800);
  }

  const initialInsightFeedback = await page.locator('#prediction-feedback').innerText();
  await page.getByRole('button', { name: 'Flight 61' }).click();
  const predictionFeedback = await page.locator('#flight-prediction-feedback').innerText();
  const insightFeedbackAfterFlightAnswer = await page.locator('#prediction-feedback').innerText();
  const selectedFlight = await page.locator('#flight-slider').inputValue();
  const selectedAltitude = await page.locator('#flight-record').innerText();
  const metricLabel = await page.locator('#flight-axis-note').innerText();

  await page.locator('#flight-slider').fill('69');
  const flight69Record = await page.locator('#flight-record').innerText();
  await page.getByRole('button', { name: 'Speed', exact: true }).click();
  const speedLabel = await page.locator('#flight-axis-note').innerText();
  await page.locator('#save-flight-note').click();
  const noteStatus = await page.locator('#flight-note-status').innerText();
  await page.locator('.flight-method summary').click();
  const datePolicyVisible = await page.locator('.flight-method').getByRole('heading', { name: 'Date policy' }).isVisible();

  const videoState = await page.locator('#ingenuity-hover-film').evaluate((video) => ({
    readyState: video.readyState,
    duration: Number.isFinite(video.duration) ? video.duration : null,
    paused: video.paused
  }));
  const modelLoaded = reducedMotion === 'reduce'
    ? false
    : await page.locator('#ingenuity-model').evaluate((element) => element.loaded === true);
  const modelFallbackVisible = await page.locator('.ingenuity-model').isVisible();

  await page.locator('.flight-console').scrollIntoViewIfNeeded();
  const screenshot = path.join(screenshotDirectory, `${name}-ingenuity.png`);
  await page.screenshot({ path: screenshot, fullPage: false });

  report.checks.push({
    viewport: `${width}x${height}`,
    reducedMotion,
    predictionCorrect: predictionFeedback.includes('Flight 61') && predictionFeedback.includes('24 metres'),
    investigationsIsolated: initialInsightFeedback === insightFeedbackAfterFlightAnswer,
    flight61Selected: selectedFlight === '61' && selectedAltitude.includes('24 m'),
    altitudeMetricSelected: metricLabel.includes('Maximum altitude'),
    flight69Verified: flight69Record.includes('705 m') && flight69Record.includes('10 m/s'),
    speedMetricSelected: speedLabel.includes('Maximum ground speed'),
    evidenceRuleSaved: noteStatus.startsWith('Saved locally'),
    datePolicyVisible,
    videoState,
    videoMetadataLoaded: videoState.readyState >= 1 && videoState.duration > 0,
    modelLoaded,
    modelFallbackVisible,
    consoleProblems,
    screenshot: path.relative(root, screenshot).replaceAll('\\', '/')
  });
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
  !check.predictionCorrect && `${check.viewport}: highest-altitude feedback failed`,
  !check.investigationsIsolated && `${check.viewport}: flight answer changed the InSight investigation`,
  !check.flight61Selected && `${check.viewport}: Flight 61 record did not synchronize`,
  !check.altitudeMetricSelected && `${check.viewport}: altitude metric did not activate`,
  !check.flight69Verified && `${check.viewport}: Flight 69 values did not render`,
  !check.speedMetricSelected && `${check.viewport}: speed metric did not activate`,
  !check.evidenceRuleSaved && `${check.viewport}: evidence rule did not save`,
  !check.datePolicyVisible && `${check.viewport}: provenance disclosure did not open`,
  !check.videoMetadataLoaded && `${check.viewport}: hover video metadata did not load`,
  !(check.modelLoaded || check.modelFallbackVisible) && `${check.viewport}: neither model nor fallback was visible`,
  check.consoleProblems.length && `${check.viewport}: ${check.consoleProblems.join(' | ')}`
].filter(Boolean));
report.status = failures.length ? 'failed' : 'passed';
report.failures = failures;
await fs.writeFile(path.join(root, 'outputs', 'ingenuity-browser-report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exitCode = 1;
