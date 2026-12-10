import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createContext, runInContext } from 'node:vm';
import { createCanvas } from '@napi-rs/canvas';
import { registerFonts } from './fonts.mjs';

export const WIDTH = 768;
export const HEIGHT = 432;
export const FPS = 25;
export const DURATION = 4.8;
export const JIZURA_PIN = '46a33b7efda08eab72c14e458394f6350959a798';
const scenePalette = {
  bg: '#25233d', fg: '#fff0d4', sub: '#adddd5', ink: '#1d2033',
  accent: '#f5a59a', accent2: '#83d9ca', ghostA: '#e39793', ghostB: '#87babe',
};

export async function openJizura(directory, fonts) {
  const src = join(directory, 'src');
  const version = (await readFile(join(directory, 'VERSION'), 'utf8')).trim();
  if (version !== '0.14.0') throw new Error('Expected JIZURA 0.14.0 at ' + JIZURA_PIN);
  const names = (await readdir(src)).filter((name) => /^\d.*\.js$/.test(name) && name !== '12_ui.js').sort();
  // JIZURA's build concatenates these numbered files. Use the same order,
  // supplying canvases locally and leaving the browser UI out.
  const context = createContext({
    window: {}, console, Blob, TextEncoder,
    document: { createElement(name) {
      if (name !== 'canvas') throw new Error('Unexpected DOM requirement: ' + name);
      return createCanvas(1, 1);
    } },
  });
  const sources = await Promise.all(names.map((name) => readFile(join(src, name), 'utf8')));
  runInContext(sources.join('\n;\n'), context, { filename: 'jizura-v0.14.0.js' });
  const j = context.window.J;
  if (!j?.Renderer || !j.TREAT?.karaoke || !j.ENTER?.riseMask || !j.EXIT?.drift) {
    throw new Error('Unsupported JIZURA checkout. Use ' + JIZURA_PIN);
  }
  await registerFonts(j, fonts);
  const renderer = new j.Renderer();
  j.register('cam', 'studyLocked', { name: 'Study camera lock', special: true, get: () => ({}) }, 'typography-studies');
  j.register('layout', 'studyType', {
    name: 'Authored study typography',
    special: true,
    render(env) {
      let bounds = null;
      for (const item of env.cut.params.items) {
        const shape = { ...item };
        const sampler = shape.sample;
        delete shape.sample;
        if (sampler) Object.assign(shape, sampler(env.lt, env));
        const rect = j.mainDraw(env, shape);
        bounds = j.unionBB(bounds, rect);
      }
      return bounds;
    },
  }, 'typography-studies');

  const prefs = {
    motion: 0.65, glitch: 0, chroma: 0, decor: 0, texture: 0,
    flash: false, koma: 0, onTwos: false, hud: 'off',
  };

  function project(lyrics, beats = [], lang = 'ja') {
    const settings = j.defaultProject();
    return j.plan({
      ...settings, lyrics, lang, fps: FPS, seed: 14102, fx: { ...settings.fx, ...prefs },
      timing: { ...settings.timing, snap: false }, style: 'noir',
    }, { duration: DURATION, beats });
  }

  function timeline(specs, options = {}) {
    const { beats = [], lang = 'ja', basePlan, colors = {}, back } = options;
    const scheme = { ...scenePalette, ...colors };
    const base = basePlan || project('[00:00.00]あ', beats, lang);
    const cuts = specs.map((spec, index) => {
      const end = specs[index + 1]?.at ?? DURATION;
      const label = spec.text ?? spec.items.map((item) => item.text).join(' ');
      return {
        index, start: spec.at, end, dur: end - spec.at, line: index, text: label, lineText: label,
        layout: 'studyType', params: { items: spec.items }, seed: 249 + index * 27, scheme: 0,
        cam: 'studyLocked', camP: {}, decor: spec.decor ?? [], bg: back || 'none', bgP: {},
        enter: spec.enter ?? 'cut', hold: 'still', exit: spec.exit ?? 'cut',
        inDur: spec.inDur ?? 0, outDur: spec.outDur ?? 0, stagger: spec.stagger ?? 0,
        treat: spec.treat ?? 'none', treatP: spec.treatP ?? {}, morph: spec.morph,
      };
    });
    return {
      ...base, W: WIDTH, H: HEIGHT, cuts, events: [], hud: false, unify: false,
      style: { ...base.style, schemes: [scheme], texture: {} }, beats, duration: DURATION, lang,
      fx: { ...base.fx, ...prefs }, centerFree: false, typeset: false,
    };
  }

  function frame(ctx, plan, t, layer = 'front') {
    renderer.frame(ctx, plan, t, { transparent: true, layer, noGhost: true, noHud: true, noPost: true });
  }

  function type(ctx, item) {
    j.setLang('ja');
    j.setTypeset(false);
    return j.drawItem({ ctx, pass: 'main', scale: 1, allowFilter: false }, item);
  }

  return { j, project, timeline, frame, type };
}

export const text = (text, font, x, y, size, color, extras = {}) => ({
  text: text.normalize('NFC'), font: 'user_' + font, x, y, size, color, ...extras,
});
