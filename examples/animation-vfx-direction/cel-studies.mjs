import { createCanvas } from '@napi-rs/canvas';
import {
  W, H, TAU, clamp, smooth, release, windowed, random, withState, fill, wash,
  ellipse, line, path, star, halo, stipple, drawCel, silhouette,
} from './canvas.mjs';
import { decor } from './jizura.mjs';

const INK = '#2c203d';
const PAPER = '#fff1dc';
const PLUM = '#593456';
const swatches = {
  manga: { bg: '#f8d1d0', ink: '#74395e', fg: '#74395e', sub: '#b26288', accent: '#cb558c' },
};
const ghost = createCanvas(544, 544);

function focusBurst(ctx, x, y, color, progress, seed, radius) {
  const rng = random(seed);
  for (let i = 0; i < 23; i++) {
    const a = (i + (rng() - 0.5) * 0.8) * TAU / 23;
    const r0 = radius + 75 * progress + 25 * rng();
    const r1 = r0 + (48 + rng() * 195) * (1 - 0.6 * progress);
    const w = 2 + rng() * 16 * (1 - progress);
    const c = Math.cos(a);
    const s = Math.sin(a);
    line(ctx, [[x + c * r0, y + s * r0], [x + c * r1 - s * w, y + s * r1 + c * w],
      [x + c * (r1 + 10) + s * w, y + s * (r1 + 10) - c * w]], null, 1, true, color);
  }
}

export function inkImpact(ctx, t, cels) {
  const beat = 2.04;
  const load = windowed(t, 1.25, 1.88, 1.96, 2.06);
  const impulse = t - beat;
  const hitPose = t >= beat && t < 2.76;
  const idx = t < 1.52 ? 1 : t < beat ? 2 : hitPose ? 3 : 4;
  const airborne = hitPose ? 57 * Math.sin(Math.PI * clamp((t - beat) / 0.72)) : 0;
  const atHit = impulse >= 0 && impulse < 0.081;
  const accent = impulse >= 0 ? 1 - smooth(impulse / 0.52) : 0;
  const cross = 362 + 42 * smooth((t - 1.75) / 0.9);
  wash(ctx, atHit ? ['#39263f', '#39263f'] : ['#df7e72', '#f9cb9a'], 0, 0, W, H);
  line(ctx, [[-90, 293], [700, 61], [846, 145], [58, 426]], null, 1, true,
    atHit ? '#d2765b' : '#f9b985');
  line(ctx, [[0, 333], [W, 105]], atHit ? '#f7cba6' : '#ffefd3', 2);
  line(ctx, [[0, 381], [W, 154]], '#ad6172', 1);
  for (let i = 0; i < 6; i++) {
    const x = 96 + i * 116;
    line(ctx, [[x, -14], [x + 75, 41], [x + 121, 23]], '#8f556d', 1.3);
  }
  ellipse(ctx, cross, 225, 162 + 17 * load, 159, null, atHit ? '#fbdeb7' : '#f9d9a9', 2);
  if (accent > 0) withState(ctx, () => {
    ctx.globalAlpha = accent;
    focusBurst(ctx, cross + 34, 205, atHit ? '#f7ce9e' : '#9b4768', 1 - accent, 23, atHit ? 90 : 132);
    star(ctx, 566, 157, 40 * accent, atHit ? '#fff1ce' : '#984761', 0.14);
  });
  ellipse(ctx, cross, 375, 100 - airborne * 0.56, 10, atHit ? '#522f47' : '#b36c75');
  if (atHit) {
    drawCel(ctx, silhouette(cels[idx], '#3d2944', ghost), cross - 6, 371, 0.62);
    drawCel(ctx, silhouette(cels[idx], PAPER, ghost), cross, 367, 0.62);
  } else {
    drawCel(ctx, cels[idx], cross, 373 - airborne, 0.62, { sx: 1 + load * 0.055, sy: 1 - load * 0.084 });
  }
}

