import { createCanvas } from '@napi-rs/canvas';
import {
  W, H, TAU, clamp, mix, smooth, release, windowed, random, withState, fill, wash,
  ellipse, line, path, star, halo, stipple, drawCel, silhouette, makeLayers, clear, refractRing,
} from './canvas.mjs';
import { decor, iris } from './jizura.mjs';

const CREAM = '#ffecd3';
const layers = makeLayers('plate', 'actor', 'previous', 'incoming');
const tint = createCanvas(544, 544);

function petal(ctx, x, y, size, rotation, color, opacity) {
  withState(ctx, () => {
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(size, size);
    ctx.globalAlpha = opacity;
    path(ctx, 'M -3 2 Q -12 -1 -10 -9 Q 0 -18 7 -10 Q 13 -7 9 4 Q 4 1 0 9 Z', color);
    path(ctx, 'M -5 -5 Q -2 -9 3 -9', null, '#ffead9', 0.9);
  });
}

function hangingLeaves(ctx, x, y, angle, count, color) {
  withState(ctx, () => {
    ctx.translate(x, y);
    ctx.rotate(angle);
    path(ctx, 'M 0 0 Q 42 45 75 129', null, color, 2);
    for (let i = 0; i < count; i++) {
      withState(ctx, () => {
        ctx.translate(72 * i / count, 122 * i / count);
        ctx.rotate(i % 2 ? 0.59 : -2.17);
        path(ctx, 'M 0 0 Q 5 -21 28 -22 Q 30 -6 0 0 Z', color);
      });
    }
  });
}

export function petalHush(ctx, t, cels) {
  wash(ctx, ['#242341', '#634665', '#ac6b79'], 0, 0, 660, H);
  halo(ctx, 548, 183, 279, '#f1ad7fa8');
  fill(ctx, '#f8d5a3', 493, 83, 134, 267);
  fill(ctx, '#d59689', 510, 101, 100, 230);
  ellipse(ctx, 565, 161, 47, 47, '#f7ca9f');
  path(ctx, 'M 492 243 Q 524 210 547 234 Q 576 196 628 245 L 627 349 H 491 Z', '#a86f86');
  for (const x of [493, 552, 619]) fill(ctx, '#694c6b', x, 82, 5, 275);
  for (const y of [81, 220, 348]) fill(ctx, '#694c6b', 492, y, 136, 6);
  path(ctx, 'M 0 0 H 128 Q 123 163 168 251 Q 156 352 196 432 H 0 Z', '#3c3150');
  path(ctx, 'M 0 0 H 67 Q 73 184 116 248 Q 93 333 129 432 H 0 Z', '#312944');
  line(ctx, [[0, 362], [W, 359]], '#b48892', 2);
  hangingLeaves(ctx, 130, -15, -0.37, 7, '#55415e');
  hangingLeaves(ctx, 737, -10, 0.72, 8, '#4e3b59');
  const drawPetalPass = (front) => {
    const rng = random(front ? 52 : 20);
    const count = front ? 8 : 22;
    for (let i = 0; i < count; i++) {
      const speed = 0.13 + rng() * 0.16;
      const u = (rng() + t * speed) % 1;
      const x = rng() * (W + 133) - 90 + 39 * Math.sin(u * 5.5 + i) + 94 * u;
      const y = -31 + u * (H + 63);
      const size = (front ? 0.72 : 0.25) + rng() * 0.64;
      const color = i % 3 === 0 ? '#f6bdab' : '#dc8ca2';
      petal(ctx, x, y, size, t * (0.2 + rng() * 0.5) + i, color, front ? 0.72 : 0.49);
    }
  };
  drawPetalPass(false);
  const x = 332 + 10 * smooth((t - 0.8) / 2.9);
  ellipse(ctx, x + 18, 393, 115, 14, '#794e70');
  drawCel(ctx, cels[t < 2.56 ? 1 : 2], x, 389, 0.62);
  drawPetalPass(true);
  const age = t - 2.56;
  if (age > 0 && age < 1.75) withState(ctx, () => {
    ctx.globalAlpha = Math.pow(Math.sin(Math.PI * age / 1.75), 0.85);
    star(ctx, 455, 150 - age * 21, 13, '#ffc999', 0.17);
    star(ctx, 472, 147 - age * 24, 6, '#ffdfb4', 0.09);
  });
}

