# Silent Atlas UI/UX GitHub scan · 0.18.5

Run: 2026-12-20. The scan reviewed public GitHub examples for cinematic storytelling, editorial navigation, motion performance and accessible fallbacks. No repository was copied into Silent Atlas; the patterns were translated into the existing vanilla architecture.

## References and applied patterns

- [smooth-scroll-storytelling-skill](https://github.com/ashely-looki/smooth-scroll-storytelling-skill) — sticky scenes, progressive text reveals and a scroll-led narrative. Applied as open exhibit sequencing and direct chapter anchors; no “Next” control was added.
- [cinematic-website-redesign](https://github.com/boaheneprinceph3-GhSch/cinematic-website-redesign) — full-bleed sections, restrained hover motion, canvas backgrounds and reduced-motion guidance. Applied as ruled surfaces and evidence-led transitions.
- [scroll-storytelling](https://github.com/decriptcypher/scroll-storytelling) — scroll-synchronised canvas/model choreography and native scroll animation ideas. Applied only where a local canvas already exists; scientific values remain source-grounded.
- [sleepy](https://github.com/lawxr/sleepy) — pre-rendered sequence thinking, progressive loading and a zero-DOM-thrash render loop. Used as a performance reference, not imported as a dependency.
- [GoogleChrome modern-web-guidance typography](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/guides/visual-design/typography.md) — readable measure, `clamp()` sizing and avoiding all-caps as the primary reading voice. Applied to the 0.19 editorial pass.

## Result

The redesign removes rounded dashboard containers from the Space Center and mission rooms, replaces them with full-bleed scenes and thin editorial rules, turns tabs and controls into underline-led navigation, and keeps the chapter dock as a continuous index. The final flat-observatory, archive-surface, copy, contrast, control-rail, sitewide-wall and Apollo-simulation passes leave only photographs, maps, canvases and models as framed exhibits. The seven-wing tab strip now exposes its horizontal-swipe affordance on narrow screens. A browser surface audit checks 149 visible explanatory/archive/control surfaces and reports 0 rounded surfaces. The latest local design-signal scan remains **14/100 (Clean)** with only intentional gradients and the dark observatory palette flagged. The scan is a heuristic smell detector, not a WCAG or scientific certification.

## Chapter rail refinement · 2026-12-22

The fixed chapter index was visually competing with the Apollo evidence wall. The rail now behaves like a museum wayfinding mark: a narrow ruled spine with four numeric markers; mission names stay available to assistive technology and appear only on hover or keyboard focus. This keeps the scroll path visible without pinning a second navigation panel over the evidence copy. The mobile rail remains disabled because the header and section tabs already provide thumb-friendly navigation.

The refinement follows three external interaction patterns without importing their code: the Guggenheim case study's restrained responsive museum system and sparse motion ([Things I Make](https://www.thingsimake.com/project/the-guggenheim)); the vertical chapter markers and scroll-led focus changes described in the Next Rembrandt case study ([Awwwards Brain Food](https://www.awwwards.org/brain-food-vol1.pdf#page=10)); and progressive, canvas-driven cinematic sequencing from the vanilla-JavaScript [ÉCLAT Editorial repository](https://github.com/EvelynSaintClaire/eclat-editorial). No external runtime dependency was added.

## Art-direction pass · 2026-12-23

The next pass uses the reference galleries as a visual benchmark, not as a template source. [Dribbble's 2026 design tag](https://dribbble.com/tags/2026-design) is useful for studying art direction and responsive composition, while [Awwwards' collections](https://www.awwwards.com/collections/) are useful for studying interaction patterns and transitions. Two additional references informed the implementation: the warm, exhibition-like composition and image-led movement in [SCULTURA](https://www.arass.tech/portfolio/scultura), and the horizontal editorial journey described in [NOIRÉ](https://github.com/localbtstudio-tech/Noire). 

Applied without importing dependencies:

- Added a real NASA Apollo 15 photograph as the hero's first exhibit, with catalog ID and location/date caption, so the opening impression is evidence rather than a generated-looking orb.
- Added a restrained fine-pointer cursor cue that labels only meaningful interactions (`OPEN`, `VIEW`, `EXPLORE`) and disappears for touch, coarse pointers and reduced motion.
- Kept the existing open editorial wall, real data boundaries, keyboard focus and mobile layout; the new art direction is an accent layer, not a framework migration.

These references are design inspiration. They do not authorize copying their assets or code, and they do not change NASA provenance or the application's evidence classifications.

## Hero exhibit rail · 2026-12-23

- Added a four-item museum index backed by the already-bundled Apollo 15, InSight, Ingenuity and Opportunity photographs.
- The selected photograph, catalog code, context line and alt text change together; keyboard arrows cycle the rail without creating a separate page or card grid.
- The rail uses ruled typography, not rounded controls, and is hidden when the hero image is intentionally removed at phone widths.

## History filmstrip · 2026-12-23

The history section was the remaining high-density area: ten large sections, repeated rounded-looking rows and the same “Investigate” cue on every record. The visual benchmark was cross-checked against [Dribbble's 2026 design tag](https://dribbble.com/tags/2026-design) and [Awwwards collections](https://www.awwwards.com/collections/). The useful pattern is not decoration; it is a single strong composition with a visible index, deliberate negative space and interaction that changes the reading state.

Applied in the existing vanilla architecture:

- Rebuilt the era index as a ruled ten-part museum register. Labels stay visible, but there are no pill controls or filled chapter tiles.
- Reframed each era as one editorial spread: a large question, range, record count and experience note on the left; a quiet chronological filmstrip of source-backed rows on the right.
- Added a live chapter readout and a moving spine marker so scroll position has a visible relationship to the archive without hijacking native scrolling.
- Replaced repetitive “Investigate” copy with `Open`, added keyboard Up/Down movement between records, and retained the existing modal source trail.
- Added scroll-linked entrance motion with a reduced-motion fallback. No third-party animation library or generated visual asset was added.

The archive now also has a source-grounded evidence filter: `All`, `Records` and `Interpretations` update the existing rows in place, keep the ten-era composition intact and report the visible count in a live status line. It is an editorial text control with an underline state, not another card or dashboard widget. The current seed contains 62 historical records and 2 historical interpretations.

## Cinematic surface language · 2026-12-23

The archive copy was tightened to short, human prompts. A shared scene director now marks every top-level museum room with the same motion grammar: an underline draw-in, heading reveal, shallow depth drift and a slow exhibit breathe. It uses native `IntersectionObserver`, requestAnimationFrame and CSS `animation-timeline: view()` where available; it does not add a framework or a heavy motion dependency. Reduced-motion mode disables the drift, breathe and scroll-linked animation while keeping every section fully visible.

## Era cinema stages · 2026-12-23

Each of the ten historical eras now has a visual stage. Six are explicitly labeled instructional 3D reconstructions; the space-age stage adds the official NASA Redstone 3 / Freedom 7 model; the humans-and-moon stage pairs the bundled NASA Apollo 15 photograph with the official NASA Saturn V model; the planetary-renaissance stage combines the bundled Opportunity video with its reviewed 3D model. The remaining reconstruction stages are CSS 3D teaching visuals, not claimed historical footage or terrain. The Redstone 3 and Saturn V assets are credited to NASA/Michael D. Carbajal and linked in `LICENSES.md`.

The verified models now use a restrained, user-pausable auto-rotate presentation so a viewer sees the vehicle as a moving exhibit before taking over with pointer, touch or keyboard controls. The auto-rotate attribute is disabled with the visible fallback in reduced-motion mode; it is presentation motion, not a claim about historical attitude or telemetry.

The same motion grammar now carries into the three flagship spacecraft exhibits (InSight, Ingenuity and Opportunity), so the Mission Museum does not switch back to static product cards. Those models remain lazy-loaded, local and source-credited; no remote runtime API or telemetry animation was added.

The eight non-model history stages now have distinct authored choreography—sky lens, orbital law, ascent trail, station drift, lunar survey, planetary traverse, recovery arc and deep-space signal—rather than one repeated “space orb” animation. These are clearly labeled 3D reconstructions: the visual language is cinematic, but it does not imply measured terrain, a historical camera, or telemetry.

The record rail has also been compressed into title/date beats. Long summaries no longer sit as repeated text blocks under every record; hovering or focusing a moment updates one compact caption line in the archive header, while `Open` still exposes the full source-backed modal. This keeps the history readable as a filmstrip instead of a stack of cards.

The archive also has one `Pause motion` control. It pauses CSS choreography, 3D model auto-rotation and exhibit video together, then restores the moving presentation from the same control. This keeps the cinematic treatment optional without adding another information panel.
