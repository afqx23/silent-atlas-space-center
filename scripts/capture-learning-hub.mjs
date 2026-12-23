import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const screenshotDirectory = path.join(root, 'outputs', 'screenshots');
await fs.mkdir(screenshotDirectory, { recursive: true });

const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
const report = { generatedAt: new Date().toISOString(), url: 'http://127.0.0.1:4173', checks: [] };

const runViewport = async ({ name, width, height, reducedMotion = 'no-preference' }) => {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion, acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(18000);
  const consoleProblems = [];
  page.on('console', (message) => { if (message.type() === 'error') consoleProblems.push(`error: ${message.text()}`); });
  page.on('pageerror', (error) => consoleProblems.push(`pageerror: ${error.message}`));
  page.on('response', (response) => { if (response.status() >= 400) consoleProblems.push(`http ${response.status()}: ${response.url()}`); });

  await page.goto(report.url, { waitUntil: 'domcontentloaded' });
  await page.locator('#loading-screen').waitFor({ state: 'hidden' });

  await page.locator('#lens-button').click();
  await page.getByRole('button', { name: 'Flight 61' }).click();
  await page.locator('#save-flight-note').click();
  await page.getByRole('button', { name: 'Relative traverse shape and chronology' }).click();
  await page.locator('#save-traverse-note').click();
  await page.locator('#learning-hub').scrollIntoViewIfNeeded();

  const noteTotal = await page.locator('#notebook-total').innerText();
  const noteText = await page.locator('#notebook-list').innerText();
  const progressBeforeAssessment = await page.locator('#achievement-total').innerText();

  await page.getByLabel('A 50× sonification of a derived seismic series').check();
  await page.getByLabel('Flight metrics, sols, dates and listed airfields').check();
  await page.getByLabel('Relative traverse shape and chronology').check();
  await page.getByLabel('Scientific visualization').check();
  await page.getByLabel('Plan or target').check();
  await page.getByRole('button', { name: 'Check all five claims' }).click();
  const score = await page.locator('#assessment-score').innerText();
  const progressAfterAssessment = await page.locator('#achievement-total').innerText();
  const feedback = await page.locator('.assessment-feedback').allInnerTexts();

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#export-notebook').click();
  const download = await downloadPromise;
  const downloadPath = await download.path();
  const exported = JSON.parse(await fs.readFile(downloadPath, 'utf8'));
  const exportStatus = await page.locator('#export-status').innerText();

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#loading-screen').waitFor({ state: 'hidden' });
  await page.locator('#learning-hub').scrollIntoViewIfNeeded();
  const persistedNotes = await page.locator('#notebook-total').innerText();
  const persistedScore = await page.locator('#assessment-score').innerText();
  const persistedProgress = await page.locator('#achievement-total').innerText();
  const noHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

  const screenshot = path.join(screenshotDirectory, `${name}-learning-hub.png`);
  await page.screenshot({ path: screenshot, fullPage: false });

  report.checks.push({
    viewport: `${width}x${height}`,
    reducedMotion,
    notebookIntegrated: noteTotal.toLowerCase() === '2 notes' && noteText.toLowerCase().includes('ingenuity 72-flight log') && noteText.toLowerCase().includes('opportunity historical traverse'),
    noteTotal,
    noteText,
    progressBeforeAssessment,
    perfectAssessment: score.toLowerCase() === '5 / 5 supported claims' && feedback.every((item) => item.toLowerCase().startsWith('supported:')),
    score,
    feedback,
    evidenceScholarUnlocked: progressAfterAssessment === '5 / 6',
    exportVerified: download.suggestedFilename() === 'silent-atlas-evidence-notebook.json' && exported.notes.length === 2 && exported.learningProfile.assessment.score === 5 && exportStatus.startsWith('Exported 2 notes'),
    persistenceVerified: persistedNotes.toLowerCase() === '2 notes' && persistedScore.toLowerCase() === 'best saved result: 5 / 5' && persistedProgress === '5 / 6',
    persistedNotes,
    persistedScore,
    persistedProgress,
    noHorizontalOverflow,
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
  !check.notebookIntegrated && `${check.viewport}: investigation notes did not join the notebook`,
  !check.perfectAssessment && `${check.viewport}: assessment answers or explanations failed`,
  !check.evidenceScholarUnlocked && `${check.viewport}: evidence achievement did not unlock`,
  !check.exportVerified && `${check.viewport}: notebook export was incomplete`,
  !check.persistenceVerified && `${check.viewport}: local progress did not survive reload`,
  !check.noHorizontalOverflow && `${check.viewport}: horizontal overflow detected`,
  check.consoleProblems.length && `${check.viewport}: ${check.consoleProblems.join(' | ')}`
].filter(Boolean));
report.status = failures.length ? 'failed' : 'passed';
report.failures = failures;
await fs.writeFile(path.join(root, 'outputs', 'learning-hub-browser-report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exitCode = 1;
