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
  page.setDefaultTimeout(15000);
  const consoleProblems = [];
  const consoleAdvisories = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleProblems.push(`error: ${message.text()}`);
    if (message.type() === 'warning') consoleAdvisories.push(`warning: ${message.text()}`);
  });
  page.on('pageerror', (error) => consoleProblems.push(`pageerror: ${error.message}`));
  page.on('response', (response) => {
    if (response.status() >= 400) consoleProblems.push(`http ${response.status()}: ${response.url()}`);
  });

  console.log(`QA ${name}: loading`);
  await page.goto(report.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.locator('#loading-screen').waitFor({ state: 'hidden', timeout: 20000 });
  await page.locator('#traverse-lab').scrollIntoViewIfNeeded();
  if (reducedMotion !== 'reduce') {
    try { await page.waitForFunction(() => Boolean(customElements.get('model-viewer')), null, { timeout: 12000 }); } catch {}
    await page.locator('#opportunity-model-stage').scrollIntoViewIfNeeded();
    try { await page.waitForFunction(() => document.querySelector('#opportunity-model')?.loaded === true, null, { timeout: 10000 }); } catch {}
  }

  const initialInsightFeedback = await page.locator('#prediction-feedback').innerText();
  const initialFlightFeedback = await page.locator('#flight-prediction-feedback').innerText();
  await page.locator('#traverse-slider').fill('2500');
  const midMissionRecord = await page.locator('#traverse-record').innerText();
  const midMissionCanvasLabel = await page.locator('#opportunity-traverse').getAttribute('aria-label');

  await page.locator('#traverse-slider').fill('5081');
  const finalRecord = await page.locator('#traverse-record').innerText();
  const finalSol = await page.locator('#traverse-sol').innerText();

  await page.getByRole('button', { name: 'Relative traverse shape and chronology' }).click();
  const predictionFeedback = await page.locator('#opportunity-prediction-feedback').innerText();
  const insightFeedbackAfterAnswer = await page.locator('#prediction-feedback').innerText();
  const flightFeedbackAfterAnswer = await page.locator('#flight-prediction-feedback').innerText();

  await page.locator('#save-traverse-note').click();
  const noteStatus = await page.locator('#traverse-note-status').innerText();
  await page.locator('.opportunity-method summary').click();
  const productDisclosureVisible = await page.locator('.opportunity-method').getByRole('heading', { name: 'Historical product' }).isVisible();

  await page.locator('#reset-traverse').click();
  await page.locator('#play-traverse').click();
  if (reducedMotion !== 'reduce') await page.waitForTimeout(650);
  const animationSol = Number(await page.locator('#traverse-slider').inputValue());
  if (reducedMotion !== 'reduce') await page.locator('#play-traverse').click();

  const videoState = await page.locator('#opportunity-tracks-film').evaluate((video) => ({
    readyState: video.readyState,
    duration: Number.isFinite(video.duration) ? video.duration : null,
    paused: video.paused
  }));
  const modelLoaded = reducedMotion === 'reduce'
    ? false
    : await page.locator('#opportunity-model').evaluate((element) => element.loaded === true);
  const fallbackClass = await page.locator('.opportunity-model').evaluate((element) => element.classList.contains('model-fallback'));
  const layoutAndSemantics = await page.evaluate(() => ({
    noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
    traverseCanvasNamed: Boolean(document.querySelector('#opportunity-traverse')?.getAttribute('aria-label')),
    predictionGroupNamed: document.querySelector('.opportunity-prediction-options')?.getAttribute('aria-labelledby') === 'opportunity-prediction-title',
    notebookStatusLive: document.querySelector('#traverse-note-status')?.getAttribute('aria-live') === 'polite'
  }));

  await page.locator('.traverse-console').scrollIntoViewIfNeeded();
  const screenshot = path.join(screenshotDirectory, `${name}-opportunity.png`);
  await page.screenshot({ path: screenshot, fullPage: false });
  console.log(`QA ${name}: captured`);

  report.checks.push({
    viewport: `${width}x${height}`,
    reducedMotion,
    midMissionSynchronized: midMissionRecord.toLowerCase().includes('displayed through sol 2500') && midMissionCanvasLabel.includes('through Sol 2500'),
    midMissionRecord,
    midMissionCanvasLabel,
    finalRecordVerified: finalSol === 'Sol 5081 / 5081' && finalRecord.includes('Site 210 · drive 277') && finalRecord.includes('10,464.5 m') && finalRecord.includes('-22,687.6 m'),
    predictionCorrect: predictionFeedback.includes('relative traverse shape and chronology') && predictionFeedback.includes('not planetary latitude/longitude'),
    investigationsIsolated: initialInsightFeedback === insightFeedbackAfterAnswer && initialFlightFeedback === flightFeedbackAfterAnswer,
    evidenceRuleSaved: noteStatus.startsWith('Saved locally'),
    productDisclosureVisible,
    animationOrReducedMotionComplete: reducedMotion === 'reduce' ? animationSol === 5081 : animationSol > 1,
    videoState,
    videoMetadataLoaded: videoState.readyState >= 1 && videoState.duration > 0,
    modelLoaded,
    fallbackClass,
    modelOrFallbackReady: modelLoaded || reducedMotion === 'reduce' || fallbackClass,
    layoutAndSemantics,
    consoleAdvisories,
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
  !check.midMissionSynchronized && `${check.viewport}: Sol 2500 record and map did not synchronize`,
  !check.finalRecordVerified && `${check.viewport}: final traverse record did not match the source product`,
  !check.predictionCorrect && `${check.viewport}: coordinate-policy feedback failed`,
  !check.investigationsIsolated && `${check.viewport}: Opportunity answer changed another investigation`,
  !check.evidenceRuleSaved && `${check.viewport}: evidence rule did not save`,
  !check.productDisclosureVisible && `${check.viewport}: provenance disclosure did not open`,
  !check.animationOrReducedMotionComplete && `${check.viewport}: animated or reduced-motion traverse control failed`,
  !check.videoMetadataLoaded && `${check.viewport}: NASA film metadata did not load`,
  !check.modelOrFallbackReady && `${check.viewport}: neither the NASA model nor a declared fallback was ready`,
  !check.layoutAndSemantics.noHorizontalOverflow && `${check.viewport}: horizontal page overflow detected`,
  !check.layoutAndSemantics.traverseCanvasNamed && `${check.viewport}: traverse canvas has no accessible name`,
  !check.layoutAndSemantics.predictionGroupNamed && `${check.viewport}: prediction group is not labelled`,
  !check.layoutAndSemantics.notebookStatusLive && `${check.viewport}: notebook status is not announced`,
  check.consoleProblems.length && `${check.viewport}: ${check.consoleProblems.join(' | ')}`
].filter(Boolean));
report.status = failures.length ? 'failed' : 'passed';
report.failures = failures;
await fs.writeFile(path.join(root, 'outputs', 'opportunity-browser-report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exitCode = 1;
