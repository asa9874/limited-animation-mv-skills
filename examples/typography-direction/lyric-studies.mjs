import { text } from './jizura.mjs';
import { W, H, PAPER, INK, TAU, clamp, smooth, mix, isolate, fill, wash, poly, oval, sparkle,
  dots, actor, scratch, reset, clipBox, line } from './stage.mjs';

export function prepareLyrics(engine) {
  const { timeline, project, j } = engine;
  const lyrics = project('[00:00.00]はずむ\n[00:01.60]ひかる\n[00:03.20]とどく', [0, 0.8, 1.6, 2.4, 3.2, 4], 'ja');
  const kinetic = timeline(lyrics.lines.map((entry, i) => ({
    at: entry.start, enter: 'riseMask', inDur: 0.61,
    items: [text(entry.text, 'dela', 56, 180, i === 2 ? 94 : 99, INK, { align: 'left', track: 0.015, sx: 0.96 }),
      text(['BOUNCE', 'SHINE', 'REACH'][i], 'barlow', 66, 273, 36, '#b8526d', { align: 'left', track: 0.16, mi: 1 })],
    stagger: 0.15,
  })), { basePlan: lyrics, beats: lyrics.beats });

  const vertical = timeline([{
    at: 0, enter: 'slideL', inDur: 1.09,
    items: [text('夜風に、\n声をあずける。', 'mincho', 594, 77, 36, '#fff0d9',
      { vertical: true, align: 'left', lead: 1.57, track: 0.039,
        sample: (elapsed) => ({ y: 84 - 7 * j.E.inOutSine(elapsed / 1.50) }) })],
  }]);

  const karaoke = timeline([
    { at: 0, enter: 'cut', inDur: 0.36, treat: 'karaoke', treatP: { sp: 0.83, ol: false },
      items: [text('별빛을 따라', 'hangul', 384, 368, 42, '#f4ead9')] },
    { at: 2.40, enter: 'cut', inDur: 0.36, treat: 'karaoke', treatP: { sp: 0.84, ol: false },
      items: [text('너에게 닿아', 'hangul', 384, 368, 42, '#f4ead9')] },
  ], { lang: 'ko', colors: { bg: '#252640', accent: '#75e2d0', accent2: '#ffac86' } });

  j.register('bg', 'studyPaperWord', {
    name: 'Paper lettering behind actor',
    special: true,
    draw(env) {
      const t = env.lt;
      const word = text('ひらく', 'dela', 390 - 40 * smooth(t / 4.1), 204, 168, '#a44d73',
        { sx: 1.04, rot: -10, track: -0.02 });
      env.draw({ ...word, x: word.x - 7, y: word.y + 8, color: '#eb987f', stroke: 3, fill: false });
      env.draw(word);
    },
  }, 'typography-studies');
  const collage = timeline([
    { at: 0, items: [text('花が', 'mincho', 109, 336, 31, INK)] },
    { at: 1.81, enter: 'riseMask', inDur: 0.47, items: [text('花がひらく', 'mincho', 134, 336, 29, INK)] },
  ], { back: 'studyPaperWord' });

  const morph = timeline([
    { at: 0, items: [text('音の粒', 'mincho', 248, 221, 91, '#e9f4d4', { track: 0.065 })] },
    { at: 2.12, morph: { dur: 0.56 },
      items: [text('光の粒', 'mincho', 282, 190, 105, '#ffeea8', { track: 0.125 })] },
  ]);

  const disintegrate = timeline([
    { at: 0, enter: 'riseMask', inDur: 0.65, exit: 'drift', outDur: 1.35,
      items: [text('霧になる', 'mincho', 494, 211, 113, '#def4e1', { track: 0.045, sx: 0.90 })] },
  ]);

  const beats = [0, 0.6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2];
  const posterWords = ['TUNE\nIN', 'TURN\nUP', 'STEP\nOUT', 'SING\nON'];
  const posters = timeline(posterWords.map((word, i) => ({
    at: beats[i * 2], enter: 'dropMask', inDur: 0.30,
    items: [text(word, 'barlow', 223, 211, 111, '#fff0d8', { lead: 0.8, track: 0.035, rot: -8 })],
  })), { beats, lang: 'en' });
  return { kinetic, vertical, karaoke, collage, morph, disintegrate, posters };
}