function bubble(ctx, x, y, scale, color, stroke) {
  withState(ctx, () => {
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    path(ctx, 'M -44 23 Q -63 13 -61 -8 Q -59 -24 -38 -27 Q -33 -43 -12 -44 Q 5 -45 15 -35 Q 37 -43 51 -26 Q 70 -20 65 -5 Q 73 9 58 23 Q 46 31 29 32 L 6 47 L 10 29 Q -14 38 -29 28 Q -39 32 -44 23 Z', color, stroke, 2);
  });
}

export function mangaFocus(ctx, t, cels, deps) {
  fill(ctx, '#fae9dc');
  const cut = 2.12;
  const elapsed = t - cut;
  const idx = t < cut ? 2 : 4;
  const kick = elapsed < 0 ? 0 : (1 - smooth(elapsed / 1.1));
  const x = 392 - 66 * smooth((t - 1.67) / 0.77);
  const floor = 563 - 17 * smooth((t - 1.85) / 0.65);
  withState(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(28, 29); ctx.lineTo(737, 15); ctx.lineTo(746, 408); ctx.lineTo(27, 414); ctx.closePath();
    ctx.clip();
    wash(ctx, ['#fff0d7', '#f5b9c9'], 20, 20, 730, 404);
    line(ctx, [[430, 432], [743, 171], [788, 406]], null, 1, true, '#f5d6ba');
    stipple(ctx, '#ad668b', 34, 24, 756, 424, 8, (u, v) =>
      (Math.abs(u - x) / 430 + (v > 300 ? (v - 300) / 260 : 0) - 0.17) * 0.93);
    if (elapsed >= 0 && elapsed < 1.16) {
      const bounds = { x0: x - 116, x1: x + 121, y0: 84, y1: 310 };
      decor(deps.jizura, ctx, 'speedCorner', elapsed + 0.06, smooth((elapsed - 0.19) / 0.78), bounds, swatches.manga,
        { seed: 74, n: 0, corner: true });
    }
    bubble(ctx, 604, 133, 1.25 + 0.09 * kick, PAPER, PLUM);
    star(ctx, 604, 125, 24 + 10 * kick, '#bf5685', -0.14, 0.29);
    star(ctx, 630, 143, 9, '#eca777', 0.16);
    drawCel(ctx, cels[idx], x, floor, 0.97 + 0.037 * kick);
  });
  line(ctx, [[28, 29], [737, 15], [746, 408], [27, 414]], INK, 3, true);
}

const SMEAR = [
  'M -158 40 Q -76 -30 5 -33 Q 79 -77 116 -52 Q 122 -23 162 -23 L 184 -10 Q 150 -8 139 16 Q 97 63 26 64 Q -76 58 -154 80 Q -127 60 -90 51 Z',
  'M -207 27 Q -94 6 -53 -31 Q 6 -64 65 -48 Q 104 -39 122 -17 L 173 -10 L 154 4 L 195 11 Q 127 11 87 51 Q 0 76 -79 63 L -167 79 L -138 48 Z',
  'M -168 24 Q -120 37 -51 -11 Q 19 -65 85 -43 Q 97 -19 134 -15 L 158 3 L 123 12 Q 102 48 47 67 L -48 61 L -105 79 L -78 46 Z',
];

function travel(t) {
  return 252 + 290 * smooth((t - 1.56) / 0.82) - 14 * smooth((t - 2.31) / 0.26);
}