function ripplePlate(ctx, t) {
  wash(ctx, ['#193553', '#2f5675', '#3e7290'], 0, 0, W, H);
  halo(ctx, 448, 160, 264, '#71bbcc80');
  for (let i = 0; i < 19; i++) {
    const x = 22 + i * 43;
    line(ctx, [[x, 0], [284 + (x - 284) * 0.65, 286], [x * 1.28 - 60, H]], i % 4 ? '#5594a4' : '#74a7a6',
      i % 4 ? 1 : 2);
  }
  for (let i = 0; i < 12; i++) {
    const y = 16 + i * 39;
    line(ctx, [[0, y], [W, y + 13]], '#5594a4', i % 3 ? 0.8 : 1.6);
  }
  withState(ctx, () => {
    ctx.translate(547 + 7 * Math.sin(t), 155);
    ctx.rotate(0.08);
    path(ctx, 'M -215 0 L -92 -106 H 142 L 224 0 L 137 122 H -95 Z', '#315c73', '#a9d7bb', 2.6);
    path(ctx, 'M -194 0 L -83 -88 H 126 L 201 0 L 123 105 H -80 Z', null, '#71b9b7', 2);
    path(ctx, 'M -161 11 L -67 -67 H 98 L 157 11 L 96 75 H -73 Z', '#458598', '#88c5bf', 1);
    for (let i = 0; i < 5; i++) {
      ellipse(ctx, 1 + i * 8, 5, 82 - i * 11, 45 - i * 6, null, '#9ccfbd', 1.5);
    }
  });
  ellipse(ctx, 307, 387, 129, 14, '#224566', '#7caeae', 1.2);
}

export function glassPulse(ctx, t, cels) {
  const plate = clear(layers.plate);
  ripplePlate(plate, t);
  ctx.drawImage(layers.plate, 0, 0);
  const age = t - 1.52;
  if (age >= 0 && age < 1.82) {
    const u = smooth(age / 1.82);
    const radius = 27 + 302 * (0.18 * u + 0.82 * release(u));
    const x = 448;
    const y = 201;
    const strength = windowed(age, 0, 0.18, 0.60, 1.82);
    refractRing(ctx, layers.plate, x, y, radius, 16 + 9 * u, 42 * strength);
    withState(ctx, () => {
      ctx.globalAlpha = strength * 0.75;
      ellipse(ctx, x, y, radius, radius, null, '#c9fbd8', 2.4);
      ellipse(ctx, x, y, radius + 9, radius + 9, null, '#76d6d6', 1.3);
    });
  }
  drawCel(ctx, cels[t < 1.52 ? 0 : t < 3.14 ? 1 : 4], 303, 385, 0.62);
  star(ctx, 448, 201, 13 + 23 * windowed(age, -0.1, 0.05, 0.13, 0.42), '#e2ffdb', 0.1);
}

