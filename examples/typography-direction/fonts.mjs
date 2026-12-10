import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { GlobalFonts } from '@napi-rs/canvas';

export const FONTS_REVISION = '1179807583d55291a13604e30b6affd988d08bb4';
const faces = [
  ['dela', 'Dela Gothic One', 400, 'delagothicone', 'DelaGothicOne-Regular.ttf', '4ff87a0965f1b0505e5a2c58424bc6ad3cff27e56a82f21c2fc9d6b0e3857ee2'],
  ['mincho', 'Zen Old Mincho', 400, 'zenoldmincho', 'ZenOldMincho-Regular.ttf', '4c051a78a21c4e8e9dccf1c754776d33f356b8cc6ef95d9b64761b9bae814b84'],
  ['hangul', 'Gowun Dodum', 400, 'gowundodum', 'GowunDodum-Regular.ttf', 'a6e457933227483a11758fd0947bc74422a106d46f0bf057fdaa5af94a30067d'],
  ['barlow', 'Barlow Condensed', 700, 'barlowcondensed', 'BarlowCondensed-Bold.ttf', 'e476562ec9c1e16cf16475895b511f08c804f438cc9a9f80a44ea50a0eeb5b65'],
];

function verifyFont(content, digest, name) {
  if (createHash('sha256').update(content).digest('hex') !== digest) {
    throw new Error('Font checksum mismatch: ' + name);
  }
}

export async function registerFonts(j, directory) {
  for (const [key, name, weight, , filename, digest] of faces) {
    const bytes = await readFile(join(directory, filename));
    verifyFont(bytes, digest, filename);
    if (!GlobalFonts.register(bytes, name)) throw new Error('Could not load font: ' + name);
    j.addUserFont('user_' + key, name, name, weight);
  }
}

async function downloadFonts(directory) {
  const base = 'https://raw.githubusercontent.com/google/fonts/' + FONTS_REVISION + '/ofl/';
  await mkdir(directory, { recursive: true });
  for (const [, , , family, filename, digest] of faces) {
    for (const asset of [filename, 'OFL.txt']) {
      const res = await fetch(base + family + '/' + asset, { signal: AbortSignal.timeout(30_000) });
      if (!res.ok) throw new Error('Font download failed: ' + asset + ' (HTTP ' + res.status + ')');
      const bytes = Buffer.from(await res.arrayBuffer());
      if (asset === filename) verifyFont(bytes, digest, filename);
      await writeFile(join(directory, asset === filename ? filename : family + '-OFL.txt'), bytes);
    }
  }
  console.log('Installed four verified OFL faces in ' + directory);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) throw new Error('Pass a local directory for the pinned font files.');
  await downloadFonts(resolve(process.argv[2]));
}
