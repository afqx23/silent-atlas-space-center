import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'data', 'live', 'satellites_omm.json');
const groups = [
  { id: 'stations', query: 'STATIONS' },
  { id: 'bright', query: 'VISUAL' }
];

const records = [];
async function fetchGroup(url) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Silent Atlas educational data bake/0.7 (+static cached visualization)'
        }
      });
      if (response.ok) return response.json();
      if (attempt === 2) throw new Error(`${response.status} from ${url}`);
      const retryAfter = Number(response.headers.get('retry-after'));
      const delay = Math.min(5000, Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1000 * (attempt + 1));
      console.warn(`CelesTrak returned ${response.status}; retrying in ${delay}ms`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    } catch (error) {
      if (attempt === 2) throw error;
      const delay = Math.min(5000, 1000 * (attempt + 1));
      console.warn(`CelesTrak request failed; retrying in ${delay}ms: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new Error(`Unable to retrieve ${url}`);
}

for (const group of groups) {
  const url = `https://celestrak.org/NORAD/elements/gp.php?GROUP=${group.query}&FORMAT=JSON`;
  const payload = await fetchGroup(url);
  for (const item of payload) records.push({ ...item, silent_atlas_group: group.id });
}

const unique = [...new Map(records.map((record) => [String(record.NORAD_CAT_ID), record])).values()];
const baked = {
  schema_version: '1.0.0',
  retrieved_at: new Date().toISOString(),
  source_id: 'celestrak_gp',
  source_format: 'CCSDS OMM JSON fields',
  groups: groups.map(({ id, query }) => ({ id, query })),
  record_count: unique.length,
  position_policy: 'Browser positions are SGP4 predictions propagated from the baked public element set. They are approximate and are not live spacecraft telemetry.',
  records: unique
};

await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, `${JSON.stringify(baked, null, 2)}\n`);
console.log(`Baked ${unique.length} public orbital records into ${output}`);
