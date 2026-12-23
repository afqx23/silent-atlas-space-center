import * as THREE from './vendor/three.module.js';
import { json2satrec } from './vendor/satellite/io.js';
import { propagate } from './vendor/satellite/propagation/propagate.js';
import { gstime } from './vendor/satellite/propagation/gstime.js';
import { eciToGeodetic, degreesLat, degreesLong } from './vendor/satellite/transforms.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const webglAvailable = (() => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGL2RenderingContext && canvas.getContext('webgl2')) || Boolean(canvas.getContext('webgl'));
  } catch {
    return false;
  }
})();
const qualityProfile = (() => {
  const memory = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  const constrained = navigator.connection?.saveData || memory <= 2 || cores <= 2 || innerWidth < 600;
  return constrained
    ? { antialias: false, pixelRatio: 1.25, starFactor: .42 }
    : { antialias: true, pixelRatio: 1.75, starFactor: 1 };
})();

const center = $('#space-center');
const tabs = $$('[data-center-wing]');
const panels = $$('[data-wing-panel]');
let solarExperience;
let orbitExperience;
let skyExperience;
let launchExperience;
let deepSpaceExperience;
let marsExpeditionExperience;

function announceFallback(canvas, status, message) {
  canvas.hidden = true;
  status.textContent = message;
  status.closest('.center-viewport')?.classList.add('webgl-fallback');
}

function applyWing(name, focusTab = false) {
  tabs.forEach((tab) => {
    const active = tab.dataset.centerWing === name;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    tab.style.viewTransitionName = active && document.startViewTransition && !reducedMotion.matches ? 'active-wing-tab' : '';
    if (active && focusTab) tab.focus();
  });
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.wingPanel !== name;
  });
  if (name === 'solar') {
    solarExperience ??= createSolarExperience();
    solarExperience?.resize();
  }
  if (name === 'orbits') {
    orbitExperience ??= createOrbitExperience();
    orbitExperience?.resize();
  }
  if (name === 'sky') {
    skyExperience ??= createSkyExperience();
    skyExperience?.resize();
  }
  if (name === 'deep') deepSpaceExperience ??= createDeepSpaceExperience();
  if (name === 'mars') marsExpeditionExperience ??= createMarsExpeditionExperience();
  if (name === 'launches') launchExperience ??= createLaunchExperience();
  if (name !== 'deep') $('#panel-deep video')?.pause();
}

function activateWing(name, focusTab = false, updateUrl = true) {
  const update = () => {
    applyWing(name, focusTab);
    if (updateUrl && location.hash !== `#space-center-${name}`) history.replaceState(null, '', `#space-center-${name}`);
  };
  if (document.startViewTransition && !reducedMotion.matches) {
    document.startViewTransition(update);
  } else {
    update();
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateWing(tab.dataset.centerWing));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    activateWing(tabs[next].dataset.centerWing, true);
  });
});

function makeRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: qualityProfile.antialias, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, qualityProfile.pixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  return renderer;
}

function addStarField(scene, count = 1400, radius = 90) {
  count = Math.max(240, Math.round(count * qualityProfile.starFactor));
  const positions = new Float32Array(count * 3);
  let seed = 4171;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i += 1) {
    const distance = radius * (.45 + random() * .55);
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    positions[i * 3] = distance * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = distance * Math.cos(phi);
    positions[i * 3 + 2] = distance * Math.sin(phi) * Math.sin(theta);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0xb9dfff, size: .075, sizeAttenuation: true, transparent: true, opacity: .72 });
  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
  return stars;
}

function bindSceneControls(canvas, object, camera, limits = { min: 16, max: 70 }) {
  let dragging = false;
  let moved = false;
  let x = 0;
  let y = 0;
  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    moved = false;
    x = event.clientX;
    y = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    moved ||= Math.abs(dx) + Math.abs(dy) > 3;
    object.rotation.y += dx * .004;
    object.rotation.x = THREE.MathUtils.clamp(object.rotation.x + dy * .003, -.75, .75);
    x = event.clientX;
    y = event.clientY;
  });
  const release = (event) => {
    dragging = false;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    camera.position.z = THREE.MathUtils.clamp(camera.position.z + event.deltaY * .018, limits.min, limits.max);
  }, { passive: false });
  return () => moved;
}

function observeVisibility(element, callback) {
  const observer = new IntersectionObserver(([entry]) => callback(entry.isIntersecting), { rootMargin: '150px' });
  observer.observe(element);
  return observer;
}

