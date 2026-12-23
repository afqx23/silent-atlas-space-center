# Silent Atlas Universe Explorer — data discovery report

Date: 2026-12-02

## Result

The foundation now identifies **64 authoritative, official or explicitly classified first-party sources** and **64 sourced seed milestones** spanning early astronomy through the current commercial and reusable-launch era. It also contains linked seeds for **24 organizations, 21 people, 29 vehicles, 28 missions and 20 worlds**.

This is not a claim that every record in the history of spaceflight has already been downloaded. “All space data” is neither a finite nor practical download: NASA PDS, NARA, ESA, JAXA, ISRO, CNSA and astronomy archives collectively contain petabyte-scale scientific holdings, changing catalogs, restricted products and media with different rights.

The correct architecture is a governed source registry plus targeted, versioned ingestion.

## Coverage achieved

### Historical foundations

- NASA History Series, policy documents and oral histories.
- NASA Technical Reports Server.
- Library of Congress structured collections.
- Smithsonian Open Access artifacts and 3D objects.
- National Archives catalog metadata.
- NASA early-astronomy and rocketry histories.

### Missions, launches and objects

- NASA and JPL mission catalogs.
- NASA/NSSDC planetary chronology.
- United Nations space-object registration index.
- FAA commercial launch, reentry, permit and license records.
- Space-Track authenticated catalog and CelesTrak public technical feed.

### Solar System and scientific evidence

- NASA Planetary Data System.
- NAIF SPICE kernels and geometry toolkit.
- JPL Horizons ephemerides.
- JPL small-body APIs.
- NASA Exoplanet Archive TAP service.
- NASA Earthdata GIBS.
- USGS planetary cartography.
- IAU/USGS planetary nomenclature.

### The observable universe and living space environment

- NASA HEASARC for high-energy astronomy.
- STScI MAST for Hubble, JWST, TESS, Kepler and related missions.
- NASA/IPAC IRSA for infrared surveys and image access.
- Chandra Data Archive and ESA Gaia Archive.
- NASA CDAWeb for measured heliophysics time series.
- NASA DONKI for explicitly classified space-weather analyses and notifications.
- NASA OSDR and the ISS Research Explorer for space-biology and station investigations.

### International science archives

- ESA Planetary Science Archive and mission catalog.
- JAXA DARTS.
- ISRO ISSDC and PRADAN.
- CNSA lunar/planetary data system, data policy and Chinese national space-science archive.
- Roscosmos official pages, with language and access limitations recorded.

### Commercial era

- NASA Commercial Crew and CLPS program records.
- FAA regulatory data.
- SpaceX launch archive, company timeline and technical user guide.
- Blue Origin, Rocket Lab and Virgin Galactic first-party records.
- NASA OIG and GAO independent government oversight.
- USAspending award records and FCC licensing/filing records.

The commercial era is intentionally broader than a biography of Elon Musk. Musk and SpaceX are historically important, but the platform will connect people to documented programs, vehicles, contracts, launches, failures and outcomes.

## Source hierarchy

1. **Scientific measurement:** mission archive product, documented processing level and instrument context.
2. **Historical event:** official archive, registration, regulator or program record.
3. **First-party operator statement:** useful for vehicle and mission documentation, visibly classified and independently cross-checked when possible.
4. **Institutional or scholarly interpretation:** used to explain significance, never substituted for the underlying record.
5. **Community feed:** optional convenience layer, never described as the legal or scientific authority.

## High-priority ingestion plan

### Dataset A — Historical spine

Create a reviewed timeline of approximately 250 milestones:

- Global astronomy before 1900.
- Rocket pioneers and the ethical history of wartime rocketry.
- Sputnik, Luna, Vostok, Mercury, Gemini, Soyuz and Apollo.
- Stations, Shuttle, planetary probes and space telescopes.
- ISS, international programs and major national space agencies.
- Commercial launch, reusability, private crewed flight and lunar services.

Each milestone requires at least one official source; major or disputed claims require two.

### Dataset B — Mission and vehicle graph

