import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createContext, runInContext } from 'node:vm';
import { ellipse, H, W, withState } from './canvas.mjs';

export const JIZURA_REVISION = 'fc16bfe43ea4a6c25a21f1caf04d17326de14f00';

// Run selected files from a trusted, pinned upstream checkout. No app UI,
// song, fonts, automatic planner, or bundled third-party source is required.
export async function loadJizura(upstream) {
  const context = createContext({ window: {}, console });
  const files = ['01_util.js', '05b_registry.js', '07_decor.js', '11p_decor.js', '11p_treattrans.js'];
  for (const filename of files) {
    const source = await readFile(join(upstream, 'src', filename), 'utf8');
    runInContext(source, context, { filename });
  }
  const j = context.window.J;
  if (![j.DECOR.speedCorner, j.DECOR.triangleSpin, j.TRANS.irisOpen].every((entry) => entry?.draw)) {
    throw new Error('JIZURA registry mismatch. Check out ' + JIZURA_REVISION);
  }
  return j;
}

export function decor(j, ctx, key, time, out, bounds, colors, design) {
  withState(ctx, () => {
    const env = {
      ctx, W, H, sc: colors, pass: 'main', lt: time, ltb: time * 2,
      pOut: out, step: Math.floor(time * 12),
      circle(x, y, r, fill, stroke, width, alpha) {
        withState(ctx, () => {
          ctx.globalAlpha = alpha;
          ellipse(ctx, x, y, r, r, fill, stroke, width);
        });
      },
    };
    j.DECOR[key].draw(env, bounds, design);
  });
}

export function iris(j, ctx, previous, incoming, progress, x, y, scheme, previousScheme = scheme) {
  withState(ctx, () => {
    j.TRANS.irisOpen.draw(ctx, previous, incoming, progress, {
      cw: W, ch: H, sc: scheme, scPrev: previousScheme, P: { x, y },
    });
  });
}