function createSolarExperience() {
  const canvas = $('#solar-system-canvas');
  const status = $('#solar-status');
  if (!canvas || !status) return null;
  if (!webglAvailable) {
    announceFallback(canvas, status, 'Interactive 3D is unavailable here. The physical values and mission galleries remain fully usable.');
    return { resize() {} };
  }

  const state = { visible: true, paused: reducedMotion.matches, speed: 32, simDays: 0, last: performance.now(), bodies: [], selected: null };
  if (state.paused) {
    $('#solar-toggle').setAttribute('aria-pressed', 'true');
    $('#solar-toggle').textContent = 'Resume motion';
  }
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020408);
  scene.fog = new THREE.FogExp2(0x020408, .008);
  const camera = new THREE.PerspectiveCamera(46, 1, .1, 180);
  camera.position.set(0, 18, 43);
  camera.lookAt(0, 0, 0);
  const system = new THREE.Group();
  system.rotation.x = -.23;
  scene.add(system);
  addStarField(scene, 1800, 105);
  scene.add(new THREE.AmbientLight(0x5f7590, .38));
  const sunLight = new THREE.PointLight(0xffe6bb, 1600, 85, 1.7);
  system.add(sunLight);
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(1.8, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd18a })
  );
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(2.05, 40, 24),
    new THREE.MeshBasicMaterial({ color: 0xffa54b, transparent: true, opacity: .14, blending: THREE.AdditiveBlending, side: THREE.BackSide })
  );
  system.add(sun, corona);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const moved = bindSceneControls(canvas, system, camera, { min: 15, max: 67 });

  const orbitRadius = (au) => 4.1 + Math.log10(1 + au) * 18;
  const displayRadius = (radiusKm) => .28 + Math.log10(Math.max(radiusKm, 2300) / 2300) * .62;

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function updatePlanetLedger(body) {
    state.selected = body;
    $('#planet-name').textContent = body.name;
    $('#planet-kind').textContent = `${body.name} is shown on a compressed museum scale; the values below retain physical units.`;
    $('#planet-distance').textContent = `${body.semi_major_axis_au.toLocaleString()} AU`;
    $('#planet-period').textContent = body.orbital_period_days < 1000
      ? `${body.orbital_period_days.toLocaleString()} days`
      : `${(body.orbital_period_days / 365.25).toFixed(1)} years`;
    $('#planet-radius').textContent = `${body.radius_km.toLocaleString()} km`;
    $$('#planet-dock button').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.planet === body.id)));
    status.textContent = `${body.name} selected. Drag to orbit the view; scroll or pinch to change distance.`;
  }

  function focusBody(body) {
    updatePlanetLedger(body);
    const world = new THREE.Vector3();
    body.mesh.getWorldPosition(world);
    const targetDistance = Math.max(8, body.displayRadius * 7);
    camera.position.set(world.x + targetDistance * .5, world.y + targetDistance * .42, world.z + targetDistance);
    camera.lookAt(world);
  }

  fetch('data/planetary_explorer.json')
    .then((response) => {
      if (!response.ok) throw new Error(`Planet data returned ${response.status}`);
      return response.json();
    })
    .then((data) => {
      data.bodies.forEach((body) => {
        const radius = orbitRadius(body.semi_major_axis_au);
        const points = [];
        for (let i = 0; i <= 160; i += 1) {
          const angle = i / 160 * Math.PI * 2;
          points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
        }
        const orbit = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(points),
          new THREE.LineBasicMaterial({ color: 0x5c718e, transparent: true, opacity: .25 })
        );
        system.add(orbit);
        const material = new THREE.MeshStandardMaterial({ color: body.color, roughness: .78, metalness: .02 });
        const size = displayRadius(body.radius_km);
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 32, 24), material);
        mesh.userData.planet = body;
        system.add(mesh);
        if (body.id === 'saturn') {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(size * 1.35, size * 2.15, 64),
            new THREE.MeshBasicMaterial({ color: 0xcdbb91, transparent: true, opacity: .62, side: THREE.DoubleSide })
          );
          ring.rotation.x = Math.PI / 2.25;
          mesh.add(ring);
        }
        const enriched = { ...body, mesh, orbitRadius: radius, displayRadius: size };
        mesh.userData.planet = enriched;
        state.bodies.push(enriched);
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.planet = body.id;
        button.style.setProperty('--planet-color', body.color);
        button.setAttribute('aria-pressed', 'false');
        button.textContent = body.name;
        button.addEventListener('click', () => focusBody(enriched));
        $('#planet-dock').append(button);
      });
      status.textContent = 'Eight worlds ready. Select a planet or drag the system.';
      resize();
    })
    .catch((error) => {
      console.error('Solar System data could not load', error);
      status.textContent = 'Planet data is temporarily unavailable. The rest of the museum remains open.';
    });

  canvas.addEventListener('click', (event) => {
    if (moved()) return;
    const bounds = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(state.bodies.map((body) => body.mesh), false)[0];
    if (hit?.object.userData.planet) focusBody(hit.object.userData.planet);
  });

  $('#solar-toggle').addEventListener('click', (event) => {
    state.paused = !state.paused;
    event.currentTarget.setAttribute('aria-pressed', String(state.paused));
    event.currentTarget.textContent = state.paused ? 'Resume motion' : 'Pause motion';
    status.textContent = state.paused ? 'Orbital motion paused.' : 'Orbital motion resumed.';
  });
  $('#solar-speed').addEventListener('change', (event) => { state.speed = Number(event.currentTarget.value); });
  $('#solar-reset').addEventListener('click', () => {
    state.selected = null;
    camera.position.set(0, 18, 43);
    camera.lookAt(0, 0, 0);
    system.rotation.set(-.23, 0, 0);
    $('#planet-name').textContent = 'Solar System';
    $('#planet-kind').textContent = 'Select a world to bring it into the museum light.';
    $('#planet-distance').textContent = 'Readable scale';
    $('#planet-period').textContent = 'Eight worlds';
    $('#planet-radius').textContent = 'Physical values';
    $$('#planet-dock button').forEach((button) => button.setAttribute('aria-pressed', 'false'));
    status.textContent = 'Overview restored.';
  });

  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) {
      state.paused = true;
      $('#solar-toggle').setAttribute('aria-pressed', 'true');
      $('#solar-toggle').textContent = 'Resume motion';
    }
  });
  observeVisibility(canvas, (visible) => { state.visible = visible; });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => { state.last = performance.now(); });

  function animate(now) {
    requestAnimationFrame(animate);
    const delta = Math.min((now - state.last) / 1000, .1);
    state.last = now;
    if (!state.visible || document.hidden) return;
    if (!state.paused) state.simDays += delta * state.speed;
    state.bodies.forEach((body) => {
      const angle = THREE.MathUtils.degToRad(body.start_angle_deg) + (state.simDays / body.orbital_period_days) * Math.PI * 2;
      body.mesh.position.set(
        Math.cos(angle) * body.orbitRadius,
        Math.sin(angle) * Math.sin(THREE.MathUtils.degToRad(body.inclination_deg)) * body.orbitRadius,
        Math.sin(angle) * body.orbitRadius
      );
      body.mesh.rotation.y += state.paused ? 0 : delta * .25;
    });
    sun.rotation.y += state.paused ? 0 : delta * .035;
    renderer.render(scene, camera);
  }
  resize();
  requestAnimationFrame(animate);
  return { resize };
}

