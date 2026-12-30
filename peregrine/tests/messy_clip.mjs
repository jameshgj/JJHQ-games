// About 20 s of messy play with real touches, filmed frame by frame as the screen shows it (panels included), the fingers drawn as dots.
// The page's own loop is stopped (#film) and game time is stepped, so the film runs at true speed however slow the machine is.
// usage: OUT=<dir> node peregrine/tests/messy_clip.mjs ; then ffmpeg -framerate 15 -i OUT/f_%04d.jpg ...
import {launch,open,wait} from './messy_lib.mjs';import fs from 'fs';
const out=process.env.OUT||'clip_frames',FPS=15;fs.mkdirSync(out,{recursive:true});
const b=await launch(),q=await open(b,{w:390,h:844});const {p,hand}=q;
// the page's own loop can be held, so that game time moves only when a frame is filmed (touches still arrive)
await p.evaluateOnNewDocument(()=>{const raf=window.__raf=window.requestAnimationFrame,queued=[];window.__held=false;window.requestAnimationFrame=cb=>window.__held?(queued.push(cb),0):raf.call(window,cb);});
await p.goto('about:blank');await q.load('#film&q=high&mp=.25');
await p.evaluate(()=>{__held=true;__simInit();const put=()=>{let d=document.getElementById('__dots');if(!d){d=document.createElement('div');d.id='__dots';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:99';document.body.appendChild(d);}return d;};
  window.__dots=l=>{put().innerHTML=l.map(([x,y,n])=>`<div style="position:absolute;left:${x-22}px;top:${y-22}px;width:44px;height:44px;border-radius:50%;background:rgba(255,210,0,.45);border:3px solid #ffd200;color:#000;font:bold 16px sans-serif;text-align:center;line-height:38px">${n}</div>`).join('');};});
let i=0;const flash=[];
const frame=async()=>{await p.evaluate((l,dt)=>{for(let k=0;k<4;k++){if(__game.mode==='play'&&!__game.paused){__simSkip(dt/4,dt/4);__aimCam();}}__draw();__dots(l);},[...[...hand.F].map(([id,[x,y]])=>[x,y,id]),...flash],1/FPS);await p.screenshot({path:`${out}/f_${String(i++).padStart(4,'0')}.jpg`,type:'jpeg',quality:80});};
const hold=async s=>{for(let k=0;k<Math.round(s*FPS);k++)await frame();};
const slide=async(id,x,y,s)=>{const [x0,y0]=hand.F.get(id),n=Math.max(1,Math.round(s*FPS));for(let k=1;k<=n;k++){await hand.move(id,x0+(x-x0)*k/n,y0+(y-y0)*k/n);await frame();}};
const tap=async(sel,id=9)=>{const c=await q.centre(sel);if(!c)return;flash.push([c[0],c[1],'tap']);await hold(.3);await hand.tap(c[0],c[1],id);flash.length=0;await hold(.2);};
const say=s=>console.log((i/FPS).toFixed(1)+' s: '+s);
const G=f=>p.evaluate(f);
const note=async()=>G(()=>{const h=__game.hero,T=__terrain;return `s ${Math.round(T.TS())} m, roll ${Math.round(h.roll)}, height ${h.a.toFixed(0)}, mode ${__game.mode}, hull ${__game.hull}`;});
say('one tap starts');await tap('#start');await hold(.4);
say('one finger steers');await hand.down(1,190,650);await slide(1,280,620,.9);await slide(1,100,660,1.1);await slide(1,190,650,.6);await hand.up(1);
// the VIEW switch in flight: about 6 s
say('pause, HIGH, resume');await tap('#pause',3);await tap('[data-look=HIGH]',4);await hold(.4);await tap('#resume',5);
await hand.down(1,190,650);await slide(1,250,600,.8);await slide(1,130,640,1.2);await slide(1,190,650,1);await hand.up(1);say('view '+await G(()=>__game.look)+'. '+await note());
say('pause, LEVEL, resume');await tap('#pause',3);await tap('[data-look=LEVEL]',4);await hold(.4);await tap('#resume',5);await hold(.5);say('view '+await G(()=>__game.look));
await G(()=>{__go(17,true);__game.auto=false;for(let k=0;k<30;k++)__aimCam();});
say('cut to before a squeeze. '+await note());await hand.down(1,190,640);await slide(1,190,800,.7);await hold(.4);say('down at cruise height: '+await note());
say('second finger rolls');await hand.down(2,320,520);await hold(.8);say('rolled: '+await note());await hold(.8);
say('first finger lifts, second stays and steers. '+await note());await hand.up(1);await slide(2,310,520,.5);await slide(2,328,520,.5);say(await note());
say('another finger down, a third taps pause');await hand.down(1,120,700);await hold(.3);await tap('#pause',3);await hold(.9);say('paused: '+(await q.S()).panel);
say('RESUME');await tap('#resume',4);await hand.up(1);await hold(1.2);say(await note());
say('the thumb drags into the wall and stays down');await slide(2,900,520,.8);
for(let k=0;k<FPS*7&&await G(()=>__game.hero.alive&&__game.mode==='play');k++)await frame();say('lost: '+await note());
for(let k=0;k<FPS*5&&(await q.S()).mode==='play';k++)await frame();say('card: '+(await q.S()).card);await hold(1);
say('the thumb lifts');await hand.up(2);await hold(.8);say('card still there: '+(await q.S()).card);
say('FLY AGAIN');await tap('#again',5);await hold(1.6);say(await note());await hand.all();
console.log('frames',i,'seconds',(i/FPS).toFixed(1),'errors',JSON.stringify(q.errs.slice(0,3)));await b.close();
