# Silent Atlas 0.15 anti-slop / red-flag audit

Audited the current `src/index.html` and `src/styles.css` against the red-flag patterns previously identified from the GitHub design community and accessible-motion references.

| Red flag | Result | Evidence |
|---|---|---|
| Generic AI marketing copy (`revolutionary`, `seamless`, `unlock the future`, filler claims) | Pass | No matches in the rendered HTML copy. The entry language is evidence-first and mission-specific. |
| Emoji or placeholder iconography | Pass | No emoji-range matches; iconography uses labeled controls, CSS marks and NASA media. |
| Default purple-gradient / neon-glow hero treatment | Pass | Hero uses a restrained graphite, signal-amber and documentary image treatment. |
| One repeated glass-card template | Pass | Mission rooms use distinct seismic, flight-test, field-notebook, archival and cartographic treatments. |
| Next/Previous button storytelling | Pass | No button with Next/Previous text; continuous scroll, chapter dock and anchored navigation are used instead. |
| Motion hides content without JavaScript | Pass | `body:not(.js-ready)` restores opacity and transform for reveal targets. |
| Motion ignores reduced-motion preference | Pass | Timeline and chapter motion are disabled under `prefers-reduced-motion: reduce`. |
| Pills used for every element | Intentional exceptions | 16 `border-radius: 999px` declarations remain for compact controls, Truth Lens/status chips, range affordances and the scroll cue; exhibit shells and primary room surfaces are squared. |
| Unverifiable evidence or invented telemetry | Pass | Existing source tests, Truth Lens labels, provenance links and data-bound QA remain green. |

## Automated guard

`tests/red-flag-audit.test.mjs` checks the high-risk copy, navigation and content-visibility patterns so a future UI pass cannot silently reintroduce them.

This audit is a design-quality check, not a claim that the site has zero stylistic risk. Human review is still required for new imagery, copy and external embeds.
