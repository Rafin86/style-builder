#!/usr/bin/env node
// Builds the starter set of garment photos from Wikimedia Commons.
//
//   node scripts/starter-photos.mjs          check licences, download, write src/logic/starter.ts
//   node scripts/starter-photos.mjs --check  check licences only
//
// For each entry in scripts/starter-photos.json it asks Commons for the file's
// licence and author. Only public domain, CC0, CC BY 4.0 and CC BY-SA 4.0 are
// accepted (the licences src/logic/library.ts allows); anything else stops the
// run. Photos are saved at 640 px wide as assets/images/library/<id>.jpg.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'StyleBuilderPro-starter-photos/1.0 (licence check for bundled app images)';

const LICENCES = [
  [/^(public domain|pd\b|pd-)/i, 'Public domain'],
  [/^cc0/i, 'CC0 1.0'],
  [/^cc by 4\.0$/i, 'CC BY 4.0'],
  [/^cc by-sa 4\.0$/i, 'CC BY-SA 4.0'],
];

const plain = (html) => (html ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

async function info(title) {
  const url = `${API}?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=640&titles=${encodeURIComponent(title)}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${title}: Commons answered ${res.status}`);
  const page = Object.values((await res.json()).query.pages)[0];
  const ii = page?.imageinfo?.[0];
  if (!ii) throw new Error(`${title}: no such file on Commons`);
  const meta = ii.extmetadata ?? {};
  const short = plain(meta.LicenseShortName?.value);
  const licence = LICENCES.find(([re]) => re.test(short))?.[1];
  if (!licence) throw new Error(`${title}: licence "${short}" is not one the app may use`);
  if (!/^image\/(jpeg|png)$/.test(ii.mime)) throw new Error(`${title}: ${ii.mime} is not a photo`);
  const author = plain(meta.Artist?.value) || null;
  if (licence.startsWith('CC BY') && !author) throw new Error(`${title}: ${licence} needs an author to credit`);
  return { licence, author, thumb: ii.thumburl, page: ii.descriptionurl };
}

const { photos } = JSON.parse(readFileSync(join(root, 'scripts/starter-photos.json'), 'utf8'));
const out = [];
for (const p of photos) {
  const id = `starter-${p.itemId}`;
  const got = await info(p.file);
  console.log(`${p.itemId}: ${got.licence}${got.author ? `, ${got.author}` : ''}`);
  if (!checkOnly) {
    const img = await fetch(got.thumb, { headers: { 'User-Agent': UA } });
    if (!img.ok) throw new Error(`${p.file}: download failed (${img.status})`);
    mkdirSync(join(root, 'assets/images/library'), { recursive: true });
    writeFileSync(join(root, `assets/images/library/${id}.jpg`), Buffer.from(await img.arrayBuffer()));
  }
  out.push({ id, p, got });
}
if (checkOnly) process.exit(0);

const q = (s) => JSON.stringify(s);
const images = out.map(({ id }) => `  ${q(id)}: require('../../assets/images/library/${id}.jpg'),`).join('\n');
const garments = out
  .map(({ id, p, got }) => `  {
    id: ${q(id)},
    name: ${q(p.name)},
    slot: ${q(p.slot)},
    itemId: ${q(p.itemId)},
    colourName: ${q(p.colourName ?? null)},
    colourHex: ${q(p.colourHex ?? null)},
    image: ${q(`starter:${id}`)},
    source: 'free',
    license: ${q(got.licence)},
    credit: ${q(got.author ? `${got.author}, Wikimedia Commons` : null)},
    sourceUrl: ${q(got.page)},
    status: 'approved',
    garmentOnly: true,
    remotePath: null,
    addedAt: '2026-12-10T00:00:00.000Z',
  },`)
  .join('\n');
const head = readFileSync(join(root, 'src/logic/starter.ts'), 'utf8').split('export const STARTER')[0];
writeFileSync(join(root, 'src/logic/starter.ts'), `${head}export const STARTER: Garment[] = [\n${garments}\n];\n`);
writeFileSync(
  join(root, 'src/components/starterImages.ts'),
  `/** The bundled starter images (see src/logic/starter.ts). Kept apart so the plain logic can be tested without image files. */\n/** Bundled images, by garment id. A starter garment's image is "starter:<id>". */\nexport const STARTER_IMAGES: Record<string, number> = {\n${images}\n};\n`,
);
console.log(`Wrote ${out.length} starter photos.`);
