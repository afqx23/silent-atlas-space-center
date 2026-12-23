import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = path.join(root, 'outputs', 'accessibility-report-0.18.5.json');

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
});
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark' });
const page = await context.newPage();
page.setDefaultTimeout(20000);
const consoleProblems = [];
page.on('console', (message) => { if (message.type() === 'error') consoleProblems.push(message.text()); });
page.on('pageerror', (error) => consoleProblems.push(error.message));
page.on('response', (response) => { if (response.status() >= 400) consoleProblems.push(`HTTP ${response.status()}: ${response.url()}`); });

await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => document.querySelector('#loading-screen')?.classList.contains('hidden'));
await page.waitForFunction(() => document.querySelector('#solar-status')?.textContent.includes('Eight worlds ready'), null, { timeout: 60000 });
await page.locator('#tab-orbits').click();
await page.waitForFunction(() => document.querySelector('#orbit-playback')?.disabled === true);

const report = await page.evaluate(() => {
  const visible = (element) => {
    const style = getComputedStyle(element);
    const box = element.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden' && box.width > 0 && box.height > 0;
  };
  const labelledBy = (element) => element.getAttribute('aria-label') || element.getAttribute('title') || element.getAttribute('aria-labelledby')?.split(/\s+/).map((id) => document.getElementById(id)?.textContent.trim()).filter(Boolean).join(' ') || '';
  const accessibleName = (element) => {
    const explicit = labelledBy(element);
    if (explicit) return explicit;
    const label = element.id && document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
    if (label) return label.textContent.trim();
    const parentLabel = element.closest('label');
    if (parentLabel) return parentLabel.textContent.replace(element.value || '', '').trim();
    return element.textContent.trim().replace(/\s+/g, ' ');
  };
  const issues = [];
  const nameless = [...document.querySelectorAll('button, a[href], input, select, textarea')].filter((element) => visible(element) && !element.disabled && !accessibleName(element)).map((element) => `${element.tagName.toLowerCase()}#${element.id || '(no-id)'}`);
  if (nameless.length) issues.push({ rule: 'interactive-name', elements: nameless });
  const brokenControls = [...document.querySelectorAll('[aria-controls]')].filter((element) => !document.getElementById(element.getAttribute('aria-controls'))).map((element) => `${element.tagName.toLowerCase()}#${element.id || '(no-id)'} -> ${element.getAttribute('aria-controls')}`);
  if (brokenControls.length) issues.push({ rule: 'aria-controls-target', elements: brokenControls });
  const brokenLabels = [...document.querySelectorAll('label[for]')].filter((element) => !document.getElementById(element.htmlFor)).map((element) => `${element.tagName.toLowerCase()}[for=${element.htmlFor}]`);
  if (brokenLabels.length) issues.push({ rule: 'label-target', elements: brokenLabels });
  const unnamedImages = [...document.querySelectorAll('img')].filter((element) => !element.hasAttribute('aria-hidden') && !element.hasAttribute('alt')).map((element) => element.getAttribute('src') || '(inline)');
  if (unnamedImages.length) issues.push({ rule: 'image-alt', elements: unnamedImages });
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const invalidTabs = tabs.filter((tab) => !tab.hasAttribute('aria-selected') || !tab.hasAttribute('aria-controls')).map((tab) => tab.id || tab.textContent.trim());
  if (invalidTabs.length) issues.push({ rule: 'tab-semantics', elements: invalidTabs });
  if (document.documentElement.scrollWidth > window.innerWidth + 1) issues.push({ rule: 'horizontal-overflow', elements: [`${document.documentElement.scrollWidth}px > ${window.innerWidth}px`] });
  return {
    status: issues.length ? 'failed' : 'passed',
    issueCount: issues.length,
    issues,
    reducedMotionPlaybackDisabled: Boolean(document.querySelector('#orbit-playback')?.disabled),
    interactiveCount: document.querySelectorAll('button, a[href], input, select, textarea').length,
    tabCount: tabs.length,
    imageCount: document.querySelectorAll('img').length
  };
});

report.generatedAt = new Date().toISOString();
report.release = '0.18.5';
report.consoleProblems = consoleProblems;
if (consoleProblems.length) report.status = 'failed';
await fs.writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`);
await browser.close();
console.log(JSON.stringify(report, null, 2));
if (report.status !== 'passed') process.exit(1);
