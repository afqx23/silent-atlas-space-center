document.body.classList.add('js-ready');

const paths = {
  sources: 'data/source_registry.json',
  eras: 'data/eras.json',
  events: 'data/history_timeline_seed.json',
  missions: 'data/missions_seed.json',
  vehicles: 'data/vehicles_seed.json',
  worlds: 'data/worlds_seed.json',
  people: 'data/people_seed.json',
  organizations: 'data/organizations_seed.json',
  insight: 'data/investigations/insight_s1222a.json',
  ingenuity: 'data/investigations/ingenuity_flights.json',
  opportunity: 'data/investigations/opportunity_traverse.json',
  apollo: 'data/investigations/apollo15_field_science.json'
};

const truthLabels = new Map([
  ['authentic_measurement', 'Authentic measurement'],
  ['historical_record', 'Historical record'],
  ['historical_testimony', 'Historical testimony'],
  ['historical_interpretation', 'Historical interpretation'],
  ['interpretation', 'Interpretation'],
  ['simulation', 'Simulation'],
  ['scientific_visualization', 'Scientific visualization'],
  ['artistic_reconstruction', 'Artistic reconstruction'],
  ['imagined_story', 'Imagined story'],
  ['first_party_claim', 'First-party claim'],
  ['plan_or_target', 'Plan or target']
]);

const state = {
  data: null,
  lensOpen: false,
  lensOn: true,
  atlasCollection: 'missions',
  historyFilter: 'all'
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
})[character]);
const humanize = (value = '') => String(value).replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const unique = (items) => [...new Set(items.filter(Boolean))];

const fetchJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`);
  return response.json();
};

const loadData = async () => {
  const [sources, eras, events, missions, vehicles, worlds, people, organizations, insight, ingenuity, opportunity, apollo] = await Promise.all(
    Object.values(paths).map(fetchJson)
  );
  return {
    sources: sources.sources,
    eras: eras.eras,
    events: events.events,
    missions: missions.missions,
    vehicles: vehicles.vehicles,
    worlds: worlds.worlds,
    people: people.people,
    organizations: organizations.organizations,
    insight,
    ingenuity,
    opportunity,
    apollo
  };
};

const byId = (collection) => new Map(collection.map((item) => [item.id, item]));

const sortDate = (event) => {
  const match = String(event.date?.start ?? '').match(/^(-?\d{1,4})(?:-(\d{2}))?(?:-(\d{2}))?/);
  if (!match) return 0;
  const year = Number(match[1]);
  return (year * 372) + (Number(match[2] ?? 1) * 31) + Number(match[3] ?? 1);
};

const truthChip = (type) => `<span class="truth-chip" data-truth="${escapeHtml(type)}">${escapeHtml(truthLabels.get(type) ?? humanize(type))}</span>`;

const eraCinema = {
  sky_before_spaceflight: { accent: '#d9aa67', motion: 'sky', label: '3D reconstruction', note: 'Observed sky · teaching model' },
  scientific_revolution: { accent: '#b8c6ff', motion: 'orbit', label: '3D reconstruction', note: 'Orbit laws · teaching model' },
  rocket_pioneers: { accent: '#ff9966', motion: 'rocket', label: '3D reconstruction', note: 'Propulsion · teaching model' },
    space_age_begins: { accent: '#89e1ff', motion: 'launch', kind: 'model', model: 'models/redstone-freedom7.glb', modelSecondary: 'models/mercury-spacesuit.glb', label: 'NASA 3D models', note: 'Freedom 7 · Mercury suit', modelAlt: 'Interactive NASA 3D model of the Redstone 3 Freedom 7 launch vehicle', modelAltSecondary: 'Interactive NASA 3D model of a Mercury spacesuit' },
    humans_and_moon: { accent: '#f2c76f', motion: 'lunar', kind: 'image-model', src: 'images/apollo15.jpg', model: 'models/saturn-v.glb', label: 'NASA photograph + 3D model', note: 'Apollo 15 · Saturn V', modelAlt: 'Interactive NASA 3D model of the Saturn V launch vehicle' },
  robots_and_stations: { accent: '#9df0c8', motion: 'station', label: '3D reconstruction', note: 'Robots and stations · teaching model' },
  international_orbit: { accent: '#83d7ff', motion: 'shared-orbit', label: '3D reconstruction', note: 'Shared orbit · teaching model' },
    planetary_renaissance: { accent: '#ed9c5b', motion: 'planetary', kind: 'mission', video: 'video/opportunity-long-tracks-720.m4v', poster: 'images/opportunity-last.jpg', model: 'models/opportunity.glb', label: 'NASA video + 3D model', note: 'Opportunity · visual record', modelAlt: 'Interactive NASA 3D model of the Opportunity rover' },
  commercial_reusability: { accent: '#ffbc72', motion: 'recovery', label: '3D reconstruction', note: 'Reusable systems · teaching model' },
  multiplanetary_ambition: { accent: '#c7b5ff', motion: 'deep-space', label: '3D reconstruction', note: 'Future paths · teaching model' }
};

const renderEraCinema = (era) => {
  const visual = eraCinema[era.id] ?? { accent: '#d9aa67', label: '3D reconstruction', note: 'Instructional visual model' };
    const imageMedia = visual.src
      ? `<img src="${escapeHtml(visual.src)}" alt="NASA visual anchor for ${escapeHtml(era.label)}" loading="lazy">`
      : '';
    const videoMedia = visual.video
      ? `<video src="${escapeHtml(visual.video)}" poster="${escapeHtml(visual.poster ?? '')}" muted loop autoplay playsinline preload="metadata" aria-hidden="true"></video>`
      : '';
    const modelMedia = [visual.model, visual.modelSecondary].filter(Boolean).map((model, index) => {
      const isSecondary = index > 0;
      const modelAlt = isSecondary ? visual.modelAltSecondary : visual.modelAlt;
      return `<model-viewer class="era-cinema-model${isSecondary ? ' era-cinema-model-secondary' : ''}" src="${escapeHtml(model)}" alt="${escapeHtml(modelAlt ?? `Interactive three-dimensional NASA model for ${era.label}`)}" camera-controls auto-rotate rotation-per-second="8deg" touch-action="pan-y" interaction-prompt="none" shadow-intensity=".7" exposure=".7" loading="lazy" reveal="auto"></model-viewer>`;
    }).join('');
    const media = [imageMedia, videoMedia, modelMedia].filter(Boolean).join('');
  return `<figure class="era-cinema ${visual.kind ? `is-${visual.kind}` : 'is-reconstruction'} motion-${escapeHtml(visual.motion ?? 'archive')}" data-era-cinema="${escapeHtml(era.id)}" style="--era-accent:${escapeHtml(visual.accent)}" aria-label="${escapeHtml(visual.label)} for ${escapeHtml(era.label)}">
    <div class="era-cinema-stage" aria-hidden="${visual.model ? 'false' : 'true'}">
      <span class="era-cinema-stars"></span><span class="era-cinema-orbit era-cinema-orbit-one"></span><span class="era-cinema-orbit era-cinema-orbit-two"></span><span class="era-cinema-world"></span><span class="era-cinema-grid"></span><span class="era-cinema-scan"></span>
      ${media}
    </div>
    <figcaption><span>${escapeHtml(visual.label)}</span><small>${escapeHtml(visual.note)}</small></figcaption>
  </figure>`;
};

const achievementDefinitions = [
  { id: 'truth_lens', title: 'Evidence visible', description: 'Opened the Truth Lens evidence key.' },
  { id: 'mars_listener', title: 'Careful listener', description: 'Started the labeled S1222a sonification.' },
  { id: 'flight_analyst', title: 'Flight analyst', description: 'Identified Ingenuity Flight 61 from the log.' },
  { id: 'traverse_reader', title: 'Traverse reader', description: 'Applied Opportunity’s local-coordinate boundary.' },
  { id: 'lunar_field_scientist', title: 'Lunar field scientist', description: 'Compared all three Apollo 15 regional science objectives.' },
  { id: 'notebook_keeper', title: 'Notebook keeper', description: 'Saved an observation or evidence rule.' },
  { id: 'evidence_scholar', title: 'Evidence scholar', description: 'Answered all six evidence claims correctly.' }
];

const readLearningProfile = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem('silent-atlas-learning-profile') || '{}');
    return { achievements: parsed.achievements ?? {}, assessment: parsed.assessment ?? null };
  } catch {
    return { achievements: {}, assessment: null };
  }
};

const writeLearningProfile = (profile) => localStorage.setItem('silent-atlas-learning-profile', JSON.stringify(profile));

const readEvidenceNotes = () => {
  try {
    const notes = JSON.parse(localStorage.getItem('silent-atlas-evidence-notes') || '[]');
    return Array.isArray(notes) ? notes : [];
  } catch {
    return [];
  }
};

const renderLearningProgress = () => {
  const grid = $('#achievement-grid');
  if (!grid) return;
  const profile = readLearningProfile();
  const unlocked = achievementDefinitions.filter((achievement) => profile.achievements[achievement.id]).length;
  $('#achievement-total').textContent = `${unlocked} / ${achievementDefinitions.length}`;
  grid.innerHTML = achievementDefinitions.map((achievement) => {
    const record = profile.achievements[achievement.id];
    return `<div class="achievement ${record ? 'unlocked' : ''}">
      <span aria-hidden="true">${record ? '✦' : '○'}</span>
      <div><strong>${escapeHtml(achievement.title)}</strong><p>${escapeHtml(achievement.description)}</p></div>
      <small>${record ? 'Completed' : 'Not yet completed'}</small>
    </div>`;
  }).join('');
};

const renderNotebookVault = () => {
  const list = $('#notebook-list');
  if (!list) return;
  const notes = readEvidenceNotes();
  $('#notebook-total').textContent = `${notes.length} note${notes.length === 1 ? '' : 's'}`;
  list.innerHTML = notes.length
    ? [...notes].reverse().map((note) => `<article>
        <span>${escapeHtml(note.investigation ?? 'Evidence note')}</span>
        <p>${escapeHtml(note.text ?? '')}</p>
        <time datetime="${escapeHtml(note.savedAt ?? '')}">${note.savedAt ? escapeHtml(new Date(note.savedAt).toLocaleString()) : 'Saved locally'}</time>
      </article>`).join('')
    : '<p class="notebook-empty">Save an observation or evidence rule in any investigation to see it here.</p>';
};

const markAchievement = (id) => {
  const profile = readLearningProfile();
  if (!profile.achievements[id]) {
    profile.achievements[id] = { completedAt: new Date().toISOString() };
    writeLearningProfile(profile);
  }
  renderLearningProgress();
};

const updateStats = () => {
  const data = state.data;
  $('#stat-events').textContent = data.events.length;
  $('#stat-sources').textContent = data.sources.length;
  $('#stat-objects').textContent = data.missions.length + data.vehicles.length + data.worlds.length;
};

const renderLens = () => {
  const used = unique([
    ...state.data.events.map((event) => event.truth_type),
    'authentic_measurement', 'historical_record', 'scientific_visualization', 'interpretation'
  ]);
  $('#lens-key').innerHTML = used.map(truthChip).join('');
  document.body.classList.toggle('lens-on', state.lensOn);
  $('#lens-button').setAttribute('aria-pressed', String(state.lensOn));
};

const toggleLens = () => {
  if (!state.lensOpen) {
    state.lensOpen = true;
    $('#lens-panel').classList.add('open');
    markAchievement('truth_lens');
    return;
  }
  state.lensOn = !state.lensOn;
  $('#lens-state-copy').textContent = state.lensOn
    ? 'Every claim is showing its evidence type.'
    : 'Labels are hidden. Select again to restore them.';
  renderLens();
};

const renderTimeline = () => {
  const eventsByEra = new Map(state.data.eras.map((era) => [era.id, []]));
  for (const event of state.data.events) eventsByEra.get(event.era_id)?.push(event);
  for (const events of eventsByEra.values()) events.sort((a, b) => sortDate(a) - sortDate(b));

  $('#era-rail').innerHTML = state.data.eras.map((era, index) =>
    `<a href="#era-${escapeHtml(era.id)}" data-era="${escapeHtml(era.id)}" aria-label="Era ${index + 1}: ${escapeHtml(era.label)}"><span class="era-rail-index">${String(index + 1).padStart(2, '0')}</span><span class="era-rail-name">${escapeHtml(era.label)}</span></a>`
  ).join('');

  $('#timeline-content').innerHTML = state.data.eras.map((era, index) => {
    const events = eventsByEra.get(era.id) ?? [];
    const cards = events.map((event, eventIndex) => `
      <button class="event-card" type="button" data-event-id="${escapeHtml(event.id)}" data-event-index="${eventIndex + 1}" aria-label="Open record: ${escapeHtml(event.title)}">
        <span class="event-sequence" aria-hidden="true">${String(eventIndex + 1).padStart(2, '0')}</span>
        <span class="event-date">${escapeHtml(event.date.display)}</span>
        <span class="event-copy"><h4>${escapeHtml(event.title)}</h4><p>${escapeHtml(event.summary)}</p></span>
        <span class="event-open">Open</span>
        ${truthChip(event.truth_type)}
      </button>`).join('');
    return `
      <section class="era-section" id="era-${escapeHtml(era.id)}" data-era-section="${escapeHtml(era.id)}" data-era-index="${index + 1}" aria-labelledby="era-title-${escapeHtml(era.id)}">
        <span class="era-spine" aria-hidden="true"><i></i></span>
        <header class="era-intro">
          <div class="era-meta"><span class="era-index">ERA ${String(index + 1).padStart(2, '0')}</span><span class="era-count">${events.length} records</span></div>
          <p class="era-range"><span>${escapeHtml(era.range)}</span><span class="era-range-rule" aria-hidden="true"></span></p>
          <h3 id="era-title-${escapeHtml(era.id)}">${escapeHtml(era.label)}</h3>
          <p class="era-question">${escapeHtml(era.question)}</p>
          <p class="era-experience">${escapeHtml(era.experience)}</p>
        </header>
        <div class="era-side">
          ${renderEraCinema(era)}
          <div class="era-events" aria-label="${escapeHtml(era.label)} records">${cards}</div>
        </div>
      </section>`;
  }).join('');

  $$('.event-card').forEach((button) => button.addEventListener('click', () => openEvent(button.dataset.eventId)));
};

const applyHistoryFilter = (filter = 'all') => {
  if (!state.data) return;
  state.historyFilter = filter;
  const events = state.data.events;
  const visibleEvents = events.filter((event) => filter === 'all' || event.truth_type === filter);
  const eventMap = byId(events);
  $$('[data-history-filter]').forEach((button) => {
    const active = button.dataset.historyFilter === filter;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  $$('[data-event-id]').forEach((button) => {
    const visible = filter === 'all' || eventMap.get(button.dataset.eventId)?.truth_type === filter;
    button.hidden = !visible;
    button.classList.toggle('is-filtered-out', !visible);
  });
  $$('[data-era-section]').forEach((section) => {
    const eraId = section.dataset.eraSection;
    const visibleCount = visibleEvents.filter((event) => event.era_id === eraId).length;
    section.classList.toggle('is-empty', visibleCount === 0);
    const count = $('.era-count', section);
    if (count) count.textContent = `${visibleCount} ${visibleCount === 1 ? 'record' : 'records'}`;
  });
  const note = $('#history-filter-note');
  if (note) note.textContent = `${visibleEvents.length} ${filter === 'all' ? 'moments' : `${truthLabels.get(filter)?.toLowerCase() ?? humanize(filter).toLowerCase()} moments`}`;
};

const setupHistoryFilters = () => {
  const filters = $$('[data-history-filter]');
  if (!filters.length || !state.data) return;
  const counts = new Map();
  for (const event of state.data.events) counts.set(event.truth_type, (counts.get(event.truth_type) ?? 0) + 1);
  filters.forEach((button) => {
    const count = $('span', button);
    if (count) count.textContent = button.dataset.historyFilter === 'all'
      ? String(state.data.events.length)
      : String(counts.get(button.dataset.historyFilter) ?? 0);
    button.addEventListener('click', () => applyHistoryFilter(button.dataset.historyFilter));
  });
  applyHistoryFilter(state.historyFilter);
};

const setupHistoryMotionToggle = () => {
  const toggle = $('#history-motion-toggle');
  const timeline = $('#timeline');
  if (!toggle || !timeline) return;
  let paused = false;
  const setPaused = (next) => {
    paused = next;
    timeline.classList.toggle('motion-paused', paused);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Resume motion' : 'Pause motion';
    $$('.era-cinema-model', timeline).forEach((model) => { model.autoRotate = !paused; });
    $$('video', timeline).forEach((video) => {
      if (paused) video.pause();
      else video.play().catch(() => {});
    });
  };
  toggle.addEventListener('click', () => setPaused(!paused));
};

const sourceLinks = (sourceIds = []) => {
  const sourceMap = byId(state.data.sources);
  return sourceIds.map((id) => sourceMap.get(id)).filter(Boolean).map((source) =>
    `<li><a href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">${escapeHtml(source.name)}<span class="sr-only"> (opens in new tab)</span></a></li>`
  ).join('');
};

