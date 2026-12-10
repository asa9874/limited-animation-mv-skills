import { Application, Assets, Container, Graphics, Rectangle, Sprite, Text, Texture } from 'pixi.js';
import { gsap } from 'gsap';

export const MOVIE = [
  [0, 'single-hero-tableau', 'prologue'],
  [8, 'layered-illustration-tableau', 'letter'],
  [16, 'manga-panel-sequence', 'fold'],
  [22, 'collage-montage', 'route'],
  [26, 'chibi-interlude', 'reply'],
  [34, 'multiplane-world-scene', 'release'],
  [44, 'single-hero-tableau', 'epilogue'],
];
export const MODES = [
  'single-hero-tableau', 'layered-illustration-tableau', 'cutout-performance', 'chibi-interlude',
  'manga-panel-sequence', 'kinetic-poster', 'character-motion-graphics', 'abstract-graphic-sequence',
  'collage-montage', 'frame-by-frame-performance', 'typography-led-scene', 'mixed-media-insert', 'multiplane-world-scene',
];

const W = 960, H = 540;
const NIGHT = 0x221f3e, PAPER = 0xffead4, CORAL = 0xffa984, BLUE = 0x6a82b8, MINT = 0x71c9bd;
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { const x = clamp(v); return x*x*(3-2*x); };
const lift = (t, on, off) => ease(t/on)*(1-ease((t-on)/(off-on)));
const tau = Math.PI*2;

function container(parent) {
  const result = new Container();
  parent.addChild(result);
  return result;
}

function art(parent, texture, x, y, width, ax = .5, ay = .5) {
  const image = new Sprite(texture);
  image.anchor.set(ax, ay);
  image.position.set(x,y);
  image.scale.set(width / texture.width);
  parent.addChild(image);
  return image;
}

function size(image, width) {
  image.scale.set(width/image.texture.width);
}

function sub(texture, x, y, w, h) {
  return new Texture({ source: texture.source, frame: new Rectangle(x,y,w,h) });
}

function rect(parent, x, y, w, h, color, alpha=1) {
  const g = new Graphics().rect(x,y,w,h).fill({ color, alpha });
  parent.addChild(g);
  return g;
}

function clipped(parent, x, y, w, h) {
  const c = container(parent);
  c.mask = rect(parent,x,y,w,h,0xffffff);
  return c;
}

function text(parent, value, x, y, fontSize, fill, options = {}) {
  const { centered=false, serif=true, tracking=1.6, stroke, ...extra } = options;
  const title = new Text({ text: value, style: {
    fontFamily: serif ? 'ChapterMincho' : 'ChapterDela',
    fontSize, fill, letterSpacing: tracking, stroke, ...extra,
  } });
  title.anchor.set(centered ? .5 : 0,.5);
  title.position.set(x,y);
  parent.addChild(title);
  return title;
}

function lyric(parent, value, x, y, scale, color, { vertical=false, bold=false, tracking=1.11 } = {}) {
  const root = container(parent);
  root.position.set(x,y);
  const chars = [...value], width = scale*tracking;
  const glyphs = chars.map((char,i) => {
    const gx = vertical ? 0 : i*width, gy = vertical ? i*width : 0;
    const field = clipped(root,gx-scale*.68,gy-scale*.64,scale*1.36,scale*1.29);
    return text(field,char,gx,gy,scale,color,{ centered:true, serif:!bold, tracking:0 });
  });
  return (p,opacity=1) => {
    root.alpha = opacity;
    const item = { text:value, sx:1, sy:1 };
    globalThis.J.ENTER.riseMask.apply({},item,clamp(p));
    glyphs.forEach((g,i) => {
      const ybase = vertical ? i*width : 0;
      const v = item.charFns[0](i,{ w:scale,h:scale },chars.length);
      g.visible = !v?.hide;
      g.y = ybase+(v?.dy || 0);
    });
  };
}

function pin(parent, color, x, y, angle) {
  const g = new Graphics().poly([0,-13,2,-2,11,0,2,2,0,13,-2,2,-11,0,-2,-2]).fill(color);
  g.position.set(x,y);
  g.rotation = angle;
  parent.addChild(g);
  return g;
}

function rank(parent, x, y, w, color) {
  const r = rect(parent,x,y,w,1.2,color,.68);
  pin(parent,color,x,y+.6,Math.PI/4).scale.set(.24);
  return r;
}

function plate(parent, texture, width=W*1.012, name='') {
  const bg=art(parent,texture,W/2,H/2,width);
  bg.label=name;
  return bg;
}

