import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { loadImage } from '@napi-rs/canvas';
import { openJizura, text } from './jizura.mjs';
import { prepareLyrics } from './lyric-studies.mjs';
import { scratch, reset } from './stage.mjs';

const [checkout, fonts] = process.argv.slice(2);
if (!checkout || !fonts) throw new Error('Pass the pinned JIZURA checkout and fonts directory.');
const engine = await openJizura(resolve(checkout), resolve(fonts));
const plans = prepareLyrics(engine);
const { j } = engine;
assert.deepEqual(Array.from(plans.kinetic.cuts, (cut) => cut.start), [0, 1.6, 3.2]);

const vertical = j.layoutText(text('夜、\nA。', 'mincho', 100, 100, 36, '#ffffff', { vertical: true }));
assert.ok(vertical[0].x > vertical[2].x, 'Japanese columns go right to left');
assert.ok(vertical[1].vx > 0 && vertical[1].vy < 0, 'Japanese punctuation follows the vertical offset');
assert.equal(vertical[2].r90, true, 'Latin A uses a rotated vertical glyph');
for (const [sample, font] of [['光', 'dela'], ['별빛', 'hangul'], ['TUNE', 'barlow']]) {
  assert.ok(j.measure(text(sample, font, 0, 0, 36, '#ffffff')).w > 0);
}

const surface = scratch();
function shot(plan, time, layer) {
  engine.frame(reset(surface), plan, time, layer);
  return Buffer.from(surface.data());
}
assert.notDeepEqual(shot(plans.kinetic, 0.16), shot(plans.kinetic, 0.64), 'masked character stagger changes pixels');
assert.notDeepEqual(shot(plans.karaoke, 0.24), shot(plans.karaoke, 1.40), 'native karaoke changes the paint on held type');
assert.notDeepEqual(shot(plans.morph, 2.08), shot(plans.morph, 2.32), 'native glyph interpolation changes pixels in flight');
assert.notDeepEqual(shot(plans.disintegrate, 3.36), shot(plans.disintegrate, 4.44), 'native fragments move during the exit');
const orderCheck = shot(plans.morph, 2.32);
shot(plans.morph, 3.6);
assert.deepEqual(orderCheck, shot(plans.morph, 2.32), 'seeking returns the same morph frame');

const zip = Buffer.from(await (await j.exportPNGZip({
  plan: plans.collage, project: { ...j.defaultProject(), res: 432 },
  transparent: true, layers: true, every: 120,
})).arrayBuffer());
const exported = new Map();
// Upstream emits uncompressed local records. Read the two test PNGs directly.
for (let offset = 0; zip.readUInt32LE(offset) === 0x04034b50;) {
  assert.equal(zip.readUInt16LE(offset + 8), 0);
  const length = zip.readUInt32LE(offset + 18);
  const nameLength = zip.readUInt16LE(offset + 26);
  const payload = offset + 30 + nameLength + zip.readUInt16LE(offset + 28);
  const name = zip.toString('utf8', offset + 30, offset + 30 + nameLength);
  exported.set(name, await loadImage(zip.subarray(payload, payload + length)));
  offset = payload + length;
}
assert.deepEqual([...exported.keys()], ['back/jizura_00000.png', 'front/jizura_00000.png']);
for (const [name, image] of exported) {
  const ctx = reset(surface);
  ctx.drawImage(image, 0, 0);
  assert.equal(ctx.getImageData(0, 0, 1, 1).data[3], 0, name + ' has an empty corner');
  assert.ok(surface.data().some((v, i) => i % 4 === 3 && v > 0), name + ' contains ink');
}

const sampleRate = 24_000;
const pcm = new Float32Array(sampleRate * 12);
for (let beat = 0.30; beat < 12; beat += 0.60) {
  const offset = Math.round(beat * sampleRate);
  for (let i = 0; i < 700; i++) {
    pcm[offset + i] = Math.sin(i * (0.75 - i * 0.0006)) * Math.exp(-i / 121);
  }
}
const { bpm, beats } = j.trackBeatsFromPCM(pcm, sampleRate, 12);
assert.ok(Math.abs(bpm - 100) < 8, 'expected a 100 BPM synthetic beat grid, got ' + bpm);
assert.ok(Array.from(beats).filter((beat) => Math.abs((beat - 0.30) / 0.60 - Math.round((beat - 0.30) / 0.60)) < 0.15).length >= 12,
  'synthetic transients align with the returned beat times');
console.log('Verified LRC, three scripts, native stagger/clip, karaoke, morph, glyph pieces, two RGBA PNG export layers, and PCM beat tracking at ' + bpm + ' BPM.');
