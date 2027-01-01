import fs from 'node:fs';
export const ROOT=process.env.GAME;if(!ROOT)throw new Error('set GAME=<tree>');
export const R=await import(process.env.RULES||ROOT+'/engine/rules.js');
export function load(n){const d=ROOT+'/levels/'+n+'/';return {level:JSON.parse(fs.readFileSync(d+'level.json')),cells:new Uint8Array(fs.readFileSync(d+'mask.bin')),name:n};}
export const emitter=(s)=>{s.deaths=[];s.maxDrop=0;s.emit=(t,d)=>{if(t==='lost')s.deaths.push(d.how+'@'+Math.round(d.x)+','+Math.round(d.y));if(t==='landed')s.maxDrop=Math.max(s.maxDrop,d.drop);};return s;};
export function make(L){const s=R.createGame(L.level,L.cells);emitter(s);return s;}
export function clone(s){const g={};for(const k in s.grid)g[k]=s.grid[k].slice();
 const lems=s.lems.map(l=>({...l,aim:l.aim?{...l.aim}:null}));
 const o={...s,grid:g,lems,seen:new Set(s.seen),counts:{...s.counts}};const d=s.deaths.slice(),m=s.maxDrop;emitter(o);o.deaths=d;o.maxDrop=m;return o;}
export const DT=1/30;
// run to an end: over, or stuck, or limit; releases guards when only guards remain
export function finishRun(s,{limit=300,rel=true,until=null}={}){let r=0;
 while(!s.over&&s.time<limit){R.step(s,DT);if(until&&until(s))return s;if(s.fast&&s.hopeless)return s;
  if(s.guardsOnly&&rel){for(const b of s.lems)if(b.alive&&b.state==='guard')R.release(s,b);}
  if(s.stuck)break;}
 return s;}
export function out(s){return {home:s.home,lost:s.lost,left:s.lems.filter(b=>b.alive).length,stuck:s.stuck,over:s.over,t:+s.time.toFixed(1),deaths:s.deaths};}
export function cls(s){return s.home===10?'all':s.home>=8?'pass':(10-s.lost<8)?'lost':s.stuck?'stuck':s.over?'lost':'timeout';}