export function lightSweep(ctx, t, cels) {
  const age = t - 1.23;
  const weight = windowed(t, 0.72, 2.4, 3.75, 4.72);
  const sweepX = mix(236, 483, smooth(age / 2.3));
  const x = 384;
  const floor = 390;
  const pose = t < 1.77 ? 2 : t < 3.33 ? 1 : 4;
  wash(ctx, ['#15172e', '#343154', '#21223a']);
  for (let i = 0; i < 7; i++) {
    const bx = 109 + i * 91;
    line(ctx, [[bx - 84, 0], [bx, 320], [bx + 25, H]], i % 2 ? '#5e426c' : '#434867', 2);
  }
  ellipse(ctx, x, 226, 197, 151, null, '#735a83', 2);
  ellipse(ctx, x, 226, 206, 160, null, '#423b64', 1);
  halo(ctx, sweepX, 294, 214, 'rgba(238,163,123,' + (0.34 * weight) + ')');
  withState(ctx, () => {
    ctx.globalAlpha = weight * 0.56;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#ffcca995');
    g.addColorStop(1, '#f59e730d');
    path(ctx, 'M 249 -5 L ' + (sweepX - 151) + ' 392 Q ' + sweepX + ' 421 ' + (sweepX + 138) + ' 392 L 274 -5 Z', g);
  });
  ellipse(ctx, sweepX, 391, 133, 20, 'rgba(205,118,109,' + (0.52 * weight) + ')',
    'rgba(255,186,139,' + (0.63 * weight) + ')', 2);
  ellipse(ctx, x, 392, 87, 12, '#25243b');
  const actor = clear(layers.actor);
  drawCel(actor, cels[pose], x, floor, 0.67);
  withState(actor, () => {
    actor.globalCompositeOperation = 'source-atop';
    fill(actor, 'rgba(41,38,80,' + (0.47 - 0.18 * weight) + ')');
    const g = actor.createLinearGradient(sweepX - 125, 0, sweepX + 105, 0);
    g.addColorStop(0, '#ffc59300');
    g.addColorStop(0.48, 'rgba(255,180,116,' + (0.48 * weight) + ')');
    g.addColorStop(1, '#ffc59300');
    fill(actor, g);
  });
  drawCel(ctx, silhouette(cels[pose], '#f3b887', tint), x + 3, floor, 0.67,
    { alpha: weight * 0.77 });
  ctx.drawImage(layers.actor, 0, 0);
  const r = random(36);
  for (let i = 0; i < 19; i++) {
    const u = (r() + t * 0.18) % 1;
    const px = mix(262, sweepX, u) + (r() - 0.5) * u * 245;
    const y = 19 + u * 374;
    ellipse(ctx, px, y, 1 + r() * 1.6, 1 + r() * 1.6, 'rgba(255,199,139,' + (weight * Math.sin(u * Math.PI) * 0.54) + ')');
  }
}

const GRAPHICS = [
  { bg: '#354a79', fg: '#ffd79c', sub: '#abc3d6', accent: '#f8a7a4', accent2: '#fff0cf', gloss: '#617fa7' },
  { bg: '#a84f74', fg: '#ffe7bd', sub: '#fcc7be', accent: '#87d8d1', accent2: '#ffdfab', gloss: '#dd8e9d' },
  { bg: '#66456d', fg: '#f5caa8', sub: '#e89aa7', accent: '#88ded2', accent2: '#f9e9c2', gloss: '#885c86' },
];
const GRAPHIC_CUTS = [1.20, 2.40, 3.60];
const getGraphic = (i) => GRAPHICS[i % GRAPHICS.length];

function graphicTile(ctx, t, age, index, cels, jizura, x = 384) {
  const sc = getGraphic(index);
  const pulse = windowed(age, 0, 0.13, 0.25, 0.66);
  wash(ctx, [sc.bg, sc.gloss, sc.bg], 0, H, W, 0);
  const sideBias = index % 2 ? -1 : 1;
  for (const side of [-1, 1]) {
    const edge = x + side * (207 + 30 * pulse);
    withState(ctx, () => {
      ctx.globalAlpha = 0.42;
      line(ctx, [[edge - 106 * side, -45], [edge + 201 * side, 64], [edge + 186 * side, 296],
        [edge - 26 * side, 346 + 27 * sideBias], [edge + 46 * side, 180]],
      null, 1, true, sc.bg);
    });
  }
  withState(ctx, () => {
    ctx.globalAlpha = 0.26;
    stipple(ctx, sc.sub, 0, 0, W, H, 10, (u, v) =>
      (Math.abs(u - x) - 186 + 38 * Math.sin(v / 77 + 0.4 * index)) / 170);
  });
  for (const side of [-1, 1]) {
    const edge = x + side * 207;
    line(ctx, [[edge - side * 53, 0], [edge + side * 33, 181], [edge - side * 31, H]], sc.fg, 2);
    line(ctx, [[edge - side * 21, 0], [edge + side * 66, 181], [edge + side * 4, H]], sc.sub, 1.2);
  }
  ellipse(ctx, x, 227, 151 + 22 * pulse, 133 + 9 * pulse, null, sc.fg, 2.1);
  const bounds = { x0: x - 112, x1: x + 112, y0: 98, y1: 312 };
  decor(jizura, ctx, 'triangleSpin', 0.16 + age, smooth((age - 0.71) / 0.44), bounds, sc,
    { r: 0.227 + 0.17 * index, right: index % 2 === 0, big: true, accent: true });
  drawCel(ctx, cels[[0, 1, 2, 4][index]], x, 368 - 8 * pulse, 0.6, { sx: 1 - pulse * 0.024, sy: 1 + pulse * 0.038 });
  star(ctx, x + 149, 103, 16 + 22 * pulse, sc.fg, t * 0.33);
  star(ctx, x - 170, 303, 11 + 16 * pulse, sc.accent, -t * 0.27);
}

