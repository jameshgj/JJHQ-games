// random little worlds: a broken floor with walls, caves, water, ice and one or two stairs laid by real Builds (rules rB)
import {V,made,lem,game,clone,SNOW,HARD,WATER,DT} from './lib.mjs';
export function rng(a){return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
export function world(seed,o={}){const q=rng(seed*7919+13),I=(a,b)=>a+Math.floor(q()*(b-a+1));const W=220,H=180,L=made(W,H);
 L.put(0,150+I(0,20),W-1,H-1,q()<.3?WATER:SNOW);                   // the bottom
 if(q()<.3)L.put(0,172,W-1,H-1,SNOW);
 let x=0,y=100;const tops=[];
 while(x<W){const len=I(8,60),th=q()<.5?I(1,11):I(12,50);const kind=q();
  if(kind<.22){const gap=I(3,45);if(q()<.4){const d=I(2,8);L.put(x,y+d,x+gap-1,y+40,WATER);L.put(x,y+30,x+gap-1,y+44,SNOW);}x+=gap;continue;}
  L.put(x,y,x+len-1,y+th-1,q()<(o.ice??.2)?HARD:SNOW);
  if(q()<.25){const k=I(1,Math.min(12,th));const at=x+I(0,len-1);L.put(at,y+(q()<.5?0:I(0,th-1)),at+I(0,14),y+k,HARD);}
  tops.push([x,x+len-1,y]);if(q()<.35){const ww=I(2,26),hh=I(10,70),wx=x+I(0,len-1);L.put(wx,y-hh,wx+ww,y-1,q()<.2?HARD:SNOW);if(q()<.3)L.put(wx,y-I(1,hh),wx+I(0,ww),y-1,HARD);}
  x+=len;if(q()<.4)y+=I(-9,9);}
 if(q()<.25){const a=I(0,W-40);L.put(a,y-I(20,45),a+I(5,60),y-I(46,60),SNOW);const rf=y-I(19,30);L.put(a,rf-I(1,9),a+I(5,60),rf,SNOW);}
 // dust: small bites out of the surface
 for(let i=0;i<6;i++){const a=I(0,W-3),b=y+I(-20,4);L.put(a,b,a+I(0,3),b+I(0,4),q()<.5?0:SNOW);}
 const s=game(V.rB,L);s.spawned=10;s.home=0;
 const place=(x,dir)=>{for(let k=0;k<30;k++){for(let j=40;j<H-3;j++){const c=j*W+Math.floor(x);if(s.grid.solid[c]&&!s.grid.solid[c-W]&&!s.grid.water[c-W]){let ok=true;for(let u=1;u<=17;u++)if(s.grid.solid[c-u*W]&&!s.grid.stair[c-u*W])ok=false;if(ok&&q()<.7)return {x,y:j,dir};}}x+=.37;if(x>W-6)x=6;}return null;};
 const nb=o.stairs??I(0,2);
 for(let n=0;n<nb;n++){const p=place(6+q()*(W-14),q()<.5?1:-1);if(!p)continue;const b=lem(s,p.x,p.y,p.dir);if(V.rB.give(s,b,'build'))for(let k=0;k<400&&b.state==='build';k++)V.rB.step(s,DT);s.lems.length=0;s.over=false;s.hopeless=false;s.passed=false;s.lost=0;}
 s.time=0;s.stuck=false;s.busyAt=0;s.counts={guard:9,dig:9,tunnel:9,slant:9,climb:0,glide:9,build:9};
 return {L,s,q,I,place,W,H};}
