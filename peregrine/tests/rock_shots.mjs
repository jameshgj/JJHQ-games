// Stills for judging the canyon's rock, drawn by the real game at fixed places, so that two versions can be laid side by side.
// usage: OUT=<dir> [GAME=<folder with index.html>] [SET=now|tall|all] [ONLY=n1,t2] [W=585 H=1266] [NOHUD=1] node peregrine/tests/rock_shots.mjs
// 'now' is the canyon in the build.  'tall' is a MOCK-UP: window.__canyon(2), with the closer camera and the higher Sun of the board of 29 December.  Those two are changed in the text of game.js
// on its way to this page, so the build carries no switch for them.
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),GAME=path.resolve(process.env.GAME||path.join(here,'../game')),OUT=process.env.OUT||'.',W=+(process.env.W||585),H=+(process.env.H||1266);fs.mkdirSync(OUT,{recursive:true});
// name, metres along, metres off the middle, height over the usual ground
const SHOTS={now:[['n1',1950,-6,15],['n2',2205,-4,15],['n3',3150,-4,15],['n4',1725,-10,12],['n5',2560,6,18]],tall:[['t1',1950,-6,5],['t2',3150,-4,5],['t3',2350,-6,5]]};
const want=process.env.SET||'all',only=(process.env.ONLY||'').split(',').filter(Boolean);
for(const set of ['now','tall']){ if(want!=='all'&&want!==set)continue;const list=SHOTS[set].filter(s=>!only.length||only.includes(s[0]));if(!list.length)continue;
  const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:1200000,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files']});
  const p=await b.newPage();await p.setViewport({width:W,height:H,deviceScaleFactor:1});p.on('pageerror',e=>console.log('[pageerror]',e.message));p.on('console',m=>{if(m.type()==='error')console.log('[console]',m.text().slice(0,900));});
  if(set==='tall'){ await p.setRequestInterception(true);p.on('request',q=>{ if(!/\/game\.js/.test(q.url()))return q.continue();let t=fs.readFileSync(path.join(GAME,'game.js'),'utf8');const a=t;
      t=t.replace(/const SUN=\{az:-145,el:30\}/,'const SUN={az:-162,el:42}').replace(/chaseC:\{[^}]*\}/,'chaseC:{d:23,up:8.6,pitch:-10,fov:76,az:56,near:2,low:0,rush:0,lean:.12}');if(t===a)console.log('the mock-up changes no longer fit game.js');q.respond({status:200,contentType:'text/javascript; charset=utf-8',body:t}); }); }
  await p.goto('file://'+GAME+'/index.html#q=high');await p.waitForFunction('window.__ready===true',{timeout:240000});
  for(const [name,s0,off,a] of list){ const t0=Date.now(),r=await p.evaluate(async(tall,s0,off,a,W,H,nohud)=>{ if(tall)__canyon(2);__fly(0);const G=__game,h=G.hero,T=__terrain;G.auto=false;G.toastT=0;for(const k of ['earth','edge','rock','slab'])G.told[k]=1;G.encI=99;G.fo.length=0;G.t=20;if(tall)G.view='chaseC';
      const at=T.canyonAt(s0);G.scroll=G.s0+s0-60;for(let i=0;i<50;i++){h.x=h.tx=h.sx=at.c+off;h.a=h.ta=h.sa=a;h.vx=h.va=0;G.inv=1;G.scroll-=1.2-60/50;__simSkip(1/60);G.scroll-=1.2;}
      G.scroll=G.s0+s0;const url=await __simFrame({w:W,h:H,dt:1/600,sub:1,scale:1,nohud}),R=__engine.rocks;return {url,blocks:R.n,tris:Math.round(R.tris),alive:h.alive,parts:Object.values(G.parts).join('')}; },set==='tall',s0,off,a,W,H,!!process.env.NOHUD);
    fs.writeFileSync(`${OUT}/${name}.jpg`,Buffer.from(r.url.split(',')[1],'base64'));delete r.url;console.log(name,JSON.stringify(r),((Date.now()-t0)/1000).toFixed(1)+'s'); }
  await b.close(); }
