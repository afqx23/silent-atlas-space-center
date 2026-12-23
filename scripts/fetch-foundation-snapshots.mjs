import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..');
const outputDir = path.join(root, 'snapshots');
const snapshotDate = new Date().toISOString().slice(0, 10);

await fs.mkdir(outputDir, { recursive: true });

const getJson = async (url) => {
  const response = await fetch(url, {
    headers: {
      accept: 'application/json',
      'user-agent': 'Mozilla/5.0 (compatible; SilentAtlasResearch/1.0; educational source verification)'
    },
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`);
  return response.json();
};

const writeSnapshot = async (name, payload) => {
  const file = path.join(outputDir, `${name}-${snapshotDate}.json`);
  await fs.writeFile(file, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(path.relative(root, file));
};

const jobs = [
  {
    id: 'jpl-horizons-mars',
    sourceId: 'jpl_horizons_api',
    url: "https://ssd.jpl.nasa.gov/api/horizons.api?format=json&COMMAND=%27499%27&OBJ_DATA=%27YES%27&MAKE_EPHEM=%27NO%27",
    normalize: (data, url) => ({
      source_id: 'jpl_horizons_api',
      retrieved_at: new Date().toISOString(),
      request_url: url,
      api_version: data.signature?.version ?? null,
      target: 'Mars (499)',
      result_excerpt: String(data.result ?? '').slice(0, 4000)
    })
  },
  {
    id: 'nasa-exoplanet-count',
    sourceId: 'nasa_exoplanet_archive',
    url: 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select%20count(*)%20as%20planet_count%20from%20ps%20where%20default_flag=1&format=json',
    normalize: (data, url) => ({
      source_id: 'nasa_exoplanet_archive',
      retrieved_at: new Date().toISOString(),
      request_url: url,
      query_scope: 'Planetary Systems rows marked default_flag=1; this is a dated catalog count, not a permanent constant.',
      response: data
    })
  },
  {
    id: 'nasa-images-apollo-11-sample',
    sourceId: 'nasa_images_api',
    url: 'https://images-api.nasa.gov/search?q=Apollo%2011&media_type=image&page_size=5',
    normalize: (data, url) => ({
      source_id: 'nasa_images_api',
      retrieved_at: new Date().toISOString(),
      request_url: url,
      total_hits: data.collection?.metadata?.total_hits ?? null,
      items: (data.collection?.items ?? []).slice(0, 5).map((item) => ({
        nasa_id: item.data?.[0]?.nasa_id ?? null,
        title: item.data?.[0]?.title ?? null,
        date_created: item.data?.[0]?.date_created ?? null,
        center: item.data?.[0]?.center ?? null,
        media_type: item.data?.[0]?.media_type ?? null,
        metadata_href: item.href ?? null,
        preview: item.links?.[0]?.href ?? null
      }))
    })
  },
  {
    id: 'loc-spaceflight-sample',
    sourceId: 'library_of_congress_api',
    required: false,
    url: 'https://www.loc.gov/search/?fo=json&q=spaceflight&c=5',
    normalize: (data, url) => ({
      source_id: 'library_of_congress_api',
      retrieved_at: new Date().toISOString(),
      request_url: url,
      pagination_total: data.pagination?.total ?? null,
      items: (data.results ?? []).slice(0, 5).map((item) => ({
        id: item.id ?? null,
        title: item.title ?? null,
        date: item.date ?? null,
        original_format: item.original_format ?? null,
        rights: item.rights ?? null
      }))
    })
  }
];

const failures = [];
const warnings = [];
const status = [];
for (const job of jobs) {
  try {
    const data = await getJson(job.url);
    await writeSnapshot(job.id, job.normalize(data, job.url));
    status.push({ source_id: job.sourceId, status: 'retrieved', request_url: job.url });
  } catch (error) {
    const message = `${job.sourceId}: ${error.message}`;
    status.push({ source_id: job.sourceId, status: 'blocked', request_url: job.url, error: error.message });
    if (job.required === false) warnings.push(message);
    else failures.push(message);
  }
}

await writeSnapshot('source-snapshot-status', {
  retrieved_at: new Date().toISOString(),
  status
});

if (warnings.length) {
  console.warn('Optional snapshot warnings:');
  for (const warning of warnings) console.warn(`- ${warning}`);
}

if (failures.length) {
  console.error('Snapshot failures:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Verified ${jobs.length - warnings.length} of ${jobs.length} dated source adapters; ${warnings.length} optional adapter blocked.`);
}