function posterBar(parent, line, x, y, color) {
  rank(parent,x,y+15,168,color);
  return text(parent,line,x,y,15,color,{ serif:false,tracking:3.0 });
}

function cel(parent, cels, n, x, y, width) {
  return art(parent,cels[n],x,y,width,270/544,520/544);
}

function photograph(parent, tex, x,y,w,h, angle, tone=0xffffff) {
  const frame=container(parent);
  frame.position.set(x,y);
  frame.rotation=angle;
  rect(frame,10,12,w,h,0x19132c,.36);
  rect(frame,0,0,w,h,PAPER);
  const tile=clipped(frame,9,9,w-18,h-35);
  const photo=art(tile,tex,w/2,(h-18)/2,w*1.0);
  if (photo.height<h-33) size(photo,w*(h-32)/photo.height);
  photo.tint=tone;
  return frame;
}

function ribbon(parent, tex, x,y,w, color) {
  const img=art(parent,tex,x,y,w);
  img.tint=color;
  return img;
}

function cinematic(root, key, scene, a) {
  const { hero,dawn,post,desk,rooftop,paper,fold,star,envelope,flap,mailFace,cels,glintTexture }=a;
  if (key==='single-hero-tableau') {
    const end=scene==='epilogue';
    plate(root,end?dawn:hero,W,'locked hero illustration');
    const lx=end?109:119;
    const label=posterBar(root,end?'PAPER STAR':'A LETTER TO THE DAWN',end?87:91,end?328:185,end?NIGHT:PAPER);
    const main=lyric(root,end?'きみに、とどけ。':'紙の星を',lx,end?267:256,end?41:67,end?NIGHT:PAPER,{tracking:1.03});
    const second=end?null:lyric(root,'夜明けに',101,325,33,CORAL);
    return (t,d) => {
      const alpha=end ? 1-ease((t-(d-1.2))/1.2) : 1;
      label.alpha=alpha*ease((t-.4)/.72);
      main((t-(end?.42:.75))/.95,alpha);
      second?.((t-2.2)/.78,alpha);
    };
  }

  if (key==='layered-illustration-tableau') {
    const bg=plate(root,post,1030);
    const b=container(root);
    const actor=cel(b,cels,1,681,526,418);
    actor.tint=0xd6cde5;
    const wing=art(b,paper,388,366,132);
    const dust=ribbon(b,glintTexture,387,330,32,0xffddab);
    const sill=art(root,desk,484,456,1000,.5,0);
    const type=lyric(root,'折り目に、願い',245,173,47,PAPER);
    return (t,d) => {
      const f=ease(t/d), pickup=lift(t-d*.31,.29,1.74);
      bg.x=477+12*f;
      b.x=-36*f;
      actor.y=539-14*ease(t/1.5)-5*pickup;
      wing.texture=t<d*.38?paper:t<d*.66?fold:star;
      size(wing,t<d*.38?110:143);
      wing.y=387-39*ease(t/2.1)-49*ease((t-d*.55)/(d*.33));
      wing.rotation=-.21+.41*ease((t-.67)/2.19);
      dust.position.set(wing.x+52,wing.y-51);
      dust.alpha=.68*lift(t-d*.67,.11,.71);
      sill.x=484-13*f;
      type((t-.30)/1.1);
    };
  }

  if (key==='cutout-performance') {
    plate(root,post,979);
    rect(root,0,0,W,H,NIGHT,.18);
    const x=357,y=353,width=276;
    const crease=art(root,flap,x,y,width,.5,1);
    const insert=art(root,star,x,y-79,109);
    art(root,mailFace,x,y,width,.5,0);
    const actor=cel(root,cels,1,703,479,291);
    actor.tint=0xf3daea;
    art(root,desk,480,453,979,.5,0);
    const words=lyric(root,'星を、封筒へ',245,153,49,PAPER,{tracking:1.03});
    const motion={open:.19,drop:0};
    const envelopeAction=gsap.timeline({paused:true})
      .to(motion,{open:1,duration:.42,ease:'sine.out'},.49)
      .to(motion,{drop:1,duration:.65,ease:'sine.inOut'},1.49)
      .to(motion,{open:.24,duration:.50,ease:'sine.inOut'},2.36);
    return (t) => {
      envelopeAction.seek(t);
      crease.scale.y=crease.scale.x*motion.open;
      insert.y=y-88+152*motion.drop;
      insert.rotation=-.18+.18*motion.drop;
      words((t-.25)/.80);
    };
  }

  if (key==='chibi-interlude') {
    plate(root,rooftop,979);
    const shadow=new Graphics();
    root.addChild(shadow);
    const actor=cel(root,cels,2,570,483,220);
    const postmark=art(root,star,724,310,72);
    const glint=ribbon(root,glintTexture,752,253,26,0xffebb1);
    const words=lyric(root,'いっておいで',114,231,56,NIGHT,{bold:true,tracking:1.03});
    return (t,d) => {
      // Shared sole registration for the full drawings; only the jump travels.
      const airtime=clamp((t-1.5)/.50);
      const height=4*airtime*(1-airtime)*33;
      const groundX=570+36*airtime;
      const pose=t<.50?2:t<1.50?1:t<2.00?3:t<3.00?4:t<4.50?0:t<6.00?1:4;
      actor.texture=cels[pose];
      actor.position.set(groundX,483-height);
      shadow.clear().ellipse(groundX,483,44-height*.30,8)
        .fill({color:NIGHT,alpha:.28-height*.003});
      postmark.y=310-41*ease((t-.67)/(d*.69));
      postmark.rotation=-.15+.34*ease((t-1.7)/(d*.46));
      glint.alpha=.64*lift(t-2.1,.17,.60);
      words((t-.55)/.94);
    };
  }

  if (key==='manga-panel-sequence') {
    rect(root,0,0,W,H,PAPER);
    const panels=[
      [43,61,391,412,hero,88,266,743],
      [450,61,465,196,post,694,160,477],
      [450,274,465,199,rooftop,692,375,486],
    ].map(([x,y,w,h,tex,cx,cy,scale])=>{
      const base=container(root);
      rect(base,x-3,y-3,w+6,h+6,NIGHT);
      const tile=clipped(base,x,y,w,h);
      art(tile,tex,cx,cy,scale);
      return {base,tile};
    });
    const paperSmall=art(panels[1].tile,fold,682,165,126);
    const mail=art(panels[2].tile,envelope,678,375,160);
    const balloon=new Graphics().ellipse(152,113,71,37).fill(PAPER).stroke({color:NIGHT,width:2})
      .poly([169,142,192,163,185,139]).fill(PAPER);
    panels[0].tile.addChild(balloon);
    text(panels[0].tile,'これなら',152,113,24,NIGHT,{centered:true,serif:false,tracking:1});
    text(root,'折る',554,91,29,PAPER,{serif:false});
    text(root,'送る',767,426,34,NIGHT,{serif:false,stroke:{color:PAPER,width:3}});
    const curtainA=rect(root,446,56,474,207,PAPER);
    const curtainB=rect(root,446,271,474,208,PAPER);
    for (const curtain of [curtainA,curtainB]) {
      curtain.pivot.x=446;
      curtain.x=446;
    }
    return (t,d) => {
      curtainA.scale.x=1-ease((t-d*.22)/.35);
      curtainB.scale.x=1-ease((t-d*.52)/.36);
      paperSmall.rotation=-.29+.34*ease((t-d*.23)/.65);
      mail.rotation=.23-.37*ease((t-d*.53)/.65);
      panels[0].tile.alpha=.82+.18*ease(t/.48);
    };
  }

  if (key==='kinetic-poster') {
    const base=rect(root,0,0,W,H,0xe69a8b);
    const band=rect(root,-52,148,1108,265,NIGHT);
    band.rotation=-.12;
    const glyph=text(root,'星',320,278,386,PAPER,{serif:false,centered:true});
    const pic=cel(root,cels,0,622,520,443);
    const emblem=art(root,star,759,168,111);
    const h=text(root,'紙の星を',87,104,50,NIGHT,{serif:false});
    posterBar(root,'PAPER STAR',85,442,PAPER);
    const state={x:-141, tilt:.4};
    const tl=gsap.timeline({paused:true}).to(state,{x:0,tilt:0,duration:.45,ease:'power4.out'},0)
      .to(state,{x:-34,tilt:-.11,duration:.55,ease:'power2.inOut'},1.57);
    return (t) => {
      const reshape=ease((t-1.57)/.55);
      tl.seek(t); glyph.x=322+state.x-32*reshape; glyph.rotation=state.tilt;
      pic.x=622+31*ease((t-.25)/.70)+22*reshape;
      size(pic,443+43*reshape);
      h.alpha=ease(t/.55);
      band.rotation=-.12+.25*reshape;
      band.y=148-5*reshape;
      emblem.rotation=-.48+1.0*ease(t/2);
      base.tint=t<1.7?0xffffff:0xffeddf;
    };
  }

  if (key==='character-motion-graphics') {
    rect(root,0,0,W,H,0x282f54);
    const orbit=new Graphics().ellipse(477,305,305,135).stroke({color:BLUE,width:1.5,alpha:.8})
      .ellipse(477,305,306,141).stroke({color:BLUE,width:.75,alpha:.37});
    orbit.rotation=-.10;
    orbit.position.set(-24,52);
    root.addChild(orbit);
    rect(root,38,36,884,1,BLUE);
    rect(root,38,503,884,1,BLUE);
    const performer=cel(root,cels,1,499,482,418);
    const mark=art(root,star,729,220,96);
    const line=new Graphics();
    root.addChild(line);
    const lights=[pin(root,CORAL,0,0,0),pin(root,PAPER,0,0,.6),pin(root,MINT,0,0,.3)];
    const call=lyric(root,'受けとって',102,318,44,PAPER,{bold:true});
    return (t) => {
      performer.texture=cels[t<.9?1:t<1.52?3:4];
      performer.y=490-38*lift(t-.85,.26,.73);
      const f=ease((t-.83)/1.23);
      line.clear().moveTo(503,277).quadraticCurveTo(571,313-55*f,616+118*f,271-56*f)
        .stroke({color:CORAL,width:3.2,alpha:.81*f});
      mark.position.set(616+118*f,271-56*f); mark.rotation=t*.30;
      lights.forEach((s,i)=>{s.x=708+i*39;s.y=169+i*32;s.alpha=lift(t-1.11-i*.14,.15,.80);});
      call((t-.36)/1.0);
    };
  }

  if (key==='abstract-graphic-sequence') {
    rect(root,0,0,W,H,NIGHT);
    const rings=new Graphics(); root.addChild(rings);
    const field=container(root);
    field.position.set(569,270);
    const points=Array.from({length:5},(_,i)=>pin(field,i%2?CORAL:MINT,0,0,i));
    const icon=art(field,star,0,0,168);
    rank(root,82,326,212,CORAL);
    text(root,'折り目の',82,270,34,PAPER,{tracking:2});
    text(root,'かたち',82,304,29,PAPER,{tracking:2});
    const ghost=new Graphics();root.addChildAt(ghost,1);
    return (t) => {
      const age=t%.5, r=166-56*ease((t-.52)/1.31)+59*ease((t-2.27)/1.18);
      field.rotation=-.62+.73*ease(t/3.28);
      rings.clear();
      for (const [i,p] of points.entries()) {
        const ang=i*tau/5-1.57, mag=r*(i%2?1.08:.95);
        const x=Math.cos(ang)*mag, y=Math.sin(ang)*mag;
        p.position.set(x,y);
        p.scale.set(.52+.23*lift(age,.07,.48));
        const n=ang+tau/5;
        rings.moveTo(569+x,270+y).lineTo(569+Math.cos(n)*r,270+Math.sin(n)*r)
          .stroke({color:BLUE,width:1.4,alpha:.8});
      }
      icon.alpha=ease((t-1.27)/.68); icon.rotation=.49-field.rotation;
      rings.circle(569,270,r+20).stroke({color:CORAL,width:1,alpha:.42});
      ghost.clear().moveTo(283,402).bezierCurveTo(438,472,523,85,834,143)
        .stroke({color:BLUE,width:3.5,alpha:.33*ease(t/.62)});
    };
  }

  if (key==='collage-montage') {
    rect(root,0,0,W,H,0x5a628e);
    const pg=new Graphics().poly([-26,172,447,111,427,154,443,163,414,214,430,221,397,284,411,293,362,382,-27,460])
      .fill(0xf2cabc);
    root.addChild(pg);
    const photo=photograph(root,hero,117,95,434,295,-.13,0xffe4cc);
    const roof=photograph(root,rooftop,553,218,295,213,.105);
    const mail=art(root,envelope,628,360,231);
    const sticker=art(root,star,767,149,88);
    const crease=new Graphics();root.addChild(crease);
    const l=lyric(root,'海の向こうへ',122,426,43,NIGHT,{bold:true});
    return (t,d) => {
      photo.y=94-10*ease(t/d);
      roof.y=246-38*ease(t/1.09);
      mail.x=671-54*ease((t-.55)/1.08); mail.rotation=-.38+.22*ease((t-.4)/1.36);
      sticker.rotation=.25+ease((t-.45)/.76)*.27;
      sticker.alpha=ease((t-.78)/.43);
      crease.clear().moveTo(68,309).bezierCurveTo(182,277,368,503,769,151)
        .stroke({color:CORAL,width:3,alpha:.75*ease((t-.85)/.65)});
      l((t-.51)/.93);
    };
  }

  if (key==='frame-by-frame-performance') {
    rect(root,0,0,W,H,0xf0c6a5);
    const tile=clipped(root,206,75,548,388);
    art(tile,post,478,269,798);
    rect(tile,206,75,548,388,NIGHT,.18);
    const performer=cel(tile,cels,2,479,464,413);
    const mat=new Graphics().rect(199,68,562,402).stroke({color:NIGHT,width:1.5});
    root.addChild(mat);
    const left=text(root,'手から',95,195,25,NIGHT,{centered:true});
    const right=text(root,'空へ',859,328,27,NIGHT,{centered:true});
    const flash=pin(root,CORAL,714,193,.2);
    return (t) => {
      performer.texture=cels[t<.73?2:t<1.42?1:t<1.83?3:t<2.55?4:0];
      performer.y=t<1.42?465:t<1.83?427:465;
      left.alpha=ease((t+.05)/.32);
      right.alpha=ease((t-1.62)/.22);
      flash.alpha=lift(t-1.42,.08,.47);
    };
  }

  if (key==='typography-led-scene') {
    const bg=plate(root,hero,1194);
    bg.position.set(614,273);
    rect(root,0,0,W,H,NIGHT,.58);
    const x=545;
    const l1=lyric(root,'まだ',x,132,70,CORAL,{vertical:true,tracking:1.04});
    const l2=lyric(root,'届かない',x-117,158,73,PAPER,{vertical:true,tracking:1.05});
    const m=text(root,'NOT THERE YET',152,431,18,PAPER,{serif:false,tracking:3.55});
    const line=rank(root,150,454,168,CORAL);
    return(t)=>{
      l1((t-.24)/.52);
      l2((t-.67)/.75);
      m.alpha=line.alpha=ease((t-1.45)/.51);
      bg.x=614-13*ease(t/3.5);
    };
  }

  if (key==='mixed-media-insert') {
    rect(root,0,0,W,H,0xc3878b);
    const paperCut=new Graphics().poly([64,80,894,61,914,429,878,450,889,466,267,480,254,461,71,475])
      .fill(PAPER);
    root.addChild(paperCut);
    const print=photograph(root,hero,95,124,280,247,-.083,0x99aabf);
    const shapes=[paper,fold,star];
    const artCut=art(root,shapes[0],586,264,263);
    const ink=new Graphics();root.addChild(ink);
    const caption=lyric(root,'夢の折り方',497,415,44,NIGHT,{tracking:1.06});
    return (t) => {
      const keyframe=t<.78?0:t<1.40?1:2;
      artCut.texture=shapes[keyframe];
      size(artCut,[209,249,274][keyframe]); artCut.rotation=[-.11,.18,-.16][keyframe];
      print.x=99-7*ease(t/.9);
      ink.clear().moveTo(392,286).quadraticCurveTo(426,263,455,273)
        .stroke({color:NIGHT,width:1.8,alpha:ease((t-.74)/.25)});
      if (keyframe>1) ink.poly([720,164,725,141,730,163,748,168,730,175,725,196,720,175,701,168]).fill(CORAL);
      caption((t-.42)/.8);
    };
  }

  if (key==='multiplane-world-scene') {
    const bg=plate(root,rooftop,1002);
    const floor=container(root);
    const mid=cel(floor,cels,1,693,500,310);
    mid.tint=0xffdecc;
    const shade=new Graphics();floor.addChildAt(shade,0);
    shade.ellipse(700,493,54,10).fill({color:0x362242,alpha:.29});
    const carrier=container(root);
    const starFlight=art(carrier,star,681,340,93);
    const rail=container(root);
    const seam=new Graphics().poly([0,507,70,459,102,466,0,540]).fill(0x313050)
      .poly([35,540,74,452,91,449,68,540]).fill(0x383551);
    rail.addChild(seam);
    const l=lyric(root,'風にあずけて',164,97,57,NIGHT,{tracking:1.06});
    const sparks=art(root,glintTexture,512,189,47);
    return (t,d) => {
      const z=ease(t/d), f=ease((t-d*.16)/(d*.62));
      bg.position.set(480-13*z,270+1*z);size(bg,1002+43*z);
      floor.x=-104*z;floor.y=7*z;
      rail.x=-152*z;rail.y=31*z;
      starFlight.position.set(594-293*f,372-221*f-77*Math.sin(f*Math.PI));
      size(starFlight,98-61*f);
      starFlight.rotation=.07-.53*f;
      sparks.position.set(starFlight.x+37,starFlight.y-25);
      sparks.alpha=.74*lift(t-d*.41,.13,1.0);
      l((t-d*.38)/.73);
    };
  }
  throw new Error('Unknown expression: '+key);
}

