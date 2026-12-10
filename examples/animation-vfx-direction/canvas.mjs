import { createCanvas, Path2D } from '@napi-rs/canvas';

export const W = 768;
export const H = 432;
export const TAU = Math.PI * 2;
export const clamp = (x) => Math.max(0, Math.min(1, x));
export const mix = (a, b, u) => a + (b - a) * u;
export const smooth = (x) => {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
};
export const release = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const windowed = (t, start, on, off, end) =>
  smooth((t - start) / (on - start)) * smooth((end - t) / (end - off));

export function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function withState(ctx, draw) {
  ctx.save();
  try { draw(); } finally { ctx.restore(); }
}

export function fill(ctx, color, x = 0, y = 0, w = W, h = H) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function wash(ctx, colors, x = 0, y = 0, x1 = 0, y1 = H) {
  const gradient = ctx.createLinearGradient(x, y, x1, y1);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  fill(ctx, gradient);
}

export function ellipse(ctx, x, y, rx, ry, color, edge, width = 1) {
  if (rx <= 0 || ry <= 0) return;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

export function line(ctx, points, color, width = 1, closed = false, inside) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  if (closed) ctx.closePath();
  if (inside) {
    ctx.fillStyle = inside;
    ctx.fill();
  }
  if (color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function path(ctx, data, fillColor, strokeColor, width = 1) {
  const shape = new Path2D(data);
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill(shape);
  }
  if (strokeColor) {
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = strokeColor;
    ctx.stroke(shape);
  }
}

export function star(ctx, x, y, radius, color, rotation = 0, inner = 0.2) {
  if (radius <= 0) return;
  const points = Array.from({ length: 8 }, (_, i) => {
    const a = rotation + i * TAU / 8;
    const r = radius * (i % 2 ? inner : 1);
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
  line(ctx, points, null, 1, true, color);
}

export function halo(ctx, x, y, radius, color) {
  if (radius <= 0) return;
  const paint = ctx.createRadialGradient(x, y, 0, x, y, radius);
  paint.addColorStop(0, color);
  paint.addColorStop(1, '#00000000');
  fill(ctx, paint, x - radius, y - radius, radius * 2, radius * 2);
}

export function stipple(ctx, color, x0, y0, x1, y1, pitch, density) {
  for (let y = y0; y <= y1; y += pitch) {
    for (let x = x0; x <= x1; x += pitch) {
      const r = pitch * 0.33 * clamp(density(x, y));
      if (r > 0.42) ellipse(ctx, x, y, r, r, color);
    }
  }
}

export function makeLayers(...names) {
  return Object.fromEntries(names.map((name) => [name, createCanvas(W, H)]));
}

export function clear(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  return ctx;
}

export function drawCel(ctx, image, x, floor, scale, options = {}) {
  const { alpha = 1, sx = 1, sy = 1, angle = 0 } = options;
  withState(ctx, () => {
    ctx.globalAlpha *= alpha;
    ctx.translate(x, floor);
    ctx.rotate(angle);
    ctx.scale(sx * scale, sy * scale);
    ctx.drawImage(image, -270, -520);
  });
}

export function silhouette(image, color, layer) {
  const ctx = layer.getContext('2d');
  ctx.clearRect(0, 0, layer.width, layer.height);
  withState(ctx, () => {
    ctx.drawImage(image, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, layer.width, layer.height);
  });
  return layer;
}

// Piecewise scale around one center gives refraction within the ring only.
// Every annulus reads the same clean plate, so adjacent bands cannot feed back.
export function refractRing(ctx, plate, x, y, radius, extent, amplitude) {
  const count = 12;
  const lo = Math.max(0, radius - extent);
  const hi = radius + extent;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const inner = mix(lo, hi, i / count);
    const outer = mix(lo, hi, (i + 1) / count) + 0.45;
    const shift = amplitude * Math.sin(TAU * u) * Math.sin(Math.PI * u);
    const scale = 1 + shift / Math.max(45, (inner + outer) / 2);
    withState(ctx, () => {
      ctx.beginPath();
      ctx.arc(x, y, outer, 0, TAU);
      if (inner > 0) {
        ctx.moveTo(x + inner, y);
        ctx.arc(x, y, inner, 0, TAU, true);
      }
      ctx.clip();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.drawImage(plate, -x, -y);
    });
  }
}