const openEvent = (eventId) => {
  const event = state.data.events.find((candidate) => candidate.id === eventId);
  if (!event) return;
  const note = event.uncertainty_note ?? event.evidence_note;
  $('#dialog-content').innerHTML = `
    <header class="dialog-hero">
      <p class="dialog-date">${escapeHtml(event.date.display)}</p>
      ${truthChip(event.truth_type)}
      <h2 id="dialog-title">${escapeHtml(event.title)}</h2>
    </header>
    <div class="dialog-body">
      <div>
        <p class="dialog-summary">${escapeHtml(event.summary)}</p>
        ${note ? `<p class="dialog-note"><strong>Evidence note:</strong> ${escapeHtml(note)}</p>` : ''}
        <p>This moment is part of the <strong>${escapeHtml(state.data.eras.find((era) => era.id === event.era_id)?.label ?? '')}</strong> era. The record remains connected to its source trail; deeper flagship investigations add instruments, media and learning interactions without changing the claim type.</p>
      </div>
      <aside class="dialog-sources">
        <h3>Primary record trail</h3>
        <ul class="source-list">${sourceLinks(event.source_ids)}</ul>
      </aside>
    </div>`;
  const dialog = $('#evidence-dialog');
  if (!dialog.open) dialog.showModal();
};

/* History interaction: the archive stays a native scroll story, but the
   chapter currently under the reader becomes a quiet live readout. Event
   rows can be skimmed with the keyboard without turning the page into a
   carousel or a sequence of Next buttons. */
const setupHistoryInteraction = () => {
  const sections = $$('[data-era-section]');
  const readout = $('#history-readout');
  const caption = $('#history-caption');
  if (!sections.length) return;
  const links = new Map($$('#era-rail a[data-era]').map((link) => [link.dataset.era, link]));
  const setActive = (section) => {
    if (!section) return;
    const era = state.data.eras.find((item) => item.id === section.dataset.eraSection);
    if (!era) return;
    sections.forEach((item) => item.classList.toggle('is-current', item === section));
    links.forEach((link, id) => {
      const active = id === era.id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    if (readout) readout.textContent = `ERA ${String(section.dataset.eraIndex).padStart(2, '0')} / ${String(sections.length).padStart(2, '0')} · ${era.range} · ${era.label}`;
    document.documentElement.style.setProperty('--history-progress', String((Number(section.dataset.eraIndex) - 1) / Math.max(1, sections.length - 1)));
  };
  $$('.event-card').forEach((button) => {
    const section = button.closest('[data-era-section]');
    const event = state.data.events.find((item) => item.id === button.dataset.eventId);
    const setCaption = (active) => {
      if (!caption || !event) return;
      caption.hidden = !active;
      caption.textContent = active ? `${event.date.display} · ${event.title} — ${event.summary}` : '';
    };
    button.addEventListener('pointerenter', () => { setActive(section); setCaption(true); });
    button.addEventListener('pointerleave', () => setCaption(false));
    button.addEventListener('focus', () => { setActive(section); setCaption(true); });
    button.addEventListener('blur', () => setCaption(false));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      const rows = $$('.event-card', section);
      const index = rows.indexOf(button);
      const next = event.key === 'ArrowDown' ? Math.min(rows.length - 1, index + 1) : Math.max(0, index - 1);
      if (rows[next] && rows[next] !== button) {
        event.preventDefault();
        rows[next].focus();
      }
    });
  });
  setActive(sections[0]);
};

/* Scene director: every major room gets the same authored entrance and a very
   small depth drift. Motion is CSS-first, content remains visible, and the
   observer only adds state so the document still works without JavaScript. */
const setupCinematicSurfaces = () => {
  const surfaces = $$('main > section');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!surfaces.length) return;
  surfaces.forEach((surface, index) => {
    surface.classList.add('cinematic-surface');
    surface.style.setProperty('--surface-index', String(index));
  });
  const reveal = ('IntersectionObserver' in window)
    ? new IntersectionObserver((entries) => entries.forEach((entry) => entry.target.classList.toggle('is-in-view', entry.isIntersecting)), { rootMargin: '-10% 0px -18% 0px', threshold: [0, .12, .35] })
    : null;
  surfaces.forEach((surface) => reveal?.observe(surface));
  surfaces[0]?.classList.add('is-in-view');
  let frame = 0;
  const update = () => {
    frame = 0;
    if (reduced.matches) {
      surfaces.forEach((surface) => surface.style.setProperty('--surface-progress', '0'));
      return;
    }
    surfaces.forEach((surface) => {
      const bounds = surface.getBoundingClientRect();
      const span = Math.max(1, innerHeight + bounds.height);
      const progress = Math.min(1, Math.max(0, (innerHeight - bounds.top) / span));
      surface.style.setProperty('--surface-progress', progress.toFixed(4));
    });
  };
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  reduced.addEventListener?.('change', onScroll);
  addEventListener('pagehide', () => { reveal?.disconnect(); if (frame) cancelAnimationFrame(frame); }, { once: true });
  update();
};

const displayNames = (ids, collection) => {
  const map = byId(collection);
  return ids?.map((id) => map.get(id)?.display_name ?? map.get(id)?.name ?? id).join(', ') || '—';
};

const renderAtlasOptions = () => {
  const select = $('#atlas-select');
  const collection = state.data[state.atlasCollection];
  select.innerHTML = collection.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`).join('');
  renderAtlasObject(collection[0]?.id);
};

const renderAtlasObject = (id) => {
  const collection = state.data[state.atlasCollection];
  const item = collection.find((candidate) => candidate.id === id);
  if (!item) return;
  let rows = [];
  if (state.atlasCollection === 'missions') {
    rows = [
      ['Started', item.start_date],
      ['Operators', displayNames(item.operator_ids, state.data.organizations)],
      ['Vehicles', displayNames(item.vehicle_ids, state.data.vehicles)],
      ['Destinations', displayNames(item.target_ids, state.data.worlds)]
    ];
  } else if (state.atlasCollection === 'vehicles') {
    rows = [
      ['Operators', displayNames(item.operator_ids, state.data.organizations)],
      ['Linked missions', displayNames(item.mission_ids, state.data.missions)],
      ['Record status', item.truth_scope ?? 'Identity seed; performance data requires configuration-specific documents.']
    ];
  } else {
    rows = [
      ['NAIF identity', item.naif_id],
      ['Parent', item.parent_id ? displayNames([item.parent_id], state.data.worlds) : 'Solar System barycentric context'],
      ['Coordinate rule', 'Surface places require a named body-fixed frame and longitude convention.']
    ];
  }

  $('#atlas-object').innerHTML = `
    <p class="object-kind">${escapeHtml(humanize(item.kind))}</p>
    <h3>${escapeHtml(item.name)}</h3>
    <dl class="object-meta">${rows.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value ?? '—')}</dd></div>`).join('')}</dl>
    <p class="eyebrow">Evidence trail</p>
    <ul class="source-list">${sourceLinks(item.source_ids)}</ul>`;
};

const selectAtlasTab = (collection) => {
  const update = () => {
    state.atlasCollection = collection;
    $$('.atlas-tabs [role="tab"]').forEach((tab) => {
      const selected = tab.dataset.collection === collection;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      tab.style.viewTransitionName = selected && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'active-atlas-tab' : '';
    });
    renderAtlasOptions();
  };
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(update);
  else update();
};

const searchIndex = () => [
  ...state.data.events.map((item) => ({ type: 'event', item, title: item.title, meta: item.date.display })),
  ...state.data.missions.map((item) => ({ type: 'missions', item, title: item.name, meta: item.kind })),
  ...state.data.vehicles.map((item) => ({ type: 'vehicles', item, title: item.name, meta: item.kind })),
  ...state.data.worlds.map((item) => ({ type: 'worlds', item, title: item.name, meta: item.kind })),
  ...state.data.people.map((item) => ({ type: 'person', item, title: item.name, meta: item.roles?.join(', ') })),
  ...state.data.organizations.map((item) => ({ type: 'organization', item, title: item.display_name ?? item.name, meta: item.kind }))
];

