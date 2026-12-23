import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
});

const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' });
// The non-reduced-motion audit now sees lazy 3D exhibits register while the
// archive boots. Give the local audit enough time for that deferred module to
// settle without changing the production experience or masking a real error.
page.setDefaultTimeout(60000);
page.setDefaultNavigationTimeout(60000);
await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => document.querySelector('#loading-screen')?.classList.contains('hidden'), null, { timeout: 60000 });

const report = await page.evaluate(() => {
  const selectors = [
    '.space-center .center-ledger',
    '.space-center .sky-console',
    '.space-center .spectrum-console',
    '.space-center .pillars-copy',
    '.space-center .mars-console',
    '.signal-console',
    '.flight-chart-panel',
    '.flight-record',
    '.traverse-map-panel',
    '.traverse-record',
    '.mission-map-card',
    '.mission-evidence-card',
    '.prediction-card',
    '.notebook-card',
    '.method-drawer',
    '.event-card',
    '.constellation-node',
    '.sky-object-card',
    '.launch-card',
    '.lens-button',
    '.dialog-close',
    '.museum-portals a',
    '.next-launch',
    '.orbit-time-controls',
    '.view-controls',
    '.orbit-filters',
    '.planet-dock button',
    '.insight-cinema',
    '.flight-console',
    '.flight-chart-panel',
    '.flight-record',
    '.traverse-console',
    '.traverse-map-panel',
    '.traverse-record',
    '.prediction-card',
    '.notebook-card',
    '.flight-evidence-card',
    '.opportunity-learning-rule',
    '.lunar-game',
    '.lunar-mission-panel',
    '.lunar-debrief',
    '.mission-map-card',
    '.mission-evidence-card',
    '.learning-dashboard > article',
    '.evidence-assessment',
    '.method-drawer',
    '.method-grid li',
    '.signal-ledger div',
    '.flight-summary > div',
    '.traverse-summary > div',
    '.apollo-history-strip > div',
    '.apollo-learning-grid > article',
    '.lunar-status-row > div',
    '.achievement'
  ];
  const surfaces = selectors.flatMap((selector) => [...document.querySelectorAll(selector)].map((element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      selector,
      visible: rect.width > 0 && rect.height > 0,
      borderRadius: style.borderRadius,
      backgroundColor: style.backgroundColor,
      boxShadow: style.boxShadow
    };
  }));
  const visible = surfaces.filter((surface) => surface.visible);
  const rounded = visible.filter((surface) => surface.borderRadius !== '0px');
  return {
    status: rounded.length === 0 ? 'passed' : 'failed',
    checked: visible.length,
    roundedCount: rounded.length,
    rounded,
    surfaces
  };
});

console.log(JSON.stringify({ generatedAt: new Date().toISOString(), release: '0.18.5', ...report }, null, 2));
await browser.close();
if (report.status !== 'passed') process.exitCode = 1;
