# Silent Atlas Space Center evidence manifest

## Readable-scale Solar System

- Interface classification: **scientific visualization**.
- Physical-value sources are governed under `jpl_horizons_api` and `naif_spice` in the source registry.
- Included bodies: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune.
- Numeric panel values retain kilometres, astronomical units and days/years.
- Display policy: planet radii and orbital distances are independently compressed so all eight worlds remain visible.
- Time policy: animation uses reviewed mean orbital periods and stylized circular paths. It is not a JPL ephemeris and does not claim the planets' current longitude.
- Accessibility policy: native planet buttons provide the same selection as canvas picking; reduced-motion starts with automatic orbital motion paused; lack of WebGL produces an explicit fallback instead of fabricated output.

## Public orbit-control layer

- Interface classification: **scientific visualization / mathematical prediction**.
- Upstream: CelesTrak General Perturbations data, source registry ID `celestrak_gp`.
- Format: CCSDS Orbit Mean-Elements Message fields delivered as JSON; no legacy TLE parser is used for this layer.
- Snapshot timestamp: `2026-12-05T21:47:56.335Z`.
- Included curated groups: `STATIONS` and `VISUAL`; 171 unique NORAD catalog records after de-duplication.
- Calculation: satellite.js 7.2.0 converts OMM records and runs SGP4 in the browser. Geodetic altitude, latitude, longitude, speed and a short-interval direction label are derived at display time.
- Boundary: positions are approximate predictions from the cached element epoch. They are not live spacecraft telemetry. Globe, point sizes and orbital presentation are not to scale.
- Resilience: the site reads the bundled snapshot and makes no third-party browser request. `scripts/bake-orbit-data.mjs` performs the explicit refresh step.

## Sky Tonight personal observatory

- Interface classification: **scientific visualization / astronomical model calculation**.
- Calculation library: Astronomy Engine 2.1.19, source registry ID `astronomy_engine`; browser build and MIT license are bundled locally.
- Modeled bodies: Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus and Neptune.
- Inputs: entered latitude, longitude and device-local date/time. Kuala Lumpur is identified only as the initial example, not the visitor's assumed location.
- Optional device location: browser geolocation is requested only after the visitor activates **Use my location**. The site does not continuously watch, transmit or store location.
- Outputs: altitude/azimuth, above/below-horizon state, day/twilight/night label, Moon phase and illuminated fraction, and next modeled sunrise/sunset.
- Boundary: the sky map is not a live photograph, weather forecast or visibility guarantee. Buildings, terrain, clouds, local light pollution and detailed atmospheric effects are not modeled.
- Resilience: calculations run locally from the vendored runtime and make no third-party browser request.

## Upcoming launch board

- Interface classification: **community-aggregated schedule record**.
- Upstream: Launch Library 2 production API 2.3.0 from The Space Devs, source registry ID `launch_library_2`.
- Snapshot timestamp: `2026-12-06T06:54:57.171Z`; 16 upcoming records were retained.
- Included fields: provider, vehicle, mission description/type, current scheduled time/window, provider precision, current aggregator status, pad/location and target orbit when supplied.
- Time policy: records display in the visitor's locale. The upstream UTC value remains in the bundled JSON.
- Outcome boundary: schedule times and statuses may change. Passing the scheduled time or reaching zero in the interface does not prove liftoff, success or failure; the snapshot must be refreshed for a later status.
- Media policy: remote images are not redistributed because record-level licenses vary. The board uses original interface graphics.
- Resilience: visitors read the bundled snapshot. `scripts/bake-launch-data.mjs` is the explicit, rate-limit-aware development refresh step.

## InSight event S1222a