const renderSearch = (query = '') => {
  const normalized = query.trim().toLowerCase();
  const results = searchIndex().filter((record) => !normalized || `${record.title} ${record.meta ?? ''}`.toLowerCase().includes(normalized)).slice(0, 30);
  $('#search-results').innerHTML = results.length ? results.map((record) => `
    <button class="search-result" type="button" data-result-type="${escapeHtml(record.type)}" data-result-id="${escapeHtml(record.item.id)}">
      <small>${escapeHtml(record.type)}</small><span><strong>${escapeHtml(record.title)}</strong><br><small>${escapeHtml(record.meta ?? '')}</small></span>
    </button>`).join('') : '<p class="search-empty">No connected records match that search.</p>';
  $$('.search-result').forEach((button) => button.addEventListener('click', () => activateSearchResult(button.dataset.resultType, button.dataset.resultId)));
};

const activateSearchResult = (type, id) => {
  $('#search-dialog').close();
  if (type === 'event') {
    openEvent(id);
    return;
  }
  if (['missions', 'vehicles', 'worlds'].includes(type)) {
    selectAtlasTab(type);
    $('#atlas-select').value = id;
    renderAtlasObject(id);
    $('#atlas').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    return;
  }
  const record = state.data[type === 'person' ? 'people' : 'organizations'].find((item) => item.id === id);
  const linkedEvent = record?.event_ids?.[0];
  if (linkedEvent) openEvent(linkedEvent);
  else renderSearch(record?.name ?? '');
};

const openSearch = () => {
  const dialog = $('#search-dialog');
  if (!dialog.open) dialog.showModal();
  renderSearch('');
  requestAnimationFrame(() => $('#search-input').focus());
};

const percentile = (values, fraction) => {
  const sorted = values.filter(Number.isFinite).map(Math.abs).sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))] || 1;
};

const formatInsightTime = (data, sampleIndex) => {
  const timestamp = new Date(new Date(data.windowStartUtc).getTime() + (sampleIndex / data.renderSampleRateHz) * 1000);
  return `${timestamp.toISOString().slice(11, 19)} UTC`;
};

const drawInsightWaveform = (data, sampleIndex = 0) => {
  const canvas = $('#insight-waveform');
  if (!canvas) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = Math.max(320, canvas.clientWidth || 900);
  const height = Math.max(180, canvas.clientHeight || 304);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, 'rgba(20,38,48,.34)');
  gradient.addColorStop(1, 'rgba(3,6,10,.96)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = 'rgba(255,255,255,.09)';
  context.lineWidth = 1;
  for (let row = 1; row < 6; row += 1) {
    context.beginPath();
    context.moveTo(0, height * row / 6);
    context.lineTo(width, height * row / 6);
    context.stroke();
  }

  const scale = percentile(data.samples, .995);
  const samplesPerPixel = data.samples.length / width;
  context.strokeStyle = '#7ae6ff';
  context.lineWidth = 1.15;
  context.beginPath();
  for (let x = 0; x < width; x += 1) {
    const from = Math.floor(x * samplesPerPixel);
    const to = Math.max(from + 1, Math.floor((x + 1) * samplesPerPixel));
    let total = 0;
    let count = 0;
    for (let index = from; index < to; index += 1) {
      const value = data.samples[index];
      if (Number.isFinite(value)) { total += value; count += 1; }
    }
    if (!count) continue;
    const normalized = Math.max(-1, Math.min(1, (total / count) / scale));
    const y = height / 2 - normalized * height * .4;
    if (x === 0) context.moveTo(x, y); else context.lineTo(x, y);
  }
  context.stroke();

  const start = new Date(data.windowStartUtc).getTime();
  const duration = new Date(data.windowEndUtc).getTime() - start;
  for (const [label, iso] of Object.entries(data.phasePicksUtc)) {
    if (label === 'energyStart' && iso === data.phasePicksUtc.P) continue;
    const fraction = (new Date(iso).getTime() - start) / duration;
    if (fraction < 0 || fraction > 1) continue;
    const x = fraction * width;
    const primary = label === 'P' || label === 'S';
    context.strokeStyle = primary ? '#9df0c8' : 'rgba(255,199,120,.58)';
    context.fillStyle = context.strokeStyle;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
    context.font = '700 11px ui-monospace, monospace';
    context.fillText(label, Math.min(width - 26, x + 5), 16);
  }

  const playhead = sampleIndex / Math.max(1, data.samples.length - 1);
  context.strokeStyle = '#f4f1e8';
  context.lineWidth = 1.6;
  context.beginPath();
  context.moveTo(playhead * width, 0);
  context.lineTo(playhead * width, height);
  context.stroke();
};

let modelViewerPromise = null;

const setupSpacecraftModel = (stage) => {
  if (!stage) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.classList.add('model-fallback');
    return;
  }
  const activateModels = () => {
    stage.querySelectorAll('model-viewer').forEach((model) => {
      // The vendor element's own lazy observer can miss an exhibit that enters
      // through a transformed scroll scene. We only switch to eager loading
      // after the exhibit itself is in view, keeping the initial page light.
      model.setAttribute('loading', 'eager');
      const source = model.getAttribute('src');
      if (source) {
        // Re-announce the source after the custom element upgrades. This keeps
        // the fallback reliable in browsers that parsed the element before the
        // deferred model-viewer module finished registering it.
        model.src = '';
        window.setTimeout(() => { model.src = source; }, 0);
      }
    });
  };
  const loadModelViewer = async () => {
    try {
      if (!customElements.get('model-viewer')) {
        modelViewerPromise ??= import('./vendor/model-viewer.min.js');
        await modelViewerPromise;
      }
      activateModels();
    } catch {
      stage.classList.add('model-fallback');
    }
  };
  if (!('IntersectionObserver' in window)) { loadModelViewer(); return; }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    loadModelViewer();
  }, { rootMargin: '500px' });
  observer.observe(stage);
};

const setupInsightInvestigation = () => {
  const data = state.data.insight;
  const scrubber = $('#wave-scrubber');
  const playButton = $('#play-sonification');
  const signalState = $('#signal-state');
  let audioContext = null;
  let audioSource = null;
  let animationFrame = 0;
  let manualStop = false;

  scrubber.max = String(data.samples.length - 1);
  const updateWave = () => {
    const sampleIndex = Number(scrubber.value);
    drawInsightWaveform(data, sampleIndex);
    $('#wave-readout').textContent = `${formatInsightTime(data, sampleIndex)} · ${data.renderUnit}`;
  };

  const endPlayback = async (resetPosition = false) => {
    cancelAnimationFrame(animationFrame);
    audioSource = null;
    playButton.textContent = 'Play 50× sonification';
    signalState.textContent = 'Record ready';
    if (resetPosition) scrubber.value = '0';
    updateWave();
    if (audioContext && audioContext.state !== 'closed') await audioContext.close();
    audioContext = null;
  };

  const stopPlayback = () => {
    if (!audioSource) return;
    manualStop = true;
    audioSource.stop();
  };

  const playSonification = async () => {
    if (audioSource) { stopPlayback(); return; }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      signalState.textContent = 'Audio unavailable';
      return;
    }
    audioContext = new AudioContext();
    if (audioContext.state === 'suspended') await audioContext.resume();
    const repeats = 6;
    const playbackSampleRate = 3000;
    const buffer = audioContext.createBuffer(1, data.samples.length * repeats, playbackSampleRate);
    const channel = buffer.getChannelData(0);
    const normalization = percentile(data.samples, .99);
    data.samples.forEach((value, index) => {
      const sample = Math.max(-.8, Math.min(.8, (Number(value) || 0) / normalization * .6));
      for (let repeat = 0; repeat < repeats; repeat += 1) channel[index * repeats + repeat] = sample;
    });
    const gain = audioContext.createGain();
    gain.gain.value = .72;
    audioSource = audioContext.createBufferSource();
    audioSource.buffer = buffer;
    audioSource.connect(gain).connect(audioContext.destination);
    const startedAt = audioContext.currentTime;
    manualStop = false;
    audioSource.onended = () => {
      const shouldReset = manualStop;
      manualStop = false;
      endPlayback(shouldReset);
    };
    audioSource.start();
    markAchievement('mars_listener');
    playButton.textContent = 'Stop sonification';
    signalState.textContent = 'Sonification playing';

    const tick = () => {
      if (!audioSource || !audioContext) return;
      const progress = Math.min(1, (audioContext.currentTime - startedAt) / buffer.duration);
      scrubber.value = String(Math.round(progress * (data.samples.length - 1)));
      updateWave();
      if (progress < 1) animationFrame = requestAnimationFrame(tick);
    };
    tick();
  };

  scrubber.addEventListener('input', updateWave);
  playButton.addEventListener('click', playSonification);
  $('#reset-signal').addEventListener('click', () => {
    if (audioSource) stopPlayback();
    else { scrubber.value = '0'; updateWave(); }
  });
  addEventListener('resize', updateWave, { passive: true });
  addEventListener('pagehide', () => { if (audioSource) stopPlayback(); }, { once: true });

  $$('.investigation .prediction-options button').forEach((button) => button.addEventListener('click', () => {
    $$('.investigation .prediction-options button').forEach((option) => option.classList.remove('selected', 'correct', 'incorrect'));
    const correct = button.dataset.answer === 'p';
    button.classList.add('selected', correct ? 'correct' : 'incorrect');
    $('#prediction-feedback').innerHTML = correct
      ? '<strong>Supported.</strong> The catalog places P at 23:27:45 UTC, before S at 23:31:20 UTC. The interface is reading supplied phase picks, not detecting phases itself.'
      : '<strong>Compare the markers.</strong> The supplied catalog pick labeled P is first at 23:27:45 UTC; S follows at 23:31:20 UTC.';
  }));

  $('#save-notebook').addEventListener('click', () => {
    const entry = $('#notebook-entry').value.trim();
    if (!entry) { $('#notebook-status').textContent = 'Write an observation before saving.'; return; }
    let notes = [];
    try { notes = JSON.parse(localStorage.getItem('silent-atlas-evidence-notes') || '[]'); } catch { notes = []; }
    notes.push({ investigation: 'InSight S1222a', text: entry, savedAt: new Date().toISOString() });
    localStorage.setItem('silent-atlas-evidence-notes', JSON.stringify(notes.slice(-50)));
    markAchievement('notebook_keeper');
    renderNotebookVault();
    $('#notebook-entry').value = '';
    $('#notebook-status').textContent = `Saved locally · ${notes.slice(-50).length} observation${notes.slice(-50).length === 1 ? '' : 's'}`;
  });

  updateWave();
  setupSpacecraftModel($('#insight-model-stage'));
};

const flightMetrics = {
  horizontalDistanceM: { label: 'Horizontal distance', shortLabel: 'Distance', unit: 'm', decimals: 0 },
  maxAltitudeM: { label: 'Maximum altitude', shortLabel: 'Altitude', unit: 'm', decimals: 0 },
  maxGroundSpeedMps: { label: 'Maximum ground speed', shortLabel: 'Speed', unit: 'm/s', decimals: 2 },
  durationSeconds: { label: 'Flight duration', shortLabel: 'Duration', unit: 's', decimals: 1 }
};

const formatFlightValue = (value, metric) => {
  const config = flightMetrics[metric];
  return `${Number(value).toLocaleString(undefined, { maximumFractionDigits: config.decimals })} ${config.unit}`;
};

const formatPacificDate = (value) => new Intl.DateTimeFormat('en', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
}).format(new Date(`${value}T12:00:00Z`));