function createOrbitExperience() {
  const canvas = $('#orbit-canvas');
  const status = $('#orbit-status');
  if (!canvas || !status) return null;
  if (!webglAvailable) {
    announceFallback(canvas, status, 'Orbit graphics require WebGL. The dataset status and evidence boundary remain available.');
    return { resize() {} };
  }
  const state = { visible: true, records: [], filter: 'all', selected: null, lastUpdate: 0, snapshotStale: false, currentDate: new Date(), liveTime: true, playing: false, playbackEnd: null };
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x02050a);
  const camera = new THREE.PerspectiveCamera(43, 1, .1, 120);
  camera.position.set(0, 5.5, 15);
  camera.lookAt(0, 0, 0);
  const world = new THREE.Group();
  world.rotation.x = -.16;
  scene.add(world);
  addStarField(scene, 1200, 80);
  scene.add(new THREE.AmbientLight(0x7396b7, .55));
  const key = new THREE.DirectionalLight(0xd9edff, 2.6);
  key.position.set(8, 5, 9);
  scene.add(key);
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(3, 64, 40),
    new THREE.MeshPhongMaterial({ color: 0x102c45, emissive: 0x04111c, specular: 0x4f91b0, shininess: 28 })
  );
  const grid = new THREE.Mesh(
    new THREE.SphereGeometry(3.018, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0x66d9f2, wireframe: true, transparent: true, opacity: .12 })
  );
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(3.16, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0x3aa9e8, transparent: true, opacity: .08, side: THREE.BackSide, blending: THREE.AdditiveBlending })
  );
  world.add(earth, grid, atmosphere);
  bindSceneControls(canvas, world, camera, { min: 8, max: 29 });

  const stationGeometry = new THREE.BufferGeometry();
  const brightGeometry = new THREE.BufferGeometry();
  const stationPoints = new THREE.Points(stationGeometry, new THREE.PointsMaterial({ color: 0x9df0c8, size: .11, transparent: true, opacity: .9 }));
  const brightPoints = new THREE.Points(brightGeometry, new THREE.PointsMaterial({ color: 0x7ae6ff, size: .075, transparent: true, opacity: .82 }));
  world.add(stationPoints, brightPoints);
  const selectedMarker = new THREE.Mesh(
    new THREE.SphereGeometry(.13, 18, 12),
    new THREE.MeshBasicMaterial({ color: 0xffc778 })
  );
  const trail = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffc778, transparent: true, opacity: .7 }));
  world.add(selectedMarker, trail);

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function toDisplayPosition(position) {
    const scale = 3 / 6378.135;
    return new THREE.Vector3(position.x * scale, position.z * scale, -position.y * scale);
  }

  function validPropagation(item, date) {
    try {
      const result = propagate(item.satrec, date, { communityDecayCheckEnabled: true });
      if (!result?.position || !result?.velocity || typeof result.position === 'boolean') return null;
      if (![result.position.x, result.position.y, result.position.z].every(Number.isFinite)) return null;
      return result;
    } catch {
      return null;
    }
  }

  function updateTrail(item, centerDate) {
    const samples = [];
    for (let minute = -45; minute <= 45; minute += 2) {
      const result = validPropagation(item, new Date(centerDate.getTime() + minute * 60000));
      if (result) samples.push(toDisplayPosition(result.position));
    }
    trail.geometry.dispose();
    trail.geometry = new THREE.BufferGeometry().setFromPoints(samples);
  }

  function localInputValue(date) {
    const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return shifted.toISOString().slice(0, 16);
  }

  function updateTimeLabel() {
    const input = $('#orbit-time');
    const label = $('#orbit-time-label');
    if (input) input.value = localInputValue(state.currentDate);
    if (label) label.textContent = state.playing
      ? `Playback · ${state.currentDate.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`
      : state.liveTime
      ? `Live prediction · ${state.currentDate.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`
      : `Manual prediction · ${state.currentDate.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`;
  }

  function motionLabel(item, date, currentLatitude) {
    const later = validPropagation(item, new Date(date.getTime() + 30000));
    if (!later) return 'Direction unavailable';
    const geo = eciToGeodetic(later.position, gstime(new Date(date.getTime() + 30000)));
    const nextLatitude = degreesLat(geo.latitude);
    const difference = nextLatitude - currentLatitude;
    if (Math.abs(difference) < .03) return 'Near east–west';
    return difference > 0 ? 'Northbound' : 'Southbound';
  }

  function updatePositions(date = new Date()) {
    const stations = [];
    const bright = [];
    let selectedResult = null;
    state.records.forEach((item) => {
      const result = validPropagation(item, date);
      if (!result) return;
      const point = toDisplayPosition(result.position);
      if (item.group === 'stations') stations.push(point.x, point.y, point.z);
      else bright.push(point.x, point.y, point.z);
      if (item === state.selected) selectedResult = result;
    });
    stationGeometry.setAttribute('position', new THREE.Float32BufferAttribute(stations, 3));
    brightGeometry.setAttribute('position', new THREE.Float32BufferAttribute(bright, 3));
    stationPoints.visible = state.filter === 'all' || state.filter === 'stations';
    brightPoints.visible = state.filter === 'all' || state.filter === 'bright';
    if (selectedResult && state.selected) {
      const displayed = toDisplayPosition(selectedResult.position);
      selectedMarker.position.copy(displayed);
      const geo = eciToGeodetic(selectedResult.position, gstime(date));
      const latitude = degreesLat(geo.latitude);
      const longitude = degreesLong(geo.longitude);
      const speed = Math.hypot(selectedResult.velocity.x, selectedResult.velocity.y, selectedResult.velocity.z);
      $('#satellite-altitude').textContent = `${geo.height.toFixed(0)} km`;
      $('#satellite-latitude').textContent = `${Math.abs(latitude).toFixed(2)}° ${latitude >= 0 ? 'N' : 'S'}`;
      $('#satellite-longitude').textContent = `${Math.abs(longitude).toFixed(2)}° ${longitude >= 0 ? 'E' : 'W'}`;
      $('#satellite-direction').textContent = motionLabel(state.selected, date, latitude);
      $('#satellite-speed').textContent = `${speed.toFixed(2)} km/s`;
    }
  }

  function selectRecord(index) {
    state.selected = state.records[index] || state.records[0];
    if (!state.selected) return;
    updateTrail(state.selected, state.currentDate);
    updatePositions(state.currentDate);
    status.textContent = state.snapshotStale
      ? `${state.selected.name} selected. This is an SGP4 prediction from a stale cached element set; refresh required for current accuracy.`
      : `${state.selected.name} selected. Position is an SGP4 prediction from the cached element epoch.`;
  }

  fetch('data/live/satellites_omm.json')
    .then((response) => {
      if (!response.ok) throw new Error(`Orbit data returned ${response.status}`);
      return response.json();
    })
    .then((data) => {
      state.records = data.records.map((record) => {
        try {
          return { record, name: record.OBJECT_NAME, group: record.silent_atlas_group, satrec: json2satrec(record) };
        } catch {
          return null;
        }
      }).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
      const select = $('#satellite-select');
      select.replaceChildren();
      state.records.forEach((item, index) => {
        const option = document.createElement('option');
        option.value = String(index);
        option.textContent = `${item.name} · ${item.record.NORAD_CAT_ID}`;
        if (item.record.NORAD_CAT_ID === 25544) option.selected = true;
        select.append(option);
      });
      select.disabled = false;
      select.addEventListener('change', () => selectRecord(Number(select.value)));
      $('#orbit-count').textContent = state.records.length.toLocaleString();
      const retrieved = new Date(data.retrieved_at);
      const ageMs = Date.now() - retrieved.getTime();
      state.snapshotStale = !Number.isFinite(retrieved.getTime()) || ageMs >= 24 * 60 * 60 * 1000;
      const ageDays = Number.isFinite(ageMs) && ageMs >= 0 ? Math.floor(ageMs / (24 * 60 * 60 * 1000)) : null;
      const freshness = state.snapshotStale
        ? ` · snapshot is ${ageDays === null ? 'undated' : `${ageDays} day${ageDays === 1 ? '' : 's'} old`}; refresh required for current accuracy`
        : ' · snapshot is less than a day old';
      $('#panel-orbits')?.classList.toggle('is-stale', state.snapshotStale);
      $('#orbit-updated').textContent = `Element set baked ${retrieved.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}${freshness}`;
      const initial = Math.max(0, state.records.findIndex((item) => item.record.NORAD_CAT_ID === 25544));
      select.value = String(initial);
      selectRecord(initial);
      status.textContent = state.snapshotStale
        ? `${state.records.length} public orbital records ready. ISS selected. Cached element set is stale; refresh required for current accuracy.`
        : `${state.records.length} public orbital records ready. ISS selected.`;
      resize();
    })
    .catch((error) => {
      console.error('Orbit data could not load', error);
      status.textContent = 'The cached orbit layer is temporarily unavailable. No estimated positions are being shown.';
      $('#satellite-select').replaceChildren(new Option('Orbit data unavailable'));
    });

  $$('.orbit-filters button').forEach((button) => {
    button.addEventListener('click', () => {
      state.filter = button.dataset.orbitFilter;
      $$('.orbit-filters button').forEach((item) => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      status.textContent = state.filter === 'all' ? 'Showing the full curated layer.' : `Showing ${button.textContent.toLowerCase()}.`;
      updatePositions(state.currentDate);
    });
  });
  $('#orbit-time')?.addEventListener('change', (event) => {
    const next = new Date(event.currentTarget.value);
    if (!Number.isFinite(next.getTime())) return;
    state.currentDate = next;
    state.liveTime = false;
    updateTimeLabel();
    if (state.selected) updateTrail(state.selected, state.currentDate);
    updatePositions(state.currentDate);
    status.textContent = `Showing an SGP4 prediction for ${state.currentDate.toLocaleString()}.`;
  });
  $('#orbit-now')?.addEventListener('click', () => {
    state.currentDate = new Date();
    state.liveTime = true;
    state.playing = false;
    state.playbackEnd = null;
    $('#orbit-playback')?.setAttribute('aria-pressed', 'false');
    if ($('#orbit-playback')) $('#orbit-playback').textContent = 'Play 2 h arc';
    updateTimeLabel();
    if (state.selected) updateTrail(state.selected, state.currentDate);
    updatePositions(state.currentDate);
    status.textContent = 'Live prediction restored.';
  });
  $$('[data-orbit-offset]').forEach((button) => button.addEventListener('click', () => {
    const offset = Number(button.dataset.orbitOffset);
    if (!Number.isFinite(offset)) return;
    state.currentDate = new Date(state.currentDate.getTime() + offset * 60000);
    state.liveTime = false;
    state.playing = false;
    state.playbackEnd = null;
    $('#orbit-playback')?.setAttribute('aria-pressed', 'false');
    if ($('#orbit-playback')) $('#orbit-playback').textContent = 'Play 2 h arc';
    updateTimeLabel();
    if (state.selected) updateTrail(state.selected, state.currentDate);
    updatePositions(state.currentDate);
    status.textContent = `Showing an SGP4 prediction for ${state.currentDate.toLocaleString()}.`;
  }));
  $('#orbit-playback')?.addEventListener('click', (event) => {
    if (reducedMotion.matches) {
      status.textContent = 'Playback is paused for reduced motion. Use the date and step controls instead.';
      return;
    }
    state.playing = !state.playing;
    state.liveTime = false;
    state.playbackEnd = state.playing ? new Date(state.currentDate.getTime() + 2 * 60 * 60 * 1000) : null;
    event.currentTarget.setAttribute('aria-pressed', String(state.playing));
    event.currentTarget.textContent = state.playing ? 'Stop playback' : 'Play 2 h arc';
    status.textContent = state.playing
      ? 'Playing a bounded two-hour SGP4 prediction arc; this is not recorded telemetry.'
      : `Showing an SGP4 prediction for ${state.currentDate.toLocaleString()}.`;
    updateTimeLabel();
  });
  if ($('#orbit-playback')) {
    $('#orbit-playback').disabled = reducedMotion.matches;
    reducedMotion.addEventListener('change', (event) => {
      $('#orbit-playback').disabled = event.matches;
      if (event.matches && state.playing) {
        state.playing = false;
        state.playbackEnd = null;
        $('#orbit-playback').setAttribute('aria-pressed', 'false');
        $('#orbit-playback').textContent = 'Play 2 h arc';
      }
    });
  }
  observeVisibility(canvas, (visible) => { state.visible = visible; });
  window.addEventListener('resize', resize, { passive: true });

  function animate(now) {
    requestAnimationFrame(animate);
    if (!state.visible || document.hidden) return;
    if (now - state.lastUpdate > 1000) {
      if (state.liveTime) state.currentDate = new Date();
      if (state.playing) {
        state.currentDate = new Date(state.currentDate.getTime() + 60 * 1000);
        if (state.playbackEnd && state.currentDate >= state.playbackEnd) {
          state.currentDate = state.playbackEnd;
          state.playing = false;
          state.playbackEnd = null;
          $('#orbit-playback')?.setAttribute('aria-pressed', 'false');
          if ($('#orbit-playback')) $('#orbit-playback').textContent = 'Play 2 h arc';
          status.textContent = 'Playback complete. The final frame remains a bounded SGP4 prediction.';
        }
      }
      updateTimeLabel();
      updatePositions(state.currentDate);
      state.lastUpdate = now;
    }
    if (!reducedMotion.matches) earth.rotation.y += .00045;
    grid.rotation.y = earth.rotation.y;
    renderer.render(scene, camera);
  }
  updateTimeLabel();
  resize();
  requestAnimationFrame(animate);
  return { resize };
}

