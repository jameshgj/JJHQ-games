// checker's own harness on engine/rules.js
import fs from 'node:fs';
import * as R from '/home/claude/work/critter/engine/rules.js';
export {R};
const D=(process.env.LEVEL_DIR||'/home/claude/work/critter/levels/home-before-dark')+'/';
export const level=JSON.parse(fs.readFileSync(D+'level.json','utf8'));
export const cells=new Uint8Array(fs.readFileSync(D+'mask.bin'));
export const F=1/30;
export function fresh(lv=level,c=cells){const s=R.createGame(lv,c);s.deaths=[];s.falls=[];
 s.emit=mkEmit(s);return s;}
function mkEmit(s){return (t,d)=>{if(t==='lost')s.deaths.push({t:+s.time.toFixed(3),x:+d.x.toFixed(1),y:+d.y.toFixed(1),how:d.how});
 else if(t==='landed')s.falls.push({id:d.lem.id,drop:+d.drop.toFixed(1),x:+d.lem.x.toFixed(1),y:d.lem.y});};}
// a full copy (lems hold only plain data; aim is replaced, never mutated in place)
export function clone(s){const o={...s};o.grid={};for(const k in s.grid)o.grid[k]=s.grid[k].slice();
 o.lems=s.lems.map(l=>({...l,aim:l.aim?{...l.aim}:null}));o.counts={...s.counts};o.seen=new Set(s.seen);
 o.deaths=s.deaths.slice();o.falls=s.falls.slice();o.emit=mkEmit(o);return o;}
export const inn=(b)=>b&&b.alive&&b.state!=='dead';
export function rnd(seed){return R.createRandom(seed);}