const setupIngenuityInvestigation = () => {
  const data = state.data.ingenuity;
  const flights = data.flights;
  const slider = $('#flight-slider');
  const canvas = $('#ingenuity-chart');
  if (!slider || !canvas || flights.length !== 72) return;

  let selectedIndex = 0;
  let metric = 'horizontalDistanceM';

  const renderRecord = () => {
    const flight = flights[selectedIndex];
    const route = flight.to
      ? `${flight.from} → ${flight.to}`
      : `${flight.from} · ${flight.horizontalDistanceM === 0 ? 'vertical flight; no destination recorded' : 'destination not listed in the log'}`;
    $('#flight-slider-output').textContent = String(flight.flight);
    $('#flight-counter').textContent = `Flight ${String(flight.flight).padStart(2, '0')} / 72`;
    $('#flight-record').innerHTML = `
      <p class="flight-record-kicker">Selected historical record</p>
      <h4>Flight ${flight.flight}</h4>
      <p class="flight-record-date">Sol ${flight.sol} · ${escapeHtml(formatPacificDate(flight.datePacific))} Pacific date</p>
      <dl>
        <div><dt>Distance</dt><dd>${escapeHtml(formatFlightValue(flight.horizontalDistanceM, 'horizontalDistanceM'))}</dd></div>
        <div><dt>Altitude</dt><dd>${escapeHtml(formatFlightValue(flight.maxAltitudeM, 'maxAltitudeM'))}</dd></div>
        <div><dt>Max speed</dt><dd>${escapeHtml(formatFlightValue(flight.maxGroundSpeedMps, 'maxGroundSpeedMps'))}</dd></div>
        <div><dt>Duration</dt><dd>${escapeHtml(formatFlightValue(flight.durationSeconds, 'durationSeconds'))}</dd></div>
      </dl>
      <p class="flight-record-route">${escapeHtml(route)}</p>
      ${truthChip('historical_record')}`;
  };

  const drawChart = () => {
    const context = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(320, rect.width || 900);
    const height = Math.max(240, rect.height || 390);
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const values = flights.map((flight) => Number(flight[metric]) || 0);
    const max = Math.max(...values, 1);
    const padding = { top: 28, right: 18, bottom: 34, left: 46 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const step = chartWidth / flights.length;
    const barWidth = Math.max(2, step * .62);

    context.font = '600 11px ui-monospace, Cascadia Mono, monospace';
    context.fillStyle = 'rgba(213,224,235,.62)';
    context.strokeStyle = 'rgba(255,255,255,.1)';
    context.lineWidth = 1;
    for (let line = 0; line <= 4; line += 1) {
      const y = padding.top + chartHeight * (line / 4);
      const value = max * (1 - line / 4);
      context.beginPath(); context.moveTo(padding.left, y); context.lineTo(width - padding.right, y); context.stroke();
      context.fillText(Number(value.toFixed(flightMetrics[metric].decimals)).toLocaleString(), 4, y + 4);
    }

    values.forEach((value, index) => {
      const barHeight = value === 0 ? 2 : Math.max(3, value / max * chartHeight);
      const x = padding.left + index * step + (step - barWidth) / 2;
      const y = padding.top + chartHeight - barHeight;
      const isSelected = index === selectedIndex;
      const isMaximum = value === max;
      context.fillStyle = isSelected ? '#f5f0df' : isMaximum ? '#ffc778' : 'rgba(122,230,255,.68)';
      context.fillRect(x, y, barWidth, barHeight);
    });

    context.fillStyle = 'rgba(213,224,235,.62)';
    context.fillText('1', padding.left, height - 10);
    context.textAlign = 'right';
    context.fillText('72', width - padding.right, height - 10);
    context.textAlign = 'left';
    const config = flightMetrics[metric];
    canvas.setAttribute('aria-label', `Bar chart comparing ${config.label.toLowerCase()} across all 72 documented Ingenuity flights. Flight ${selectedIndex + 1} is selected.`);
    $('#flight-axis-note').textContent = `${config.label} · ${config.unit === 'm/s' ? 'metres per second' : config.unit === 's' ? 'seconds' : 'metres'}`;
  };

  const selectFlight = (index) => {
    selectedIndex = Math.max(0, Math.min(flights.length - 1, index));
    slider.value = String(selectedIndex + 1);
    renderRecord();
    drawChart();
  };

  const selectMetric = (nextMetric) => {
    metric = nextMetric;
    $$('[data-flight-metric]').forEach((button) => {
      const active = button.dataset.flightMetric === metric;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    drawChart();
  };

  slider.addEventListener('input', () => selectFlight(Number(slider.value) - 1));
  $$('[data-flight-metric]').forEach((button) => button.addEventListener('click', () => selectMetric(button.dataset.flightMetric)));
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const paddingLeft = 46;
    const paddingRight = 18;
    const chartWidth = Math.max(1, rect.width - paddingLeft - paddingRight);
    const x = Math.max(0, Math.min(chartWidth - 1, event.clientX - rect.left - paddingLeft));
    selectFlight(Math.floor(x / chartWidth * flights.length));
  });

  $$('.flight-prediction-options button').forEach((button) => button.addEventListener('click', () => {
    $$('.flight-prediction-options button').forEach((option) => option.classList.remove('selected', 'correct', 'incorrect'));
    const flightNumber = Number(button.dataset.flightAnswer);
    const correct = flightNumber === 61;
    button.classList.add('selected', correct ? 'correct' : 'incorrect');
    if (correct) markAchievement('flight_analyst');
    selectMetric('maxAltitudeM');
    selectFlight(flightNumber - 1);
    $('#flight-prediction-feedback').innerHTML = correct
      ? '<strong>Supported.</strong> Flight 61 reached 24 metres, the highest maximum altitude in NASA\'s 72-row log.'
      : `<strong>Inspect the altitude bars.</strong> Flight ${flightNumber} reached ${flights[flightNumber - 1].maxAltitudeM} metres; Flight 61 is the log maximum at 24 metres.`;
  }));

  $('#save-flight-note').addEventListener('click', () => {
    let notes = [];
    try { notes = JSON.parse(localStorage.getItem('silent-atlas-evidence-notes') || '[]'); } catch { notes = []; }
    const text = 'Ingenuity\'s official flight log supports flight metrics and named airfields, but not a coordinate path for every flight; no traverse should be invented.';
    if (!notes.some((note) => note.text === text)) notes.push({ investigation: 'Ingenuity 72-flight log', text, savedAt: new Date().toISOString() });
    localStorage.setItem('silent-atlas-evidence-notes', JSON.stringify(notes.slice(-50)));
    markAchievement('notebook_keeper');
    renderNotebookVault();
    $('#flight-note-status').textContent = `Saved locally · ${notes.slice(-50).length} evidence note${notes.slice(-50).length === 1 ? '' : 's'}`;
  });

  addEventListener('resize', drawChart, { passive: true });
  setupSpacecraftModel($('#ingenuity-model-stage'));
  selectFlight(0);
};

const formatLocalCoordinate = (value) => `${Number(value).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`;

const setupOpportunityInvestigation = () => {
  const data = state.data.opportunity;
  const points = data?.points ?? [];
  const canvas = $('#opportunity-traverse');
  const slider = $('#traverse-slider');
  const playButton = $('#play-traverse');
  if (!canvas || !slider || points.length !== data.renderedPoints) return;

  const maximumSol = data.maximumEndSol;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let selectedSol = 1;
  let animationFrame = 0;
  let animationStarted = 0;
  let animationFromSol = 1;
  let lastPaint = 0;
  let projectedPoints = [];

  slider.max = String(maximumSol);
  if (reducedMotion) playButton.textContent = 'Show complete traverse';

  const pointIndexAtSol = (sol) => {
    let low = 0;
    let high = points.length - 1;
    let result = 0;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      if (points[middle].endSol <= sol) { result = middle; low = middle + 1; }
      else high = middle - 1;
    }
    return result;
  };

  const drawTraverse = () => {
    const context = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, rect.width || 900);
    const height = Math.max(330, rect.height || 660);
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const padding = { top: 38, right: 34, bottom: 48, left: 44 };
    const rangeX = Math.max(1, data.bounds.maxX - data.bounds.minX);
    const rangeY = Math.max(1, data.bounds.maxY - data.bounds.minY);
    const scale = Math.min((width - padding.left - padding.right) / rangeX, (height - padding.top - padding.bottom) / rangeY);
    const usedWidth = rangeX * scale;
    const usedHeight = rangeY * scale;
    const offsetX = padding.left + (width - padding.left - padding.right - usedWidth) / 2;
    const offsetY = padding.top + (height - padding.top - padding.bottom - usedHeight) / 2;
    const project = (point) => ({
      x: offsetX + (point.x - data.bounds.minX) * scale,
      y: offsetY + (data.bounds.maxY - point.y) * scale
    });
    projectedPoints = points.map(project);

    const gridStep = 5000;
    context.strokeStyle = 'rgba(255,255,255,.07)';
    context.lineWidth = 1;
    for (let x = Math.ceil(data.bounds.minX / gridStep) * gridStep; x <= data.bounds.maxX; x += gridStep) {
      const projected = offsetX + (x - data.bounds.minX) * scale;
      context.beginPath(); context.moveTo(projected, offsetY); context.lineTo(projected, offsetY + usedHeight); context.stroke();
    }
    for (let y = Math.ceil(data.bounds.minY / gridStep) * gridStep; y <= data.bounds.maxY; y += gridStep) {
      const projected = offsetY + (data.bounds.maxY - y) * scale;
      context.beginPath(); context.moveTo(offsetX, projected); context.lineTo(offsetX + usedWidth, projected); context.stroke();
    }

    const trace = (limit, strokeStyle, lineWidth) => {
      context.beginPath();
      projectedPoints.slice(0, limit + 1).forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.strokeStyle = strokeStyle;
      context.lineWidth = lineWidth;
      context.lineJoin = 'round';
      context.lineCap = 'round';
      context.stroke();
    };

    trace(points.length - 1, 'rgba(235,219,193,.16)', 2);
    const selectedIndex = pointIndexAtSol(selectedSol);
    const gradient = context.createLinearGradient(offsetX, offsetY, offsetX + usedWidth, offsetY + usedHeight);
    gradient.addColorStop(0, '#7ae6ff');
    gradient.addColorStop(1, '#ffc778');
    trace(selectedIndex, gradient, 3.2);

    const start = projectedPoints[0];
    const current = projectedPoints[selectedIndex];
    context.fillStyle = '#7ae6ff';
    context.beginPath(); context.arc(start.x, start.y, 4, 0, Math.PI * 2); context.fill();
    context.fillStyle = '#f5f0df';
    context.shadowColor = '#ffc778';
    context.shadowBlur = 18;
    context.beginPath(); context.arc(current.x, current.y, 6.5, 0, Math.PI * 2); context.fill();
    context.shadowBlur = 0;

    const scaleWidth = Math.max(36, Math.min(width * .45, gridStep * scale));
    $('#traverse-scale').style.setProperty('--scale-width', `${scaleWidth}px`);
    canvas.setAttribute('aria-label', `Opportunity corrected local traverse through Sol ${selectedSol}. Site ${points[selectedIndex].site}, drive ${points[selectedIndex].drive}. Not latitude or longitude.`);
  };

  const renderRecord = () => {
    const point = points[pointIndexAtSol(selectedSol)];
    const solLabel = point.startSol === point.endSol ? `Sol ${point.endSol}` : `Sols ${point.startSol}–${point.endSol}`;
    $('#traverse-slider-output').textContent = `Sol ${selectedSol}`;
    $('#traverse-sol').textContent = `Sol ${selectedSol} / ${maximumSol}`;
    $('#traverse-record').innerHTML = `
      <p class="traverse-record-kicker">Selected historical record · displayed through Sol ${selectedSol}</p>
      <h4>${escapeHtml(solLabel)}</h4>
      <p>Site ${escapeHtml(point.site)} · drive ${escapeHtml(point.drive)}</p>
      <dl>
        <div><dt>Corrected local X</dt><dd>${escapeHtml(formatLocalCoordinate(point.x))}</dd></div>
        <div><dt>Corrected local Y</dt><dd>${escapeHtml(formatLocalCoordinate(point.y))}</dd></div>
      </dl>
      <p id="traverse-coordinate-warning"><strong>Coordinate limit:</strong> these values support relative traverse shape. They are not geographic coordinates.</p>
      ${truthChip('historical_record')}`;
  };

  const selectSol = (sol) => {
    selectedSol = Math.max(1, Math.min(maximumSol, Math.round(sol)));
    slider.value = String(selectedSol);
    renderRecord();
    drawTraverse();
  };

  const stopAnimation = () => {
    cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    playButton.textContent = reducedMotion ? 'Show complete traverse' : 'Play the traverse';
  };

  const animateTraverse = (timestamp) => {
    if (!animationStarted) animationStarted = timestamp;
    if (timestamp - lastPaint > 40) {
      const progress = Math.min(1, (timestamp - animationStarted) / 24000);
      selectSol(animationFromSol + (maximumSol - animationFromSol) * progress);
      lastPaint = timestamp;
      if (progress >= 1) { stopAnimation(); return; }
    }
    animationFrame = requestAnimationFrame(animateTraverse);
  };

  playButton.addEventListener('click', () => {
    if (reducedMotion) { selectSol(maximumSol); return; }
    if (animationFrame) { stopAnimation(); return; }
    if (selectedSol >= maximumSol) selectSol(1);
    animationFromSol = selectedSol;
    animationStarted = 0;
    lastPaint = 0;
    playButton.textContent = 'Pause traverse';
    animationFrame = requestAnimationFrame(animateTraverse);
  });

  $('#reset-traverse').addEventListener('click', () => { stopAnimation(); selectSol(1); });
  slider.addEventListener('input', () => { stopAnimation(); selectSol(Number(slider.value)); });
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let nearestIndex = 0;
    let nearestDistance = Infinity;
    projectedPoints.forEach((point, index) => {
      const distance = (point.x - x) ** 2 + (point.y - y) ** 2;
      if (distance < nearestDistance) { nearestDistance = distance; nearestIndex = index; }
    });
    stopAnimation();
    selectSol(points[nearestIndex].endSol);
  });

  $$('.opportunity-prediction-options button').forEach((button) => button.addEventListener('click', () => {
    $$('.opportunity-prediction-options button').forEach((option) => option.classList.remove('selected', 'correct', 'incorrect'));
    const correct = button.dataset.opportunityAnswer === 'shape';
    button.classList.add('selected', correct ? 'correct' : 'incorrect');
    if (correct) markAchievement('traverse_reader');
    $('#opportunity-prediction-feedback').innerHTML = correct
      ? '<strong>Supported.</strong> The corrected local X/Y positions and ordered site/drive rows support relative traverse shape and chronology. They are not planetary latitude/longitude.'
      : '<strong>Outside this product.</strong> The traverse file contains corrected local positions and site/drive timing—not geographic coordinates or solar-array power telemetry.';
  }));

  $('#save-traverse-note').addEventListener('click', () => {
    let notes = [];
    try { notes = JSON.parse(localStorage.getItem('silent-atlas-evidence-notes') || '[]'); } catch { notes = []; }
    const text = 'Opportunity\'s PDS corrected local X/Y product supports relative traverse shape and chronology, not planetary latitude/longitude or power telemetry.';
    if (!notes.some((note) => note.text === text)) notes.push({ investigation: 'Opportunity historical traverse', text, savedAt: new Date().toISOString() });
    localStorage.setItem('silent-atlas-evidence-notes', JSON.stringify(notes.slice(-50)));
    markAchievement('notebook_keeper');
    renderNotebookVault();
    $('#traverse-note-status').textContent = `Saved locally · ${notes.slice(-50).length} evidence note${notes.slice(-50).length === 1 ? '' : 's'}`;
  });

  addEventListener('resize', drawTraverse, { passive: true });
  addEventListener('pagehide', stopAnimation, { once: true });
  setupSpacecraftModel($('#opportunity-model-stage'));
  selectSol(1);
};

