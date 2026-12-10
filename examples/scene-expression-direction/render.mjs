import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const here=dirname(fileURLToPath(import.meta.url));
const studio=join(here,'../animation-vfx-direction/studio');
const require=createRequire(join(studio,'package.json'));
const { build }=require('esbuild');
const { chromium }=require('playwright-core');
const jizuraCommit='fc16bfe43ea4a6c25a21f1caf04d17326de14f00';
const { values }=parseArgs({options:{
  browser:{type:'string'},jizura:{type:'string'},out:{type:'string',default:join(here,'media')},
  python:{type:'string',default:'python'},shot:{type:'string'},'stills':{type:'boolean'},
  'movie-only':{type:'boolean'},'studies-only':{type:'boolean'},
}});
const browserPath=values.browser || process.env.CHROMIUM_EXECUTABLE;
if (!browserPath || !values.jizura) throw new Error('Set --browser /path/to/chromium and --jizura /path/to/pinned/checkout.');
if (values['movie-only'] && (values['studies-only'] || values.shot)) throw new Error('Select one work scope.');
const output=resolve(values.out);
await mkdir(output,{recursive:true});

function run(cmd,args) {
  const r=spawnSync(cmd,args,{encoding:'utf8',windowsHide:true});
  if(r.error)throw r.error;
  if(r.status!==0)throw new Error(`${cmd}: ${r.stderr}`);
  return r.stdout.trim();
}

async function serve() {
  const jizura=resolve(values.jizura);
  if(run('git',['-C',jizura,'rev-parse','HEAD'])!==jizuraCommit)throw new Error('Pin JIZURA to '+jizuraCommit);
  const load=(name)=>readFile(join(jizura,'src',name),'utf8');
  const sources=await Promise.all(['01_util.js','05_anim.js','05b_registry.js','11p_enter.js','11p_fxB.js'].map(load));
  sources.splice(3,0,'J.ENTER_ORDER = Object.keys(J.ENTER)');
  const bundle=await build({
    stdin:{contents:`import { MOVIE, MODES, createProduction } from './scene.mjs';
      window.configure=async (size)=>{window.draw=await createProduction(size);return {movie:MOVIE,modes:MODES};};`,
    resolveDir:here},
    nodePaths:[join(studio,'node_modules')],bundle:true,format:'iife',write:false,
  });
  const routes=new Map([
    ['/',['text/html','<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script defer src="/parts.js"></script><script defer src="/scene.js"></script>']],
    ['/parts.js',['text/javascript',sources.join('\n;\n')]],
    ['/scene.js',['text/javascript',bundle.outputFiles[0].contents]],
  ]);
  const artFiles=['hero.png','dawn.png','post.png','rooftop.png','paper-atlas.png','miku-parts.png'];
  const cels=['wink','heart','cheek','hop','peace'].map((k,i)=>`pose-0${i+1}-${k}.png`);
  const local=artFiles.map(name=>[name,join(here,'assets',name),'image/png']);
  const shared=cels.map(name=>[name,join(here,'../camera-direction/cels',name),'image/png']);
  await Promise.all([...local,...shared,
    ['fx.png',join(studio,'assets/drawn-fx-atlas.png'),'image/png'],
    ['mincho.ttf',join(here,'../music-videos/spring-through-the-window/assets/ZenOldMincho-Regular.ttf'),'font/ttf'],
    ['dela.ttf',join(here,'../music-videos/spring-through-the-window/assets/DelaGothicOne-Regular.ttf'),'font/ttf'],
  ].map(async ([name,path,type])=>{
    routes.set('/asset/'+name,[type,await readFile(path)]);
  }));
  const server=createServer((req,res)=>{
    const route=routes.get(req.url);
    if(!route){res.writeHead(404).end();return;}
    res.writeHead(200,{'Content-Type':route[0]}).end(route[1]);
  });
  await new Promise((ready,reject)=>server.once('error',reject).listen(0,'127.0.0.1',ready));
  return server;
}

async function renderContext(browser, server, width, work) {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  try {
    await page.goto('http://127.0.0.1:'+server.address().port);
    const config=await page.evaluate(w=>window.configure(w),width);
    await work(config,async (index,sec,movie)=>{
      const encoded=await page.evaluate(({index,sec,movie})=>window.draw(index,sec,movie),{index,sec,movie});
      if(errors.length)throw new Error(errors.join('\n'));
      return Buffer.from(encoded,'base64');
    });
  } finally {
    await page.close();
  }
}

