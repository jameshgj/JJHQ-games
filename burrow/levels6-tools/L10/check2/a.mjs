// a: the mask; b: no taps; h: falls on the solution's way; steps off the lip
import {R,level,cells,fresh,F} from './lib.mjs';import {play} from './full.mjs';import fs from 'node:fs';
const w=480,c=(x,y)=>cells[y*w+x];
let bad=0;for(let x=14;x<=53;x++)for(let y=300;y<560;y++)if(c(x,y)&1)bad++;console.log('solid cells in x14-53 y300-559:',bad);
let lo=999;for(let x=14;x<=53;x++){let y=300;while(!(c(x,y)&1))y++;lo=Math.min(lo,y);}console.log('highest shaft floor',lo);
// ice lining: per row y 300..603 is there a full hard run? list min width of hard run starting at the wall face
let gap=[],minw=99;for(let y=300;y<604;y++){let x=14;while(!(c(x,y)&1))x++;let n=0;while(c(x+n,y)&2)n++;if(n===0)gap.push([y,x]);else if(n<minw)minw=n;}
console.log('rows of the inner wall whose face is not ice:',gap.length,JSON.stringify(gap.slice(0,6)),JSON.stringify(gap.slice(-3)),'thinnest ice',minw);
let non=[];for(let x=56;x<=369;x++){if(x>=241&&x<=275)continue;let y=282;while(!(c(x,y)&1))y++;let n=0;while(c(x,y+n)&2)n++;if(n<15)non.push([x,y,n]);}console.log('top floor columns x56-369 with <15 ice:',JSON.stringify(non.slice(0,5)),non.length);
let pool=[];for(let y=306;y<344;y++){for(const x of [240,276])if(!(c(x,y)&2))pool.push([x,y]);}console.log('pool side cells not ice',pool.length);
// lip: walk every pace off

const s=fresh();while(s.time<12)R.step(s,F);console.log('b: no taps deaths first 3:',JSON.stringify(s.deaths.slice(0,3)),'first out',level.spawn.first);
for(const v of [.93,1,1.07]){const g=fresh();while(!g.lems.length)R.step(g,F);const l=g.lems[0];l.dir=-1;l.v=24*v;l.x=140;let t=g.time;while(l.alive&&g.time<20)R.step(g,F);console.log('lip walk v',v,JSON.stringify(g.deaths.filter(d=>d.x<60)[0]));}
