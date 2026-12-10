import { text } from './jizura.mjs';
import { W, H, PAPER, TAU, clamp, mix, smooth, isolate, fill, wash, poly, oval, sparkle,
  dots, actor, scratch, reset, clipBox, line } from './stage.mjs';

export function prepareCombinations(engine) {
  return {
    spring: engine.timeline([
      { at: 0, items: [] },
      { at: 2.40, enter: 'dropMask', inDur: 0.31, items: [
        text('ぴょん', 'dela', 555, 128, 56, '#8f476d', { rot: -12, track: 0.03 }),
      ] },
    ]),
  };
}

export function springPunctuation(ctx, t, cels, { engine, combos, layer }) {
  const age = t - 2.40;
  const airborne = t >= 1.58 && age < 0;
  const lift = airborne ? 63 * Math.sin(Math.PI * clamp((t - 1.58) / 0.82)) : 0;
  const load = 0.085 * smooth((t - 1.01) / 0.43) * smooth((1.63 - t) / 0.19);
  const rebound = age < 0 ? 0 : 0.104 * Math.exp(-8 * age) * Math.cos(22 * age);
  fill(ctx, '#f9c48a');
  dots(ctx, '#c57880', 9, (x, y) => clamp((Math.hypot((x - 365) / 1.55, y - 195) - 125) / 110) * 0.77);
  oval(ctx, 384, 210, 271, 167, '#ffe2b1', '#bb6781', 3);
  poly(ctx, [[0, 374], [169, 359], [407, 402], [768, 351], [768, 432], [0, 432]], '#d6818d');
  line(ctx, 0, 384, 246, 369, '#f9c08d', 2);
  if (age >= 0 && age < 0.85) {
    const u = smooth(age / 0.85);
    isolate(ctx, () => {
      ctx.globalAlpha = 1 - u;
      oval(ctx, 345, 382, 68 + 143 * u, 5 + 8 * u, null, '#ffefbe', 2.5);
      sparkle(ctx, 231 - 41 * u, 322 - 23 * u, 13 * (1 - u), '#ef997e');
      sparkle(ctx, 482 + 41 * u, 306 - 19 * u, 17 * (1 - u), '#a95476');
    });
  }
  const x = 329 + 27 * smooth((t - 1.23) / 1.17);
  oval(ctx, x, 381, 91 - 0.49 * lift, 10, '#bb6d85');
  actor(ctx, cels, airborne ? 3 : age < 0 ? 0 : 4, x, 380 - lift, 0.61,
    { sx: 1 + (load + rebound) * 0.65, sy: 1 - load - rebound });
  if (age > 0) {
    const u = smooth(age / 0.54);
    const cx = 570;
    const cy = 128;
    oval(ctx, cx - 15, cy, 102 + 5 * (1 - u), 54 + 8 * (1 - u), PAPER, '#9a5777', 2.4);
    poly(ctx, [[cx - 47, cy + 46], [cx - 83, cy + 65], [cx - 69, cy + 40]], PAPER, '#9a5777', 2.4, false);
  }
  engine.frame(reset(layer), combos.spring, t);
  ctx.drawImage(layer, 0, 0);
}

// Perspective card viewed with a pinhole camera. Narrow source strips give
// a practical Canvas approximation of the projective texture on the plane.
function projectCard(ctx, card, cameraX, centerX, yaw) {
  const f = 676;
  const cw = card.width;
  const ch = card.height;
  const width = 488;
  const height = 236;
  const mapped = (u, y) => {
    const x = (u - 0.5) * width;
    const z = 1080 + x * Math.sin(yaw);
    return [W / 2 + (centerX - cameraX + x * Math.cos(yaw)) * f / z, H / 2 + y * f / z];
  };
  for (let i = 0; i < 40; i++) {
    const left = i / 40;
    const right = (i + 1) / 40;
    const a = mapped(left, -height / 2 - 95);
    const b = mapped(right, -height / 2 - 95);
    const c = mapped(left, height / 2 - 95);
    const sw = cw / 40;
    const ax = (b[0] - a[0]) / sw;
    const ay = (b[1] - a[1]) / sw;
    const cy = (c[1] - a[1]) / ch;
    isolate(ctx, () => {
      ctx.transform(ax, ay, 0, cy, a[0], a[1]);
      const valid = Math.min(sw + 0.4, cw - left * cw);
      ctx.drawImage(card, left * cw, 0, valid, ch, 0, 0, valid, ch);
    });
  }
}

const sign = scratch(460, 222);

export function typeOnStage(ctx, t, cels, { engine }) {
  const travel = mix(-104, 113, smooth((t - 0.20) / 4.30));
  wash(ctx, '#222a46', '#626189', 0, H, 455);
  oval(ctx, 502 - 0.30 * travel, 102, 67, 67, '#cda193', '#edd3a6', 2);
  const heights = [223, 189, 201, 155, 223, 149, 205, 173, 203, 164];
  heights.forEach((h, i) => {
    const x = 66 * i - 0.37 * travel;
    poly(ctx, [[x, 330], [x, h], [x + 26, h - 17], [x + 48, h], [x + 48, 330]],
      '#535776', '#8a7c99', 1.1);
  });
  fill(ctx, '#414961', 0, 330, W, H - 330);
  const target = 274 - 0.72 * travel;
  oval(ctx, target, 380, 173, 27, '#65617f', '#ad879c', 2);
  oval(ctx, target, 381, 147, 19, null, '#8f7c98', 1.2);
  const sc = reset(sign);
  fill(sc, '#28334d', 0, 0, sign.width, sign.height);
  fill(sc, '#46637a', 10, 10, 440, 202);
  poly(sc, [[22, 22], [438, 22], [438, 200], [22, 200]], null, '#c697a3', 2);
  for (const y of [43, 179]) line(sc, 38, y, 422, y, '#9c889f', 1.4);
  engine.type(sc, text('星のステージ', 'dela', 230, 108, 62, '#ffe2b3', { sx: 0.94 }));
  engine.type(sc, text('STAGE OF STARS', 'barlow', 230, 159, 25, '#e8b8b7', { track: 0.15 }));
  projectCard(ctx, sign, travel, 214, -0.49 + 0.28 * smooth(t / 4.8));
  actor(ctx, cels, t < 1.58 ? 0 : t < 3.05 ? 1 : 4, target, 379, 0.62);
  for (const worldX of [94, 723]) {
    const x = worldX - 1.39 * travel;
    fill(ctx, '#705e81', x - 10, 77, 20, 355);
    line(ctx, x - 11, 77, x - 11, 432, '#c394a5', 2);
    line(ctx, x + 11, 77, x + 11, 432, '#c394a5', 2);
    sparkle(ctx, x, 74, 27, '#e5b3a8');
  }
}
