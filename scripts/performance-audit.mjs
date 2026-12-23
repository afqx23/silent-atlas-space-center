import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  args: ['--use-angle=swiftshader']
});

const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('response', (response) => { if (response.status() >= 400) errors.push(`HTTP ${response.status()} ${response.url()}`); });
await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => document.querySelector('#loading-screen')?.classList.contains('hidden'));
const metrics = await page.evaluate(() => {
  const navigation = performance.getEntriesByType('navigation')[0];
  const resources = performance.getEntriesByType('resource');
  const longTasks = performance.getEntriesByType('longtask');
  return {
    domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
    loadEventMs: Math.round(navigation.loadEventEnd),
    transferBytes: resources.reduce((sum, resource) => sum + (resource.transferSize || 0), 0),
    resourceCount: resources.length,
    longTaskCount: longTasks.length,
    longTaskMs: Math.round(longTasks.reduce((sum, task) => sum + task.duration, 0)),
    documentHeight: document.documentElement.scrollHeight,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth
  };
});
const report = { generatedAt: new Date().toISOString(), release: '0.18.5', url: 'http://127.0.0.1:4173', metrics, errors };
await fs.writeFile(path.resolve('outputs', 'performance-report-0.18.5.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
await browser.close();
if (errors.length) process.exitCode = 1;
