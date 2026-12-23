import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imageDirectory = path.join(root, 'src', 'images', 'deep-sky');
const videoDirectory = path.join(root, 'src', 'video');
await fs.mkdir(imageDirectory, { recursive: true });
await fs.mkdir(videoDirectory, { recursive: true });

const assets = [
  {
    id: 'crab_radio',
    file: 'images/deep-sky/crab-radio.jpg',
    url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2017/05/STScI-01EVVBE2DY6HH2H49WT0VEBC85.tif?fit=clip&h=1400&w=1400',
    kind: 'image'
  },
  {
    id: 'crab_infrared',
    file: 'images/deep-sky/crab-infrared.jpg',
    url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2017/05/STScI-01EVVBD2HMHDWH46WT96MQR8XA.tif?fit=clip&h=1400&w=1400',
    kind: 'image'
  },
  {
    id: 'crab_visible',
    file: 'images/deep-sky/crab-visible.jpg',
    url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2017/05/STScI-01EVVBDBRVWMKBN234SXQ1MEA1.tif?fit=clip&h=1400&w=1400',
    kind: 'image'
  },
  {
    id: 'crab_ultraviolet',
    file: 'images/deep-sky/crab-ultraviolet.jpg',
    url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2017/05/STScI-01EVVBDF6H7WT5PZPG9REY0Q39.tif?fit=clip&h=1400&w=1400',
    kind: 'image'
  },
  {
    id: 'crab_xray',
    file: 'images/deep-sky/crab-xray.jpg',
    url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2017/05/STScI-01EVVBDXTSA7EWBWN777Z9PMHG.tif?fit=clip&h=1400&w=1400',
    kind: 'image'
  },
  {
    id: 'pillars_hubble_visible',
    file: 'images/deep-sky/pillars-hubble-visible.jpg',
    url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/psd/solar/2023/09/h/heic1501a.jpg?fit=clip&w=1200&h=2000',
    kind: 'image'
  },
  {
    id: 'pillars_webb_nircam',
    file: 'images/deep-sky/pillars-webb-nircam.jpg',
    url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/missions/webb/science/2022/10/STScI-01GGF8H15VZ09MET9HFBRQX4S3.png?fit=clip&w=1200&h=2000',
    kind: 'image'
  },
  {
    id: 'crab_spectrum_film',
    file: 'video/crab-spectrum-36s.mp4',
    url: 'https://assets.science.nasa.gov/content/dam/science/missions/hubble/nebulae/supernova-remnant/STScI-01EVSEE68SYHV63GZBJWKPD7GH.mp4/jcr:content/renditions/36%20sec.mp4',
    kind: 'video'
  }
];