const setupApolloExpedition = () => {
  const data = state.data.apollo;
  const canvas = $('#lunar-drive-canvas');
  const context = canvas?.getContext('2d');
  const stations = data?.simulation?.stations ?? [];
  if (!canvas || !context || stations.length !== 3) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const worldWidth = data.simulation.worldWidth;
  const startingX = data.simulation.startX;
  const controls = { left: false, right: false, brake: false };
  const observed = new Set();
  const dust = [];
  let started = false;
  let running = false;
  let x = startingX;
  let velocity = 0;
  let battery = data.simulation.batteryStart;
  let fieldTime = data.simulation.fieldTimeStartSeconds;
  let frame = 0;
  let lastTime = 0;
  let viewport = { width: 900, height: 506, ratio: 1 };
  let camera = 0;

  const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
  const terrainHeight = (worldX) => 75 + Math.sin(worldX / 155) * 18 + Math.sin(worldX / 61) * 6 + Math.max(0, worldX - 1450) * .028 - Math.max(0, worldX - 2780) * .045;
  const nearestStation = () => stations.reduce((nearest, station) => {
    const distance = Math.abs(station.x - x);
    return distance < nearest.distance ? { station, distance } : nearest;
  }, { station: null, distance: Infinity });

  const resizeCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    viewport.width = Math.max(320, rect.width || 900);
    viewport.height = Math.max(240, rect.height || 506);
    viewport.ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewport.width * viewport.ratio);
    canvas.height = Math.round(viewport.height * viewport.ratio);
    context.setTransform(viewport.ratio, 0, 0, viewport.ratio, 0, 0);
    draw();
  };

  const drawMountainLayer = (offset, amplitude, base, color, speed) => {
    const { width, height } = viewport;
    context.beginPath();
    context.moveTo(0, height);
    for (let screenX = 0; screenX <= width + 20; screenX += 20) {
      const worldX = camera * speed + screenX * 2.1 + offset;
      const y = base + Math.sin(worldX / 310) * amplitude + Math.sin(worldX / 117) * amplitude * .22;
      context.lineTo(screenX, y);
    }
    context.lineTo(width, height);
    context.closePath();
    context.fillStyle = color;
    context.fill();
  };

  const drawRover = (screenX, groundY) => {
    context.save();
    context.translate(screenX, groundY - 13);
    const tilt = Math.atan2(terrainHeight(x + 14) - terrainHeight(x - 14), 28) * .45;
    context.rotate(tilt);
    context.strokeStyle = '#e8e5da';
    context.fillStyle = '#b9b8b2';
    context.lineWidth = 2;
    for (const wheelX of [-20, 20]) {
      context.beginPath(); context.arc(wheelX, 6, 9, 0, Math.PI * 2); context.fillStyle = '#111317'; context.fill(); context.stroke();
      context.beginPath(); context.moveTo(wheelX - 6, 6); context.lineTo(wheelX + 6, 6); context.moveTo(wheelX, 0); context.lineTo(wheelX, 12); context.strokeStyle = '#74777c'; context.stroke();
    }
    context.strokeStyle = '#c8c7bf';
    context.beginPath(); context.moveTo(-20, 0); context.lineTo(-12, -9); context.lineTo(18, -9); context.lineTo(20, 0); context.stroke();
    context.fillStyle = '#d7d4c8'; context.fillRect(-15, -18, 32, 10);
    context.fillStyle = '#4d4f53'; context.fillRect(3, -30, 11, 12);
    context.strokeStyle = '#e8e5da'; context.beginPath(); context.moveTo(8, -30); context.lineTo(8, -43); context.stroke();
    context.beginPath(); context.ellipse(8, -46, 11, 4, -.28, 0, Math.PI * 2); context.stroke();
    context.restore();
  };

  function draw() {
    const { width, height } = viewport;
    context.clearRect(0, 0, width, height);
    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#010204'); sky.addColorStop(.68, '#05070a'); sky.addColorStop(1, '#18191b');
    context.fillStyle = sky; context.fillRect(0, 0, width, height);

    context.fillStyle = 'rgba(175,207,234,.82)';
    context.beginPath(); context.arc(width * .84 - camera * .008, height * .16, Math.max(7, width * .012), 0, Math.PI * 2); context.fill();
    context.fillStyle = 'rgba(255,255,255,.52)';
    for (let index = 0; index < 24; index += 1) {
      const starX = ((index * 181 + 43) % 997) / 997 * width;
      const starY = ((index * 73 + 19) % 211) / 211 * height * .48;
      context.fillRect(starX, starY, index % 5 === 0 ? 1.4 : .7, index % 5 === 0 ? 1.4 : .7);
    }

    drawMountainLayer(0, 38, height * .59, '#121418', .12);
    drawMountainLayer(370, 52, height * .66, '#1d1f22', .28);

    const visibleWorld = 1420;
    const scale = width / visibleWorld;
    camera = clamp(x - visibleWorld * .38, 0, worldWidth - visibleWorld);
    const projectX = (worldX) => (worldX - camera) * scale;
    const projectY = (worldX) => height - 48 - terrainHeight(worldX) * (height / 560);

    context.beginPath(); context.moveTo(0, height);
    for (let worldX = camera - 40; worldX <= camera + visibleWorld + 40; worldX += 18) context.lineTo(projectX(worldX), projectY(worldX));
    context.lineTo(width, height); context.closePath();
    const ground = context.createLinearGradient(0, height * .55, 0, height);
    ground.addColorStop(0, '#a7a7a3'); ground.addColorStop(.2, '#6d6d69'); ground.addColorStop(1, '#242527');
    context.fillStyle = ground; context.fill();

    context.strokeStyle = 'rgba(255,255,255,.08)'; context.lineWidth = 1;
    for (let ridge = 0; ridge < 7; ridge += 1) {
      context.beginPath();
      for (let worldX = camera - 20; worldX <= camera + visibleWorld + 20; worldX += 24) {
        const px = projectX(worldX);
        const py = projectY(worldX) + 17 + ridge * 13 + Math.sin(worldX / 70 + ridge) * 3;
        if (worldX === camera - 20) context.moveTo(px, py); else context.lineTo(px, py);
      }
      context.stroke();
    }

    for (const station of stations) {
      const markerX = projectX(station.x);
      if (markerX < -70 || markerX > width + 70) continue;
      const markerY = projectY(station.x);
      context.save();
      context.strokeStyle = station.color;
      context.fillStyle = station.color;
      context.shadowColor = station.color;
      context.shadowBlur = observed.has(station.id) ? 8 : 20;
      context.lineWidth = observed.has(station.id) ? 2 : 1.4;
      context.setLineDash(observed.has(station.id) ? [] : [5, 6]);
      context.beginPath(); context.moveTo(markerX, markerY - 10); context.lineTo(markerX, markerY - 110); context.stroke();
      context.setLineDash([]);
      context.beginPath(); context.arc(markerX, markerY - 110, observed.has(station.id) ? 5 : 8, 0, Math.PI * 2); context.fill();
      context.shadowBlur = 0;
      context.font = '700 11px ui-monospace, monospace';
      context.textAlign = 'center';
      context.fillText(observed.has(station.id) ? `${station.label.toUpperCase()} · OBSERVED` : station.label.toUpperCase(), markerX, markerY - 124);
      context.restore();
    }

    for (const particle of dust) {
      context.fillStyle = `rgba(218,214,202,${particle.life * .24})`;
      context.beginPath(); context.arc(projectX(particle.x), particle.y, particle.r, 0, Math.PI * 2); context.fill();
    }
    drawRover(projectX(x), projectY(x));

    const progressX = 18;
    const progressY = height - 18;
    const progressWidth = Math.min(250, width * .38);
    context.fillStyle = 'rgba(0,0,0,.55)'; context.fillRect(progressX - 6, progressY - 12, progressWidth + 12, 19);
    context.fillStyle = '#34383e'; context.fillRect(progressX, progressY - 5, progressWidth, 2);
    context.fillStyle = '#f4f1e8'; context.fillRect(progressX + (x / worldWidth) * progressWidth - 2, progressY - 9, 4, 10);
  }

  const renderStationButtons = () => {
    $('#science-station-grid').innerHTML = stations.map((station, index) => `
      <button class="science-station ${observed.has(station.id) ? 'observed' : ''}" style="--station-color:${escapeHtml(station.color)}" type="button" data-apollo-station="${escapeHtml(station.id)}">
        <small>0${index + 1} · Historical regional objective</small>
        <strong>${escapeHtml(station.label)}</strong>
        <p>${escapeHtml(station.historicalContext)}</p>
        <span class="station-state">${observed.has(station.id) ? 'Observation complete' : 'Open field context'}</span>
      </button>`).join('');
    $$('[data-apollo-station]').forEach((button) => button.addEventListener('click', () => observeStation(button.dataset.apolloStation, 'accessible')));
  };

  const finishExpedition = () => {
    if (observed.size !== stations.length) return;
    const score = 300 + Math.round(battery * 2) + Math.round(fieldTime / 6);
    $('#lunar-score').textContent = `Simulated field score ${score}`;
    $('#lunar-debrief').hidden = false;
    markAchievement('lunar_field_scientist');
    $('#lunar-live-status').textContent = 'All three regional questions documented. Field debrief unlocked.';
  };

  function observeStation(id, method) {
    const station = stations.find((item) => item.id === id);
    if (!station) return;
    const wasNew = !observed.has(id);
    observed.add(id);
    renderStationButtons();
    updateInterface();
    if (wasNew) $('#lunar-live-status').textContent = `${station.label} documented. ${station.learningPrompt}`;
    if (method === 'accessible') document.querySelector(`[data-apollo-station="${id}"]`)?.focus();
    finishExpedition();
    draw();
  }

  const updateInterface = () => {
    const minutes = Math.max(0, Math.floor(fieldTime / 60));
    const seconds = Math.max(0, Math.floor(fieldTime % 60));
    $('#lunar-time').textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    $('#lunar-stations-total').textContent = `${observed.size} / ${stations.length}`;
    $('#lunar-battery').value = battery;
    $('#lunar-battery-output').textContent = `${Math.round(battery)}%`;
    const nearest = nearestStation();
    const canScan = started && nearest.distance <= 115 && Math.abs(velocity) < 20 && !observed.has(nearest.station.id);
    $('#scan-lunar-station').disabled = !canScan;
    $('#lunar-hud-region').textContent = nearest.distance < 220 ? nearest.station.label : 'Between field regions';
    $('#lunar-hud-distance').textContent = `${((x - startingX) / 1000).toFixed(1)} simulated km`;
    canvas.setAttribute('aria-label', `Lunar field teaching simulation. Rover at ${((x - startingX) / 1000).toFixed(1)} simulated kilometres. ${observed.size} of ${stations.length} regional contexts observed.`);
  };

  const stopSimulation = (message) => {
    running = false;
    cancelAnimationFrame(frame);
    frame = 0;
    controls.left = false; controls.right = false; controls.brake = false;
    $$('[data-lunar-control]').forEach((button) => button.classList.remove('active'));
    if (message) $('#lunar-live-status').textContent = message;
  };

  const update = (delta) => {
    const direction = Number(controls.right) - Number(controls.left);
    if (direction) velocity += direction * 135 * delta;
    const drag = controls.brake ? .82 : .975;
    velocity *= Math.pow(drag, delta * 60);
    const slope = (terrainHeight(x + 8) - terrainHeight(x - 8)) / 16;
    velocity -= slope * 12 * delta;
    velocity = clamp(velocity, -120, 178);
    const previousX = x;
    x = clamp(x + velocity * delta, 0, worldWidth);
    if (x === 0 || x === worldWidth) velocity *= -.18;
    const movement = Math.abs(x - previousX);
    battery = clamp(battery - movement * .014 - Math.abs(direction) * delta * .018, 0, 100);
    fieldTime = clamp(fieldTime - delta * 8, 0, data.simulation.fieldTimeStartSeconds);

    if (Math.abs(velocity) > 28 && Math.random() < .42) {
      dust.push({ x: x - Math.sign(velocity) * 24, y: viewport.height - 48 - terrainHeight(x) * (viewport.height / 560) - 1, r: Math.random() * 3 + 1, life: 1 });
    }
    for (const particle of dust) { particle.x -= velocity * delta * .03; particle.y -= 8 * delta; particle.r += 3 * delta; particle.life -= .7 * delta; }
    while (dust.length && dust[0].life <= 0) dust.shift();

    if (battery <= 0 || fieldTime <= 0) stopSimulation('Simulation resources are depleted. Reset to try a different field plan, or use accessible station mode.');
  };

  const loop = (timestamp) => {
    if (!running) return;
    const delta = Math.min(.05, Math.max(.001, (timestamp - lastTime) / 1000 || .016));
    lastTime = timestamp;
    update(delta);
    updateInterface();
    draw();
    if (running) frame = requestAnimationFrame(loop);
  };

  const startSimulation = () => {
    started = true;
    $('#lunar-start-card').hidden = true;
    canvas.focus();
    if (reducedMotion) {
      $('#lunar-live-status').textContent = 'Reduced motion is active. Use the three station buttons below for the complete investigation without timed driving.';
      updateInterface(); draw(); return;
    }
    if (battery <= 0 || fieldTime <= 0) return;
    running = true;
    lastTime = performance.now();
    $('#lunar-live-status').textContent = 'Expedition active. Drive toward a beacon, stop inside its scan zone, then scan.';
    frame = requestAnimationFrame(loop);
  };

  const resetSimulation = () => {
    stopSimulation();
    started = false;
    x = startingX; velocity = 0; battery = data.simulation.batteryStart; fieldTime = data.simulation.fieldTimeStartSeconds;
    observed.clear(); dust.length = 0;
    $('#lunar-debrief').hidden = true;
    $('#lunar-start-card').hidden = false;
    $('#lunar-live-status').textContent = 'Expedition reset. Historical facts and saved notebook entries are unchanged.';
    renderStationButtons(); updateInterface(); draw();
  };

  const setControl = (name, active) => {
    if (!started && active) startSimulation();
    controls[name] = active;
    document.querySelector(`[data-lunar-control="${name}"]`)?.classList.toggle('active', active);
  };

  $$('[data-lunar-control]').forEach((button) => {
    const name = button.dataset.lunarControl;
    button.addEventListener('pointerdown', (event) => { event.preventDefault(); button.setPointerCapture?.(event.pointerId); setControl(name, true); });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => setControl(name, false));
  });

  const keyToControl = new Map([['ArrowLeft', 'left'], ['a', 'left'], ['A', 'left'], ['ArrowRight', 'right'], ['d', 'right'], ['D', 'right'], ['ArrowDown', 'brake'], ['s', 'brake'], ['S', 'brake']]);
  addEventListener('keydown', (event) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    const control = keyToControl.get(event.key);
    if (control && document.activeElement?.closest('#lunar-expedition')) { event.preventDefault(); setControl(control, true); }
    if (event.code === 'Space' && started && document.activeElement?.closest('#lunar-expedition')) { event.preventDefault(); $('#scan-lunar-station').click(); }
  });
  addEventListener('keyup', (event) => {
    const control = keyToControl.get(event.key);
    if (control) setControl(control, false);
  });

  $('#start-lunar-expedition').addEventListener('click', startSimulation);
  $('#reset-lunar-expedition').addEventListener('click', resetSimulation);
  $('#scan-lunar-station').addEventListener('click', () => {
    const nearest = nearestStation();
    if (nearest.distance <= 115 && Math.abs(velocity) < 20) observeStation(nearest.station.id, 'drive');
  });
  $('#save-apollo-note').addEventListener('click', () => {
    const notes = readEvidenceNotes();
    const text = 'Apollo 15’s three regional science objectives and mission totals are historical records; Silent Atlas’s playable route, station positions and resource gauges are a teaching simulation, not mission telemetry.';
    if (!notes.some((note) => note.text === text)) notes.push({ investigation: 'Apollo 15 Lunar Expedition', text, savedAt: new Date().toISOString() });
    localStorage.setItem('silent-atlas-evidence-notes', JSON.stringify(notes.slice(-50)));
    markAchievement('notebook_keeper');
    renderNotebookVault();
    $('#apollo-note-status').textContent = `Saved locally · ${notes.slice(-50).length} evidence note${notes.slice(-50).length === 1 ? '' : 's'}`;
  });

  addEventListener('resize', resizeCanvas, { passive: true });
  addEventListener('pagehide', () => stopSimulation(), { once: true });
  renderStationButtons();
  updateInterface();
  resizeCanvas();
};

