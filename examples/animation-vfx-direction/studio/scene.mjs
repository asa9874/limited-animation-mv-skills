import { Application, Assets, Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { AdvancedBloomFilter } from 'pixi-filters/advanced-bloom';
import { gsap } from 'gsap';
import { ribbonShader } from './shaders.mjs';

export const W = 960;
export const H = 540;
const clamp = (x) => Math.min(1, Math.max(0, x));
const out = (x) => 1 - (1 - clamp(x)) ** 3;
const smooth = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const pulse = (age, attack, end) => smooth(age / attack) * (1 - smooth((age - attack) / (end - attack)));
const keyed = (age, exposure) => exposure.findIndex((time) => age < time);
const assetNames = ['/asset/day-arcade.png', '/asset/dusk-terrace.png', '/asset/drawn-fx-atlas.png'];
const poses = ['wink', 'heart', 'cheek', 'hop', 'peace'];

// Nonuniform source crops stay on the original RGBA atlas. The hero arcs
// share a screen anchor but keep their drawn proportions and different holds.
const cells = [
  [58, 171, 204, 178], [352, 71, 204, 343], [623, 119, 310, 279], [966, 148, 267, 234],
  [63, 528, 170, 201], [303, 550, 287, 185], [593, 506, 356, 251], [966, 514, 273, 235],
  [51, 912, 233, 209], [350, 891, 231, 236], [648, 874, 259, 276], [966, 875, 264, 269],
];

function drawStar(g, x, y, radius, color, opacity = 1) {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const r = i % 2 ? radius * .21 : radius;
    pts.push(x + Math.cos(a) * r * .78, y + Math.sin(a) * r);
  }
  g.poly(pts).fill({ color, alpha: opacity });
}

function sprite(parent, texture, x, y, width, anchorX = .5, anchorY = .5) {
  const image = new Sprite(texture);
  image.anchor.set(anchorX, anchorY);
  image.position.set(x, y);
  if (width) image.scale.set(width / texture.width);
  parent.addChild(image);
  return image;
}

function stamp(image, texture, x, y, width, alpha, rotation = 0) {
  image.texture = texture;
  image.position.set(x, y);
  image.rotation = rotation;
  image.scale.set(width / texture.width);
  image.alpha = clamp(alpha);
  image.visible = image.alpha > .002;
}

function paintLamp() {
  const canvas = document.createElement('canvas');
  canvas.width = 448; canvas.height = 320;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(1, .56);
  const g = ctx.createRadialGradient(223, 245, 8, 223, 245, 233);
  g.addColorStop(0, '#ffd49ac2'); g.addColorStop(.25, '#ffb78b79'); g.addColorStop(.67, '#ffc79717');
  g.addColorStop(1, '#ffc79700');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 448, 572);
  ctx.restore();
  return Texture.from(canvas);
}

function clock(night) {
  const move = { x: night ? 445 : 469, lift: 0, squash: 0, arc: 0, shade: 0, leak: 0 };
  const tl = gsap.timeline({ paused: true });
  tl.to(move, { x: night ? 501 : 488, duration: 2.62, ease: 'sine.inOut' }, 0);
  tl.to(move, { x: night ? 445 : 469, duration: .92, ease: 'sine.inOut' }, 2.92);
  if (!night) {
    tl.to(move, { squash: .077, duration: .26, ease: 'sine.in' }, 1.30);
    tl.to(move, { lift: 62, squash: -.021, duration: .35, ease: 'power2.out' }, 1.56);
    tl.to(move, { lift: 0, squash: 0, duration: .39, ease: 'power2.in' }, 1.91);
    tl.to(move, { squash: .105, duration: .065, ease: 'power2.out' }, 2.30);
    tl.to(move, { squash: -.031, duration: .12, ease: 'sine.inOut' }, 2.365);
    tl.to(move, { squash: 0, duration: .24, ease: 'sine.out' }, 2.485);
    tl.to(move, { arc: 1, duration: .61, ease: 'sine.out' }, 2.18);
    tl.to(move, { leak: .65, duration: .29, ease: 'sine.inOut' }, 2.17);
    tl.to(move, { leak: 0, duration: .84, ease: 'sine.out' }, 2.46);
  } else {
    tl.to(move, { arc: 1, duration: 1.38, ease: 'sine.inOut' }, 1.29);
    tl.to(move, { shade: 1, duration: .76, ease: 'sine.inOut' }, 1.64);
    tl.to(move, { shade: 0, duration: .84, ease: 'sine.out' }, 2.58);
    tl.to(move, { leak: .56, duration: 1.1, ease: 'sine.inOut' }, 1.55);
    tl.to(move, { leak: 0, duration: .92, ease: 'sine.out' }, 2.65);
  }
  return { tl, move };
}