- Interface classification: **authentic measurement** for the waveform source; **scientific visualization** for the display and 3D model; **interpretation** for the sonification.
- Event identifier: `S1222a`.
- Catalog origin: `2022-05-04T23:23:07Z`, uncertainty ±4.8 seconds.
- Display window: `2022-05-04T23:25:00Z` through `2022-05-04T23:40:00Z`.
- FDSN codes: network `XB`, station `ELYSE`, location `02`, channel `BHU`.
- Instrument metadata: VBB Velocity SCI mode.
- Source rate: 20 Hz. Bundled render rate: 10 Hz. Bundled sample count: 9,000.
- Display unit: detrended instrument counts.
- Processing: time-sort; remove exact duplicate timestamp/value pairs; average into 0.1-second bins; subtract the median. No instrument response was removed.
- Catalog phase picks: P `23:27:45Z`, S `23:31:20Z`, G1 `23:34:23Z`, R1 `23:35:58Z`.
- Catalog values displayed: quality A; broadband classification; M~W~ 4.6; 37.0° distance; 101° back azimuth.
- Playback: the 10 Hz render series is normalized and repeated into a 3,000 Hz Web Audio buffer, producing approximately 18 seconds of playback for the 15-minute window. This is 50× data sonification, not sound recorded by a microphone on Mars.
- Source landing page: <https://ds.iris.edu/ds/mars-events/>.
- FDSN query and exact raw-input SHA-256 are retained inside `data/investigations/insight_s1222a.json`.
- Raw GeoCSV SHA-256 recorded by the source package: `022A15795A2FC998FDB37D4663AF5BE9E4148D4FE7CA4CB2C5500E9F7F23615C`.
- Science context: Kawamura et al. (2022), <https://doi.org/10.1029/2022GL101543>.
- Catalog: Marsquake Service v14, <https://doi.org/10.12686/a21>.

## Ingenuity 72-flight record

