# Evidence governance

Silent Atlas should feel cinematic, but it must make the boundary between evidence and storytelling unusually clear. This document defines that boundary for data ingestion, writing, games and visual design.

## The evidence ladder

1. **Authentic measurement** — a value or data product produced by a named instrument or reviewed archive. Required metadata: instrument, mission, dataset/product identifier, units, time basis, processing level, version and source.
2. **Historical record** — a completed event supported by a contemporary transcript, official chronology, regulator, registration, mission record or archival document.
3. **Historical testimony** — a person's recollection or oral history. It may illuminate experience but must not silently replace telemetry or contemporary documents.
4. **Interpretation** — a conclusion derived by scientists, historians or curators. It must link to the evidence and identify the interpreting authority.
5. **Simulation** — values produced by a model. Inputs, assumptions and scale must be visible; outputs are never called telemetry.
6. **Scientific visualization** — a visual mapping of data, often transformed, composited, colorized or resampled. The transformation must be explainable.
7. **Artistic reconstruction** — an image, animation, sound or scene designed to communicate something that was not directly recorded.
8. **First-party claim** — an operator's description of its own vehicle, milestone or plan. It is useful evidence about what the operator says, not automatic independent verification.
9. **Plan or target** — a future intention, schedule or performance target. It remains outside the completed history stream until the event occurs and is verified.
10. **Imagined story** — fictional dialogue, characters or events. It may be emotionally powerful but must be visibly and audibly disclosed.

## Claim packet

Every non-trivial factual claim should be buildable from a machine-readable packet:

```json
{
  "claim": "Human-readable statement",
  "truth_type": "historical_record",
  "source_ids": ["registered_source"],
  "record_ids": ["mission_or_dataset_identifier"],
  "retrieved_at": "YYYY-MM-DD",
  "scope": "What the evidence actually establishes",
  "limitations": "What it does not establish",
  "transformations": [],
  "review_status": "reviewed"
}
```

## Rules for cinematic scenes

- A scene may compress time for pacing only if the interface marks it as a reconstruction and provides a factual timeline.
- Sound in vacuum, synthesized sonification, recreated radio texture and re-timed footage must be disclosed at the moment they are experienced—not hidden only in credits.
- Spacecraft scale, lighting, camera position and trajectories may be dramatized, but an evidence view must expose real scale and geometry.
- Composite or enhanced-color imagery must name its instruments, wavelengths and transformation.
- No game score may imply that a learner reproduced an actual mission outcome unless the scenario uses the documented inputs and constraints.

## Rules for commercial-era history

- Link company announcements to FAA licenses, FCC filings, NASA certification, UNOOSA registration, award data or independent government oversight when those records exist.
- Keep **contract ceiling**, **obligation**, **outlay**, **company investment** and **estimated total program cost** as different fields.
- Keep **licensed**, **launched**, **reached planned trajectory**, **deployed payload**, **recovered** and **reused** as separate outcomes.
- Biographies cover verifiable roles, decisions, statements and consequences. They do not infer motives or turn founders into heroes or villains.
- Plans for Mars, lunar settlements, vehicle cadence or cost are `plan_or_target` until demonstrated.

## Data transformation ledger

Any browser-ready derivative must store:

- input record and checksum;
- source URL and retrieval time;
- script and version used;
- unit, time and coordinate conversions;
- filtering, interpolation, smoothing, resampling or compression;
- output checksum;
- reviewer and review date.

This ledger is the scientific equivalent of an edit decision list. It allows an educator or learner to trace a beautiful experience back to the original evidence.

## Minimum review gates

- **Ingested:** copied or queried, not yet trusted for publication.
- **Normalized:** identifiers and units mapped, still not publication-ready.
- **Reviewed:** source, meaning, rights and transformations checked.
- **Published:** allowed in the public experience.
- **Withdrawn:** retained for audit but removed from the experience with a reason.

Only `reviewed` or `published` claims may be presented without a visible draft warning.
