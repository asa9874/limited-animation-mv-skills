import { createCanvas } from '@napi-rs/canvas';
import { WIDTH as W, HEIGHT as H } from './jizura.mjs';

export { W, H };
export const PAPER = '#fff0d8';
export const INK = '#282437';
export const TAU = Math.PI * 2;
export const clamp = (u) => Math.max(0, Math.min(1, u));
export const mix = (a, b, u) => a + (b - a) * u;
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

export function isolate(ctx, fn) {
  ctx.save();
  try { fn(); } finally { ctx.restore(); }
}

export function fill(ctx, color, x = 0, y = 0, w = W, h = H) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function wash(ctx, top, bottom, x = 0, y = H, end = W / 3) {
  const g = ctx.createLinearGradient(0, 0, end, y);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  fill(ctx, g, x);
}

export function poly(ctx, points, color, stroke, width = 1, closed = true) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  if (closed) ctx.closePath();
  if (color) { ctx.fillStyle = color; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

export function oval(ctx, x, y, rx, ry, color, stroke, width = 1) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (color) { ctx.fillStyle = color; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

export function sparkle(ctx, x, y, size, color) {
  if (size <= 0) return;
  poly(ctx, [[x, y - size], [x + size * 0.2, y - size * 0.18], [x + size * 0.66, y],
    [x + size * 0.2, y + size * 0.18], [x, y + size], [x - size * 0.2, y + size * 0.18],
    [x - size * 0.66, y], [x - size * 0.2, y - size * 0.18]], color);
}

export function dots(ctx, color, step, density) {
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      const r = clamp(density(x, y)) * step * 0.32;
      if (r > 0.5) oval(ctx, x, y, r, r, color);
    }
  }
}

export function actor(ctx, cels, i, x, y, scale, options = {}) {
  isolate(ctx, () => {
    ctx.translate(x, y);
    ctx.rotate(options.rotate || 0);
    ctx.scale(scale * (options.sx || 1), scale * (options.sy || 1));
    ctx.drawImage(cels[i], -270, -520);
  });
}

export function scratch(w = W, h = H) {
  return createCanvas(w, h);
}

export function reset(surface) {
  const ctx = surface.getContext('2d');
  ctx.clearRect(0, 0, surface.width, surface.height);
  return ctx;
}

export function clipBox(ctx, x, y, w, h) {
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
}

export function line(ctx, x0, y0, x1, y1, color, width = 1) {
  poly(ctx, [[x0, y0], [x1, y1]], null, color, width, false);
}