export function travelSmear(ctx, t, cels) {
  const x = travel(t);
  const m = windowed(t, 1.54, 1.98, 2.18, 2.58);
  wash(ctx, ['#32294c', '#534272', '#221e38']);
  line(ctx, [[-59, 257], [W, 119], [W, 271], [0, 413]], null, 1, true, '#725480');
  line(ctx, [[-23, 335], [W, 198]], '#d395a9', 1.4);
  ellipse(ctx, x, 213, 152, 140, null, '#a87c9d', 2);
  const rng = random(23);
  for (let i = 0; i < 30; i++) {
    const len = (80 + rng() * 310) * (0.4 + m);
    const y = rng() * H;
    const drift = t * (25 + 205 * i / 30);
    const px = ((rng() * (W + len) - drift) % (W + len) + W + len) % (W + len) - len;
    line(ctx, [[px, y + 25 * m], [px + len, y]], i % 5 === 0 ? '#f3ba9a' : '#9874a0',
      0.8 + (i % 3) * m);
  }
  const smearIndex = Math.floor((t - 1.88) * 25);
  const activeSmear = smearIndex >= 0 && smearIndex < SMEAR.length;
  if (m > 0.02) {
    for (let i = 3; i > 0; i--) {
      const behind = travel(t - i * 0.084);
      const tinted = silhouette(cels[0], i % 2 ? '#7a86ae' : '#dc9ba8', ghost);
      drawCel(ctx, tinted, behind, 363 + i * 4, 0.60, { alpha: m * (0.38 - i * 0.076), angle: -0.04 });
    }
    const start = x - (65 + 175 * m);
    path(ctx, 'M ' + start + ' 262 Q ' + (x - 95) + ' 271 ' + (x + 6) + ' 213 Q ' + x + ' 252 ' + start + ' 269 Z',
      '#f7c6bb');
  }
  if (activeSmear) {
    withState(ctx, () => {
      ctx.translate(x - 13, 191);
      ctx.rotate(-0.19);
      path(ctx, SMEAR[smearIndex], '#73cbc7', INK, 3);
      path(ctx, 'M -115 36 Q -15 21 20 -17 Q 76 -48 114 -20 Q 80 -12 78 17 Q 23 45 -115 45 Z', '#efe4d7');
      path(ctx, 'M -145 66 Q -26 50 23 43 Q 78 39 120 13 Q 73 64 -6 63 Z', '#d985b0');
    });
  } else {
    const idx = t < 2.00 ? 0 : 4;
    drawCel(ctx, cels[idx], x, 364, 0.60, { angle: -0.09 * m });
  }
  star(ctx, 651, 91, 16 + 13 * m, '#f9c99f', t * 0.24);
}

// Original drawn keys are exposed on uneven holds. The outline and split
// change by drawing, while droplets and contact rings have independent timing.
const SPLASH = [
  'M -108 0 Q -77 -18 -50 -10 Q -23 -8 -5 -23 Q 18 -2 56 -10 Q 84 -21 108 0 Q 88 19 49 15 Q 26 20 4 11 Q -37 22 -88 10 Z',
  'M -130 0 Q -107 -6 -102 -32 Q -123 -65 -116 -84 Q -96 -64 -73 -57 Q -55 -50 -54 -37 Q -39 -56 -31 -45 Q -34 -20 1 -12 Q 35 -12 48 -42 Q 57 -56 75 -51 Q 66 -26 68 -19 Q 88 -27 101 -54 Q 125 -64 136 -77 Q 140 -42 114 -15 L 130 1 Q 108 22 63 12 Q 23 27 -7 19 Q -91 29 -130 0 Z',
  'M -145 4 Q -132 -12 -126 -40 Q -136 -63 -140 -87 Q -119 -92 -104 -72 Q -94 -68 -95 -42 Q -71 -33 -67 -10 Q -40 -25 -23 -17 Q 13 11 46 -15 Q 59 -27 70 -15 Q 97 -9 105 -36 Q 119 -68 150 -63 Q 132 -43 131 -15 Q 131 0 153 2 Q 124 28 58 17 Q -9 35 -61 19 Q -120 27 -145 4 Z',
  'M -147 9 Q -146 -13 -130 -32 Q -103 -30 -105 -14 Q -91 8 -61 0 Q -49 -18 -35 -3 Q -1 20 42 4 Q 71 -12 83 -9 Q 110 1 119 -20 Q 126 -33 146 -28 Q 129 -4 155 8 Q 137 24 98 19 Q 57 34 8 20 Q -77 40 -147 9 Z',
  'M -150 14 Q -119 -5 -89 9 Q -63 19 -32 10 Q 3 24 41 8 Q 76 15 99 9 Q 128 1 148 14 Q 101 35 53 24 Q -31 38 -80 28 Q -134 29 -150 14 Z',
];

