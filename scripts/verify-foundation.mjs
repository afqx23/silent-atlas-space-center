import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..');

const readJson = async (relativePath) =>
  JSON.parse(await fs.readFile(path.join(root, relativePath), 'utf8'));

const registry = await readJson('data/source_registry.json');
const eras = await readJson('data/eras.json');
const timeline = await readJson('data/history_timeline_seed.json');
const organizations = await readJson('data/organizations_seed.json');
const people = await readJson('data/people_seed.json');
const vehicles = await readJson('data/vehicles_seed.json');
const missions = await readJson('data/missions_seed.json');
const worlds = await readJson('data/worlds_seed.json');
const backlog = await readJson('data/ingestion_backlog.json');

const failures = [];
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

assert(registry.schema_version === '1.0.0', 'Unexpected source registry schema version');
assert(Array.isArray(registry.sources), 'Source registry must contain a sources array');
assert(registry.sources.length >= 60, 'Source registry should contain at least 60 reviewed sources');

const sourceIds = new Set();
for (const source of registry.sources) {
  assert(source.id && typeof source.id === 'string', 'Every source needs an id');
  assert(!sourceIds.has(source.id), `Duplicate source id: ${source.id}`);
  sourceIds.add(source.id);
  for (const field of ['name', 'authority', 'tier', 'access', 'url', 'authentication', 'reuse', 'ingestion', 'limitations']) {
    assert(typeof source[field] === 'string' && source[field].trim(), `${source.id ?? 'unknown'} missing ${field}`);
  }
  try {
    const parsed = new URL(source.url);
    assert(parsed.protocol === 'https:', `${source.id} must use an HTTPS source URL`);
  } catch {
    assert(false, `${source.id} has an invalid URL`);
  }
}

assert(Array.isArray(eras.eras) && eras.eras.length >= 10, 'At least ten historical eras are required');
const eraIds = new Set();
for (const era of eras.eras) {
  assert(era.id && !eraIds.has(era.id), `Duplicate or missing era id: ${era.id}`);
  eraIds.add(era.id);
  for (const field of ['label', 'range', 'question', 'experience', 'caution']) {
    assert(typeof era[field] === 'string' && era[field].trim(), `${era.id ?? 'unknown'} missing ${field}`);
  }
}

const truthTypes = new Set([
  'authentic_measurement',
  'historical_record',
  'historical_testimony',
  'historical_interpretation',
  'interpretation',
  'simulation',
  'scientific_visualization',
  'artistic_reconstruction',
  'imagined_story',
  'first_party_claim',
  'plan_or_target'
]);

assert(Array.isArray(timeline.events) && timeline.events.length >= 35, 'Timeline should contain at least 35 seed milestones');
const eventIds = new Set();
for (const event of timeline.events) {
  assert(event.id && !eventIds.has(event.id), `Duplicate or missing event id: ${event.id}`);
  eventIds.add(event.id);
  assert(eraIds.has(event.era_id), `${event.id} references unknown era ${event.era_id}`);
  assert(event.date?.display && event.date?.precision, `${event.id} has incomplete date metadata`);
  assert(typeof event.title === 'string' && event.title.trim(), `${event.id} missing title`);
  assert(typeof event.summary === 'string' && event.summary.trim(), `${event.id} missing summary`);
  assert(truthTypes.has(event.truth_type), `${event.id} uses invalid truth type ${event.truth_type}`);
  assert(Array.isArray(event.source_ids) && event.source_ids.length > 0, `${event.id} has no sources`);
  for (const sourceId of event.source_ids ?? []) {
    assert(sourceIds.has(sourceId), `${event.id} references unknown source ${sourceId}`);
  }
}

const validateCatalog = (records, label, minimum, requiredFields) => {
  assert(Array.isArray(records), `${label} must be an array`);
  assert(records.length >= minimum, `${label} should contain at least ${minimum} records`);
  const ids = new Set();
  for (const record of records) {
    assert(record.id && typeof record.id === 'string', `Every ${label} record needs an id`);
    assert(!ids.has(record.id), `Duplicate ${label} id: ${record.id}`);
    ids.add(record.id);
    for (const field of requiredFields) {
      assert(typeof record[field] === 'string' && record[field].trim(), `${record.id ?? 'unknown'} missing ${field}`);
    }
    assert(Array.isArray(record.source_ids) && record.source_ids.length > 0, `${record.id} has no sources`);
    for (const sourceId of record.source_ids ?? []) {
      assert(sourceIds.has(sourceId), `${record.id} references unknown source ${sourceId}`);
    }
  }
  return ids;
};