- Interface classification: **historical record** for the NASA flight table and camera media; **scientific visualization** for the 3D model.
- Source: NASA Science, [Ingenuity Mars Helicopter Flight Log](https://science.nasa.gov/wp-content/uploads/2024/06/ingenuity-helicopter-flight-log.pdf).
- Included rows: flights 1 through 72 with flight number, sol, Pacific date, horizontal distance, maximum altitude, maximum ground speed, duration and named airfields when NASA listed them.
- Source-PDF SHA-256: `DCF0B9E59EB8CB805E484C17F9CAB8D56B5A03CA92F2FACF708BE59C45BF4E11`.
- Date policy: NASA's Pacific dates are preserved. No UTC timestamp is inferred.
- Calculated check totals: 16,971 metres horizontal distance and 7,731.3 seconds flight time; these agree with the rounded NASA summary of approximately 17 kilometres and 128.8 minutes.
- Record maxima: 24 metres altitude on Flight 61; 10 metres per second on Flights 62, 68 and 69; 705 metres horizontal distance on Flight 69.
- Geography limitation: the flight table does not contain a coordinate route for every flight. The interface does not draw an invented traverse.
- Documentary video: [Perseverance Mastcam-Z Video of Ingenuity Hovering](https://science.nasa.gov/resource/perseverances-mastcam-z-video-of-ingenuity-hovering/), credit NASA/JPL-Caltech/ASU/MSSS.
- Documentary image: [Ingenuity at Valinor Hills](https://science.nasa.gov/resource/ingenuity-at-valinor-hills/), credit NASA/JPL-Caltech/ASU/MSSS.
- 3D resource: [Ingenuity Mars Helicopter](https://science.nasa.gov/3d-resources/ingenuity-mars-helicopter/), credit NASA/Brian E. Kumanchik.

## Opportunity corrected-local traverse

- Interface classification: **historical record** for the PDS traverse and final image; **scientific visualization** for the NASA film, rendered route and 3D model.
- Source: NASA PDS Geosciences Node / Washington University in St. Louis, [MER corrected traverse archive](https://an.rsl.wustl.edu/mera/AN/pages/mer/mer_traverse.htm).
- Source file: `MERB_traverse_5130.csv`; raw rows: 21,104; actual maximum `END_SOL`: 5081.
- Raw CSV SHA-256: `BD0A50B39C62F021CE609170F72C00229EF9DD15459BF48FA5BB5F5C45BA553B`.
- PDS label SHA-256: `E5AA91BCD6F89C9A48D39CDB3C410DB2120C6A1BB3617F752FA65F9FFAA6DF0E`.
- Browser transformation: 1,159 original vertices retained by shape-preserving Ramer–Douglas–Peucker selection. Selected coordinates are not moved or interpolated.
- Coordinate policy: values are PDS corrected local X/Y positions. They support relative route shape and site/drive chronology; they are not planetary latitude/longitude.
- Mission distance: NASA reported 45.16 kilometres at mission end. The interface does not recalculate that value from the simplified display polyline.
- Mission context: [NASA Opportunity mission](https://science.nasa.gov/mission/mer-opportunity/) and [NASA final traverse map](https://www.nasa.gov/image-article/opportunitys-final-traverse-map/).
- Scientific record boundary: Opportunity showed evidence that liquid water had altered ancient Martian environments; this is not a claim that the rover discovered life.
- Final full-frame image: [Opportunity's Last Message](https://science.nasa.gov/resource/opportunitys-last-message/), credit NASA/JPL-Caltech/Cornell/ASU. The popular low-battery sentence is explicitly identified as a paraphrase, not a literal rover transmission.
- Scientific visualization film: [Opportunity's Long Tracks on Crater Rim](https://science.nasa.gov/resource/opportunitys-long-tracks-on-crater-rim/), credit NASA/JPL-Caltech.
- 3D resource: [Mars Exploration Rover Opportunity (MER-B)](https://science.nasa.gov/3d-resources/mars-exploration-rover-opportunity-mer-b/), credit NASA/NASA Ames Research Center.

## Apollo 15 lunar field science

- Interface classification: **historical record** for mission totals, regional geology objectives and the NASA photograph; **simulation** for the playable route, terrain, speed, battery, clock, station positions and score.
- NASA mission record: [Apollo 15](https://www.nasa.gov/mission/apollo-15/).
- Lunar Roving Vehicle record: [NASA NSSDCA Lunar Roving Vehicle](https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_lrv.html).
- Historical totals shown: three rover excursions, 27.8 kilometres of total LRV travel and 3 hours 2 minutes of driving. Apollo 15 was the first Apollo mission to use the LRV on the Moon.
- Science context: NASA SP-289, [Apollo 15 Preliminary Science Report](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a15/as15psr.pdf), identifies the mare plain, Hadley Rille and the Apennine Front as three major regional geologic objectives.
- Photograph: NASA image `AS15-85-11451`, David Scott beside the LRV near Hadley Rille during EVA 1, photographed by James Irwin.
- Route limitation: no verified historical traverse dataset was bundled for this release. The game therefore uses a plainly labeled teaching landscape and does not claim to reproduce the astronauts' path or telemetry.
- Accessibility path: the same three source-grounded regional contexts can be completed through untimed station buttons; reduced-motion mode does not start the timed driving loop.

## Deep Space multiwavelength observatory

- Interface classification: **telescope observation** for the reviewed NASA/STScI source images; **scientific visualization** for the comparison curtains and wavelength color mappings; **interpretation** for the explanatory text.
- Governed record: `data/deep_sky_observatory.json`, SHA-256 `9C658829A0367FCE1E688A396254F82691482A6CFACBAFF35A668541B089424B`.
- Source registry IDs: `nasa_crab_multiwavelength_2017`, `nasa_crab_spectrum_video_2018` and `nasa_pillars_webb_2022`.
- Crab Nebula context shown: Messier 1, supernova remnant in Taurus, approximately 6,500 light-years away, J2000 coordinates RA 05h 34m 31.94s / Dec +22° 00′ 52.2″.
- Crab comparison: five reviewed observations—VLA radio, Spitzer infrared, Hubble visible, XMM-Newton ultraviolet and Chandra X-ray—are compared against the Hubble visible observation. The source pages and object record supply the displayed observatory and interpretation text.
- Learning claim: the X-ray view is the source-grounded answer for the prompt about high-energy particles from the pulsar and the bipolar structure. Feedback explains the evidence rather than awarding an unexplained score.
- Spectrum film: 36.003-second NASA/STScI multiwavelength film, `preload="metadata"`, no autoplay.
- Pillars comparison: Hubble visible-light and Webb NIRCam observations of the Pillars of Creation. The record displays the Webb observation date (2022-08-14) and filters F090W, F187N, F200W, F335M, F444W and F470N.
- Color boundary: radio, infrared, ultraviolet and X-ray data are outside normal human vision and use assigned scientific colors. They are not natural-eye photographs.
- Analysis boundary: the curtains compare authentic source images but are not a pixel-registered, flux-calibrated or FITS-analysis product; no new scientific measurement is inferred.
- Performance boundary: all media is local and checksum-verified, but image and video URLs are assigned only when the visitor opens Deep Space.

## Bundled asset integrity

| File | Role | SHA-256 | Scientific evidence? |
|---|---|---|---|
| `data/investigations/insight_s1222a.json` | Derived waveform display series and metadata | `BF39052CCDE0743F91C974BB824D31F80C1066FBDFAB73D53240D274012BA077` | Yes, with transformations disclosed |
| `src/models/insight.glb` | User-supplied NASA browse model | `298434C885069F49B9E4F1D178E019C7EC2771FE1A9CE21278C70521EB9CAAC5` | No; scientific visualization |
| `src/images/insight-final-selfie.jpg` | NASA/JPL-Caltech mission photograph, PIA25287 | `45898CAD723DC28E48E4D00DA3A8C15CCE73130E1C396A2034C2CD5ADF7C995D` | Historical photographic record |
| `src/vendor/model-viewer.min.js` | Google model-viewer runtime | `F87D93094C4B6594BAF4F7846ACB80414DBE3682D39E7FD10CE37E1E32FECFEF` | Software only |
| `data/investigations/ingenuity_flights.json` | Complete NASA flight-log transcription | `2C02C4B52542AF571081AC8A5CB357D0E236DC922067365915141047C19A6852` | Historical record |
| `src/models/ingenuity.glb` | Official NASA browse model | `9E5A5398AB335EAE7D46335085301CE46FB7DE052300B645DEBE8BAC6D39F2B5` | No; scientific visualization |
| `src/images/ingenuity-valinor.jpg` | NASA/JPL-Caltech/ASU/MSSS documentary image | `D18219531C22DE81B4401B029554BBA468F6A2544108201144AE0A1CC1C6A385` | Historical photographic record |
| `src/video/ingenuity-first-hover.mp4` | NASA/JPL-Caltech/ASU/MSSS Mastcam-Z camera record | `92AFB0ECE77101D0DA7221203D9E139B550E36BAF38218CC267D3397E7D4826C` | Historical camera record |
| `data/investigations/opportunity_traverse.json` | Browser-ready PDS corrected-local traverse | `BF060BE2709559C5159202A1F98F3CED3996B9A98E2929429EAE3737F53A631C` | Historical record, with transformation disclosed |
| `src/models/opportunity.glb` | Official NASA browse model | `95C852EFB385B55BEA3104A0FCA2730CD2EF25353AF4D38273D3F0BDA5C68C31` | No; scientific visualization |
| `src/images/opportunity-last.jpg` | NASA/JPL-Caltech/Cornell/ASU final full-frame image | `3119F874EAA69E3ACDCC178DCB7839A3069C3BD83121633DCD7857C824D1BB42` | Historical photographic record |
| `src/video/opportunity-long-tracks-720.m4v` | NASA/JPL-Caltech traverse film | `D8DB360E3F2EA8EF1E2DEF1177C1923FF052BD1BEE65D3BFFED3B6591BB904C6` | No; scientific visualization |
| `data/investigations/apollo15_field_science.json` | Apollo 15 historical context and teaching-simulation policy | `E67204662ADF7DD98B45E0CEAAAFB44A664F2CCBBCF081A6A66059F5018905A4` | Mixed; classifications declared per field |
| `src/images/apollo15.jpg` | NASA Apollo 15 photograph AS15-85-11451 | `80BEBD87CA464ED314AD8E848D5D14239FD533C46D2A28A8950A613125CA6564` | Historical photographic record |
| `src/models/redstone-freedom7.glb` | NASA 3D Resources Redstone 3 (Freedom 7), NASA/Michael D. Carbajal | `1C6D1E6A26A3EEFABD7158469240767EBCF4140CA8E1EE11F3092AE51F3ECC2D` | Scientific visualization |
| `src/models/saturn-v.glb` | NASA 3D Resources Saturn V, NASA/Michael D. Carbajal | `6C44497BCE54EE0B09D0EDB8E33A6F484762A320DAB1C54B383E434F5BBA06B5` | Scientific visualization |
| `src/models/mercury-spacesuit.glb` | NASA 3D Resources Mercury Spacesuit, NASA/Michael D. Carbajal | `406C835B4C91BB3F26E52CE5B79A7A1348CB2A22042744325E4BE7826ECD7985` | Scientific visualization |
| `data/planetary_explorer.json` | Readable-scale eight-world physical record and disclosure policy | `323FE99CB645C3CF79DDED6CC5C5DF6E8F79C5D010160DAEEB565F25EF61E244` | Scientific visualization input |
| `data/live/satellites_omm.json` | Timestamped CelesTrak stations/visible OMM snapshot | `423602DDA207A5734828EF2D11EBECE0AF7D12FF504CD6491D02D901A01AC071` | Prediction input; not telemetry |
| `src/vendor/three.module.js` | Three.js 0.187.0 rendering runtime | `104F56145899722094556490D787AAE0617CC2FC3382F31DF02D724EA1AEE341` | Software only |
| `src/vendor/three.core.js` | Three.js 0.187.0 core runtime | `613E370F76638FDEF83926642BF256DC9615684922DE1CE1F63A8583E5D78578` | Software only |
| `data/live/upcoming_launches.json` | Dated Launch Library 2 upcoming-schedule snapshot | `8329027A8E69C9F52971E1E48176204FBE662872D74E28CEC06CFDEBCA9EF899` | Schedule record; not outcome evidence |
| `src/vendor/astronomy.browser.min.js` | Astronomy Engine 2.1.19 browser runtime | `F41139A87941EA017AB902B954C9389FA27EA72083D7FAB4971756D7769D14E6` | Software/model calculation only |
| `src/vendor/licenses/ASTRONOMY-ENGINE-LICENSE.txt` | Astronomy Engine MIT license | `D68B8E827B8C48045E24EE284F029B37A7852FF5D621AFCE30BD31DD4C8DC4C8` | License text only |
| `data/deep_sky_observatory.json` | Governed observation metadata, interpretation and asset manifest | `9C658829A0367FCE1E688A396254F82691482A6CFACBAFF35A668541B089424B` | Mixed; classifications declared per field |
| `src/images/deep-sky/crab-radio.jpg` | VLA radio observation with assigned color | `55411703C85CE6D779664E5D144605B2B8E4A1557336F7B00522581165FD4357` | Telescope observation; not natural-eye color |
| `src/images/deep-sky/crab-infrared.jpg` | Spitzer infrared observation with assigned color | `D9167272F95979D8F193A34F9EBBE58CA1212B3DBAA8CF0695B4FBE6AFD59489` | Telescope observation; not natural-eye color |
| `src/images/deep-sky/crab-visible.jpg` | Hubble visible-light observation | `F65481200F8E2C4D3F0E967F48C921548A578DE24E8084F99D8AC9737AEBFAE7` | Telescope observation |
| `src/images/deep-sky/crab-ultraviolet.jpg` | XMM-Newton ultraviolet observation with assigned color | `796096C5BFF22C19669216FAB0BDCD3F20FA91C3AEA62BD5DD1CA1806DFAE95D` | Telescope observation; not natural-eye color |
| `src/images/deep-sky/crab-xray.jpg` | Chandra X-ray observation with assigned color | `2692B8341DA587985FF74D6561121532390EDF2FAA88009EF4242D79E5788D17` | Telescope observation; not natural-eye color |
| `src/images/deep-sky/pillars-hubble-visible.jpg` | Hubble visible-light Pillars of Creation observation | `A633B7DF96F3ADD71B623B7A27DE0ABCE373FB10BA8715CC3F6C104CFCA8C105` | Telescope observation |
| `src/images/deep-sky/pillars-webb-nircam.jpg` | Webb NIRCam Pillars of Creation observation | `9812D3CE486F2F106909FDF0C1E31B7E06C3B02F78ED0168316E3261235FFA78` | Telescope observation; assigned filter mapping |
| `src/video/crab-spectrum-36s.mp4` | NASA/STScI Crab multiwavelength spectrum film | `92E229DE51F9B190183C106374D3C1F315AA963E5D387EB1582E58939E21FF99` | Scientific visualization |

No GLB is presented as telemetry, terrain measurement or a photogrammetric reconstruction. The Apollo game landscape is likewise not presented as measured terrain. Reduced-motion pauses automatic Solar System motion and keeps untimed alternatives available; browsers without WebGL receive explicit static fallbacks.
