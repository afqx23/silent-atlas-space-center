# Chapter rail refinement · Silent Atlas 0.18.5

The Apollo evidence wall previously shared the viewport with a persistent list of chapter names. At large widths that list competed with the lesson title and source-boundary copy, making the interface feel like a dashboard rather than a museum index.

## Change

- Replaced the stacked chapter labels with a slim ruled spine and four numbered wayfinding marks.
- Kept each chapter name in the DOM and added an explicit accessible name (`Chapter 1: InSight`, etc.).
- Revealed the mission name only on hover or keyboard focus, so the rail is quiet at rest and still discoverable.
- Removed the rail at tablet/mobile widths where the header and section navigation are easier to use with a thumb.
- Preserved direct anchors, active-state indication, reduced-motion behavior and the existing scroll choreography.

## Verification

- `npm test` — 60 passing, 0 failing.
- `npm run build` — 143 files generated.
- Surface audit — 149 surfaces checked, 0 rounded surfaces.
- Accessibility audit — 0 issues; 233 interactive elements; 10 tab stops.
- Apollo QA — desktop, mobile and reduced-motion views passed with no console errors or horizontal overflow.

## Design references

This is a translation of museum/editorial interaction patterns, not copied code: [The Guggenheim case study](https://www.thingsimake.com/project/the-guggenheim), the vertical chapter-marker discussion in [Awwwards Brain Food · The Next Rembrandt](https://www.awwwards.org/brain-food-vol1.pdf#page=10), and [ÉCLAT Editorial](https://github.com/EvelynSaintClaire/eclat-editorial). NASA evidence, photographs, routes and simulation boundaries are unchanged.