for (const asset of assets) {
  const response = await fetch(asset.url, { headers: { 'user-agent': 'Silent Atlas research build; static NASA media retrieval' } });
  if (!response.ok) throw new Error(`${asset.id} returned ${response.status}`);
  const contentType = response.headers.get('content-type') || '';
  if (asset.kind === 'image' && !contentType.startsWith('image/')) throw new Error(`${asset.id} returned ${contentType}`);
  if (asset.kind === 'video' && !contentType.startsWith('video/')) throw new Error(`${asset.id} returned ${contentType}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  const absolute = path.join(root, 'src', asset.file);
  await fs.writeFile(absolute, buffer);
  asset.bytes = buffer.byteLength;
  asset.sha256 = crypto.createHash('sha256').update(buffer).digest('hex').toUpperCase();
  asset.content_type = contentType.split(';')[0];
}

const data = {
  schema_version: '1.0.0',
  retrieved_at: new Date().toISOString(),
  classification_policy: 'Telescope images are historical scientific observations rendered with assigned representational colors. They are not unaided-eye photographs. The NASA film is a scientific visualization assembled from the same wavelength records.',
  objects: [
    {
      id: 'crab_nebula',
      name: 'Crab Nebula',
      aliases: ['M1', 'NGC 1952'],
      object_type: 'Supernova remnant',
      constellation: 'Taurus',
      distance_light_years: 6500,
      right_ascension: '05h 34m 31.94s',
      declination: '+22° 00′ 52.2″',
      historical_context: 'The expanding remnant is associated with the supernova observed in 1054. A pulsar powers energetic structures near its center.',
      source_id: 'nasa_crab_multiwavelength_2017',
      wavelengths: [
        { id: 'radio', label: 'Radio', observatory: 'Karl G. Jansky Very Large Array', asset_id: 'crab_radio', assigned_color: 'red', reveals: 'Cool gas and dust shaped by the supernova winds.' },
        { id: 'infrared', label: 'Infrared', observatory: 'Spitzer Space Telescope', asset_id: 'crab_infrared', assigned_color: 'yellow', reveals: 'Synchrotron radiation and hot gas that are not isolated in visible light alone.' },
        { id: 'visible', label: 'Visible', observatory: 'Hubble Space Telescope', asset_id: 'crab_visible', assigned_color: 'green', reveals: 'Fine filamentary structure where the blast wave encounters surrounding material.' },
        { id: 'ultraviolet', label: 'Ultraviolet', observatory: 'XMM-Newton', asset_id: 'crab_ultraviolet', assigned_color: 'blue', reveals: 'Hot, ionized gas in the remnant.' },
        { id: 'xray', label: 'X-ray', observatory: 'Chandra X-ray Observatory', asset_id: 'crab_xray', assigned_color: 'purple', reveals: 'High-energy particles driven by the pulsar, including the bipolar jet structure.' }
      ],
      credit: 'Radio: VLA/NRAO/AUI/NSF; Infrared: NASA/Spitzer/JPL-Caltech; Visible: NASA, ESA, and Hubble (STScI); Ultraviolet: XMM-Newton/ESA; X-ray: NASA/Chandra/CXC.'
    },
    {
      id: 'pillars_of_creation',
      name: 'Pillars of Creation',
      aliases: ['M16', 'Eagle Nebula', 'NGC 6611'],
      object_type: 'Star-forming region in an emission nebula',
      constellation: 'Serpens',
      distance_light_years: 6500,
      right_ascension: '18h 18m 48.17s',
      declination: '−13° 48′ 26.03″',
      image_width_light_years: 8,
      source_id: 'nasa_pillars_webb_2022',
      views: [
        { id: 'hubble_visible', label: 'Hubble visible light', asset_id: 'pillars_hubble_visible', observatory: 'Hubble Space Telescope', release_date: '2015-01-05', reveals: 'Opaque dust columns, ionized gas and illuminated edges in visible wavelengths.', credit: 'NASA, ESA/Hubble and the Hubble Heritage Team.' },
        { id: 'webb_nircam', label: 'Webb near-infrared', asset_id: 'pillars_webb_nircam', observatory: 'James Webb Space Telescope / NIRCam', exposure_date: '2022-08-14', filters: ['F090W', 'F187N', 'F200W', 'F335M', 'F444W', 'F470N'], reveals: 'Many young stars and semi-transparent gas and dust emphasized in Webb’s assigned-color near-infrared composite.', credit: 'NASA, ESA, CSA, STScI; image processing: Joseph DePasquale, Anton Koekemoer and Alyssa Pagan (STScI).' }
      ]
    }
  ],
  learning_check: {
    prompt: 'Which Crab Nebula wavelength view best isolates the highest-energy particles driven by the central pulsar?',
    answer: 'xray',
    explanation: 'Chandra’s X-ray view traces high-energy particles ejected from the pulsar and makes the bipolar structure especially clear.'
  },
  assets
};

await fs.writeFile(path.join(root, 'data', 'deep_sky_observatory.json'), `${JSON.stringify(data, null, 2)}\n`);
console.log(`Baked ${assets.length} NASA/STScI assets and ${data.objects.length} governed deep-sky records.`);
for (const asset of assets) console.log(`${asset.file} ${asset.bytes} bytes ${asset.sha256}`);
