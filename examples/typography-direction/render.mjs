import { spawn } from 'node:child_process';
import { mkdir, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { loadImage } from '@napi-rs/canvas';
import { DURATION, FPS, JIZURA_PIN, openJizura } from './jizura.mjs';
import { W, H, reset, scratch } from './stage.mjs';
import { prepareLyrics, kineticWords, verticalVerse, captionKaraoke, maskCollage, glyphMorph,
  glyphBreakup, beatPosters, windowType } from './lyric-studies.mjs';
import { prepareCombinations, springPunctuation, typeOnStage } from './combined-studies.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const STUDIES = {
  'kinetic-words': kineticWords, 'vertical-verse': verticalVerse, 'caption-karaoke': captionKaraoke,
  'mask-collage': maskCollage, 'glyph-morph': glyphMorph, 'glyph-breakup': glyphBreakup,
  'beat-posters': beatPosters, 'window-type': windowType,
  'spring-punctuation': springPunctuation, 'type-on-stage': typeOnStage,
};
const COMBOS = new Set(['spring-punctuation', 'type-on-stage']);

async function cels() {
  const directory = join(here, '..', 'camera-direction', 'cels');
  const names = (await readdir(directory)).filter((name) => /^pose-\d\d-.*\.png$/.test(name)).sort();
  if (names.length !== 5) throw new Error('Expected five registered Miku cels.');
  return Promise.all(names.map((name) => loadImage(join(directory, name))));
}

async function gif(name, directory, drawings, tools) {
  const out = join(directory, COMBOS.has(name) ? 'combinations' : '', name + '.gif');
  await mkdir(dirname(out), { recursive: true });
  const canvas = scratch();
  const filter = 'scale=480:270:flags=lanczos,split[a][b];[b]palettegen=max_colors=192:stats_mode=full[p];' +
    '[a][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle';
  const proc = spawn('ffmpeg', [
    '-v', 'error', '-n', '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', W + 'x' + H,
    '-framerate', String(FPS), '-i', '-', '-filter_complex_threads', '2', '-filter_complex', filter, '-loop', '0', out,
  ], { stdio: ['pipe', 'ignore', 'inherit'] });
  const finished = new Promise((ok, fail) => {
    proc.once('error', fail);
    proc.once('close', (code) => code === 0 ? ok() : fail(new Error('FFmpeg exited with ' + code)));
  });
  async function* frames() {
    for (let i = 0; i < DURATION * FPS; i++) {
      STUDIES[name](reset(canvas), i / FPS, drawings, tools);
      yield canvas.data();
    }
  }
  try { await Promise.all([pipeline(frames(), proc.stdin), finished]); }
  catch (error) { proc.kill(); throw error; }
  console.log(out);
}

const { values } = parseArgs({ options: {
  out: { type: 'string' }, jizura: { type: 'string' }, fonts: { type: 'string' }, shot: { type: 'string', multiple: true },
} });
if (!values.out || !values.jizura || !values.fonts) {
  throw new Error('Pass --out, --fonts, and --jizura with checkout ' + JIZURA_PIN);
}
const shots = [...new Set(values.shot ?? Object.keys(STUDIES))];
if (shots.some((name) => !Object.hasOwn(STUDIES, name))) throw new Error('Available shots: ' + Object.keys(STUDIES).join(', '));
const engine = await openJizura(resolve(values.jizura), resolve(values.fonts));
const tools = { engine, plans: prepareLyrics(engine), combos: prepareCombinations(engine), layer: scratch() };
const drawings = await cels();
for (const shot of shots) await gif(shot, resolve(values.out), drawings, tools);