export function kineticWords(ctx, t, cels, { engine, plans, layer }) {
  const i = engine.j.cutAt(plans.kinetic, t)?.index ?? 0;
  const age = t - i * 1.6;
  const cue = 1 - smooth(age / 0.62);
  const colors = [['#f9d298', '#f1a390', '#ffedc0'], ['#d5e4ab', '#94cbbb', '#fff1bb'], ['#ead2bd', '#cc9aba', '#ffedc0']][i];
  wash(ctx, colors[0], colors[1]);
  poly(ctx, [[0, 110], [768, 28], [768, 291], [0, 384]], colors[2]);
  line(ctx, 0, 108, W, 23, '#9f6177', 1.6);
  line(ctx, 0, 398, W, 304, '#9f6177', 1.1);
  dots(ctx, '#cf9a8a', 11, (x, y) => clamp((x - 520) / 175) * clamp((y - 260) / 110));
  oval(ctx, 546, 368, 89, 13, '#b98287');
  oval(ctx, 538, 221, 151 + 14 * cue, 132 + 7 * cue, null, '#ad717d', 2);
  actor(ctx, cels, [0, 1, 4][i], 547, 366 - 8 * cue, 0.63);
  sparkle(ctx, 668, 96, 20 + 15 * cue, '#ad647b');
  sparkle(ctx, 427, 302, 10, '#c9787b');
  engine.frame(reset(layer), plans.kinetic, t);
  ctx.drawImage(layer, 0, 0);
}

function nightWater(ctx, t) {
  wash(ctx, '#1f273e', '#5c5179', 0, H, 210);
  oval(ctx, 266, 119, 85, 85, '#dbbda5', '#f3d4ab', 2);
  poly(ctx, [[0, 233], [110, 171], [211, 221], [345, 165], [437, 228], [532, 184], [768, 239], [768, 432], [0, 432]], '#3d4460');
  fill(ctx, '#434663', 0, 276, W, 156);
  for (let i = 0; i < 11; i++) {
    const y = 282 + i * 14;
    const x = 276 + Math.sin(i * 2.6 + t) * (8 + i * 3);
    line(ctx, x - 24 - i * 8, y, x + 25 + i * 4, y, i % 2 ? '#74708b' : '#99869d', 1 + i * 0.08);
  }
  for (let i = 0; i < 16; i++) {
    const x = (71 + 127 * i) % 754;
    const y = 19 + (53 * i) % 160;
    sparkle(ctx, x, y, 1.6 + (i % 4), i % 3 ? '#b996a5' : '#fae0b7');
  }
}

export function verticalVerse(ctx, t, cels, { engine, plans, layer }) {
  nightWater(ctx, t);
  poly(ctx, [[492, 40], [700, 40], [700, 378], [492, 378]], '#403950', '#c39ea0', 1.4);
  line(ctx, 513, 44, 513, 374, '#7a627c');
  line(ctx, 679, 44, 679, 374, '#7a627c');
  oval(ctx, 281, 386, 104, 14, '#353550');
  actor(ctx, cels, t < 2.72 ? 2 : 1, 274, 381, 0.64);
  engine.frame(reset(layer), plans.vertical, t);
  ctx.drawImage(layer, 0, 0);
}

