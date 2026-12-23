# Licenses and credits

## NASA media

The InSight final selfie is credited to NASA/JPL-Caltech and identified in the supplied project as PIA25287. The InSight GLB came from the user's supplied NASA browse-model collection. Ingenuity's Valinor Hills image and Mastcam-Z hover video are credited to NASA/JPL-Caltech/ASU/MSSS. The Ingenuity GLB is credited to NASA/Brian E. Kumanchik. Opportunity's final full-frame image is credited to NASA/JPL-Caltech/Cornell/ASU; its long-tracks film is credited to NASA/JPL-Caltech; and the Opportunity GLB is credited to NASA/NASA Ames Research Center. The Apollo 15 photograph is NASA image AS15-85-11451, showing David Scott at the Lunar Roving Vehicle near Hadley Rille and photographed by James Irwin. The history filmstrip also uses NASA 3D Resources models downloaded from their official landing pages: **Redstone 3 (Freedom 7)** by NASA/Michael D. Carbajal ([source page](https://science.nasa.gov/3d-resources/redstone-3-freedom-7/)); and **Saturn V** by NASA/Michael D. Carbajal ([source page](https://science.nasa.gov/3d-resources/saturn-v/)). The local GLB files are unmodified distribution copies used as interactive educational visualizations. NASA media is generally not copyrighted in the United States, but NASA identifiers and third-party material have separate restrictions. Review the [NASA image and media usage guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/) before redistribution or commercial use.

The model is classified in the experience as a scientific visualization rather than an instrument measurement. The photograph remains the no-WebGL and reduced-motion fallback.

The Deep Space wing uses NASA/STScI public science media: five Crab Nebula observations credited to NASA/ESA, NRAO/AUI/NSF, JPL-Caltech, CXC, XMM-Newton and STScI as recorded in `data/deep_sky_observatory.json`; the NASA/STScI multiwavelength Crab film; the Hubble visible-light Pillars of Creation image credited to NASA, ESA and the Hubble Heritage Team (STScI/AURA); and the Webb NIRCam Pillars image credited to NASA, ESA, CSA and STScI. Wavelength composites use assigned scientific colors outside normal human vision and are not represented as natural-color photography or pixel-calibrated analysis.

## Scientific data

- EarthScope/NSF SAGE waveform access is cited with network, station, location, channel, UTC window and transformation history.
- Marsquake Service catalog v14 is cited with DOI `10.12686/a21`.
- Kawamura et al. (2022) is cited with DOI `10.1029/2022GL101543`.
- The derived JSON retains the raw-source SHA-256 and exact FDSN query.
- The Ingenuity JSON is a complete transcription of NASA's official 72-row flight-log PDF. The source PDF is retained in the editable source package and verified by SHA-256.
- The Opportunity browser series is derived from the PDS Geosciences `MERB_traverse_5130` CSV and label. Both raw files are retained in the editable source package and verified by SHA-256. Corrected local X/Y values are not presented as planetary latitude/longitude.
- Apollo 15 mission totals and regional objectives are cited to NASA mission, NSSDCA and preliminary science-report records. The game's route, terrain, resources and score are original teaching mechanics and are not represented as Apollo measurements.
- The readable-scale planet layer cites JPL Horizons and NAIF/SPICE in the governed source registry. Its mean physical values are shown as a scientific visualization; the browser does not claim ephemeris-derived current longitude.
- The public orbit layer is a timestamped cache of CelesTrak General Perturbations data in CCSDS OMM JSON form. CelesTrak remains the authoritative upstream source. Browser coordinates are satellite.js SGP4 predictions from that element set, not telemetry.
- Sky Tonight uses Astronomy Engine calculations for entered coordinates and the visitor's device-local time. The resulting horizon positions, Moon illumination/phase and rise/set values are model outputs, not camera observations, weather forecasts or NASA measurements.
- Launch Board uses a dated Launch Library 2 schedule snapshot from The Space Devs. Schedule times, precision labels and statuses can change; a countdown reaching zero is never treated as evidence that a launch occurred. Remote media is deliberately omitted because rights differ by record.
- Deep Space observation files are preserved locally with recorded SHA-256 values and official NASA/STScI landing pages. The educational comparison UI does not alter source pixels, infer new measurements or claim that screen colors are what an unaided observer would see.

Factual data transformations do not create a new claim of ownership. Consult each repository and publication for authoritative reuse and citation terms.

## Third-party software

- Google model-viewer: Apache License 2.0.
- Three.js 0.187.0: MIT License. The full license is retained at `src/vendor/licenses/THREE-LICENSE.txt`.
- satellite.js 7.2.0: MIT License. The full license is retained at `src/vendor/licenses/SATELLITE-JS-LICENSE.md`.
- Astronomy Engine 2.1.19 by Don Cross: MIT License. The browser runtime and full license are retained at `src/vendor/astronomy.browser.min.js` and `src/vendor/licenses/ASTRONOMY-ENGINE-LICENSE.txt`.
- Playwright: Apache License 2.0; used only for development verification and not included as a runtime dependency.

## Original and AI-assisted work

The Space Center application structure, interface, Three.js scenes, orbital controls, graphics code, wavelength comparison controls, waveform rendering, sonification integration, flight chart, traverse rendering, lunar teaching simulation, notebook, achievements, assessment feedback, test automation and documentation are project-specific implementation work produced with AI assistance under user direction. AI assistance did not generate the seismic measurements, flight or traverse records, Apollo mission totals, public element sets, NASA/STScI observations, NASA video or NASA models. No learner-study outcomes or performance measurements have been invented.
