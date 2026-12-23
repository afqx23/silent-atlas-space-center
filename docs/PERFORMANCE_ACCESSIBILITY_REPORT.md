# Performance and accessibility report

Run date: 2026-12-20

## Verified behavior

- Real Chromium interaction runs pass at 1440×1100 desktop, 390×844 mobile and 1280×900 with `prefers-reduced-motion: reduce`.
- The Opportunity traverse canvas exposes a changing accessible name containing the selected sol, site and drive.
- Sliders, playback controls, prediction choices, evidence notebook status and disclosure controls have native keyboard-operable elements and explicit labels.
- The Truth Lens remains available across the experience and distinguishes historical record, authentic measurement, interpretation and scientific visualization.
- Reduced-motion mode disables animated star drift, route playback and WebGL model initialization; the route can be revealed in one action and the static 3D fallback is named.
- Increased-contrast CSS strengthens text and rule colors.
- The final browser run checks for horizontal page overflow at every tested viewport.
- The Evidence Room uses native radio groups and buttons, labelled fieldsets, question-level live feedback, a live assessment score and persistent text equivalents for achievement state.
- The Apollo 15 Lunar Expedition supports pointer/touch controls and A/D or arrow-key driving, while the same three science contexts remain available as untimed buttons.
- Reduced-motion mode keeps the lunar clock and battery static and explicitly directs learners to the complete untimed station path.
- Browser QA confirmed that the repaired era rail scrolls only horizontally; active-era centering no longer pulls the document away from a selected investigation.
- Space Center browser QA passes at 1440×1000, 390×844 and 1280×900 reduced motion. It verifies both WebGL canvases, Mars selection, ISS propagation, local sky calculation, five wavelength choices, two comparison curtains, evidence feedback, NASA film metadata, the Mars Expedition route scrubber, launch search/countdown, seven-tab keyboard semantics, four mission portals, no horizontal overflow and visible science/schedule boundaries.
- The Solar System starts paused when `prefers-reduced-motion: reduce` is active. Both 3D explorers cap device-pixel ratio at 1.75, stop rendering when off-screen/hidden and provide explicit no-WebGL fallbacks.
- Sky Tonight uses labelled numeric/date-time fields, native buttons, a named canvas and nine persistent text cards. Geolocation is an explicit one-shot action; manual coordinates provide the complete alternative.
- The seven-wing tab strip remains horizontally scrollable on narrow screens, with native tab roles and no page-level horizontal overflow.
- The local accessibility smoke audit reports 0 issues across 233 interactive controls, 10 tabs and 6 images; it also confirms that orbit playback is disabled in reduced-motion mode. This is an engineering smoke check, not formal WCAG certification.
- Latest recorded run (2026-12-20 04:32 UTC): 40 resources, 6,319,608 transferred bytes, 0 long tasks, 0 errors and no horizontal overflow. The accessibility pass at 04:32 UTC reported 0 issues.

## Delivery profile

- Netlify build: 143 files and approximately 50.6 MB. Three.js, satellite.js and Astronomy Engine are vendored locally; the live experience makes no dependency-CDN request.
- Opportunity film: 25.65 MB, 59.693 seconds, `preload="metadata"`, never autoplayed.
- Opportunity GLB: 36.7 KB and lazy-loaded only near its exhibit.
- Opportunity traverse JSON: 105.9 KB; the UI renders 1,159 reviewed vertices rather than parsing the 1.46 MB raw table in the browser.
- Canvas drawing caps device-pixel ratio at 2 and route playback updates at approximately 24 frames per second.
- Images use lazy loading where they appear below the initial viewport.
- The lunar scene is drawn with a single responsive 2D canvas, caps device-pixel ratio at 2 and avoids WebGL; its historical photograph is lazy-loaded.
- The public orbit snapshot contains 169 curated records and is approximately 0.32 MB; it is refreshed during development rather than fetched from CelesTrak by each visitor.
- The upcoming-launch snapshot contains 16 records and is approximately 24 KB. The Astronomy Engine browser runtime is approximately 114 KB; sky calculations stay on-device.
- Deep Space adds approximately 11.4 MB across seven reviewed images and one 36-second film. All Deep Space media is assigned only after that wing opens; the film uses metadata preload and never autoplays.

## Honest limits

- These are functional Chromium and static delivery checks, not a hosted Lighthouse or WebPageTest result. Local timing values would not represent Netlify, network or device conditions and are therefore not reported as production performance scores.
- The local smoke audit is not a full WCAG conformance scanner or human assistive-technology audit. The result must not be represented as formal WCAG certification.
- The NASA film dominates transfer size. Its metadata-only preload protects initial loading, but a future release can add an explicitly approved lower-bandwidth rendition if one is sourced or generated and documented accurately.
- The Apollo route is a teaching simulation because a verified historical traverse dataset was not bundled. This is a scientific-provenance limit, not an accessibility or technical failure, and is disclosed in the interface.
- Launch Library 2 is a schedule aggregator rather than a primary launch authority. The cached board can become stale and must not be used to infer an outcome; that limit is disclosed beside the countdown and in the evidence manifest.
- Deep Space currently covers two curated targets, not a complete sky catalog. The comparison curtains are educational image viewers, not FITS tools or calibrated pixel-analysis software, and assigned wavelength colors are not natural-eye color.
- Mars Expedition uses the verified Opportunity PDS corrected-local traverse as a route-shape record. It does not claim planetary latitude/longitude, photogrammetric terrain or rover telemetry; the Sol slider resolves to the nearest retained source vertex.
