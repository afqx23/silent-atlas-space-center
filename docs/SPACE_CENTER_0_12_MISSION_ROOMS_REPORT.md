# Silent Atlas Space Center 0.12 mission-room report

## What changed

The 0.12 pass keeps the existing investigation markup, NASA records, games, model fallbacks and Truth Lens behavior intact while giving each room a distinct material identity:

- InSight uses a basalt/amber seismic archive treatment with a measurement rail and squared instrument console.
- Ingenuity uses a restrained flight-test blueprint grid and a clearer telemetry hierarchy.
- Opportunity uses field-notebook geometry, route-grid framing and oxidised-soil accents.
- Apollo 15 is photograph-first: archival silver, rectangular exhibit framing and quiet captions.
- Deep Space and Mars use spectral/cartographic rails rather than a generic dashboard card language.

The CSS remains vanilla and progressive: no framework migration, no new external runtime, and reduced-motion users receive the same evidence with transitions removed. The 44th automated check verifies that the room language is authored and the core investigation anchors remain present.

## Verification

- `npm test`: 44 passed, 0 failed.
- `npm run build`: production output in `dist/`.
- `npm run qa:space-center`: desktop, mobile and reduced-motion routes checked for console errors, overflow and required landmarks.

This is a visual system pass, not a claim that any simulated value is a NASA measurement. Existing provenance labels and source links remain the authority for the underlying content.