export function drawnSplash(ctx, t, cels) {
  const jump = t >= 1.4 && t < 2.48;
  const age = t - 2.48;
  const x = 400 - 28 * smooth((t - 1.16) / 1.63);
  const floor = 377;
  const lift = jump ? 67 * Math.sin(Math.PI * clamp((t - 1.4) / 1.08)) : 0;
  wash(ctx, ['#386d83', '#92bfc3', '#e3d3ad'], 0, 0, 600, H);
  ellipse(ctx, 546, 104, 69, 69, '#eed3a7', '#e8e4c7', 2);
  path(ctx, 'M 0 258 Q 92 182 191 237 Q 273 191 321 228 Q 450 140 537 204 Q 630 151 768 216 V 432 H 0 Z',
    '#548a9c');
  path(ctx, 'M 0 283 Q 104 239 192 265 Q 232 218 313 256 Q 418 193 485 253 Q 634 203 768 256 V 432 H 0 Z',
    '#46758b');
  const water = ctx.createLinearGradient(0, 277, 0, H);
  water.addColorStop(0, '#5996a9');
  water.addColorStop(1, '#244f6e');
  fill(ctx, water, 0, 284, W, H - 284);
  for (let i = 0; i < 6; i++) {
    const y = 299 + 21 * i;
    const dx = 13 * Math.sin(t * 0.72 + i);
    line(ctx, [[23 + dx, y], [96 + 17 * i + dx, y]], i % 2 ? '#87c7be' : '#a1ccd0', 1.5);
    line(ctx, [[571 - 21 * i - dx, y + 7], [691 - dx, y + 7]], '#6ea8ae', 1.5);
  }
  ellipse(ctx, x, floor + 4, 94 - lift * 0.45, 12, '#2e5d77');
  if (age >= 0 && age < 1.85) withState(ctx, () => {
    const u = clamp(age / 1.85);
    ctx.globalAlpha = (1 - u) * 0.8;
    ellipse(ctx, x, floor + 6, 25 + release(u) * 210, 3 + u * 15, null, '#bcf7d8', 2);
    ellipse(ctx, x, floor + 4, 17 + u * 171, 2 + u * 11, null, '#80d0ce', 1.4);
  });
  drawCel(ctx, cels[jump ? 3 : age < 0 ? 0 : 4], x, floor - lift, 0.61,
    { sy: age >= 0 && age < 0.2 ? 1 - 0.095 * (1 - smooth(age / 0.2)) : 1 });
  if (age >= 0 && age < 0.67) withState(ctx, () => {
    const k = age < 0.04 ? 0 : age < 0.12 ? 1 : age < 0.24 ? 2 : age < 0.38 ? 3 : 4;
    ctx.translate(x, floor - 2);
    ctx.globalAlpha = age < 0.38 ? 1 : 1 - smooth((age - 0.38) / 0.29);
    path(ctx, SPLASH[k], '#87d7cf', '#2a556f', 3);
    path(ctx, 'M -94 3 Q -49 14 -20 -1 Q 28 17 80 0 Q 57 17 23 14 Q -13 22 -38 12 Q -73 17 -94 3 Z', '#dcf7d9');
  });
  if (age > 0.07 && age < 0.89) {
    const r = random(32);
    for (let i = 0; i < 17; i++) {
      const vx = (i % 2 ? -1 : 1) * (58 + r() * 218);
      const vy = 102 + r() * 183;
      const a = age - i % 3 * 0.036;
      const h = vy * a - 323 * a * a;
      if (a > 0 && h > 0) ellipse(ctx, x + vx * a, floor - h, 2.3 + i % 3, 3 + i % 4, i % 3 ? '#b5eee2' : '#fbebc9');
    }
  }
}
