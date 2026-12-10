import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { makeLayers, clear, fill } from './canvas.mjs';
import { decor, iris, loadJizura } from './jizura.mjs';

const checkout = process.argv[2];
if (!checkout) throw new Error('Pass the path to the pinned JIZURA checkout.');
const j = await loadJizura(resolve(checkout));
const { previous, incoming, output } = makeLayers('previous', 'incoming', 'output');
const colors = { bg: '#7799aa', fg: '#fff2ca', ink: '#222233', sub: '#ffcd91', accent: '#ffcc99' };
fill(clear(previous), colors.bg);
fill(clear(incoming), '#ffc926');
const oldPixel = [119, 153, 170, 255];
const newPixel = [255, 201, 38, 255];

let ctx = clear(output);
const pixel = (x, y) => [...ctx.getImageData(x, y, 1, 1).data];
for (const [p, center, corner] of [
  [0, oldPixel, oldPixel],
  [0.5, newPixel, oldPixel],
  [1, newPixel, newPixel],
]) {
  ctx = clear(output);
  iris(j, ctx, previous, incoming, p, 0.52, 0.44, colors);
  assert.deepEqual(pixel(384, 216), center, 'iris center at progress ' + p);
  assert.deepEqual(pixel(6, 6), corner, 'iris corner at progress ' + p);
}

const bounds = { x0: 268, x1: 501, y0: 86, y1: 305 };
const design = { seed: 74, n: 0, r: 0.227, right: true, big: true, accent: true, corner: true };
for (const key of ['speedCorner', 'triangleSpin']) {
  ctx = clear(output);
  decor(j, ctx, key, 0.33, 0, bounds, colors, design);
  assert.equal(pixel(384, 200)[3], 0, key + ' leaves the protected center open');
  const data = output.data();
  assert.ok(data.some((channel, i) => i % 4 === 3 && channel > 0), key + ' draws graphic pixels without text');
}
console.log('Verified JIZURA focus, geometry and matte coverage at both endpoints and the iris midpoint.');