export function graphicRhythm(ctx, t, cels, { jizura }) {
  const span = 0.12;
  const target = GRAPHIC_CUTS.findIndex((cut) => Math.abs(cut - t) < span);
  if (target !== -1) {
    const beat = GRAPHIC_CUTS[target];
    const start = beat - span;
    graphicTile(clear(layers.previous), start, 1.20 - span, target, cels, jizura);
    graphicTile(clear(layers.incoming), t, Math.max(0, t - beat), target + 1, cels, jizura);
    iris(jizura, ctx, layers.previous, layers.incoming, clamp((t - start) / (2 * span)), 0.52, 0.44,
      getGraphic(target + 1), getGraphic(target));
    return;
  }
  const index = GRAPHIC_CUTS.filter((cut) => cut <= t).length;
  const start = GRAPHIC_CUTS[index - 1] ?? 0;
  graphicTile(ctx, t, t - start, index, cels, jizura);
}

function rebound(age) {
  if (age < 0) return 0;
  return Math.exp(-9 * age) * Math.cos(age * 24);
}

function springMarks(ctx, x, floor, t, color) {
  if (t < 0 || t > 0.76) return;
  const u = release(t / 0.76);
  withState(ctx, () => {
    ctx.globalAlpha = 1 - smooth(t / 0.76);
    ellipse(ctx, x, floor + 4, 74 + 77 * u, 5 + u * 8, null, color, 2.2);
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? -1 : 1;
      const p = 32 + u * (i + 2) * 9;
      star(ctx, x + p * s, floor - 25 - (i % 3) * 19 * u - 19 * u, (6 + (i % 3) * 3) * (1 - 0.3 * u),
        i % 2 ? '#c36881' : color, 0.25 * s);
    }
  });
}

export function springInk(ctx, t, cels) {
  const land = 2.40;
  const age = t - land;
  const jump = t >= 1.64 && t < land;
  const floor = 385;
  const lift = jump ? 52 * Math.sin(Math.PI * clamp((t - 1.64) / (land - 1.64))) : 0;
  const charge = windowed(t, 1.15, 1.5, 1.54, 1.68);
  const squash = 0.085 * charge + 0.108 * rebound(age);
  const x = 375 + 43 * smooth((t - 1.12) / 1.28);
  fill(ctx, '#f6c493');
  ellipse(ctx, 409, 206, 254, 168, '#ffe4b7', '#b76278', 3);
  ellipse(ctx, 409, 206, 242, 157, null, '#ce957f', 1.5);
  stipple(ctx, '#c68081', 0, 0, W, H, 10, (u, v) =>
    (Math.hypot((u - 402) / 1.8, v - 216) - 133) / 115);
  path(ctx, 'M 0 383 Q 177 341 303 373 Q 538 407 768 353 V 432 H 0 Z', '#d68086');
  path(ctx, 'M 0 395 Q 189 365 301 383 Q 529 416 768 368', null, '#f3c395', 2.3);
  ellipse(ctx, x, floor + 4, 103 - lift * 0.61, 8, '#bc697c');
  const idx = jump ? 3 : t < 1.12 ? 0 : t < land ? 2 : 4;
  drawCel(ctx, cels[idx], x, floor - lift, 0.59, { sy: 1 - squash, sx: 1 + squash * 0.64 });
  springMarks(ctx, x, floor, age - 0.045, '#fff4cc');
  const a = t - 1.64;
  if (a >= 0 && a <= 0.51) withState(ctx, () => {
    ctx.globalAlpha = 1 - smooth(a / 0.51);
    path(ctx, 'M 210 313 Q 253 254 293 254 Q 255 276 229 319 Z', '#b85c7b');
    path(ctx, 'M 244 336 Q 261 301 285 294 Q 273 318 258 336 Z', '#f2aa94');
  });
}

