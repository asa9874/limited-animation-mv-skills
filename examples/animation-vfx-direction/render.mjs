import { spawn } from 'node:child_process';
import { mkdir, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { W, H, clear } from './canvas.mjs';
import { JIZURA_REVISION, loadJizura } from './jizura.mjs';
import { drawnSplash, inkImpact, mangaFocus, travelSmear } from './cel-studies.mjs';
import { glassPulse, graphicRhythm, lightSweep, parallaxTrail, petalHush, springInk } from './composite-studies.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const FPS = 25;
const FRAME_COUNT = 120;
const STUDIES = {
  'ink-impact': inkImpact,
  'manga-focus': mangaFocus,
  'travel-smear': travelSmear,
  'drawn-splash': drawnSplash,
  'petal-hush': petalHush,
  'glass-pulse': glassPulse,
  'light-sweep': lightSweep,
  'graphic-rhythm': graphicRhythm,
  'spring-ink': springInk,
  'parallax-trail': parallaxTrail,
};
const COMBINATIONS = new Set(['spring-ink', 'parallax-trail']);
const JIZURA_STUDIES = new Set(['graphic-rhythm', 'manga-focus']);

async function loadCels() {
  const directory = join(ROOT, '..', 'camera-direction', 'cels');
  const names = (await readdir(directory)).filter((name) => /^pose-\d\d-.*\.png$/.test(name)).sort();
  if (names.length !== 5) throw new Error('Expected five shared cels in ' + directory);
  return Promise.all(names.map((name) => loadImage(join(directory, name))));
}

async function exportGif(name, out, cels, tools) {
  const canvas = createCanvas(W, H);
  const path = join(out, COMBINATIONS.has(name) ? 'combinations' : '', name + '.gif');
  await mkdir(dirname(path), { recursive: true });
  const filter = 'scale=480:270:flags=lanczos,split[a][b];[b]palettegen=max_colors=192:stats_mode=full[p];' +
    '[a][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle';
  const ffmpeg = spawn('ffmpeg', [
    '-v', 'error', '-n', '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', W + 'x' + H,
    '-framerate', String(FPS), '-i', '-', '-filter_complex_threads', '2', '-filter_complex', filter,
    '-loop', '0', path,
  ], { stdio: ['pipe', 'ignore', 'inherit'] });
  const finished = new Promise((resolve, reject) => {
    ffmpeg.once('error', reject);
    ffmpeg.once('close', (code) => code === 0 ? resolve() : reject(new Error('FFmpeg exited with ' + code)));
  });
  async function* frames() {
    for (let i = 0; i < FRAME_COUNT; i++) {
      STUDIES[name](clear(canvas), i / FPS, cels, tools);
      yield canvas.data();
    }
  }
  try {
    await Promise.all([pipeline(frames(), ffmpeg.stdin), finished]);
  } catch (error) {
    ffmpeg.kill();
    throw error;
  }
  console.log(path);
}

const { values } = parseArgs({
  options: {
    out: { type: 'string' },
    jizura: { type: 'string' },
    shot: { type: 'string', multiple: true },
  },
});
const requested = [...new Set(values.shot ?? Object.keys(STUDIES))];
if (!values.out) throw new Error('Pass --out for a new output directory.');
if (requested.some((name) => !Object.hasOwn(STUDIES, name))) {
  throw new Error('Available studies: ' + Object.keys(STUDIES).join(', '));
}
const usesJizura = requested.some((name) => JIZURA_STUDIES.has(name));
if (usesJizura && !values.jizura) {
  throw new Error('Pass --jizura with a checkout of 852wa/JIZURA at ' + JIZURA_REVISION);
}
const jizura = usesJizura ? await loadJizura(resolve(values.jizura)) : null;
const cels = await loadCels();
for (const name of requested) await exportGif(name, resolve(values.out), cels, { jizura });