function fineGrain() {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d'), data=ctx.createImageData(96,96);
  let seed=30;
  for(let i=0;i<data.data.length;i+=4) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const shade=seed>>>24;
    data.data[i]=data.data[i+1]=data.data[i+2]=shade;
    data.data[i+3]=22;
  }
  ctx.putImageData(data,0,0);
  return Texture.from(canvas);
}

function upstreamGlint(parent) {
  const surface=document.createElement('canvas');surface.width=320;surface.height=200;
  const sprite=art(parent,Texture.from(surface),697,188,238);
  const ctx=surface.getContext('2d');
  return (local,enabled) => {
    sprite.visible=enabled && local>=0 && local<.74;
    if(!sprite.visible)return;
    ctx.clearRect(0,0,320,200);
    ctx.save();
    globalThis.J.FXE.starGlint.draw(ctx,{t:2.25,amp:.61},clamp(local/.74),{
      cw:320,ch:200,sc:{ bg:'#221f3e', fg:'#ffead4', accent:'#ffa984', accent2:'#71c9bd' },
    });
    ctx.restore();
    sprite.texture.source.update();
    sprite.alpha=.62;
  };
}

export async function createProduction(width) {
  const app=new Application();
  await app.init({preference:'webgl',width:W,height:H,resolution:width/W,autoStart:false,antialias:true,
    preserveDrawingBuffer:true, backgroundColor:NIGHT});
  if (!app.renderer.gl) throw new Error('WebGL renderer missing');
  document.body.appendChild(app.canvas);
  const fonts=await Promise.all([
    new FontFace('ChapterMincho','url(/asset/mincho.ttf)').load(),
    new FontFace('ChapterDela','url(/asset/dela.ttf)').load(),
  ]);
  for (const font of fonts) document.fonts.add(font);
  const [hero,dawn,post,rooftop,papers,fx,...cels]=await Promise.all(
    ['hero.png','dawn.png','post.png','rooftop.png','paper-atlas.png','fx.png',
      'pose-01-wink.png','pose-02-heart.png','pose-03-cheek.png','pose-04-hop.png','pose-05-peace.png']
      .map(name=>Assets.load('/asset/'+name)));
  const assets={
    hero,dawn,post,desk:sub(post,0,796,1640,143),rooftop,cels,
    paper:sub(papers,190,46,418,417),fold:sub(papers,878,45,539,431),
    star:sub(papers,141,533,493,471),envelope:sub(papers,904,538,473,451),
    flap:sub(papers,904,538,473,163),mailFace:sub(papers,904,701,473,288),
    glintTexture:sub(fx,962,872,279,278),grain:fineGrain(),
  };
  const views=container(app.stage);
  const glints=upstreamGlint(app.stage);
  const film=container(app.stage);
  const noise=art(film,assets.grain,W/2,H/2,W);
  noise.height=H;noise.alpha=.26;
  const fade=rect(film,0,0,W,H,NIGHT);
  const cache=new Map();
  let active;
  function draw(index, sec, movie) {
    const cut=movie?MOVIE[index]:[0,MODES[index],'study'];
    const duration=movie ? (MOVIE[index+1]?.[0]??50)-cut[0] : 4;
    const id=movie?cut[2]:cut[1];
    if (!cache.has(id)) {
      const root=container(views);
      cache.set(id,{root,render:cinematic(root,cut[1],cut[2],assets)});
    }
    const current=cache.get(id);
    if(active)active.root.visible=false;
    active=current;active.root.visible=true;
    active.render(sec,duration);
    glints(sec-(movie?duration*.70:2.10),cut[1]==='chibi-interlude');
    fade.alpha=movie && index===0 ? 1-ease(sec/.55) :
      movie && index===MOVIE.length-1 ? ease((sec-duration+1.35)/1.35) : 0;
    app.render();
    return app.canvas.toDataURL('image/png').split(',')[1];
  }
  gsap.ticker.sleep();
  return draw;
}
