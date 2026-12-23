# Silent Atlas Space Center 0.14 chapter dock report

The 0.14 pass adds a small fixed museum index for InSight, Ingenuity, Opportunity and Apollo 15. It updates the active chapter using the same IntersectionObserver pattern already used by the history rail, exposes `aria-current` for assistive technology, and disappears below 1180px so it never competes with the mobile layout.

The index is continuous navigation: it does not add next/previous controls or change the underlying investigation flow. All scientific records, games, sources and reduced-motion behavior remain unchanged.

Verification target: 46 automated checks, production build, and the existing desktop/mobile/reduced-motion Chromium suite.