function parallaxCamera(t) {
  return -77 + 154 * smooth((t - 0.35) / 3.95);
}

function ribbonPoint(t, offset) {
  const a = t * 1.81 + offset;
  return { x: Math.cos(a) * 209, y: 217 + Math.sin(a + 0.6) * 47, depth: Math.sin(a) };
}

function ribbonPass(ctx, t, near) {
  const points = Array.from({ length: 31 }, (_, i) => ribbonPoint(t, -i * 0.062));
  for (let i = points.length - 2; i >= 0; i--) {
    const p = points[i];
    const q = points[i + 1];
    if ((p.depth > 0) !== near) continue;
    const x = p.x - parallaxCamera(t) * (0.76 + 0.33 * p.depth);
    const xx = q.x - parallaxCamera(t) * (0.76 + 0.33 * q.depth);
    const alpha = Math.pow(1 - i / 31, 1.3);
    const width = (near ? 12 : 7.5) * (0.2 + 0.8 * alpha);
    withState(ctx, () => {
      ctx.globalAlpha = alpha * (near ? 0.95 : 0.74);
      line(ctx, [[384 + x, p.y], [384 + xx, q.y]], near ? '#ffd69e' : '#a9d9d4', width);
      line(ctx, [[384 + x, p.y - 2], [384 + xx, q.y - 2]], near ? '#fff0bd' : '#d7fbe9', width * 0.29);
    });
    if (i === 0) star(ctx, 384 + x, p.y, near ? 27 : 19, CREAM, t * 0.29);
  }
}

export function parallaxTrail(ctx, t, cels) {
  const camera = parallaxCamera(t);
  wash(ctx, ['#322c53', '#54547d', '#a27489'], 0, 0, 620, H);
  const sun = 523 - camera * 0.18;
  ellipse(ctx, sun, 144, 75, 75, '#d49f9b', '#ebb9aa', 2);
  halo(ctx, sun, 144, 120, '#e2a48e55');
  fill(ctx, '#55577a', 0, 322, W, 110);
  const stageX = 384 - camera * 0.76;
  ellipse(ctx, stageX, 380, 223, 29, '#676088', '#ad8a9e', 2);
  ellipse(ctx, stageX, 379, 194, 23, null, '#8d779c', 1.4);
  for (let i = 0; i < 8; i++) {
    const x = -21 + i * 112 - camera * 0.31;
    const h = 134 + (i % 3) * 31;
    line(ctx, [[x - 31, 322], [x - 31, h], [x + 4, h - 30], [x + 28, h], [x + 28, 322]],
      '#ad95a7', 1.6, false, '#595980');
  }
  ribbonPass(ctx, t, false);
  drawCel(ctx, cels[t < 1.46 ? 0 : t < 3.16 ? 1 : 4], stageX, 381, 0.64);
  ribbonPass(ctx, t, true);
  for (const side of [-1, 1]) {
    const x = 384 + side * 343 - camera * 1.24;
    line(ctx, [[x - 13, H], [x - 13, 74], [x + 14, 74], [x + 14, H]], '#b890a7', 3, true, '#71628c');
    star(ctx, x, 74, 43, '#deabac', 0.17);
  }
}
