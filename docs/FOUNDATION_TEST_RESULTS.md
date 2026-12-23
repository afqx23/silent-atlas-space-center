# Foundation test results

Run date: 2026-12-02

## Registry and timeline integrity

Command: `node scripts/verify-foundation.mjs`

- 64 sources validated.
- 10 eras validated.
- 64 seed milestones validated.
- 24 organizations, 21 people, 29 vehicles, 28 missions and 20 worlds validated.
- Source identifiers are unique.
- Timeline citations resolve to registered sources.
- Era references resolve.
- Person, organization, vehicle, mission, world and event cross-links resolve.
- NAIF body identifiers use the expected numeric format.
- Required source governance fields are present.
- Source URLs use HTTPS.
- Truth Lens classifications are valid.
- 10 ingestion lanes have valid priorities, acceptance gates and registered source dependencies.

Result: pass.

## Public source adapters

Command: `node scripts/fetch-foundation-snapshots.mjs` (rerun 2026-12-02)

- JPL Horizons: retrieved.
- NASA Exoplanet Archive TAP: retrieved.
- NASA Image and Video Library API: retrieved.
- Library of Congress JSON API: HTTP 403 from this execution environment.

Result: 3 of 4 adapters retrieved; one optional adapter transparently blocked. The command exits successfully because the blocked Library of Congress sample is not required for builds and the registry still points to the official documented service.

The 2026-12-02 Exoplanet Archive query again returned 6,473 `ps` rows marked `default_flag=1`. This is retained as a dated catalog result, not hard-coded as a permanent fact.

## Scope statement

These tests validate the research foundation and selected adapters. They do not claim that the future Universe Explorer application, the 250-event reviewed catalog or all planned interactive experiences have been built.

## First vertical slice

Commands: `npm run build` and `npm test`

- Production build: pass; 12 files written to `dist/`.
- Automated application tests: 4 passed, 0 failed.
- Desktop browser QA: pass.
- Mobile browser QA at 390 × 844: pass with no horizontal overflow.
- Browser console: no errors or warnings observed.
- Search, evidence dialog and connected-atlas interactions: pass.

The detailed scope and limitations are recorded in `docs/VERTICAL_SLICE_REPORT.md`.

## Opportunity milestone

Run date: 2026-12-04

Commands: `npm run build`, `npm test` and `node scripts/capture-opportunity.mjs`

- Production build: pass; 24 files written to `dist/` before packaging.
- Foundation registry: 77 sources validated.
- Complete automated suite: 16 passed, 0 failed.
- PDS raw CSV and label checksum verification: pass.
- Traverse ordering, bounds, first/final record and Sol 5081 maximum: pass.
- Desktop Chromium at 1440 × 1100: pass.
- Mobile Chromium at 390 × 844: pass.
- Reduced-motion Chromium at 1280 × 900: pass with static 3D fallback.
- NASA film metadata: pass; 59.693-second duration loaded.
- Opportunity GLB: loaded on desktop and mobile; reduced-motion mode intentionally did not initialize WebGL.
- Browser console: no errors or warnings in the final runs.

The machine-readable browser report is `outputs/opportunity-browser-report.json`. These local functional results are not a substitute for a production-host Lighthouse run or learner study.

## Evidence Room milestone

Run date: 2026-12-04

Commands: `npm run build`, `npm test` and `node scripts/capture-learning-hub.mjs`

- Complete automated suite: 19 passed, 0 failed.
- Cross-investigation notebook integration: pass.
- Five-question answer key and explanatory feedback: pass.
- Achievement persistence across reload: pass.
- JSON notebook/progress export: pass.
- Desktop, mobile and reduced-motion Chromium: pass.
- Horizontal overflow: none at the three tested viewports.
- Browser console: no errors.

The machine-readable browser report is `outputs/learning-hub-browser-report.json`. No learner-study outcome is inferred from these functional tests.

## Apollo 15 Lunar Expedition milestone

Run date: 2026-12-06

Commands: `npm run build`, `npm test` and `npm run qa:apollo15`

- Production build: pass; 26 files written to `dist/`.
- Foundation registry: 81 sources, 10 eras, 64 milestones and all graph links validated.
- Complete automated suite: 23 passed, 0 failed.
- Apollo 15 NASA photograph checksum and load: pass.
- Keyboard driving, simulated clock/resource response and canvas status: pass on desktop and mobile.
- Three regional station observations, debrief and achievement: pass at all tested viewports.
- Reduced-motion untimed path: pass; timed driving remains inactive.
- Moon navigation and horizontal-only era-rail centering: pass.
- Desktop 1440 × 1100, mobile 390 × 844 and reduced-motion 1280 × 900: pass with no horizontal overflow.
- Browser console: no errors or warnings.

The machine-readable report is `outputs/apollo15-browser-report.json`. These are real functional checks, not a learner study, formal WCAG certification or hosted performance score.

## Space Center 0.8 live-context milestone

Run date: 2026-12-06

Commands: `npm run build`, `npm test` and `npm run qa:space-center`

- Production build: pass; 134 files written to `dist/`.
- Foundation registry: 83 sources, 10 eras, 64 milestones and all graph links validated.
- Complete automated suite: 34 passed, 0 failed.
- Sky Tonight: nine modeled bodies, entered-coordinate recalculation, twilight, Moon phase/illumination, rise/set outputs and explicit one-shot geolocation path passed.
- Launch Board: 16-record cached schedule, text filtering, countdown, stale-status behavior and schedule/outcome boundary passed.
- Desktop 1440 × 1000, mobile 390 × 844 and reduced-motion 1280 × 900: pass with no horizontal overflow.
- Browser console and HTTP failures: none.

The machine-readable report is `outputs/space-center-browser-report.json`. The launch records are a dated schedule snapshot, not proof of launch outcomes; Sky Tonight is a model calculation, not a weather-aware observation.

## Space Center 0.9 Deep Space milestone

Run date: 2026-12-07

Commands: `npm run build`, `npm test` and `npm run qa:space-center`

- Production build: pass; 143 files written to `dist/`.
- Foundation registry: 86 sources, 10 eras, 64 milestones and all graph links validated.
- Complete automated suite: 39 passed, 0 failed.
- Deep Space: five Crab Nebula wavelength observations, Hubble/Webb Pillars comparison, both curtains, source-grounded X-ray question and 36.003-second NASA film metadata passed.
- Reviewed image resolution: all four active comparison images loaded at widths of 1,155–1,400 pixels in every profile.
- Desktop 1440 × 1000, mobile 390 × 844 and reduced-motion 1280 × 900: pass with no horizontal overflow.
- Browser console and HTTP failures: none. Headless desktop emitted only a SwiftShader readback performance advisory, not an application error.

The machine-readable report is `outputs/space-center-browser-report.json`. This is a curated two-object observatory, not a complete deep-sky catalog or calibrated FITS-analysis tool; assigned colors outside visible light are explicitly disclosed.
