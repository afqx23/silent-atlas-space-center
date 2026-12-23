# Silent Atlas design-signal audit · 0.18.5

Run: 2026-12-20 against the local Netlify preview (`http://127.0.0.1:4173`).

The bundled design-signal checker reports **14/100, Clean** with 2 of 14 heuristic patterns flagged. This is a smell detector, not a quality or scientific-validity score.

Flagged intentionally:

- **Gradients** — 33 background gradients provide restrained depth for the observatory, mission films and planetary scenes. There is no gradient text.
- **Permanent dark mode** — the interface uses a dark museum/observatory palette because the subject is low-light space imagery and data visualization. Contrast modes and reduced-motion behavior remain available.

Not triggered: templated fonts, hero font mixing, vibe-purple accent, accent stripes, glassmorphism, colored glows, emoji navigation, centered generic hero, numbered marketing steps, stat banners, headline badge and generic FAQ accordion.

The audit was run locally with the repository's vendored `playwright-core`/Chrome path. It does not certify accessibility, performance or scientific accuracy; those are covered by the separate browser and source test suites.

The same release now passes the archive surface audit across 149 visible explanatory/archive/control surfaces: 0 rounded surfaces and no explanatory box shadows. Exhibit frames for photographs, maps, models and canvases remain intentional.
