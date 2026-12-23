# Silent Atlas: Space Center

This is the separate Space Center development release for Silent Atlas. It preserves the submitted NASA Space Apps website and every earlier packaged release.

The product is a connected, source-grounded platform for exploring the history, places, machines, people, evidence and ideas of space exploration—from ancient sky observation and early rocketry through the Space Race, planetary exploration, reusable launch systems and the present commercial era.

The submitted NASA Space Apps version is unchanged.

## Current release

Silent Atlas 0.18.5 is a continuous, scroll-driven space center with a ten-era history filmstrip, a persistent Truth Lens, archive search, four deep mission investigations, seven Space Center wings and accessible reduced-motion paths.

The investigations include InSight S1222a seismic evidence and sonification, all 72 Ingenuity flights, a verified Opportunity PDS traverse, and an Apollo 15 lunar teaching expedition. The Space Center adds Solar System, Orbit Control, Sky Tonight, Deep Space, Mars Expedition, Launch Board and Mission Museum.

Every factual claim retains its source, retrieval date and evidence classification. Simulations, visual reconstructions, predicted orbits and teaching routes are labeled as such and never presented as raw NASA telemetry.

## Public project handoff

- Live development release: [Silent Atlas Space Center](https://thunderous-sunburst-533641.netlify.app/)
- Repository: [afqx23/silent-atlas-space-center](https://github.com/afqx23/silent-atlas-space-center)
- Award context: Silver Award, NASA International Space Apps Challenge Kuala Lumpur 2026 (14–15 November 2026)
- Author context: built as a portfolio project by a Mechanical Engineering student, connecting engineering systems, planetary science and evidence-based learning.

This repository is separate from the submitted Space Apps build. It is source-first: editable HTML, CSS, JavaScript, governed data, tests, scripts and provenance documents are tracked here. Generated deployment output and dependencies are excluded by .gitignore.

## Run locally

npm ci
npm test
npm run build
npm run serve

## Provenance and licensing

- data/source_registry.json records authoritative sources and access methods.
- EVIDENCE_MANIFEST.md and LICENSES.md document NASA/STScI and third-party asset credits.
- docs/EVIDENCE_GOVERNANCE.md defines the boundary between measurements, records, interpretations, simulations and reconstructions.
- docs/GITHUB_RELEASE_CHECKLIST.md covers the public-release gate.

AI assistance is disclosed in the project documentation; generated code or prose is not scientific evidence.

## Tests

The development release currently has 62 passing automated checks, plus local accessibility, surface and performance smoke audits. These are not formal WCAG or hosted Lighthouse certifications.