function createSkyExperience() {
  const Astronomy = window.Astronomy;
  const canvas = $('#sky-canvas');
  const status = $('#sky-status');
  if (!canvas || !status) return null;
  if (!Astronomy) {
    status.textContent = 'The local astronomy calculation library did not load. No sky positions are being estimated.';
    return { resize() {} };
  }

  const bodies = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
  const colors = {
    Sun: '#ffd37a', Moon: '#eef5ff', Mercury: '#aaa79e', Venus: '#e2b56f', Mars: '#e36f47',
    Jupiter: '#d9b28d', Saturn: '#dccb97', Uranus: '#8be0e5', Neptune: '#5d7cff'
  };
  const state = { results: [], date: new Date(), latitude: 3.139, longitude: 101.6869, locationLabel: 'Kuala Lumpur example' };
  const context = canvas.getContext('2d');

  function localInputValue(date) {
    const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return shifted.toISOString().slice(0, 16);
  }

  $('#sky-time').value = localInputValue(state.date);

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSky(width, height);
  }

  function drawSky(width = canvas.clientWidth, height = canvas.clientHeight) {
    if (!width || !height) return;
    const gradient = context.createRadialGradient(width * .5, height * .57, 10, width * .5, height * .57, Math.max(width, height) * .68);
    gradient.addColorStop(0, '#12314b');
    gradient.addColorStop(.5, '#071522');
    gradient.addColorStop(1, '#02050a');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height * .55;
    const radius = Math.max(80, Math.min(width * .42, height * .39));
    context.save();
    context.strokeStyle = 'rgba(160,220,240,.22)';
    context.lineWidth = 1;
    for (const altitude of [0, 30, 60]) {
      const ring = radius * (90 - altitude) / 90;
      context.beginPath();
      context.arc(cx, cy, ring, 0, Math.PI * 2);
      context.stroke();
    }
    for (let azimuth = 0; azimuth < 360; azimuth += 45) {
      const angle = azimuth * Math.PI / 180;
      context.beginPath();
      context.moveTo(cx, cy);
      context.lineTo(cx + Math.sin(angle) * radius, cy - Math.cos(angle) * radius);
      context.stroke();
    }
    context.fillStyle = 'rgba(219,235,245,.72)';
    context.font = '700 13px system-ui, sans-serif';
    context.textAlign = 'center';
    context.fillText('N', cx, cy - radius - 13);
    context.fillText('E', cx + radius + 13, cy + 4);
    context.fillText('S', cx, cy + radius + 22);
    context.fillText('W', cx - radius - 13, cy + 4);

    state.results.filter((item) => item.altitude >= 0).forEach((item) => {
      const distance = radius * (90 - Math.min(90, item.altitude)) / 90;
      const angle = item.azimuth * Math.PI / 180;
      const x = cx + Math.sin(angle) * distance;
      const y = cy - Math.cos(angle) * distance;
      context.beginPath();
      context.fillStyle = colors[item.name];
      context.shadowColor = colors[item.name];
      context.shadowBlur = item.name === 'Sun' || item.name === 'Moon' ? 16 : 9;
      context.arc(x, y, item.name === 'Sun' ? 7 : item.name === 'Moon' ? 6 : 4, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = '#f4f1e8';
      context.font = '600 12px system-ui, sans-serif';
      context.fillText(item.name, x, y - 11);
    });
    context.restore();
  }

  function phaseName(angle) {
    const phase = ((angle % 360) + 360) % 360;
    if (phase < 22.5 || phase >= 337.5) return 'New Moon';
    if (phase < 67.5) return 'Waxing crescent';
    if (phase < 112.5) return 'First quarter';
    if (phase < 157.5) return 'Waxing gibbous';
    if (phase < 202.5) return 'Full Moon';
    if (phase < 247.5) return 'Waning gibbous';
    if (phase < 292.5) return 'Last quarter';
    return 'Waning crescent';
  }

  function formatEvent(astroTime) {
    if (!astroTime?.date) return 'No event found';
    return astroTime.date.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });
  }

  function renderObjectList() {
    const list = $('#sky-object-list');
    list.replaceChildren();
    state.results.forEach((item) => {
      const card = document.createElement('article');
      card.className = `sky-object-card${item.altitude >= 0 ? ' above' : ''}`;
      const header = document.createElement('header');
      const name = document.createElement('h4');
      name.textContent = item.name;
      const dot = document.createElement('span');
      dot.className = 'sky-object-dot';
      dot.style.setProperty('--body-color', colors[item.name]);
      dot.setAttribute('aria-hidden', 'true');
      header.append(name, dot);
      const facts = document.createElement('dl');
      for (const [label, value] of [['Altitude', `${item.altitude.toFixed(1)}°`], ['Azimuth', `${item.azimuth.toFixed(1)}°`]]) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value;
        row.append(term, detail);
        facts.append(row);
      }
      const horizon = document.createElement('small');
      horizon.textContent = item.altitude >= 0 ? 'Above geometric horizon' : 'Below geometric horizon';
      card.append(header, facts, horizon);
      list.append(card);
    });
  }

  function calculate() {
    const latitude = Number($('#sky-latitude').value);
    const longitude = Number($('#sky-longitude').value);
    const date = new Date($('#sky-time').value);
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180 || Number.isNaN(date.getTime())) {
      status.textContent = 'Enter a valid latitude, longitude and date before calculating.';
      return;
    }
    try {
      const observer = new Astronomy.Observer(latitude, longitude, 0);
      state.latitude = latitude;
      state.longitude = longitude;
      state.date = date;
      state.results = bodies.map((name) => {
        const body = Astronomy.Body[name];
        const equatorial = Astronomy.Equator(body, date, observer, true, true);
        const horizontal = Astronomy.Horizon(date, observer, equatorial.ra, equatorial.dec, 'normal');
        return { name, altitude: horizontal.altitude, azimuth: horizontal.azimuth };
      });
      const sun = state.results.find((item) => item.name === 'Sun');
      const light = sun.altitude >= -.833 ? 'Daylight' : sun.altitude >= -6 ? 'Civil twilight' : sun.altitude >= -12 ? 'Nautical twilight' : sun.altitude >= -18 ? 'Astronomical twilight' : 'Astronomical night';
      const moonAngle = Astronomy.MoonPhase(date);
      const moonLight = Astronomy.Illumination(Astronomy.Body.Moon, date).phase_fraction * 100;
      $('#sky-light').textContent = light;
      $('#sky-moon-phase').textContent = phaseName(moonAngle);
      $('#sky-moon-light').textContent = `${moonLight.toFixed(0)}%`;
      $('#sky-sunrise').textContent = formatEvent(Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, 1, date, 2));
      $('#sky-sunset').textContent = formatEvent(Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, date, 2));
      const above = state.results.filter((item) => item.altitude >= 0).map((item) => item.name);
      status.textContent = `${state.locationLabel}: ${above.length} modeled bodies above the horizon at ${date.toLocaleString()}.`;
      canvas.setAttribute('aria-label', `Calculated horizon map for ${state.locationLabel}. Above the horizon: ${above.join(', ') || 'none of the modeled bodies'}.`);
      renderObjectList();
      resize();
    } catch (error) {
      console.error('Sky calculation failed', error);
      status.textContent = 'The requested sky calculation could not be completed. Check the coordinates and time.';
    }
  }

  $('#calculate-sky').addEventListener('click', () => {
    state.locationLabel = 'Entered coordinates';
    calculate();
  });
  $('#sky-now').addEventListener('click', () => {
    const now = new Date();
    $('#sky-time').value = localInputValue(now);
    calculate();
  });
  $('#sky-geolocate').addEventListener('click', () => {
    if (!navigator.geolocation) {
      status.textContent = 'This browser does not provide location access. Enter coordinates instead.';
      return;
    }
    status.textContent = 'Waiting for your browser’s location permission…';
    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords;
      $('#sky-latitude').value = latitude.toFixed(4);
      $('#sky-longitude').value = longitude.toFixed(4);
      state.locationLabel = 'Device location';
      calculate();
    }, () => {
      status.textContent = 'Location was not shared. The example coordinates remain available, or you can enter your own.';
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });
  window.addEventListener('resize', resize, { passive: true });
  calculate();
  return { resize, calculate };
}

