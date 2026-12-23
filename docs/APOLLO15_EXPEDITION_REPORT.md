# Apollo 15 Lunar Expedition completion report

## Delivered experience

Silent Atlas release 0.6.0 adds a fourth flagship investigation: a cinematic Apollo 15 field-science chapter followed by a playable lunar expedition. The scene uses NASA photograph AS15-85-11451 and keeps the historical record visually and semantically distinct from its teaching mechanics.

The investigation includes:

- a full-width historical photographic exhibit with mission credit and image identifier;
- verified rover facts: three excursions, 27.8 kilometres of travel, 3 hours 2 minutes of driving and the first use of an LRV on the Moon;
- a responsive 2D side-scrolling rover scene with layered terrain, beacons, dust, keyboard and pointer/touch controls;
- simulated field time, battery, distance and score, all labeled as instructional rather than telemetry;
- three source-grounded regional objectives: mare plain, Apennine Front and Hadley Rille;
- an equivalent untimed station-button path for reduced motion, keyboard-only use or learners who do not want precision driving;
- a field debrief, local achievement and evidence-notebook rule;
- a source drawer linking NASA's mission page, NSSDCA LRV history, Apollo 15 Preliminary Science Report and NASA image record.

## Scientific boundary

No historical route, slopes, resource readings, sample positions or astronaut telemetry were invented. A verified Apollo 15 traverse dataset was not bundled, so the interface explicitly calls the route a teaching simulation. The verified mission totals, regional objectives and photograph remain historical records.

## Verification

- Automated suite: 23 passed, 0 failed.
- Browser QA: passed at 1440 × 1100, 390 × 844 and 1280 × 900 reduced motion.
- Keyboard driving changed rover position, time and battery in desktop and mobile runs.
- All three station paths unlocked the debrief and Lunar Field Scientist achievement.
- Reduced-motion mode kept timed driving inactive and exposed the full station alternative.
- No console errors, warnings or horizontal page overflow were recorded.
- Screenshots and the machine-readable report are stored under `outputs/`.

## Honest remaining scope

This milestone does not complete the wider all-features production kit. The dedicated Sojourner flagship, the broader game suite and optional frontier 3D worlds remain future work. The submitted NASA Space Apps release and earlier packaged releases were not changed.