const assessmentKey = {
  sonification: {
    answer: 'transformed',
    correct: 'Supported: playback is a 50× sonification of a derived seismic series, not microphone audio.',
    incorrect: 'The SEIS series was transformed, normalized and accelerated. No microphone recorded this playback.'
  },
  flightlog: {
    answer: 'metrics',
    correct: 'Supported: the NASA log lists metrics, sols, Pacific dates and named airfields where provided.',
    incorrect: 'The log does not provide a coordinate for every flight, so it cannot support a precise 72-flight route.'
  },
  traverse: {
    answer: 'relative',
    correct: 'Supported: corrected local X/Y positions show relative traverse shape and ordered site/drive history.',
    incorrect: 'The PDS product values used here are corrected local coordinates, not planetary latitude/longitude.'
  },
  model: {
    answer: 'visualization',
    correct: 'Supported: the interactive GLBs are scientific visualizations of spacecraft geometry.',
    incorrect: 'A rotatable spacecraft model is not telemetry, an instrument measurement or a particular mission moment.'
  },
  future: {
    answer: 'target',
    correct: 'Supported: a future goal remains a plan or target until a historical record verifies completion.',
    incorrect: 'A stated goal is not a completed event. The Truth Lens keeps plans separate from records.'
  },
  apolloSimulation: {
    answer: 'teaching',
    correct: 'Supported: the route and resource model are a teaching simulation built around documented Apollo 15 regional objectives.',
    incorrect: 'The route, slopes, station positions, battery and clock are not historical telemetry. The interface labels them as simulation.'
  }
};

const setupLearningHub = () => {
  const form = $('#evidence-assessment');
  if (!form) return;
  renderLearningProgress();
  renderNotebookVault();
  const profile = readLearningProfile();
  if (profile.assessment) $('#assessment-score').textContent = `Best saved result: ${profile.assessment.score} / 6`;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let score = 0;
    let complete = true;
    for (const [name, rule] of Object.entries(assessmentKey)) {
      const fieldset = form.querySelector(`[data-question="${name}"]`);
      const selected = form.elements[name]?.value;
      const feedback = $('.assessment-feedback', fieldset);
      if (!selected) {
        complete = false;
        fieldset.classList.remove('correct', 'incorrect');
        feedback.textContent = 'Choose one answer before checking the assessment.';
        continue;
      }
      const correct = selected === rule.answer;
      if (correct) score += 1;
      fieldset.classList.toggle('correct', correct);
      fieldset.classList.toggle('incorrect', !correct);
      feedback.textContent = correct ? rule.correct : rule.incorrect;
    }
    if (!complete) {
      $('#assessment-score').textContent = 'Answer all six claims';
      return;
    }
    const currentProfile = readLearningProfile();
    const previousBest = currentProfile.assessment?.score ?? 0;
    currentProfile.assessment = { score: Math.max(score, previousBest), latestScore: score, completedAt: new Date().toISOString() };
    writeLearningProfile(currentProfile);
    $('#assessment-score').textContent = `${score} / 6 supported claims`;
    if (score === 6) markAchievement('evidence_scholar');
    else renderLearningProgress();
  });

  $('#reset-assessment').addEventListener('click', () => {
    form.reset();
    $$('.assessment-grid fieldset', form).forEach((fieldset) => {
      fieldset.classList.remove('correct', 'incorrect');
      $('.assessment-feedback', fieldset).textContent = '';
    });
    $('#assessment-score').textContent = 'Answers reset';
  });

  $('#export-notebook').addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      application: 'Silent Atlas Universe Explorer',
      notes: readEvidenceNotes(),
      learningProfile: readLearningProfile()
    };
    const url = URL.createObjectURL(new Blob([`${JSON.stringify(payload, null, 2)}\n`], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'silent-atlas-evidence-notebook.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    $('#export-status').textContent = `Exported ${payload.notes.length} note${payload.notes.length === 1 ? '' : 's'} with local progress.`;
  });
};

const setupObservers = () => {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) entry.target.classList.add('visible');
  }, { threshold: .16 });
  $$('.event-card, .manifesto-line, .flight-summary > div, .flight-learning > article, .traverse-summary > div, .opportunity-evidence-grid > *, .apollo-photo-exhibit, .apollo-history-strip > div, .apollo-learning-grid > article, .learning-dashboard > article, .assessment-grid fieldset').forEach((item) => reveal.observe(item));

  const eraLinks = new Map($$('#era-rail a').map((link) => [link.dataset.era, link]));
  const eras = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    for (const link of eraLinks.values()) link.classList.remove('active');
    const link = eraLinks.get(visible.target.dataset.eraSection);
    link?.classList.add('active');

    if (link) {
      const rail = link.parentElement;
      const left = link.offsetLeft - (rail.clientWidth - link.offsetWidth) / 2;
      rail.scrollTo({
        left,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
    }
  }, { rootMargin: '-25% 0px -55% 0px', threshold: [0, .1, .3] });
  $$('[data-era-section]').forEach((section) => eras.observe(section));

  const chapterLinks = new Map($$('#chapter-dock [data-chapter]').map((link) => [link.dataset.chapter, link]));
  const chapters = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    for (const link of chapterLinks.values()) {
      const active = link.dataset.chapter === visible.target.id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }, { rootMargin: '-38% 0px -48% 0px', threshold: [0, .15, .35] });
  $$('#chapter-dock [data-chapter]').forEach((link) => {
    const section = document.getElementById(link.dataset.chapter);
    if (section) chapters.observe(section);
  });
};

