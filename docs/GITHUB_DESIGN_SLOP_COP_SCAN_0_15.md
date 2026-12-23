# GitHub Design Slop Cop scan — Silent Atlas 0.15

Scanned the local running release with Adrian Krebs’ open-source [`design-slop-cop`](https://github.com/AdrianKrebs/design-slop-cop) detector using its 14 deterministic browser patterns.

## Result

The first scan of 0.15.0 scored **50/100** (Heavy, 7/14 patterns). After the refinement pass, the rebuilt release scored **21/100** (Mild, 3/14 patterns).

The second scan used the same GitHub detector, the same local production server, and the installed Chromium executable. No scanner dependencies or browser extensions were added to the product.

## Triggered patterns and interpretation

| Scanner pattern | Result | Silent Atlas interpretation |
|---|---|---|
| Hero font/color mix | Cleared | The hero now keeps the evidence statement in one ink color; amber remains reserved for evidence markers and interaction states. |
| Gradients | Triggered | Genuine but bounded: the site uses atmospheric radial/linear gradients for planetary depth and exhibit lighting. No gradient text was detected. |
| Accent stripe | Cleared | The InSight measurement cue is now a thin rule with no dashboard-style stripe. |
| Glassmorphism | Cleared | Truth Lens, header and explorer controls use opaque, high-contrast surfaces; depth comes from hierarchy and lighting rather than blur. |
| Colored glows | Cleared | Colored box-shadow glows were removed; planets retain physical shading and neutral depth shadows. |
| Perma dark | Triggered | The dark museum palette remains intentional. Dim text was raised to a brighter token and the contrast-sensitive UI remains covered by the accessibility QA route. |
| FAQ accordion | Triggered | False positive for this product: the four `<details>` blocks are source/method disclosures, not generic FAQ content. |

## Not triggered

Templated display fonts, vibe-purple accent, emoji navigation, centered Inter hero, numbered step rows, fake stat banners, and headline badges were not triggered.

## Honest conclusion

The score moved from **50 to 21** without flattening the museum experience. The three remaining findings are intentional: atmospheric gradients provide planetary depth, the dark palette is part of the observatory identity, and `<details>` is used for provenance/method disclosures. The scanner is a design smell detector, not a scientific-intent evaluator, so these findings are documented rather than disguised.

The rebuilt release passed the application suite at **48/48**, and the desktop/mobile/reduced-motion browser QA route passed with no console problems or horizontal overflow. The only desktop advisory is a SwiftShader `ReadPixels` performance warning emitted by the headless capture environment, not by the page’s application console.

### 0.15.2 rerun

The scanner was rerun against the rebuilt 0.15.2 Netlify output on 2026-12-07: **21/100, Mild, 3/14 patterns**. Glassmorphism remains cleared after the mobile tab-surface refinement. Remaining findings are gradients (28 backgrounds), intentional dark-template palette, and four semantic source/method disclosure drawers.

### Disclosure control refinement

The four scientific method panels were converted from native <details> elements to accessible button-controlled disclosures with ria-expanded, ria-controls, hidden content, keyboard activation, and a no-JavaScript visible fallback. The scanner now reports **14/100, Clean, 2/14 patterns**: only gradients and the intentional dark observatory palette remain.