Normalize missions, launches, spacecraft, launch vehicles, organizations, targets and outcomes. Use COSPAR, NORAD, NAIF, PDS and archive identifiers as aliases rather than inventing replacements.

### Dataset C — Solar System atlas

Generate reviewed body metadata and browser-ready ephemeris snapshots using Horizons or SPICE. Record time system, frame, center, query and service/kernel version.

### Dataset D — Media index

Index NASA Images, Smithsonian CC0 objects and reviewed agency media. Do not bulk-copy everything. Store previews locally only when the rights record, credit and educational purpose are clear.

### Dataset E — Scientific investigations

Select a small number of excellent datasets per world—imagery, spectra, seismic records, traverses or atmosphere measurements—and build transparent educational derivatives.

## API and access findings

- NASA's older Mars Rover API is archived, and the legacy APOD endpoint is being retired in favor of the NASA Science WordPress endpoint. New development must not depend on the deprecated interfaces.
- JPL Horizons and Small-Body Database APIs are stable machine-readable sources and expose response versions that should be retained.
- NASA Exoplanet Archive recommends TAP for current planetary-system tables.
- NARA requires an API key, limits default use to 10,000 queries per month and advises against caching API content. Its bulk AWS dataset is enormous and unnecessary for this project.
- Smithsonian's public API requires an API key, while individual CC0 items can be downloaded in multiple formats.
- Space-Track requires an account and has redistribution terms.
- CNSA requested scientific data may not be redistributed to third parties without permission.
- Some ISRO datasets restrict commercial reuse or require login.
- ESA media is generally available for educational/editorial use with credit, but commercial use and third-party media require additional review.
- SpaceX, Blue Origin, Rocket Lab and Virgin Galactic pages are first-party records; there is no assumption that their media may be locally republished.

## Live adapter verification

The machine-source probe was rerun on 2026-12-02:

- JPL Horizons responded successfully and returned versioned Mars target data.
- NASA Exoplanet Archive TAP responded successfully. The dated query returned 6,473 default planetary-system records; this number is explicitly treated as a changing catalog snapshot.
- NASA Image and Video Library API responded successfully with Apollo 11 media metadata and asset identifiers.
- Library of Congress documentation was reachable during research, but the direct Node adapter received HTTP 403 from this environment. The adapter remains optional and the block is recorded rather than bypassed.

The small normalized responses and exact request URLs are stored in `snapshots/`. They prove adapter access; they are not substitutes for full dataset citation or review.

## Known gaps and blockers

The machine-readable priority and status for these gaps is in `data/ingestion_backlog.json`.

### Soviet and Russian primary archives

UNOOSA, NASA/NSSDC and NASA histories provide strong mission metadata, but a stable, English-accessible, machine-readable Roscosmos historical archive was not verified. Russian-language archive and media-rights review is still required.

### Ancient and non-Western astronomy

The NASA historical overview is a starting point, not sufficient global coverage. The full project needs expert-reviewed sources for Babylonian, Egyptian, Chinese, Indian, Islamic, Maya, Inca, Polynesian and other astronomical traditions. Dates must not be forced into false precision.

### Commercial launch completeness

FAA data covers its regulatory jurisdiction, not every global commercial launch. UNOOSA registration can be delayed, and company pages are first-party claims. The normalized graph will preserve source disagreements and retrieval dates.

### Biographies and living people

Biography must be limited to sourced actions, roles, statements and program decisions. Media containing identifiable living people requires publicity and usage review. The project will not infer private motives or create personality mythology.

### Future schedules

Launch schedules and program targets change frequently. They will live in a separate `plan_or_target` stream and never be inserted into the completed historical timeline until verified after the event.

## First implementation boundary

The first Universe Explorer build should not attempt to visualize every archived byte. It should ship with:

- 250 reviewed historical milestones.
- 100 major missions.
- 50 vehicles.
- 25 worlds and small bodies.
- 20 deeply interactive scientific investigations.
- A searchable source and evidence graph.
- Live-data adapters that fail gracefully to dated local snapshots.
- Silent Atlas: The Last Signal as the first premium cinematic story.

This boundary is large enough to feel like a one-stop platform while remaining reviewable, performant and scientifically honest.
