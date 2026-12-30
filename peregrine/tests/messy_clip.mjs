// About 20 s of messy play with real touches, filmed frame by frame as the screen shows it (panels included), the fingers drawn as dots.
// The page's own loop is stopped (#film) and game time is stepped, so the film runs at true speed however slow the machine is.
// usage: OUT=<dir> node peregrine/tests/messy_clip.mjs ; then ffmpeg -framerate 15 -i OUT/f_%04d.jpg ...
import {launch,open,wait} from './messy_lib.mjs';import fs from 'fs';
const out=process.env.OUT||'clip_frames',FPS=15;fs.mkdirSync(out,{recursive:true});
const b=await launch(),q=await open(b,{w:390,h:844});const {p,hand}=q;
await p.goto('about:blank');await q.load('#film&q=high&mp=.33');
await p.evaluate(()=>{__simInit();const put=()=>{let d=document.getElementById('__dots');if(!d){d=document.createElement('div');d.id='__dots';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:99';document.body.appendChild(d);}return d;};
  window.__dots=l=>{put().innerHTML=l.map(([x,y,n])=>`<div style="position:absolute;left:${x-22}px;top:${y-22}px;width:44px;height:44px;border-radius:50%;background:rgba(255,210,0,.45);border:3px solid #ffd200;color:#000;font:bold 16px sans-serif;text-align:center;line-height:38px">${n}</div>`).join('');};});
let i=0;const flash=[];
const frame=async()=>{await p.evaluate((l,dt)=>{for(let k=0;k<4;k++){if(__game.mode==='play'&&!__game.paused){__simSkip(dt/4,dt/4);__aimCam();}}__draw();__dots(l);},[...[...hand.F].map(([id,[x,y]])=>[x,y,id]),...flash],1/FPS);await p.screenshot({path:`${out}/f_${String(i++).padStart(4,'0')}.jpg`,type:'jpeg',quality:80});};
const hold=async s=>{for(let k=0;k<Math.round(s*FPS);k++)await frame();};
const slide=async(id,x,y,s)=>{const [x0,y0]=hand.F.get(id),n=Math.max(1,Math.round(s*FPS));for(let k=1;k<=n;k++){await hand.move(id,x0+(x-x0)*k/n,y0+(y-y0)*k/n);await frame();}};
const tap=async(sel,id=9)=>{const c=await q.centre(sel);if(!c)return;flash.push([c[0],c[1],'tap']);await hold(.3);await hand.tap(c[0],c[1],id);flash.length=0;await hold(.2);};
const say=s=>console.log((i/FPS).toFixed(1)+' s: '+s);
say('one tap starts');await tap('#start');await hold(.6);
say('put down, drag about');await hand.down(1,190,650);await slide(1,270,600,.7);await slide(1,100,640,.8);
say('second finger rolls');await hand.down(2,320,520);await hold(.9);
say('FIRST finger lifts, second stays and is dragged');await hand.up(1);await hold(.4);await slide(2,100,520,.8);await slide(2,300,620,.8);
say('second lifts too');await hand.up(2);await hold(.6);
say('third time: two down, second lifts first');await hand.down(1,180,650);await hand.down(2,60,450);await hold(.6);await hand.up(2);await slide(1,240,560,.7);await hand.up(1);
await p.evaluate(()=>{__go(21,true);__game.auto=false;for(let k=0;k<30;k++)__aimCam();});
say('drag onto the pause button while steering');await hand.down(1,190,650);await slide(1,357,36,.8);await slide(1,200,640,.8);
say('the other thumb taps pause while steering');await tap('#pause',2);await hold(.6);await hand.up(1);await hold(.3);
if(!(await q.S()).panel){say('it did not pause; tap with one finger');await tap('#pause');}
say('on the pause screen: guns, sound twice');await tap('[data-guns=lock]');await tap('#sound');await tap('#sound');await tap('#resume');
say('drag off the right edge into the wall');await hand.down(1,200,600);await slide(1,900,600,.8);await hold(1.8);await slide(1,-500,600,.8);await hold(1.5);
for(let k=0;k<FPS*5&&(await q.S()).mode==='play';k++)await frame();
await hand.all();await hold(.6);say('card: tap outside, then FLY AGAIN');if((await q.S()).card){await hand.tap(60,120,7);await hold(.4);await tap('#again');await hold(1.2);}
console.log('frames',i,'seconds',(i/FPS).toFixed(1),'errors',JSON.stringify(q.errs.slice(0,3)));await b.close();