const setupStarfield = () => {
  const canvas = $('#starfield');
  const context = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stars = [];
  let frame = 0;
  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    canvas.style.width = `${innerWidth}px`;
    canvas.style.height = `${innerHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.min(220, Math.floor(innerWidth * innerHeight / 7000)) }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: Math.random() * 1.2 + .2,
      a: Math.random() * .65 + .15,
      speed: Math.random() * .08 + .01
    }));
  };
  const draw = () => {
    context.clearRect(0, 0, innerWidth, innerHeight);
    for (const star of stars) {
      star.y += star.speed;
      if (star.y > innerHeight + 2) star.y = -2;
      context.beginPath(); context.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      context.fillStyle = `rgba(220,238,255,${star.a})`; context.fill();
    }
    if (!reduced) frame = requestAnimationFrame(draw);
  };
  resize(); draw();
  addEventListener('resize', resize, { passive: true });
  addEventListener('pagehide', () => cancelAnimationFrame(frame), { once: true });
};

/* Cinematic director: one inexpensive scroll signal drives the exhibit depth.
   It deliberately uses native scroll + CSS variables so keyboard, touch and
   reduced-motion users keep the browser's normal navigation model. */
const setupCinematicDirector = () => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let raf = 0;
  const update = () => {
    raf = 0;
    const height = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const pageProgress = Math.min(1, Math.max(0, scrollY / height));
    root.style.setProperty('--page-progress', pageProgress.toFixed(4));
    const hero = $('.hero');
    if (hero && !reduced.matches) {
      const bounds = hero.getBoundingClientRect();
      const local = Math.min(1, Math.max(0, -bounds.top / Math.max(1, bounds.height)));
      root.style.setProperty('--hero-progress', local.toFixed(4));
    } else {
      root.style.setProperty('--hero-progress', '0');
    }
    if (!reduced.matches) {
      $$('.insight-cinema, .flight-cinema, .opportunity-cinema, .lunar-expedition, .deep-space-cinema, .mars-map-shell').forEach((scene) => {
        const bounds = scene.getBoundingClientRect();
        const span = Math.max(1, bounds.height + innerHeight);
        const local = Math.min(1, Math.max(0, (innerHeight - bounds.top) / span));
        scene.style.setProperty('--scene-progress', local.toFixed(4));
      });
    }
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  reduced.addEventListener?.('change', onScroll);
  update();

  // Pointer tilt is intentionally capped and disabled for coarse pointers.
  if (!reduced.matches && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.center-panel, .exhibit-card, .event-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.setProperty('--tilt-x', `${(-y * 2.2).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(x * 2.6).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
    $$('.center-stage, .insight-cinema, .flight-cinema, .opportunity-cinema, .lunar-expedition, .deep-space-cinema, .mars-map-shell').forEach((stage) => {
      stage.addEventListener('pointermove', (event) => {
        const rect = stage.getBoundingClientRect();
        stage.style.setProperty('--spot-x', `${((event.clientX - rect.left) / rect.width * 100).toFixed(1)}%`);
        stage.style.setProperty('--spot-y', `${((event.clientY - rect.top) / rect.height * 100).toFixed(1)}%`);
      });
      stage.addEventListener('pointerleave', () => {
        stage.style.setProperty('--spot-x', '50%');
        stage.style.setProperty('--spot-y', '30%');
      });
    });
  }
};

/* Magnetic controls: a small pointer field makes the key actions feel physical
   without hijacking scroll or keyboard focus. Touch and reduced-motion users get
   the ordinary controls unchanged. */
const setupMagneticControls = () => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  if (reduced.matches || !finePointer.matches) return;
  $$('[data-magnetic]').forEach((control) => {
    const strength = Math.min(.42, Math.max(.08, Number(control.dataset.magnetic) || .18));
    let frame = 0;
    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      control.style.setProperty('--mag-x', '0px');
      control.style.setProperty('--mag-y', '0px');
      control.classList.remove('is-pressed');
    };
    control.addEventListener('pointermove', (event) => {
      const bounds = control.getBoundingClientRect();
      const x = (event.clientX - (bounds.left + bounds.width / 2)) / Math.max(1, bounds.width);
      const y = (event.clientY - (bounds.top + bounds.height / 2)) / Math.max(1, bounds.height);
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        control.style.setProperty('--mag-x', `${(x * bounds.width * strength).toFixed(2)}px`);
        control.style.setProperty('--mag-y', `${(y * bounds.height * strength).toFixed(2)}px`);
        frame = 0;
      });
    });
    control.addEventListener('pointerdown', () => control.classList.add('is-pressed'));
    ['pointerleave', 'pointerup', 'pointercancel'].forEach((eventName) => control.addEventListener(eventName, reset));
  });
};

/* Editorial cursor: a quiet art-direction cue for fine pointers only. It gives
   images and primary interactions a sense of authorship without replacing the
   browser cursor, touch input, keyboard focus or reduced-motion behavior. */
const setupEditorialCursor = () => {
  const cursor = $('#editorial-cursor');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!cursor || !finePointer.matches || reduced.matches) return;
  let frame = 0;
  let x = -100;
  let y = -100;
  const label = cursor.querySelector('span');
  const paint = () => {
    frame = 0;
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  addEventListener('pointermove', (event) => {
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }, { passive: true });
  addEventListener('pointerover', (event) => {
    const target = event.target.closest?.('a, button, [data-cursor-label], video, canvas');
    if (!target) return;
    label.textContent = target.dataset.cursorLabel || (target.matches('video, canvas') ? 'EXPLORE' : 'OPEN');
    cursor.classList.add('is-active');
  }, { passive: true });
  addEventListener('pointerout', (event) => {
    if (event.relatedTarget?.closest?.('a, button, [data-cursor-label], video, canvas')) return;
    cursor.classList.remove('is-active');
  }, { passive: true });
  addEventListener('pointerdown', () => cursor.classList.add('is-pressed'), { passive: true });
  addEventListener('pointerup', () => cursor.classList.remove('is-pressed'), { passive: true });
};

/* Hero exhibit rail: a small, source-backed museum index lets visitors move
   between the four flagship records without adding another page or card grid.
   Every frame is an existing NASA mission asset already bundled with the site. */
const setupHeroExhibit = () => {
  const figure = $('.hero-exhibit');
  if (!figure) return;
  const image = $('img', figure);
  const caption = $('figcaption', figure);
  const captionCode = $('span:first-child', caption);
  const captionContext = $('span:last-child', caption);
  const buttons = $$('[data-exhibit-id]', figure);
  if (!image || !caption || !captionCode || !captionContext || !buttons.length) return;

  const exhibits = {
    apollo15: {
      src: 'images/apollo15.jpg',
      alt: 'Astronaut David Scott works beside the Apollo 15 Lunar Roving Vehicle near Hadley Rille',
      code: 'AS15-85-11451',
      context: 'HADLEY RILLE · 1971'
    },
    insight: {
      src: 'images/insight-final-selfie.jpg',
      alt: 'NASA InSight lander on the surface of Mars',
      code: 'INSIGHT / SELF-PORTRAIT',
      context: 'ELYSIUM PLANITIA · NASA'
    },
    ingenuity: {
      src: 'images/ingenuity-valinor.jpg',
      alt: 'Ingenuity Mars Helicopter photographed by Perseverance Mastcam-Z',
      code: 'INGENUITY / VALINOR HILLS',
      context: 'JEZERO CRATER · NASA/JPL'
    },
    opportunity: {
      src: 'images/opportunity-last.jpg',
      alt: 'Opportunity rover final full-frame image during a 2018 Martian dust storm',
      code: 'MER-B / LAST FRAME',
      context: 'MARS · 2018'
    }
  };

  const activate = (button) => {
    const record = exhibits[button?.dataset.exhibitId];
    if (!record) return;
    figure.classList.add('is-switching');
    image.src = record.src;
    image.alt = record.alt;
    captionCode.textContent = record.code;
    captionContext.textContent = record.context;
    figure.dataset.exhibitId = button.dataset.exhibitId;
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    requestAnimationFrame(() => figure.classList.remove('is-switching'));
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => activate(button));
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const index = buttons.indexOf(button);
      const nextIndex = event.key === 'ArrowRight'
        ? (index + 1) % buttons.length
        : (index - 1 + buttons.length) % buttons.length;
      buttons[nextIndex].focus();
      activate(buttons[nextIndex]);
    });
  });
  activate(buttons.find((button) => button.classList.contains('is-active')) || buttons[0]);
};

const setupMissionFilmScrub = () => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const films = ['#ingenuity-hover-film', '#opportunity-tracks-film']
    .map((selector) => $(selector))
    .filter(Boolean);
  if (!films.length) return;
  const stateByFilm = new WeakMap(films.map((video) => [video, { active: false, interacting: false, lastTime: -1 }]));
  films.forEach((video) => {
    video.setAttribute('data-cinematic-scrub', 'ready');
    ['play', 'playing'].forEach((eventName) => video.addEventListener(eventName, () => { stateByFilm.get(video).interacting = true; }));
    video.addEventListener('pause', () => { stateByFilm.get(video).interacting = false; });
    video.addEventListener('pointerdown', () => { stateByFilm.get(video).interacting = true; });
    video.addEventListener('loadedmetadata', () => video.classList.add('cinematic-ready'));
  });
  let raf = 0;
  const scrub = () => {
    raf = 0;
    if (reduced.matches || !finePointer.matches) return;
    for (const video of films) {
      const state = stateByFilm.get(video);
      const bounds = video.getBoundingClientRect();
      state.active = bounds.top < innerHeight * .82 && bounds.bottom > innerHeight * .18;
      if (!state.active || state.interacting || !Number.isFinite(video.duration) || video.duration <= 0) continue;
      const travel = Math.max(1, bounds.height + innerHeight * .64);
      const local = Math.min(1, Math.max(0, (innerHeight * .82 - bounds.top) / travel));
      const next = local * video.duration;
      if (Math.abs(next - state.lastTime) < .045) continue;
      state.lastTime = next;
      try { video.currentTime = next; } catch { /* media may still be decoding */ }
    }
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(scrub); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  reduced.addEventListener?.('change', onScroll);
  finePointer.addEventListener?.('change', onScroll);
  scrub();
};

const setupEvents = () => {
  $('#lens-button').addEventListener('click', toggleLens);
  $('#dialog-close').addEventListener('click', () => $('#evidence-dialog').close());
  $('#open-search').addEventListener('click', openSearch);
  $('#search-input').addEventListener('input', (event) => renderSearch(event.target.value));
  $('#atlas-select').addEventListener('change', (event) => renderAtlasObject(event.target.value));
  $$('.atlas-tabs [role="tab"]').forEach((tab) => {
    tab.addEventListener('click', () => selectAtlasTab(tab.dataset.collection));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const tabs = $$('.atlas-tabs [role="tab"]');
      const current = tabs.indexOf(tab);
      const next = event.key === 'ArrowRight' ? (current + 1) % tabs.length : (current - 1 + tabs.length) % tabs.length;
      tabs[next].focus(); tabs[next].click();
    });
  });
  addEventListener('keydown', (event) => {
    if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      event.preventDefault(); openSearch();
    }
  });
  addEventListener('scroll', () => {
    const distance = document.documentElement.scrollHeight - innerHeight;
    const progress = distance > 0 ? scrollY / distance : 0;
    $('#scroll-progress').style.transform = `scaleX(${progress})`;
    $('.site-header').classList.toggle('scrolled', scrollY > 24);
  }, { passive: true });
};

const setupMethodDrawers = () => {
  $$('.method-toggle').forEach((toggle) => {
    const panel = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!panel) return;
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  });
};