function createLaunchExperience() {
  const state = { launches: [], next: null, timer: null, snapshotRetrievedAt: null, snapshotStale: false };
  const status = $('#launch-updated');
  if (!status) return null;

  function snapshotAgeLabel(retrievedAt) {
    const ageMs = Date.now() - retrievedAt.getTime();
    if (!Number.isFinite(ageMs) || ageMs < 0) return 'snapshot time is ahead of this device clock';
    if (ageMs < 24 * 60 * 60 * 1000) return 'snapshot is less than a day old';
    const ageDays = Math.floor(ageMs / (24 * 60 * 60 * 1000));
    return `snapshot is ${ageDays} day${ageDays === 1 ? '' : 's'} old; refresh required for current status`;
  }

  function formatSchedule(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Time unavailable' : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  }

  function updateCountdown() {
    if (!state.next) return;
    if (state.snapshotStale) {
      $('#launch-countdown').textContent = 'Awaiting refresh';
      $('#launch-countdown-label').textContent = 'cached schedule is stale; no live countdown';
      return;
    }
    const difference = new Date(state.next.net).getTime() - Date.now();
    if (!Number.isFinite(difference)) {
      $('#launch-countdown').textContent = '—';
      $('#launch-countdown-label').textContent = 'schedule unavailable';
      return;
    }
    if (difference <= 0) {
      $('#launch-countdown').textContent = 'Awaiting update';
      $('#launch-countdown-label').textContent = 'scheduled time passed; outcome not inferred';
      return;
    }
    const totalSeconds = Math.floor(difference / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    $('#launch-countdown').textContent = days > 0 ? `${days}d ${hours}h ${minutes}m` : `${hours}h ${minutes}m ${seconds}s`;
    $('#launch-countdown-label').textContent = 'until the currently scheduled time';
  }

  function showFeatured(launch) {
    state.next = launch;
    const providerStatus = launch.status?.name || 'Status unavailable';
    $('#next-launch-status').textContent = state.snapshotStale ? `Snapshot stale · ${providerStatus}` : providerStatus;
    $('#next-launch-provider').textContent = launch.provider || 'Provider not listed';
    $('#next-launch-name').textContent = launch.name;
    $('#next-launch-mission').textContent = launch.mission?.description || 'No mission description is included in this schedule record.';
    $('#next-launch-time').textContent = `${formatSchedule(launch.net)} · ${launch.net_precision?.name || 'precision not listed'}`;
    $('#next-launch-rocket').textContent = launch.rocket || 'Not listed';
    $('#next-launch-pad').textContent = [launch.pad?.name, launch.pad?.location].filter(Boolean).join(' · ') || 'Not listed';
    $('#next-launch-orbit').textContent = launch.mission?.orbit?.name || launch.mission?.type || 'Not listed';
    updateCountdown();
  }

  function makeLaunchCard(launch) {
    const card = document.createElement('article');
    card.className = 'launch-card';
    const time = document.createElement('time');
    time.dateTime = launch.net;
    time.textContent = formatSchedule(launch.net);
    const copy = document.createElement('div');
    const name = document.createElement('h4');
    name.textContent = launch.name;
    const description = document.createElement('p');
    description.textContent = launch.mission?.description || 'Mission details are not yet listed.';
    const meta = document.createElement('div');
    meta.className = 'launch-card-meta';
    for (const value of [launch.provider, launch.rocket, launch.pad?.location, launch.mission?.orbit?.name].filter(Boolean)) {
      const item = document.createElement('span');
      item.textContent = value;
      meta.append(item);
    }
    const recordStatus = document.createElement('span');
    recordStatus.className = 'launch-card-status';
    recordStatus.textContent = launch.status?.name || 'Status unavailable';
    copy.append(name, description, meta, recordStatus);
    card.append(time, copy);
    return card;
  }

  function renderList(query = '') {
    const normalized = query.trim().toLowerCase();
    const matches = state.launches.filter((launch) => [
      launch.name, launch.provider, launch.rocket, launch.pad?.name, launch.pad?.location,
      launch.mission?.name, launch.mission?.type, launch.mission?.orbit?.name
    ].filter(Boolean).join(' ').toLowerCase().includes(normalized));
    const list = $('#launch-list');
    list.replaceChildren(...matches.map(makeLaunchCard));
    $('#launch-count').textContent = String(matches.length);
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = 'No launch in this cached snapshot matches that filter.';
      list.append(empty);
    }
  }

  fetch('data/live/upcoming_launches.json')
    .then((response) => {
      if (!response.ok) throw new Error(`Launch data returned ${response.status}`);
      return response.json();
    })
    .then((data) => {
      state.launches = data.launches || [];
      if (!state.launches.length) throw new Error('Launch snapshot is empty');
      const retrieved = new Date(data.retrieved_at);
      state.snapshotRetrievedAt = retrieved;
      state.snapshotStale = !Number.isFinite(retrieved.getTime()) || Date.now() - retrieved.getTime() >= 24 * 60 * 60 * 1000;
      const freshness = snapshotAgeLabel(retrieved);
      $('#panel-launches')?.classList.toggle('is-stale', state.snapshotStale);
      status.textContent = `Snapshot retrieved ${retrieved.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} · ${freshness}`;
      showFeatured(state.launches[0]);
      renderList();
      state.timer = window.setInterval(updateCountdown, 1000);
    })
    .catch((error) => {
      console.error('Launch board data could not load', error);
      status.textContent = 'The cached launch schedule is unavailable. No launch time is being estimated.';
      $('#next-launch-name').textContent = 'Launch schedule unavailable';
      $('#next-launch-mission').textContent = 'Other museum and observatory wings remain available.';
    });
  $('#launch-search').addEventListener('input', (event) => renderList(event.currentTarget.value));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateCountdown(); });
  return { updateCountdown };
}

