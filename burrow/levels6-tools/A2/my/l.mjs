import fs from 'node:fs';
export const ROOT='/home/claude/work/critter';
export const R=await import(ROOT+'/engine/rules.js');
export const DIR=process.env.L7||ROOT+'/levels/hold-the-line';
export const level=JSON.parse(fs.readFileSync(DIR+'/level.json'));
export const cells=new Uint8Array(fs.readFileSync(DIR+'/mask.bin'));
export const DT=1/30;
export function make(){const s=R.createGame(level,cells);s.deaths=[];s.emit=(t,d)=>{if(t==='lost')s.deaths.push({how:d.how,x:Math.round(d.x),y:Math.round(d.y),t:+s.time.toFixed(2)});};return s;}
export function clone(s){const g={};for(const k in s.grid)g[k]=s.grid[k].slice();
  const o={...s,grid:g,lems:s.lems.map(l=>({...l,aim:l.aim?{...l.aim}:null})),seen:new Set(s.seen),counts:{...s.counts},deaths:s.deaths.slice()};
  o.emit=(t,d)=>{if(t==='lost')o.deaths.push({how:d.how,x:Math.round(d.x),y:Math.round(d.y),t:+o.time.toFixed(2)});};return o;}
export const onFloor=(b)=>b.state==='walk'&&b.y>400&&b.y<=441;
export function until(s,f,max=80){while(s.time<max&&!s.over){if(f(s))return true;R.step(s,DT);}return false;}
export const run=(s,T)=>{while(s.time<T&&!s.over)R.step(s,DT);return s;};
// play to the end with no more jobs: a guard is released when everyone left out is a guard, or when the game is stuck
export function end(s,limit=200){let rel=0;while(!s.over&&s.time<limit){R.step(s,DT);const gs=s.lems.filter(b=>b.alive&&b.state==='guard');
  if(s.guardsOnly)for(const b of gs)R.release(s,b);
  else if(s.stuck){if(gs.length&&rel<3){rel++;for(const b of gs)R.release(s,b);}else break;}
  if(s.hopeless&&10-s.lost<8&&s.fast)break;}return s;}
export const kind=(s)=>s.home===10?'all':s.home>=8?'pass':10-s.lost<8?'lost':'stuck';
export const give=(s,id,job)=>R.give(s,s.lems[id],job);
