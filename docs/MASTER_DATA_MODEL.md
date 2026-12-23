# Universe Explorer master data model

## Objective

Build one connected knowledge graph for space history and exploration without collapsing unlike evidence into a single undifferentiated timeline.

The browser application consumes small versioned JSON indexes. Large archives, orbital kernels, imagery and scientific products remain in their authoritative repositories unless a reviewed educational derivative is intentionally bundled.

## Core relationship

`era -> event -> people/organizations -> vehicle -> launch -> mission -> target/world -> instrument -> dataset/claim -> media/source`

Every edge can carry dates, roles, confidence, citations and uncertainty. This permits questions such as:

- Which missions visited Mars?
- Which vehicles launched them?
- Which findings came from which instruments and datasets?
- Which statements were contemporary plans rather than completed outcomes?
- Which records are authentic measurements versus later interpretations or simulations?

## Shared record envelope

Every normalized record uses these common fields:

```json
{
  "id": "stable-project-id",
  "record_type": "mission",
  "title": "Human-readable title",
  "aliases": [],
  "summary": "Concise reviewed description",
  "status": "historical|active|planned|cancelled|failed|unknown",
  "valid_time": {"start": "ISO-8601 or year", "end": null, "precision": "day"},
  "source_ids": ["source-registry-id"],
  "source_record_ids": [],
  "retrieved_at": "2026-11-30",
  "review": {"state": "seed|reviewed|verified", "reviewer": null},
  "rights": {"status": "metadata_only", "credit": null, "license_url": null},
  "truth_type": "historical_record",
  "uncertainty": null
}
```

## Evidence and Truth Lens types

These values are mandatory for every claim and media item:

- `authentic_measurement` — a recorded value or data product, with instrument, units, processing level and dataset citation.
- `historical_record` — a dated launch, document, photograph, transcript or regulatory record.
- `historical_testimony` — oral history or firsthand recollection; valuable but not equivalent to telemetry.
- `interpretation` — a conclusion or explanatory model derived from evidence.
- `simulation` — an educational or engineering model whose inputs and limitations are disclosed.
- `scientific_visualization` — a rendering derived from data, with transformation steps documented.
- `artistic_reconstruction` — a produced view that is not historical footage or measured geometry.
- `imagined_story` — fictional narrative used for emotional interpretation.
- `first_party_claim` — a company or agency statement awaiting independent or regulatory cross-checking.
- `plan_or_target` — a future schedule, design goal or aspiration; never rendered as a completed event.

## Entity schemas

### Era

Fields: `id`, `label`, `range`, `question`, `experience`, `caution`, `event_ids`.

### Event

Fields: `date`, `era_id`, `people_ids`, `organization_ids`, `vehicle_ids`, `mission_ids`, `location_ids`, `summary`, `truth_type`, `source_ids`, `uncertainty_note`.

### Person

Fields: `display_name`, `birth/death`, `roles[]`, `organization_roles[]`, `event_ids[]`, `primary_sources[]`, `oral_histories[]`, `rights_notes`.

The project records documented actions and decisions. It does not infer motives or use personality as a substitute for program history.

### Organization

Fields: `name`, `organization_type`, `country_or_body`, `founded`, `successor/predecessor`, `program_ids`, `source_ids`.

### Vehicle

Fields: `vehicle_class`, `manufacturer`, `operator`, `stages`, `dimensions`, `mass`, `propulsion`, `crew_capacity`, `reusability`, `variant`, `technical_document_version`, `source_ids`.

Technical values are versioned by vehicle variant and document date. Marketing phrases are excluded from numeric fields.

### Launch

Fields: `launch_time_utc`, `precision`, `site`, `vehicle_id`, `payload_ids`, `operator`, `regulator_record`, `registration_records`, `outcome`, `recovery`, `source_ids`.

### Mission

Fields: `program`, `operators`, `partners`, `mission_type`, `targets`, `launch_ids`, `spacecraft_ids`, `instruments`, `status_history`, `objectives`, `outcomes`, `finding_ids`, `archive_links`, `source_ids`.

Objectives and outcomes are separate arrays. An objective is not evidence that it was achieved.

### World or astronomical object

Fields: `object_type`, `parent_id`, `naif_id`, `iau_names`, `physical_parameters`, `parameter_sources`, `map_layers`, `ephemeris_provider`, `discovery_record`.

### Instrument

Fields: `instrument_type`, `mission_id`, `measurement_domains`, `units`, `calibration`, `data_archive`, `processing_levels`, `documentation`.

### Dataset

Fields: `archive`, `bundle/product_id`, `doi`, `instrument_id`, `time_range`, `processing_level`, `coordinate_frame`, `units`, `version`, `citation`, `rights`, `local_derivative`.

### Claim

Fields: `statement`, `truth_type`, `subject_ids`, `evidence_ids`, `source_ids`, `confidence`, `scope`, `valid_from`, `valid_to`, `review_state`.

### Media

Fields: `media_type`, `source_url`, `asset_id`, `creator`, `credit`, `caption`, `captured_at`, `depicted_event`, `truth_type`, `license`, `local_path`, `sha256`, `transformations`.

### Simulation

Fields: `learning_goal`, `model_description`, `inputs`, `outputs`, `assumptions`, `simplifications`, `validation_sources`, `telemetry_status: false`.

## Temporal and status rules

- Never overwrite a changed mission status. Append a dated status-history entry.
- Preserve the source retrieval date because live pages and catalog values change.
- Store planned dates as plans with `as_of`; remove them from the historical timeline until completed.
- Store date precision. A year-only date must not silently become 1 January.
- Store original units and normalized display units separately.
- Store coordinate frame and epoch with every position or trajectory.

## Ingestion layers

1. **Source registry** — where the data comes from and whether it may be reused.
2. **Raw snapshot metadata** — request, retrieval time, checksum and source response version.
3. **Normalized records** — stable project entities and relationships.
4. **Reviewed claims** — statements approved for public display.
5. **Experience derivatives** — browser-ready maps, trajectories, waveforms and media.

No public component reads an unreviewed raw archive response directly.

## Identity strategy

Project IDs remain stable while external identifiers are stored as aliases:

- COSPAR international designator
- NORAD catalog number
- UNOOSA registration document
- NAIF body or spacecraft ID
- NASA/NSSDC spacecraft ID
- PDS bundle/product logical identifier
- DOI
- Smithsonian object identifier
- NARA NAID

## Minimum release gate for a record

A record may appear publicly only when:

1. Its type and date precision are valid.
2. At least one source registry ID resolves.
3. Measurements include units, instrument and processing context.
4. Planned events are visibly identified as plans.
5. Media rights and credits are recorded.
6. Company claims have either a cross-check or an explicit `first_party_claim` label.
7. A reviewer has promoted it from `seed` to `reviewed`.