function seeded(seed) {
  let value = seed;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function decorateWithJizura(surface, age, night) {
  const ctx = surface.getContext('2d');
  ctx.clearRect(0, 0, surface.width, surface.height);
  if (age < 0 || age >= .79) return;
  const sc = night ? { bg: '#25243d', fg: '#ffe4e1', accent: '#9cd9f7', accent2: '#efacd6' } :
    { bg: '#f5daae', fg: '#fff8de', accent: '#df7f8c', accent2: '#ffdb9d' };
  ctx.save();
  try {
    globalThis.J.FXE.starGlint.draw(ctx, { t: night ? 3.46 : 6.05, amp: .77 }, age / .79,
      { cw: surface.width, ch: surface.height, sc });
  } finally {
    ctx.restore();
  }
}

export async function createStudy({ shot, width }) {
  if (!globalThis.J?.FXE?.starGlint) throw new Error('Pinned JIZURA starGlint entry did not load.');
  const night = shot === 'afterglow';
  const app = new Application();
  await app.init({
    preference: 'webgl', width: W, height: H, resolution: width / W, autoDensity: true,
    antialias: true, autoStart: false, preserveDrawingBuffer: true, backgroundColor: 0x26243d,
  });
  document.body.appendChild(app.canvas);
  const gl = app.renderer.gl;
  if (!gl) throw new Error('This sample requires WebGL.');
  const [dayPlate, duskPlate, sheet, ...cels] = await Assets.load(
    [...assetNames, ...poses.map((key, i) => '/cel/pose-0' + (i + 1) + '-' + key + '.png')],
  ).then((loaded) => [...assetNames, ...poses.map((key, i) => '/cel/pose-0' + (i + 1) + '-' + key + '.png')]
    .map((url) => loaded[url]));
  const sprites = cells.map(([x, y, w, h]) => new Texture({ source: sheet.source, frame: new Rectangle(x, y, w, h) }));
  const [stage, rear, sourceGlow, performer, front, optics] = Array.from({ length: 6 }, () => new Container());
  app.stage.addChild(stage, rear, sourceGlow, performer, front, optics);
  sprite(stage, night ? duskPlate : dayPlate, W / 2, H / 2, W * 1.013);
  const shadow = new Graphics();
  stage.addChild(shadow);
  const lamp = sprite(optics, paintLamp(), night ? 562 : 600, night ? 253 : 365, night ? 390 : 350);
  lamp.blendMode = night ? 'add' : 'screen';
  const actor = sprite(performer, cels[0], 477, 464, 328, 270 / 544, 520 / 544);
  actor.tint = night ? 0xf0e5fa : 0xfff7ed;

  const baselineBack = new Graphics();
  const baselineFront = new Graphics();
  rear.addChild(baselineBack); front.addChild(baselineFront);
  const rearArc = sprite(rear, sprites[6], 0, 0, 100);
  const frontArc = sprite(front, sprites[5], 0, 0, 100);
  const accent = sprite(front, sprites[0], 0, 0, 60);
  const glint = sprite(rear, sprites[10], 0, 0, 50);
  const coreGlow = sprite(sourceGlow, sprites[10], 0, 0, 50);
  coreGlow.blendMode = 'add';
  // This filter never sees the cel or diffuse plate.
  sourceGlow.filters = [new AdvancedBloomFilter({ threshold: .28, bloomScale: .66, brightness: 1.02, blur: 6, quality: 4 })];
  const { filter, uniforms } = ribbonShader();
  rearArc.filters = [filter];
  const film = document.createElement('canvas');
  film.width = 240; film.height = 140;
  const glints = sprite(front, Texture.from(film), 665, 235, 202);
  const emitter = seeded(night ? 303 : 93);
  const flecks = Array.from({ length: 24 }, (_, i) => ({
    sprite: sprite(i % 4 ? rear : front, sprites[8 + i % 2], 0, 0, 10),
    heading: emitter() * Math.PI * 2, size: 6 + emitter() * 15,
    speed: 90 + emitter() * 165, delay: emitter() * .24, spread: emitter() - .5,
  }));
  const { tl, move } = clock(night);
  gsap.ticker.sleep();
  const finalMask = new Graphics();
  finalMask.roundRect(62, 68, 840, 394, 76).fill(0xffffff);
  app.stage.addChild(finalMask);
  // Only localized optical energy is masked. The cel and full scenic plate
  // are outside this mask and retain their source framing and linework.
  optics.mask = finalMask;

  function frame(t, hybrid = true) {
    tl.seek(t, false);
    const target = move.x;
    const floor = night ? 477 : 474;
    actor.texture = cels[night ? (t < 1.12 || t >= 3.86 ? 2 : t < 2.22 ? 1 : t < 3.44 ? 0 : 4)
      : (t < .77 || t >= 3.86 ? 0 : t < 1.56 ? 1 : t < 2.3 ? 3 : t < 3.46 ? 4 : 2)];
    actor.position.set(target, floor - move.lift);
    actor.scale.set(.662 * (1 + .61 * move.squash), .662 * (1 - move.squash));
    shadow.clear().ellipse(target + 7, floor + 2, 100 - move.lift * .54, 12 - move.lift * .072)
      .fill({ color: night ? 0x221f3c : 0xa2777b, alpha: .26 - move.lift * .0015 })
      .ellipse(target + 2, floor + 1, 58 - move.lift * .32, 5).fill({ color: night ? 0x15172b : 0x8f6b68, alpha: .15 });
    const age = t - (night ? 1.34 : 2.27);
    const width = night ? 347 + 97 * move.arc : 134 + 255 * out(age / .52);
    const opacity = night ? pulse(age, .52, 1.63) : pulse(age, .14, .75);
    const arcX = target + (night ? -20 + move.arc * 83 : 61 - 26 * move.arc);
    const arcY = night ? 284 - move.arc * 13 : 391 - 45 * move.arc;
    const frontX = target + (night ? 175 - move.arc * 42 : 118 + move.arc * 20);
    const frontY = night ? 382 + move.arc * 19 : 407 - move.arc * 21;
    const ix = keyed(age, night ? [.20, .41, 1.12, 1.68] : [.08, .18, .34, .78]);
    const glintAge = t - (night ? 2.46 : 2.32);
    const sparkKey = keyed(glintAge, [.062, .165, .29, .47]);
    const cueAlpha = pulse(glintAge, .08, .58);
    const flashX = target + (night ? 122 : 161);
    const flashY = night ? 233 : 188;

    baselineBack.clear(); baselineFront.clear();
    if (!hybrid && opacity > .003) {
      baselineBack.moveTo(arcX - width / 2, arcY + 22)
        .bezierCurveTo(arcX - width * .37, arcY - 59, arcX + width * .31, arcY - 78, arcX + width / 2, arcY - 36)
        .stroke({ color: night ? 0xc4c8ef : 0xea899f, width: 6, alpha: opacity });
      baselineFront.moveTo(frontX - width * .38, frontY - 10)
        .bezierCurveTo(frontX - width * .16, frontY + 31, frontX + width * .22, frontY + 22, frontX + width * .39, frontY - 36)
        .stroke({ color: night ? 0xe6c2eb : 0xf4adb9, width: 4, alpha: opacity * .86 });
    }
    if (!hybrid && cueAlpha > .003) drawStar(baselineFront, flashX, flashY, 33, night ? 0xe8eff8 : 0xffdf9a, cueAlpha);

    stamp(rearArc, sprites[4 + (night && ix === 1 ? 2 : Math.max(0, ix))], arcX, arcY,
      width, hybrid && ix >= 0 ? opacity * (night ? .96 : .95) : 0, night ? -.23 : -.18);
    stamp(frontArc, sprites[night ? 5 : 4 + Math.max(0, ix)], frontX, frontY,
      width * (night ? .65 : .57), hybrid && ix >= 0 ? opacity * (night ? .68 : .83) : 0, night ? -.094 : -.235);
    uniforms.uPhase = t * 2.6;
    uniforms.uSpectral = night ? .86 : .24;
    uniforms.uUndulate = night ? 2.7 : 1.45;
    const accentTexture = sprites[Math.max(0, sparkKey)];
    stamp(accent, accentTexture, flashX, flashY, 48 + 32 * out(glintAge / .15),
      hybrid && glintAge >= 0 && sparkKey >= 0 ? cueAlpha : 0, night ? .18 : -.12);
    stamp(glint, sprites[night ? 10 : 11], target - 130, night ? 249 : 285, night ? 67 : 51,
      hybrid ? pulse(glintAge + .1, .12, .77) * .92 : 0, -.25);
    stamp(coreGlow, sprites[10], target - 129, 248, 44 + 24 * move.shade,
      hybrid && night ? pulse(glintAge + .1, .11, .78) * .36 : 0);
    lamp.alpha = hybrid ? move.leak * (night ? .25 : .29) : 0;
    decorateWithJizura(film, glintAge - .10, night);
    glints.texture.source.update();
    glints.position.set(target + (night ? 184 : 224), night ? 228 : 193);
    glints.alpha = hybrid ? (night ? .46 : .55) : 0;

    for (const [i, p] of flecks.entries()) {
      const u = age - p.delay;
      const drift = night ? t * .86 : t * 1.44;
      const e = out(u / .72);
      const x = target + Math.cos(p.heading) * (62 + p.speed * e) + 14 * p.spread * drift;
      const y = (night ? 326 : 360) + Math.sin(p.heading) * (42 + e * p.speed * .57) + 63 * e * e;
      const a = pulse(u, .125 + .04 * (i % 3), night ? 1.77 : 1.22) * (i % 3 ? .75 : .93);
      stamp(p.sprite, sprites[8 + i % 2], x, y, p.size + e * 5, hybrid ? a : 0, i * 1.1 + drift);
      if (!hybrid && a > .02) baselineBack.circle(x, y, p.size * .12).fill({ color: night ? 0xd2cdf1 : 0xf3bd8c, alpha: a });
    }
    app.render();
  }
  return { frame, backend: gl.getParameter(gl.VERSION), canvas: app.canvas };
}