async function encode(args, total, capture) {
  const ff=spawn('ffmpeg',['-v','error','-y',...args],{stdio:['pipe','ignore','inherit'],windowsHide:true});
  const finished=once(ff,'close');
  finished.catch(()=>{});
  ff.stdin.on('error',()=>{});
  try {
    for(let i=0;i<total;i++) {
      const frame=await capture(i);
      await new Promise((resolveWrite,reject)=>ff.stdin.write(frame,e=>e?reject(e):resolveWrite()));
    }
    ff.stdin.end();
    const [code]=await finished;
    if(code!==0)throw new Error('FFmpeg exited with '+code);
  } catch(error) {
    ff.stdin.destroy();
    ff.kill();
    throw error;
  }
}

const gifArgs=['-filter_complex_threads','1','-filter_complex',
  '[0:v]scale=384:216:flags=lanczos,split[frames][pal];[pal]palettegen=stats_mode=full[p];[frames][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle',
  '-loop','0'];
const input=(fps)=>['-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0'];
const stillAt=[2.70,2.85,1.65,2.26,2.74,2.22,1.78,2.40,2.12,1.54,2.12,2.38,2.35];

const server=await serve();
let browser;
try {
  browser=await chromium.launch({executablePath:resolve(browserPath),headless:true,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  if(!values['movie-only']) {
    await renderContext(browser,server,values.stills?960:768,async ({modes},frame)=>{
      if(values.shot && !modes.includes(values.shot))throw new Error('Unknown study '+values.shot);
      const fps=12;
      for(const [i,key] of modes.entries()) {
        if(values.shot && key!==values.shot)continue;
        if(values.stills)await writeFile(join(output,key+'.png'),await frame(i,stillAt[i],false));
        else await encode([...input(fps),...gifArgs,join(output,key+'.gif')],4*fps,n=>frame(i,n/fps,false));
        console.log(key+(values.stills?' still':' preview'));
      }
    });
  }
  if(!values['studies-only']&&!values.shot) {
    await renderContext(browser,server,values.stills?960:1280,async ({movie},frame)=>{
      async function at(t) {
        const i=movie.findLastIndex(([time])=>time<=t);
        return frame(i,t-movie[i][0],true);
      }
      if(values.stills) {
        for(const [i,[t,,id]] of movie.entries()) {
          const next=movie[i+1]?.[0]??50;
          for(const [suffix,when] of [['a',t+(next-t)*.22],['b',t+(next-t)*.65]]) {
            await writeFile(join(output,id+'-'+suffix+'.png'),await at(when));
          }
        }
        return;
      }
      const score=join(output,'.paper-star-score.wav');
      const video=join(output,'paper-star.mp4');
      run(values.python,[join(here,'score.py'),score]);
      try {
        await encode([...input(24),'-i',score,'-vf','scale=1920:1080:flags=lanczos:out_color_matrix=bt709',
          '-c:v','libx264','-crf','18','-preset','fast','-pix_fmt','yuv420p','-colorspace','bt709',
          '-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart',video],
        1200,async n=>{
          if(n%120===0)console.log('Paper Star '+(n/24)+' / 50 s');
          return at(n/24);
        });
      } finally {
        await rm(score,{force:true});
      }
      run('ffmpeg',['-v','error','-y','-i',video,'-an','-filter_complex_threads','1','-filter_complex',
        "fps=12,select='between(t,1.5,4.49)+between(t,16.5,19.49)+between(t,27.5,30.49)+between(t,34.5,37.49)',setpts=N/(12*TB),scale=384:216:flags=lanczos,split[f][v];[v]palettegen[p];[f][p]paletteuse=dither=bayer:bayer_scale=3",
        '-loop','0',join(output,'paper-star-preview.gif')]);
      run('ffmpeg',['-v','error','-y','-ss','3.2','-i',video,'-frames:v','1',
        '-vf','scale=1280:720:flags=lanczos','-q:v','1',join(output,'paper-star-poster.jpg')]);
      console.log(basename(video)+' and preview');
    });
  }
} finally {
  try { await browser?.close(); } finally { server.close(); }
}