const setupMissionControlLab = () => {
  const canvas = $('#mission-control-map');
  const selector = $('#mission-map-select');
  const slider = $('#mission-time-slider');
  if (!canvas || !selector || !slider || !state.data) return;
  const context = canvas.getContext('2d');
  const mapStatus = $('#mission-map-status');
  const readout = {
    record: $('#mission-readout-record'), coverage: $('#mission-readout-coverage'), frame: $('#mission-readout-frame'), source: $('#mission-readout-source'), boundary: $('#mission-readout-boundary'), timeLabel: $('#mission-time-label'), timeValue: $('#mission-time-value')
  };
  const predictionFeedback = $('#mission-prediction-feedback');
  $$('[data-mission-prediction]').forEach((button) => button.addEventListener('click', () => {
    const predicted = button.dataset.missionPrediction;
    $$('[data-mission-prediction]').forEach((item) => item.classList.toggle('selected', item === button));
    if (current !== 'insight') {
      predictionFeedback.textContent = 'Switch the record to InSight S1222a to compare the seismic phase labels.';
      return;
    }
    const picks = state.data.insight.phasePicksUtc;
    const ordered = Object.entries(picks).filter(([key]) => ['P', 'S', 'R1'].includes(key)).sort((a, b) => new Date(a[1]) - new Date(b[1]));
    const first = ordered[0]?.[0] ?? 'P';
    predictionFeedback.textContent = predicted === first
      ? `Correct. The verified record labels ${first} as the earliest listed arrival at ${picks[first]}.`
      : `Not this time. The verified record lists ${first} first at ${picks[first]}; phase timing is read from the source picks, not inferred from the sonification.`;
  }));
  let current = 'opportunity';
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, Math.floor(rect.width * ratio));
    canvas.height = Math.max(260, Math.floor(rect.height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    render();
  };
  const render = () => {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(320, rect.width || 640);
    const height = Math.max(260, rect.height || 420);
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#080b10'; context.fillRect(0, 0, width, height);
    context.strokeStyle = 'rgba(255,255,255,.07)'; context.lineWidth = 1;
    for (let x = 24; x < width; x += 48) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, height); context.stroke(); }
    for (let y = 24; y < height; y += 48) { context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke(); }
    if (current === 'opportunity') {
      const points = state.data.opportunity?.points ?? [];
      const end = Math.max(1, Math.floor(points.length * Number(slider.value) / 100));
      const bounds = state.data.opportunity.bounds;
      const sx = (value) => 28 + ((value - bounds.minX) / Math.max(1, bounds.maxX - bounds.minX)) * (width - 56);
      const sy = (value) => 26 + (1 - ((value - bounds.minY) / Math.max(1, bounds.maxY - bounds.minY))) * (height - 52);
      context.strokeStyle = '#e8c078'; context.lineWidth = 2; context.beginPath();
      points.slice(0, end).forEach((point, index) => { const x = sx(point.x); const y = sy(point.y); if (!index) context.moveTo(x, y); else context.lineTo(x, y); }); context.stroke();
      const last = points[Math.max(0, end - 1)];
      if (last) { context.fillStyle = '#f6f1e8'; context.beginPath(); context.arc(sx(last.x), sy(last.y), 4, 0, Math.PI * 2); context.fill(); }
      mapStatus.textContent = `Opportunity local traverse · Sol ${last?.endSol ?? 1} · drive ${last?.drive ?? 0}`;
      readout.record.textContent = 'MERB_traverse_5130'; readout.coverage.textContent = `Sol 1–${state.data.opportunity.maximumEndSol.toLocaleString()}`; readout.frame.textContent = 'PDS corrected local x/y'; readout.source.href = state.data.opportunity.source; readout.boundary.textContent = 'Historical traverse record. Local x/y is not latitude/longitude; this view is a derived display of the archived product.'; readout.timeLabel.textContent = 'Traverse position'; readout.timeValue.textContent = `${slider.value}%`;
    } else {
      const samples = state.data.insight?.samples ?? [];
      const end = Math.max(2, Math.floor(samples.length * Number(slider.value) / 100));
      const min = Math.min(...samples); const max = Math.max(...samples); const span = Math.max(1, max - min);
      context.strokeStyle = '#8be6ed'; context.lineWidth = 1.5; context.beginPath();
      samples.slice(0, end).forEach((value, index) => { const x = 24 + index / Math.max(1, samples.length - 1) * (width - 48); const y = height / 2 - ((value - min) / span - .5) * (height - 52); if (!index) context.moveTo(x, y); else context.lineTo(x, y); }); context.stroke();
      mapStatus.textContent = `InSight S1222a waveform · ${end.toLocaleString()} of ${samples.length.toLocaleString()} display samples`;
      readout.record.textContent = 'InSight S1222a'; readout.coverage.textContent = '15-minute window'; readout.frame.textContent = 'BHU instrument counts'; readout.source.href = state.data.insight.source; readout.boundary.textContent = 'Authentic measurement rendered as a waveform. The associated audio is a labeled 50× sonification, not a recording made on Mars.'; readout.timeLabel.textContent = 'Waveform reveal'; readout.timeValue.textContent = `${slider.value}%`;
    }
  };
  selector.addEventListener('change', () => { current = selector.value; slider.value = '100'; render(); predictionFeedback.textContent = current === 'insight' ? 'Choose a prediction to compare with the verified phase picks.' : 'Switch the record to InSight S1222a to compare the seismic phase labels.'; });
  slider.addEventListener('input', render);
  addEventListener('resize', resize, { passive: true });
  resize();
};

const setupEvidenceConstellation = () => {
  const note = $('#constellation-note');
  const nodes = $$('[data-constellation]');
  if (!note || !nodes.length) return;
  const copy = {
    record: 'A log is the starting point: time, instrument, place, and operator.',
    measurement: 'A measurement is what the instrument returned—not the story we want from it.',
    visualization: 'A render changes the shape of the evidence so a person can inspect it.',
    interpretation: 'An interpretation is useful only when its distance from the record stays visible.'
  };
  const select = (node) => {
    nodes.forEach((item) => item.classList.toggle('active', item === node));
    note.textContent = copy[node.dataset.constellation] || copy.record;
  };
  nodes.forEach((node) => node.addEventListener('click', () => select(node)));
};

const setupMissionFilm = () => {
  const film = $('#insight-film');
  const beats = $$('[data-insight-beat]');
  const status = $('#insight-film-status');
  const truth = $('#insight-film-truth');
  if (!film || !beats.length || !status) return;
  const scrubber = $('#wave-scrubber');
  const signalState = $('#signal-state');
  const model = $('#insight-model');
  const copy = {
    silence: 'Silence is still a record.',
    signal: 'S1222a enters the archive: a measured trace, not a sound recording.',
    reading: 'The visitor crosses the boundary from measurement to interpretation.'
  };
  const activate = (beat) => {
    const state = beat.dataset.insightBeat || 'silence';
    film.style.setProperty('--film-progress', String(Math.max(0, beats.indexOf(beat)) / Math.max(1, beats.length - 1)));
    film.dataset.filmState = state;
    beats.forEach((item) => {
      const active = item === beat;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-current', active ? 'step' : 'false');
    });
    status.textContent = copy[state] || copy.silence;
    if (truth) truth.textContent = ({ silence: 'Historical context', signal: 'Authentic measurement', reading: 'Interpretation' }[state] || 'Historical context');
    if (scrubber) {
      const stops = { silence: 0, signal: Math.round(Number(scrubber.max || 8999) * .28), reading: Math.round(Number(scrubber.max || 8999) * .58) };
      scrubber.value = String(stops[state] ?? 0);
      scrubber.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (signalState) signalState.textContent = state === 'silence' ? 'Record ready' : state === 'signal' ? 'Signal located' : 'Interpretation open';
    if (model && 'cameraOrbit' in model) {
      const cameras = { silence: '0deg 74deg 3.4m', signal: '28deg 72deg 2.9m', reading: '-18deg 68deg 2.55m' };
      model.cameraOrbit = cameras[state] || cameras.silence;
    }
  };
  beats.forEach((beat) => {
    beat.addEventListener('click', () => activate(beat));
    beat.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const index = beats.indexOf(beat);
        const next = event.key === 'ArrowRight' ? Math.min(beats.length - 1, index + 1) : Math.max(0, index - 1);
        beats[next].focus(); activate(beats[next]);
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(beat); }
    });
  });
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) activate(visible.target);
  }, { rootMargin: '-28% 0px -42% 0px', threshold: [0.35, 0.7] });
  beats.forEach((beat) => observer.observe(beat));
};

const setupIngenuityFilm = () => {
  const film = $('#ingenuity-film');
  const beats = $$('[data-ingenuity-beat]');
  const status = $('#ingenuity-film-status');
  const truth = $('#ingenuity-film-truth');
  if (!film || !beats.length || !status) return;
  const slider = $('#flight-slider');
  const model = $('#ingenuity-model');
  const copy = {
    lift: 'Lift begins as a measured record.',
    range: 'The log widens: distance, altitude, speed and duration stay separate.',
    record: 'Flight 61 reaches the log maximum: 24 metres.'
  };
  const activate = (beat) => {
    const state = beat.dataset.ingenuityBeat || 'lift';
    film.style.setProperty('--film-progress', String(Math.max(0, beats.indexOf(beat)) / Math.max(1, beats.length - 1)));
    film.dataset.filmState = state;
    beats.forEach((item) => {
      const active = item === beat;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-current', active ? 'step' : 'false');
    });
    status.textContent = copy[state] || copy.lift;
    if (truth) truth.textContent = 'Historical record';
    if (slider) {
      const flights = { lift: 1, range: 36, record: 61 };
      slider.value = String(flights[state] || 1);
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (model && 'cameraOrbit' in model) {
      const cameras = { lift: '0deg 72deg 3.8m', range: '24deg 68deg 3.25m', record: '-22deg 64deg 2.85m' };
      model.cameraOrbit = cameras[state] || cameras.lift;
    }
  };
  beats.forEach((beat) => {
    beat.addEventListener('click', () => activate(beat));
    beat.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const index = beats.indexOf(beat);
        const next = event.key === 'ArrowRight' ? Math.min(beats.length - 1, index + 1) : Math.max(0, index - 1);
        beats[next].focus(); activate(beats[next]);
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(beat); }
    });
  });
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) activate(visible.target);
  }, { rootMargin: '-28% 0px -42% 0px', threshold: [0.35, 0.7] });
  beats.forEach((beat) => observer.observe(beat));
};

const setupOpportunityFilm = () => {
  const film = $('#opportunity-film');
  const beats = $$('[data-opportunity-beat]');
  const status = $('#opportunity-film-status');
  const truth = $('#opportunity-film-truth');
  if (!film || !beats.length || !status) return;
  const slider = $('#traverse-slider');
  const model = $('#opportunity-model');
  const copy = {
    departure: 'The first record is a point of departure.',
    crossing: 'The corrected local product shows shape and chronology—not latitude or longitude.',
    'last-frame': 'Sol 5081 is the product boundary, not a complete final story.'
  };
  const activate = (beat) => {
    const state = beat.dataset.opportunityBeat || 'departure';
    film.style.setProperty('--film-progress', String(Math.max(0, beats.indexOf(beat)) / Math.max(1, beats.length - 1)));
    film.dataset.filmState = state;
    beats.forEach((item) => {
      const active = item === beat;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-current', active ? 'step' : 'false');
    });
    status.textContent = copy[state] || copy.departure;
    if (truth) truth.textContent = state === 'last-frame' ? 'Historical record · incomplete frame' : 'Historical record';
    if (slider) {
      const sols = { departure: 1, crossing: 2500, 'last-frame': Number(slider.max || 5081) };
      slider.value = String(sols[state] || 1);
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (model && 'cameraOrbit' in model) {
      const cameras = { departure: '0deg 72deg 4.2m', crossing: '24deg 68deg 3.5m', 'last-frame': '-24deg 64deg 3m' };
      model.cameraOrbit = cameras[state] || cameras.departure;
    }
  };
  beats.forEach((beat) => {
    beat.addEventListener('click', () => activate(beat));
    beat.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const index = beats.indexOf(beat);
        const next = event.key === 'ArrowRight' ? Math.min(beats.length - 1, index + 1) : Math.max(0, index - 1);
        beats[next].focus(); activate(beats[next]);
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(beat); }
    });
  });
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) activate(visible.target);
  }, { rootMargin: '-28% 0px -42% 0px', threshold: [0.35, 0.7] });
  beats.forEach((beat) => observer.observe(beat));
};

const setupApolloFilm = () => {
  const film = $('#apollo-film');
  const beats = $$('[data-apollo-beat]');
  const status = $('#apollo-film-status');
  const truth = $('#apollo-film-truth');
  if (!film || !beats.length || !status) return;
  const liveStatus = $('#lunar-live-status');
  const copy = {
    landing: 'A landing site becomes a field.',
    mobility: 'Mobility connects three rover excursions across one landscape.',
    field: 'Context becomes science when the visitor compares regions.'
  };
  const activate = (beat) => {
    const state = beat.dataset.apolloBeat || 'landing';
    film.style.setProperty('--film-progress', String(Math.max(0, beats.indexOf(beat)) / Math.max(1, beats.length - 1)));
    film.dataset.filmState = state;
    beats.forEach((item) => {
      const active = item === beat;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-current', active ? 'step' : 'false');
    });
    status.textContent = copy[state] || copy.landing;
    if (truth) truth.textContent = state === 'field' ? 'Teaching interpretation' : 'Historical context';
    if (liveStatus && matchMedia('(prefers-reduced-motion: reduce)').matches) liveStatus.textContent = copy[state] || copy.landing;
  };
  beats.forEach((beat) => {
    beat.addEventListener('click', () => activate(beat));
    beat.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const index = beats.indexOf(beat);
        const next = event.key === 'ArrowRight' ? Math.min(beats.length - 1, index + 1) : Math.max(0, index - 1);
        beats[next].focus(); activate(beats[next]);
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(beat); }
    });
  });
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) activate(visible.target);
  }, { rootMargin: '-28% 0px -42% 0px', threshold: [0.35, 0.7] });
  beats.forEach((beat) => observer.observe(beat));
};

const boot = async () => {
  try {
    state.data = await loadData();
    updateStats();
    renderLens();
    renderTimeline();
    setupHistoryFilters();
    setupHistoryMotionToggle();
    setupHistoryInteraction();
    renderAtlasOptions();
    setupInsightInvestigation();
    setupIngenuityInvestigation();
    setupOpportunityInvestigation();
    setupApolloExpedition();
    $$('.era-cinema-model').forEach((model) => setupSpacecraftModel(model.closest('.era-cinema-stage')));
    setupLearningHub();
    setupMethodDrawers();
    setupMissionControlLab();
    setupEvidenceConstellation();
    setupMissionFilm();
    setupIngenuityFilm();
    setupOpportunityFilm();
    setupApolloFilm();
    setupObservers();
    setupEvents();
    setupStarfield();
setupCinematicDirector();
setupCinematicSurfaces();
setupMagneticControls();
setupEditorialCursor();
setupHeroExhibit();
setupMissionFilmScrub();
    setTimeout(() => $('#loading-screen').classList.add('hidden'), 320);
  } catch (error) {
    console.error(error);
    $('#loading-screen').innerHTML = `<p>Archive connection failed</p><p>${escapeHtml(error.message)}</p>`;
  }
};

boot();