const organizationIds = validateCatalog(organizations.organizations, 'organization', 20, ['name', 'kind', 'country_or_scope']);
const personIds = validateCatalog(people.people, 'person', 20, ['name']);
const vehicleIds = validateCatalog(vehicles.vehicles, 'vehicle', 25, ['name', 'kind']);
const missionIds = validateCatalog(missions.missions, 'mission', 25, ['name', 'start_date', 'kind']);
const worldIds = validateCatalog(worlds.worlds, 'world', 20, ['name', 'kind', 'naif_id']);

for (const organization of organizations.organizations) {
  for (const id of [...(organization.parent_ids ?? []), ...(organization.successor_ids ?? [])]) {
    assert(organizationIds.has(id), `${organization.id} references unknown organization ${id}`);
  }
}

for (const person of people.people) {
  for (const id of person.era_ids ?? []) assert(eraIds.has(id), `${person.id} references unknown era ${id}`);
  for (const id of person.event_ids ?? []) assert(eventIds.has(id), `${person.id} references unknown event ${id}`);
  for (const id of person.organization_ids ?? []) assert(organizationIds.has(id), `${person.id} references unknown organization ${id}`);
}

for (const vehicle of vehicles.vehicles) {
  for (const id of vehicle.operator_ids ?? []) assert(organizationIds.has(id), `${vehicle.id} references unknown operator ${id}`);
  for (const id of vehicle.mission_ids ?? []) assert(missionIds.has(id), `${vehicle.id} references unknown mission ${id}`);
}

for (const mission of missions.missions) {
  for (const id of mission.operator_ids ?? []) assert(organizationIds.has(id), `${mission.id} references unknown operator ${id}`);
  for (const id of mission.vehicle_ids ?? []) assert(vehicleIds.has(id), `${mission.id} references unknown vehicle ${id}`);
  for (const id of mission.target_ids ?? []) assert(worldIds.has(id), `${mission.id} references unknown world ${id}`);
  for (const id of mission.event_ids ?? []) assert(eventIds.has(id), `${mission.id} references unknown event ${id}`);
}

for (const world of worlds.worlds) {
  if (world.parent_id) assert(worldIds.has(world.parent_id), `${world.id} references unknown parent ${world.parent_id}`);
  assert(/^\d+$/.test(world.naif_id), `${world.id} has invalid NAIF id ${world.naif_id}`);
}

assert(Array.isArray(backlog.lanes) && backlog.lanes.length >= 10, 'Ingestion backlog should contain at least ten governed lanes');
const laneIds = new Set();
for (const lane of backlog.lanes ?? []) {
  assert(lane.id && !laneIds.has(lane.id), `Duplicate or missing ingestion lane id: ${lane.id}`);
  laneIds.add(lane.id);
  assert(['P0', 'P1', 'P2', 'P3'].includes(lane.priority), `${lane.id} has invalid priority ${lane.priority}`);
  assert(typeof lane.target === 'string' && lane.target.trim(), `${lane.id} missing target`);
  assert(typeof lane.status === 'string' && lane.status.trim(), `${lane.id} missing status`);
  assert(Array.isArray(lane.acceptance) && lane.acceptance.length > 0, `${lane.id} has no acceptance gates`);
  for (const sourceId of lane.source_ids ?? []) {
    assert(sourceIds.has(sourceId), `${lane.id} references unknown source ${sourceId}`);
  }
}

if (failures.length) {
  console.error(`Foundation verification failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Verified ${registry.sources.length} sources, ${eras.eras.length} eras and ${timeline.events.length} timeline milestones.`);
  console.log(`Verified linked graph seeds: ${organizationIds.size} organizations, ${personIds.size} people, ${vehicleIds.size} vehicles, ${missionIds.size} missions and ${worldIds.size} worlds.`);
  console.log(`Verified ${laneIds.size} governed ingestion lanes and their source dependencies.`);
  console.log('All identifiers, citations, cross-links, required fields, HTTPS source URLs and Truth Lens types are valid.');
}