export function captionKaraoke(ctx, t, cels, { engine, plans, layer }) {
  wash(ctx, '#26314c', '#53567e');
  const shift = mix(-26, 24, smooth(t / 4.8));
  for (const x of [153, 384, 615]) {
    oval(ctx, x + shift, 165, 112, 123, '#454965', '#807d9a', 2);
    oval(ctx, x + shift, 165, 97, 107, '#3d4463', '#677f89', 1);
  }
  for (let i = 0; i < 13; i++) {
    const y = 32 + (29 * i) % 254;
    const x = 39 + (131 * i) % 687;
    sparkle(ctx, x, y, 2 + ((i + 2) % 5) * (0.5 + 0.4 * Math.sin(i + t)), '#d1b5a2');
  }
  oval(ctx, 389, 314, 106, 13, '#282d48');
  actor(ctx, cels, t < 2.4 ? 2 : 1, 389, 310, 0.565);
  fill(ctx, '#24243f', 139, 333, 490, 86);
  line(ctx, 139, 333, 629, 333, '#91829e', 1.3);
  engine.frame(reset(layer), plans.karaoke, t);
  ctx.drawImage(layer, 0, 0);
  engine.type(ctx, text(t < 2.4 ? 'FOLLOW THE STARLIGHT' : 'IT REACHES YOU', 'barlow', 384, 402, 22,
    '#d4c9d5', { track: 0.15 }));
}

export function maskCollage(ctx, t, cels, { engine, plans, layer }) {
  fill(ctx, '#fae9ce');
  isolate(ctx, () => {
    clipBox(ctx, 27, 23, 714, 386);
    wash(ctx, '#f6bb9d', '#f3c9cd');
    dots(ctx, '#ab6282', 8, (x, y) => clamp((y - 265) / 105) * clamp((360 - x) / 282) * 0.77);
    poly(ctx, [[0, 266], [W, 75], [W, 167], [0, 396]], '#f8dbac');
    line(ctx, 0, 274, W, 82, '#b25f78', 1.9);
    engine.frame(reset(layer), plans.collage, t, 'back');
    ctx.drawImage(layer, 0, 0);
    const x = mix(340, 496, smooth((t - 0.58) / 2.78));
    oval(ctx, x, 382, 99, 12, '#c8788a');
    actor(ctx, cels, t < 1.81 ? 2 : 4, x, 382, 0.65);
    poly(ctx, [[49, 310], [221, 309], [209, 359], [157, 360], [147, 373], [144, 359], [48, 360]],
      '#ffecd9', INK, 2.2);
    engine.frame(reset(layer), plans.collage, t, 'front');
    ctx.drawImage(layer, 0, 0);
    sparkle(ctx, 609, 75, 22, '#934e77');
    sparkle(ctx, 635, 102, 12, '#a96280');
  });
  poly(ctx, [[27, 23], [741, 23], [741, 409], [27, 409]], null, INK, 3);
}

export function glyphMorph(ctx, t, cels, { engine, plans, layer }) {
  const u = smooth((t - 2.12) / 0.56);
  wash(ctx, '#303c59', '#716180', 0, H, W);
  const x = mix(253, 288, u);
  oval(ctx, x, 213, 183, 107 + 25 * u, '#373f5b', '#a69cb4', 2);
  oval(ctx, x, 213, 170, 96 + 25 * u, null, '#746983', 1.1);
  poly(ctx, [[30, 0], [151, 0], [107, H], [52, H]], '#454763');
  poly(ctx, [[639, 0], [693, 0], [768, 305], [768, 393]], '#6b567b');
  for (let i = 0; i < 12; i++) {
    const phase = t * 0.54 + i * TAU / 12;
    sparkle(ctx, x + Math.cos(phase) * 197, 213 + Math.sin(phase) * (122 + 9 * u), 3 + i % 4,
      t > 2.38 ? '#fff0ad' : '#b1c7d2');
  }
  engine.frame(reset(layer), plans.morph, t);
  ctx.drawImage(layer, 0, 0);
  oval(ctx, 583, 387, 94, 12, '#514662');
  actor(ctx, cels, t < 2.40 ? 2 : 1, 580, 385, 0.65);
}

