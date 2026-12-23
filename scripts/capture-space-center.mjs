import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const screenshotDirectory = path.join(root, 'outputs', 'screenshots');
await fs.mkdir(screenshotDirectory, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
});

const report = {
  generatedAt: new Date().toISOString(),
  url: 'http://127.0.0.1:4173',
  release: '0.18.5',
  checks: []
};

async function frameSpaceCenter(page) {
  await page.locator('.center-tabs').evaluate((tabs) => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const header = document.querySelector('.site-header');
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    const top = tabs.getBoundingClientRect().top + window.scrollY - headerHeight - 8;
    const target = Math.max(0, top);
    const previousBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    document.documentElement.scrollTop = target;
    document.body.scrollTop = target;
    document.documentElement.style.scrollBehavior = previousBehavior;
  });
  await page.waitForTimeout(200);
}

async function runViewport({ name, width, height, reducedMotion = 'no-preference' }) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion, colorScheme: 'dark' });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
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

  await page.goto(report.url, { waitUntil: 'domcontentloaded' });
  // The loading veil fades with opacity/visibility while retaining its grid box;
  // wait for the authored state instead of Playwright's layout-based hidden check.
  await page.waitForFunction(() => document.querySelector('#loading-screen')?.classList.contains('hidden'));
  await frameSpaceCenter(page);
  // WebGL initialization can be slower on a busy shared GPU; keep the readiness
  // assertion strict while allowing the application a bounded startup window.
  await page.waitForFunction(() => document.querySelector('#solar-status')?.textContent.includes('Eight worlds ready'), null, { timeout: 60000 });
  await page.locator('[data-planet="mars"]').click();
  await frameSpaceCenter(page);
  const solar = {
    selected: await page.locator('#planet-name').innerText(),
    distance: await page.locator('#planet-distance').innerText(),
    status: await page.locator('#solar-status').innerText(),
    canvas: await page.locator('#solar-system-canvas').evaluate((canvas) => ({ width: canvas.width, height: canvas.height, hidden: canvas.hidden })),
    reducedMotionPaused: await page.locator('#solar-toggle').getAttribute('aria-pressed')
  };
  const solarScreenshot = path.join(screenshotDirectory, `${name}-solar-system.png`);
  await page.screenshot({ path: solarScreenshot, fullPage: false, timeout: 60000 });

  await page.locator('#tab-orbits').click();
  await page.waitForFunction(() => location.hash === '#space-center-orbits');
  await page.waitForFunction(() => {
    const select = document.querySelector('#satellite-select');
    return select && !select.disabled && Number(document.querySelector('#orbit-count')?.textContent) >= 100;
  });
  await page.waitForFunction(() => document.querySelector('#satellite-altitude')?.textContent !== '—');
  await frameSpaceCenter(page);
  await page.locator('[data-orbit-offset="15"]').click();
  await page.waitForFunction(() => document.querySelector('#orbit-time-label')?.textContent.includes('Manual prediction'));
  const manualOrbitTime = await page.locator('#orbit-time-label').innerText();
  await page.locator('#orbit-now').click();
  await page.waitForFunction(() => document.querySelector('#orbit-time-label')?.textContent.includes('Live prediction'));
  const liveOrbitTime = await page.locator('#orbit-time-label').innerText();
  let orbitPlayback = 'disabled for reduced motion';
  if (reducedMotion !== 'reduce') {
    await page.locator('#orbit-playback').click();
    await page.waitForFunction(() => document.querySelector('#orbit-time-label')?.textContent.includes('Playback'));
    orbitPlayback = await page.locator('#orbit-time-label').innerText();
    await page.locator('#orbit-playback').click();
  }
  const orbit = {
    count: await page.locator('#orbit-count').innerText(),
    selected: await page.locator('#satellite-select option:checked').innerText(),
    altitude: await page.locator('#satellite-altitude').innerText(),
    latitude: await page.locator('#satellite-latitude').innerText(),
    longitude: await page.locator('#satellite-longitude').innerText(),
    direction: await page.locator('#satellite-direction').innerText(),
    speed: await page.locator('#satellite-speed').innerText(),
    manualOrbitTime,
    liveOrbitTime,
    orbitPlayback,
    hash: await page.evaluate(() => location.hash),
    updated: await page.locator('#orbit-updated').innerText(),
    staleBanner: await page.locator('#panel-orbits').evaluate((panel) => panel.classList.contains('is-stale')),
    canvas: await page.locator('#orbit-canvas').evaluate((canvas) => ({ width: canvas.width, height: canvas.height, hidden: canvas.hidden }))
  };
  const orbitScreenshot = path.join(screenshotDirectory, `${name}-orbit-control.png`);
  await page.screenshot({ path: orbitScreenshot, fullPage: false, timeout: 60000 });

  await page.locator('#tab-sky').click();
  await page.waitForFunction(() => document.querySelectorAll('#sky-object-list .sky-object-card').length === 9);
  await page.locator('#sky-latitude').fill('51.5000');
  await page.locator('#sky-longitude').fill('-0.1200');
  await page.locator('#calculate-sky').click();
  await page.waitForFunction(() => document.querySelector('#sky-status')?.textContent.includes('Entered coordinates'));
  await frameSpaceCenter(page);
  const sky = {
    status: await page.locator('#sky-status').innerText(),
    light: await page.locator('#sky-light').innerText(),
    moonPhase: await page.locator('#sky-moon-phase').innerText(),
    moonLight: await page.locator('#sky-moon-light').innerText(),
    sunrise: await page.locator('#sky-sunrise').innerText(),
    sunset: await page.locator('#sky-sunset').innerText(),
    cards: await page.locator('#sky-object-list .sky-object-card').count(),
    aboveHorizon: await page.locator('#sky-object-list .sky-object-card.above').count(),
    canvas: await page.locator('#sky-canvas').evaluate((canvas) => ({ width: canvas.width, height: canvas.height, label: canvas.getAttribute('aria-label') }))
  };
  const skyScreenshot = path.join(screenshotDirectory, `${name}-sky-tonight.png`);
  await page.screenshot({ path: skyScreenshot, fullPage: false, timeout: 60000 });

  await page.locator('#tab-deep').click();
  await page.waitForFunction(() => document.querySelector('#spectrum-status')?.textContent.includes('Comparing Hubble'));
  await page.locator('[data-spectrum="radio"]').click();
  await page.waitForFunction(() => document.querySelector('#spectrum-observatory')?.textContent.includes('Very Large Array'));
  await page.locator('#spectrum-compare').fill('72');
  await page.locator('[data-spectrum-answer="xray"]').click();
  await page.waitForFunction(() => document.querySelector('#spectrum-feedback')?.textContent.startsWith('Correct'));
  await page.locator('#pillars-compare').fill('68');
  await page.locator('.spectrum-film video').evaluate((video) => new Promise((resolve, reject) => {
    if (video.readyState >= 1) return resolve();
    const timeout = window.setTimeout(() => reject(new Error(`Crab spectrum film metadata timed out (readyState ${video.readyState}, networkState ${video.networkState})`)), 15000);
    video.addEventListener('loadedmetadata', () => {
      window.clearTimeout(timeout);
      resolve();
    }, { once: true });
    video.addEventListener('error', () => {
      window.clearTimeout(timeout);
      reject(new Error(`Crab spectrum film metadata failed (media error ${video.error?.code ?? 'unknown'})`));
    }, { once: true });
    video.load();
  }));
  await frameSpaceCenter(page);
  const deepSpace = {
    selected: await page.locator('.spectrum-buttons .active').getAttribute('data-spectrum'),
    observatory: await page.locator('#spectrum-observatory').innerText(),
    feedback: await page.locator('#spectrum-feedback').innerText(),
    curtain: await page.locator('#spectrum-stage').evaluate((element) => element.style.getPropertyValue('--reveal')),
    pillarsCurtain: await page.locator('#pillars-stage').evaluate((element) => element.style.getPropertyValue('--reveal')),
    images: await page.locator('#panel-deep img').evaluateAll((images) => images.map((image) => ({ src: image.getAttribute('src'), width: image.naturalWidth, complete: image.complete }))),
    video: await page.locator('.spectrum-film video').evaluate((video) => ({ duration: video.duration, paused: video.paused, preload: video.preload }))
  };
  const deepScreenshot = path.join(screenshotDirectory, `${name}-deep-space.png`);
  await page.screenshot({ path: deepScreenshot, fullPage: false, timeout: 60000 });

  await page.locator('#tab-mars').click();
  await page.waitForFunction(() => document.querySelector('#mars-route-status')?.textContent.includes('Sol 1'));
  await page.locator('#mars-sol').fill('2500');
  await page.waitForFunction(() => document.querySelector('#mars-sol')?.value === '2500' && Number(document.querySelector('#mars-sol-value')?.textContent) > 1);
  await frameSpaceCenter(page);
  const mars = {
    requestedSol: await page.locator('#mars-sol').inputValue(),
    sol: await page.locator('#mars-sol-value').innerText(),
    site: await page.locator('#mars-site-value').innerText(),
    vertices: await page.locator('#mars-vertices-value').innerText(),
    status: await page.locator('#mars-route-status').innerText(),
    cards: await page.locator('.mars-record-card').count(),
    canvas: await page.locator('#mars-expedition-canvas').evaluate((canvas) => ({ width: canvas.width, height: canvas.height }))
  };
  const marsScreenshot = path.join(screenshotDirectory, `${name}-mars-expedition.png`);
  await page.screenshot({ path: marsScreenshot, fullPage: false, timeout: 60000 });

  await page.locator('#tab-launches').click();
  await page.waitForFunction(() => Number(document.querySelector('#launch-count')?.textContent) >= 10);
  await page.waitForFunction(() => !document.querySelector('#next-launch-name')?.textContent.includes('Preparing'));
  const initialLaunchCount = await page.locator('#launch-count').innerText();
  await page.locator('#launch-search').fill('SpaceX');
  await page.waitForFunction(() => {
    const count = Number(document.querySelector('#launch-count')?.textContent);
    return count > 0 && count < 16;
  });
  const filteredLaunchCount = await page.locator('#launch-count').innerText();
  await page.locator('#launch-search').fill('');
  await frameSpaceCenter(page);
  const launches = {
    count: initialLaunchCount,
    filteredCount: filteredLaunchCount,
    next: await page.locator('#next-launch-name').innerText(),
    status: await page.locator('#next-launch-status').innerText(),
    countdown: await page.locator('#launch-countdown').innerText(),
    scheduled: await page.locator('#next-launch-time').innerText(),
    updated: await page.locator('#launch-updated').innerText(),
    staleBanner: await page.locator('#panel-launches').evaluate((panel) => panel.classList.contains('is-stale')),
    cards: await page.locator('#launch-list .launch-card').count()
  };
  const launchScreenshot = path.join(screenshotDirectory, `${name}-launch-board.png`);
  await page.screenshot({ path: launchScreenshot, fullPage: false, timeout: 60000 });

  await page.locator('#tab-museum').click();
  const museumPortals = await page.locator('.museum-portals a').count();
  const semantics = await page.evaluate(() => ({
    noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
    tabs: [...document.querySelectorAll('.center-tabs [role="tab"]')].length,
    tabPanels: [...document.querySelectorAll('#space-center [role="tabpanel"]')].length,
    solarNamed: Boolean(document.querySelector('#solar-system-canvas')?.getAttribute('aria-label')),
    orbitNamed: Boolean(document.querySelector('#orbit-canvas')?.getAttribute('aria-label')),
    skyNamed: Boolean(document.querySelector('#sky-canvas')?.getAttribute('aria-label')),
    marsNamed: Boolean(document.querySelector('#mars-expedition-canvas')?.getAttribute('aria-label')),
    telemetryBoundary: document.querySelector('#panel-orbits')?.textContent.includes('not live spacecraft telemetry'),
    ephemerisBoundary: document.querySelector('#panel-solar')?.textContent.includes('does not claim current planetary longitude'),
    skyBoundary: document.querySelector('#panel-sky')?.textContent.includes('not a live photograph or weather forecast'),
    deepBoundary: document.querySelector('#panel-deep')?.textContent.includes('outside normal human vision') && document.querySelector('#panel-deep')?.textContent.includes('not a pixel-calibrated scientific analysis'),
    marsBoundary: document.querySelector('#panel-mars')?.textContent.includes('not a planetary latitude/longitude'),
    launchBoundary: document.querySelector('#panel-launches')?.textContent.includes('does not prove liftoff')
  }));

  report.checks.push({
    viewport: `${width}x${height}`,
    reducedMotion,
    solar,
    orbit,
    sky,
    deepSpace,
    mars,
    launches,
    museumPortals,
    semantics,
    consoleAdvisories,
    consoleProblems,
    screenshots: [
      path.relative(root, solarScreenshot).replaceAll('\\', '/'),
      path.relative(root, orbitScreenshot).replaceAll('\\', '/'),
      path.relative(root, skyScreenshot).replaceAll('\\', '/'),
      path.relative(root, deepScreenshot).replaceAll('\\', '/'),
      path.relative(root, marsScreenshot).replaceAll('\\', '/'),
      path.relative(root, launchScreenshot).replaceAll('\\', '/')
    ]
  });
  await context.close();
}