function createDeepSpaceExperience() {
  const stage = $('#spectrum-stage');
  const overlay = $('#spectrum-overlay');
  const status = $('#spectrum-status');
  if (!stage || !overlay || !status) return null;
  const state = { data: null, object: null, selected: 'xray', assets: new Map() };

  function assetPath(assetId) {
    const asset = state.assets.get(assetId);
    return asset ? asset.file : '';
  }

  function updateCurtain(element, value) {
    element.style.setProperty('--reveal', `${value}%`);
  }

  function selectSpectrum(id) {
    const record = state.object?.wavelengths.find((item) => item.id === id);
    if (!record) return;
    state.selected = id;
    overlay.src = assetPath(record.asset_id);
    $('#spectrum-stage-label').textContent = `${record.label} · ${record.observatory.replace(' Space Telescope', '')}`;
    $('#spectrum-slider-label').textContent = `${record.observatory.replace(' Space Telescope', '')} ${record.label}`;
    $('#spectrum-observatory').textContent = record.observatory;
    $('#spectrum-reveals').textContent = record.reveals;
    status.textContent = id === 'visible'
      ? 'Both sides show the same Hubble visible-light record. Choose another band to compare physical structures.'
      : `Comparing Hubble visible light with ${record.observatory} ${record.label.toLowerCase()} data.`;
    $$('[data-spectrum]').forEach((button) => {
      const active = button.dataset.spectrum === id;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  $('#spectrum-compare').addEventListener('input', (event) => updateCurtain(stage, event.currentTarget.value));
  $('#pillars-compare').addEventListener('input', (event) => updateCurtain($('#pillars-stage'), event.currentTarget.value));
  $$('[data-spectrum]').forEach((button) => button.addEventListener('click', () => selectSpectrum(button.dataset.spectrum)));
  $$('[data-spectrum-answer]').forEach((button) => button.addEventListener('click', () => {
    if (!state.data) return;
    const answer = button.dataset.spectrumAnswer;
    const correct = answer === state.data.learning_check.answer;
    $$('[data-spectrum-answer]').forEach((option) => {
      option.classList.remove('correct', 'incorrect');
      option.setAttribute('aria-pressed', 'false');
    });
    button.classList.add(correct ? 'correct' : 'incorrect');
    button.setAttribute('aria-pressed', 'true');
    $('#spectrum-feedback').textContent = correct
      ? `Correct. ${state.data.learning_check.explanation}`
      : `Not this band. ${state.data.learning_check.explanation}`;
    selectSpectrum(state.data.learning_check.answer);
  }));

  fetch('data/deep_sky_observatory.json')
    .then((response) => {
      if (!response.ok) throw new Error(`Deep-sky data returned ${response.status}`);
      return response.json();
    })
    .then((data) => {
      state.data = data;
      state.assets = new Map(data.assets.map((asset) => [asset.id, asset]));
      state.object = data.objects.find((item) => item.id === 'crab_nebula');
      if (!state.object) throw new Error('Crab Nebula record is missing');
      $('#spectrum-base').src = assetPath('crab_visible');
      $('#pillars-hubble').src = assetPath('pillars_hubble_visible');
      $('#pillars-webb').src = assetPath('pillars_webb_nircam');
      const video = $('.spectrum-film video');
      const videoSource = $('source[data-src]', video);
      video.poster = assetPath('crab_radio');
      videoSource.src = videoSource.dataset.src;
      video.load();
      $('#spectrum-distance').textContent = `${state.object.distance_light_years.toLocaleString()} light-years`;
      $('#spectrum-coordinates').textContent = `${state.object.right_ascension} · ${state.object.declination}`;
      selectSpectrum(state.selected);
      updateCurtain(stage, $('#spectrum-compare').value);
      updateCurtain($('#pillars-stage'), $('#pillars-compare').value);
    })
    .catch((error) => {
      console.error('Deep-space observatory data could not load', error);
      status.textContent = 'The bundled observation record is unavailable. No wavelength interpretation is being inferred.';
      $$('[data-spectrum], [data-spectrum-answer]').forEach((button) => { button.disabled = true; });
    });
  return { selectSpectrum };
}

function createMarsExpeditionExperience() {
  const canvas = $('#mars-expedition-canvas');
  const slider = $('#mars-sol');
  const status = $('#mars-route-status');
  if (!canvas || !slider || !status) return null;
  const context = canvas.getContext('2d');
  const state = { points: [], maxSol: 5081, bounds: null, data: null };
  const records = [
    { id: 'opportunity', label: 'Opportunity · MER-B', type: 'historical_record', title: 'Follow 5,081 sols of surface travel.', body: 'The complete PDS corrected-local traverse turns a rover log into a route you can inspect site by site.', href: '#investigation' },
    { id: 'insight', label: 'InSight · ELYSE', type: 'authentic_measurement', title: 'Listen for a marsquake.', body: 'S1222a is a verified seismic record from the Elysium Planitia station, with catalog phase picks and a declared sonification.', href: '#investigation' },
    { id: 'ingenuity', label: 'Ingenuity · 72 flights', type: 'historical_record', title: 'Read the airfield above the dust.', body: 'The complete NASA flight log lets you compare altitude, speed, distance and flight duration without inventing a route.', href: '#investigation' }
  ];

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * ratio));
    canvas.height = Math.max(1, Math.floor(rect.height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(Number(slider.value));
  }

  function routePoint(sol) {
    let nearest = state.points[0];
    for (const point of state.points) {
      if (Math.abs(point.endSol - sol) < Math.abs(nearest.endSol - sol)) nearest = point;
    }
    return nearest;
  }

  function draw(sol) {
    if (!state.points.length) return;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    context.clearRect(0, 0, width, height);
    const padding = 28;
    const xScale = (value) => padding + ((value - state.bounds.minX) / (state.bounds.maxX - state.bounds.minX)) * (width - padding * 2);
    const yScale = (value) => height - padding - ((value - state.bounds.minY) / (state.bounds.maxY - state.bounds.minY)) * (height - padding * 2);
    context.strokeStyle = 'rgba(156, 229, 255, .18)';
    context.lineWidth = 1;
    for (let index = 1; index < 5; index += 1) {
      const x = padding + (width - padding * 2) * index / 5;
      const y = padding + (height - padding * 2) * index / 5;
      context.beginPath(); context.moveTo(x, padding); context.lineTo(x, height - padding); context.stroke();
      context.beginPath(); context.moveTo(padding, y); context.lineTo(width - padding, y); context.stroke();
    }
    context.beginPath();
    state.points.forEach((point, index) => {
      const x = xScale(point.x); const y = yScale(point.y);
      if (!index) context.moveTo(x, y); else context.lineTo(x, y);
    });
    context.strokeStyle = '#9ce5ff'; context.lineWidth = 2; context.shadowColor = '#66d9ff'; context.shadowBlur = 8; context.stroke(); context.shadowBlur = 0;
    const current = routePoint(sol);
    context.beginPath(); context.arc(xScale(current.x), yScale(current.y), 6, 0, Math.PI * 2); context.fillStyle = '#ffd18a'; context.fill();
    context.beginPath(); context.arc(xScale(current.x), yScale(current.y), 12, 0, Math.PI * 2); context.strokeStyle = 'rgba(255, 209, 138, .38)'; context.stroke();
    $('#mars-sol-value').textContent = String(current.endSol);
    $('#mars-sol-label').textContent = `Sol ${current.endSol}`;
    $('#mars-site-value').textContent = `${current.site} / ${current.drive}`;
    $('#mars-coordinate-value').textContent = `${current.x.toFixed(1)} / ${current.y.toFixed(1)}`;
    status.textContent = `Sol ${current.endSol}: site ${current.site}, drive ${current.drive}.`;
  }

  function renderRecords() {
    const container = $('#mars-records');
    container.replaceChildren(...records.map((record) => {
      const article = document.createElement('article'); article.className = 'mars-record-card';
      const chip = document.createElement('span'); chip.className = 'truth-chip'; chip.dataset.truth = record.type; chip.textContent = record.type === 'authentic_measurement' ? 'Authentic measurement' : 'Historical record';
      const label = document.createElement('p'); label.className = 'eyebrow'; label.textContent = record.label;
      const title = document.createElement('h4'); title.textContent = record.title;
      const body = document.createElement('p'); body.textContent = record.body;
      const link = document.createElement('a'); link.href = record.href; link.textContent = 'Open investigation';
      article.append(chip, label, title, body, link); return article;
    }));
  }

  slider.addEventListener('input', () => draw(Number(slider.value)));
  window.addEventListener('resize', resize);
  fetch('data/investigations/opportunity_traverse.json')
    .then((response) => { if (!response.ok) throw new Error(`Mars route returned ${response.status}`); return response.json(); })
    .then((data) => {
      state.data = data; state.points = data.points; state.bounds = data.bounds; state.maxSol = data.maximumEndSol; slider.max = String(data.maximumEndSol);
      $('#mars-vertices-value').textContent = data.renderedPoints.toLocaleString(); renderRecords(); resize();
    })
    .catch((error) => { console.error('Mars expedition data could not load', error); status.textContent = 'The verified traverse is unavailable; no route is being estimated.'; slider.disabled = true; });
  return { resize };
}

if (center) {
  const hashWing = location.hash.match(/^#space-center-(solar|orbits|sky|deep|mars|launches)$/)?.[1];
  activateWing(hashWing || 'solar', false, false);
  addEventListener('hashchange', () => {
    const next = location.hash.match(/^#space-center-(solar|orbits|sky|deep|mars|launches)$/)?.[1];
    if (next) activateWing(next, false, false);
  });
}