export function glyphBreakup(ctx, t, cels, { engine, plans, layer }) {
  wash(ctx, '#244455', '#627482');
  poly(ctx, [[0, 315], [768, 122], [768, 207], [0, 393]], '#597d83');
  poly(ctx, [[0, 399], [768, 225], [768, 298], [218, 432], [0, 432]], '#435f72');
  oval(ctx, 521, 182, 198, 97, null, '#9eb1ad', 2);
  oval(ctx, 521, 182, 186, 86, null, '#859b9d', 1);
  oval(ctx, 188, 367, 89, 12, '#3d5d6f');
  for (let i = 0; i < 18; i++) {
    const x = (709 + i * 89 + t * (9 + i * 3)) % 770;
    const y = 29 + (27 * i) % 363 + 7 * Math.sin(t + i);
    oval(ctx, x, y, 1.4 + i % 4 * 0.4, 1.1 + i % 3 * 0.4, '#88afaa');
  }
  engine.frame(reset(layer), plans.disintegrate, t);
  ctx.drawImage(layer, 0, 0);
  actor(ctx, cels, t < 3.46 ? 1 : 2, 187, 367, 0.60);
}

export function beatPosters(ctx, t, cels, { engine, plans, layer }) {
  const i = Math.min(3, Math.floor(t / 1.2));
  const offBeat = t - Math.floor(t / 0.6) * 0.6;
  const pulse = 1 - smooth(offBeat / 0.38);
  const palette = [
    ['#886692', '#533959', '#eea58a'], ['#479792', '#316466', '#f5c483'],
    ['#aa657a', '#754761', '#f8bf9e'], ['#7487b1', '#4f5179', '#d2e5ae'],
  ][i];
  wash(ctx, palette[0], palette[1]);
  poly(ctx, [[2, 61], [405, 18], [430, 374], [20, 416]], palette[1], palette[2], 2.2);
  poly(ctx, [[424, 36], [721, 20], [752, 382], [444, 412]], palette[0], palette[2], 2.2);
  for (let j = 0; j < 7; j++) {
    const width = 48 + j * 38 + pulse * (j % 3 + 2) * 13;
    line(ctx, 438, 97 + j * 39, 438 + width, 83 + j * 39, palette[2], 1 + pulse);
  }
  oval(ctx, 592, 374, 90, 12, palette[1]);
  actor(ctx, cels, [0, 2, 3, 4][i], 592, 374 - (i === 2 ? 28 + 9 * pulse : 9 * pulse), 0.60,
    { sx: 1 - 0.024 * pulse, sy: 1 + 0.034 * pulse });
  engine.frame(reset(layer), plans.posters, t);
  ctx.drawImage(layer, 0, 0);
  sparkle(ctx, 384, 69, 20 + 19 * pulse, palette[2]);
}

const glyphTexture = scratch();
export function windowType(ctx, t, cels, { engine }) {
  wash(ctx, '#d5b69d', '#805875', 0, H, 660);
  const x = 552;
  const y = 201;
  const progress = smooth((t - 0.58) / 1.94);
  fill(ctx, '#4e4260', 344, 39, 373, 353);
  fill(ctx, '#382f4c', 355, 50, 351, 330);
  line(ctx, 530, 50, 530, 380, '#725578', 1.2);
  line(ctx, 355, 241, 706, 241, '#725578', 1.2);
  const tex = reset(glyphTexture);
  engine.type(tex, text('光', 'dela', x, y, 288, '#fff4c8', { sx: 0.92 }));
  isolate(tex, () => {
    tex.globalCompositeOperation = 'source-in';
    const grad = tex.createLinearGradient(400, 100, 688, 342);
    grad.addColorStop(0, '#fdf0b2'); grad.addColorStop(0.55, '#fec494'); grad.addColorStop(1, '#ec8eaa');
    fill(tex, grad);
  });
  isolate(ctx, () => {
    clipBox(ctx, 355, 50, 351, 330);
    clipBox(ctx, 365, 63, 30 + progress * 328, 308);
    ctx.drawImage(glyphTexture, 0, 0);
  });
  const rim = 390 + progress * 316;
  line(ctx, rim, 62, rim, 366, '#f8d1a1', 1.8);
  sparkle(ctx, rim, 103, 14 + 7 * Math.sin(t), '#ffe9b8');
  oval(ctx, 250, 389, 113, 14, '#765675');
  actor(ctx, cels, t < 2.72 ? 2 : 1, 249, 382, 0.65);
  engine.type(ctx, text('ひかり', 'mincho', 78, 280, 34, '#fff4df', { vertical: true, align: 'left', track: 0.03 }));
}
