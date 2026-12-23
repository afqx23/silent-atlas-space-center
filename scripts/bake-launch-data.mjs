import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'data', 'live', 'upcoming_launches.json');
const sourceUrl = 'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=16&ordering=net&hide_recent_previous=true';

const response = await fetch(sourceUrl, {
  headers: { 'User-Agent': 'Silent Atlas educational data bake/0.8 (+cached launch board)' }
});
if (!response.ok) throw new Error(`${response.status} from ${sourceUrl}`);
const payload = await response.json();

const launches = (payload.results || []).map((launch) => ({
  id: launch.id,
  name: launch.name,
  net: launch.net,
  net_precision: launch.net_precision ? {
    name: launch.net_precision.name,
    abbreviation: launch.net_precision.abbrev,
    description: launch.net_precision.description
  } : null,
  window_start: launch.window_start,
  window_end: launch.window_end,
  probability_percent: launch.probability,
  status: launch.status ? {
    name: launch.status.name,
    abbreviation: launch.status.abbrev,
    description: launch.status.description
  } : null,
  last_updated: launch.last_updated,
  provider: launch.launch_service_provider?.name || null,
  rocket: launch.rocket?.configuration?.full_name || launch.rocket?.configuration?.name || null,
  mission: launch.mission ? {
    name: launch.mission.name,
    type: launch.mission.type,
    description: launch.mission.description,
    orbit: launch.mission.orbit ? {
      name: launch.mission.orbit.name,
      abbreviation: launch.mission.orbit.abbrev,
      celestial_body: launch.mission.orbit.celestial_body?.name || null
    } : null
  } : null,
  pad: launch.pad ? {
    name: launch.pad.name,
    location: launch.pad.location?.name || null,
    latitude: launch.pad.latitude,
    longitude: launch.pad.longitude
  } : null,
  webcast_live: Boolean(launch.webcast_live)
}));

const baked = {
  schema_version: '1.0.0',
  retrieved_at: new Date().toISOString(),
  source_id: 'launch_library_2',
  source_url: sourceUrl,
  api_version: '2.3.0',
  record_count: launches.length,
  schedule_policy: 'Launch times, windows, probabilities and statuses are provider schedule records that may change. Passing a scheduled time does not prove that a launch occurred; refresh the source snapshot for outcome status.',
  media_policy: 'Remote image fields are intentionally omitted because licenses vary by record. The launch board uses original interface graphics instead of redistributing uncertain media.',
  launches
};

await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, `${JSON.stringify(baked, null, 2)}\n`);
console.log(`Baked ${launches.length} upcoming launch records into ${output}`);