try {
  await runViewport({ name: 'desktop-1440x1000', width: 1440, height: 1000 });
  await runViewport({ name: 'mobile-390x844', width: 390, height: 844 });
  await runViewport({ name: 'reduced-motion-1280x900', width: 1280, height: 900, reducedMotion: 'reduce' });
} finally {
  await browser.close();
}

const failures = report.checks.flatMap((check) => [
  check.solar.selected.toLowerCase() !== 'mars' && `${check.viewport}: Mars selection failed`,
  !check.solar.distance.includes('1.524') && `${check.viewport}: physical planet distance missing`,
  (check.solar.canvas.hidden || !check.solar.canvas.width) && `${check.viewport}: solar WebGL canvas did not render`,
  Number(check.orbit.count) < 100 && `${check.viewport}: orbit snapshot did not load`,
  !check.orbit.selected.includes('ISS') && `${check.viewport}: ISS was not selected by default`,
  check.orbit.altitude === '—' && `${check.viewport}: orbit metrics did not calculate`,
  (!check.orbit.manualOrbitTime.includes('Manual prediction') || !check.orbit.liveOrbitTime.includes('Live prediction')) && `${check.viewport}: orbit prediction-time controls did not switch modes`,
  (check.reducedMotion !== 'reduce' && !check.orbit.orbitPlayback.includes('Playback')) && `${check.viewport}: bounded orbit playback did not start`,
  check.orbit.hash !== '#space-center-orbits' && `${check.viewport}: Space Center wing deep link was not updated`,
  (check.orbit.canvas.hidden || !check.orbit.canvas.width) && `${check.viewport}: orbit WebGL canvas did not render`,
  (check.orbit.updated.includes('refresh required') && !check.orbit.staleBanner) && `${check.viewport}: stale orbit snapshot lacks visible warning`,
  (check.sky.cards !== 9 || !check.sky.canvas.width) && `${check.viewport}: sky calculation did not render all modeled bodies`,
  (check.sky.light === '—' || check.sky.moonPhase === '—') && `${check.viewport}: sky conditions did not calculate`,
  !check.sky.status.includes('Entered coordinates') && `${check.viewport}: coordinate recalculation failed`,
  (check.deepSpace.selected !== 'xray' || !check.deepSpace.feedback.startsWith('Correct')) && `${check.viewport}: deep-space evidence interaction failed`,
  (check.deepSpace.images.some((image) => !image.complete || image.width < 1000)) && `${check.viewport}: a deep-space observation did not load at reviewed resolution`,
  (!Number.isFinite(check.deepSpace.video.duration) || check.deepSpace.video.duration < 30 || check.deepSpace.video.preload !== 'metadata') && `${check.viewport}: NASA spectrum film metadata did not load as designed`,
  (check.deepSpace.curtain !== '72%' || check.deepSpace.pillarsCurtain !== '68%') && `${check.viewport}: an observation curtain did not respond`,
  (check.mars.requestedSol !== '2500' || Number(check.mars.sol) <= 1 || check.mars.cards !== 3 || check.mars.canvas.width < 300) && `${check.viewport}: Mars expedition route did not render`,
  Number(check.launches.count) < 10 && `${check.viewport}: cached launch schedule did not load`,
  !(Number(check.launches.filteredCount) > 0 && Number(check.launches.filteredCount) < Number(check.launches.count)) && `${check.viewport}: launch filter did not narrow records`,
  (check.launches.countdown === '—' || check.launches.cards < 10) && `${check.viewport}: launch board did not render`,
  (check.launches.updated.includes('refresh required') && !check.launches.staleBanner) && `${check.viewport}: stale launch snapshot lacks visible warning`,
  check.museumPortals !== 4 && `${check.viewport}: mission portals are incomplete`,
  !check.semantics.noHorizontalOverflow && `${check.viewport}: horizontal overflow detected`,
  (check.semantics.tabs !== 7 || check.semantics.tabPanels !== 7) && `${check.viewport}: tab semantics are incomplete`,
  (!check.semantics.solarNamed || !check.semantics.orbitNamed || !check.semantics.skyNamed || !check.semantics.marsNamed) && `${check.viewport}: an interactive canvas lacks an accessible name`,
  (!check.semantics.telemetryBoundary || !check.semantics.ephemerisBoundary || !check.semantics.skyBoundary || !check.semantics.deepBoundary || !check.semantics.marsBoundary || !check.semantics.launchBoundary) && `${check.viewport}: a science or schedule boundary is missing`,
  (check.reducedMotion === 'reduce' && check.solar.reducedMotionPaused !== 'true') && `${check.viewport}: reduced motion did not pause orbit animation`,
  check.consoleProblems.length && `${check.viewport}: ${check.consoleProblems.join(' | ')}`
].filter(Boolean));

report.status = failures.length ? 'failed' : 'passed';
report.failures = failures;
await fs.writeFile(path.join(root, 'outputs', 'space-center-browser-report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exitCode = 1;

