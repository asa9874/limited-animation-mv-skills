import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const jizuraCommit = 'fc16bfe43ea4a6c25a21f1caf04d17326de14f00';
const stillTimes = { daylight: 2.46, afterglow: 2.58 };
const modes = ['basic', 'hybrid'];
const fps = 25;
const duration = 4;
const { values } = parseArgs({
  options: {
    browser: { type: 'string' },
    jizura: { type: 'string' },
    out: { type: 'string', default: join(here, 'media') },
    width: { type: 'string' },
    shot: { type: 'string', multiple: true },
    'still-only': { type: 'boolean' },
    'gif-only': { type: 'boolean' },
  },
});
const browserPath = values.browser || process.env.CHROMIUM_EXECUTABLE;
if (!browserPath || !values.jizura) {
  throw new Error('Pass --browser /path/to/chromium and --jizura /path/to/pinned/JIZURA.');
}
if (values['still-only'] && values['gif-only']) throw new Error('Choose either --still-only or --gif-only.');
const shots = values.shot ?? Object.keys(stillTimes);
if (shots.some((shot) => !Object.hasOwn(stillTimes, shot))) throw new Error('Unknown shot. Use daylight or afterglow.');
const width = values.width ? Number(values.width) : null;
if (width !== null && (!Number.isInteger(width) || width < 480 || width > 3840 || width % 16 !== 0)) {
  throw new Error('--width must be a multiple of 16 between 480 and 3840.');
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} failed: ${result.stderr}`);
  return result.stdout.trim();
}

async function localServer() {
  const checkout = resolve(values.jizura);
  if (run('git', ['-C', checkout, 'rev-parse', 'HEAD']) !== jizuraCommit) {
    throw new Error(`Check out the pinned JIZURA commit ${jizuraCommit}.`);
  }
  const upstream = await Promise.all(['01_util.js', '05b_registry.js', '11p_fxB.js'].map(
    (name) => readFile(join(checkout, 'src', name), 'utf8'),
  ));
  const bundle = await build({
    stdin: {
      contents: `
        import { createStudy } from './scene.mjs';
        window.initialize = async (config) => {
          const study = await createStudy(config);
          window.drawFrame = (time, mode) => {
            study.frame(time, mode === 'hybrid');
            return study.canvas.toDataURL('image/png').split(',')[1];
          };
          return study.backend;
        };
      `,
      resolveDir: here,
    },
    bundle: true,
    format: 'iife',
    write: false,
  });
  const routes = new Map([
    ['/', ['text/html', '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script defer src="/jizura.js"></script><script defer src="/runtime.js"></script>']],
    ['/jizura.js', ['text/javascript', upstream.join('\n;\n')]],
    ['/runtime.js', ['text/javascript', bundle.outputFiles[0].contents]],
  ]);
  for (const name of ['day-arcade.png', 'dusk-terrace.png', 'drawn-fx-atlas.png']) {
    routes.set('/asset/' + name, ['image/png', await readFile(join(here, 'assets', name))]);
  }
  for (const [i, key] of ['wink', 'heart', 'cheek', 'hop', 'peace'].entries()) {
    const name = `pose-0${i + 1}-${key}.png`;
    routes.set('/cel/' + name, ['image/png', await readFile(join(here, '../../camera-direction/cels', name))]);
  }
  const server = createServer((request, response) => {
    const route = routes.get(request.url);
    if (!route) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': route[0] }).end(route[1]);
  });
  await new Promise((ready, reject) => server.once('error', reject).listen(0, '127.0.0.1', ready));
  return server;
}

async function capture(page, time, mode) {
  const data = await page.evaluate(({ time, mode }) => window.drawFrame(time, mode), { time, mode });
  return Buffer.from(data, 'base64');
}

async function render(browser, server, shot, exportWidth, gif) {
  const target = resolve(values.out, shot);
  await mkdir(target, { recursive: true });
  const page = await browser.newPage();
  try {
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') pageErrors.push(message.text());
    });
    await page.goto(`http://127.0.0.1:${server.address().port}`);
    const backend = await page.evaluate((config) => window.initialize(config), { shot, width: exportWidth });
    console.log(`${shot} ${exportWidth} px ${gif ? 'GIF source' : 'still'} · ${backend}`);
    for (const mode of modes) {
      if (!gif) {
        const frame = await capture(page, stillTimes[shot], mode);
        if (pageErrors.length) throw new Error(pageErrors.join('\n'));
        await writeFile(join(target, mode + '.png'), frame);
        continue;
      }
      const scratch = await mkdtemp(join(tmpdir(), 'limited-vfx-'));
      try {
        for (let i = 0; i < fps * duration; i++) {
          const frame = await capture(page, i / fps, mode);
          if (pageErrors.length) throw new Error(pageErrors.join('\n'));
          await writeFile(join(scratch, String(i).padStart(4, '0') + '.png'), frame);
        }
        run('ffmpeg', [
          '-v', 'error', '-y', '-framerate', String(fps), '-i', join(scratch, '%04d.png'),
          '-filter_complex_threads', '1', '-filter_complex',
          'scale=480:270:flags=lanczos,split[frame][pal];[pal]palettegen=stats_mode=diff[p];[frame][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle',
          '-loop', '0', join(target, mode + '.gif'),
        ]);
      } finally {
        await rm(scratch, { recursive: true, force: true });
      }
    }
  } finally {
    await page.close();
  }
}

const server = await localServer();
let browser;
try {
  browser = await chromium.launch({
    executablePath: resolve(browserPath),
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  for (const shot of shots) {
    if (!values['gif-only']) await render(browser, server, shot, width ?? 1920, false);
    if (!values['still-only']) await render(browser, server, shot, width ?? 960, true);
  }
} finally {
  try { await browser?.close(); } finally { server.close(); }
}
