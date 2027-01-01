// top-floor phase: the level cut off at y 600 (nothing below the shaft floor matters up here). >2 lost = no pass.
import {R,level,cells,F} from './lib.mjs';
export const lv={...level,size:{w:480,h:600}}; export const cc=cells.slice(0,480*600);
export function start(){const s=R.createGame(lv,cc);s.d=[];s.emit=em(s);return s;}
function em(s){return (t,d)=>{if(t==='lost')s.d.push([+s.time.toFixed(2),Math.round(d.x),d.how]);};}
export function cl(s){const o={...s},g=s.grid;o.grid={...g,solid:g.solid.slice(),wood:g.wood.slice(),stair:g.stair.slice(),dug:g.dug.slice()};
 o.lems=s.lems.map(l=>({...l,aim:l.aim?{...l.aim}:null}));o.counts={...s.counts};o.seen=new Set();o.d=s.d.slice();o.emit=em(o);return o;}
export const across=s=>s.lems.filter(b=>b.alive&&b.state!=='dead'&&b.x>292).length;
export const lostN=s=>s.lost;
// run until >2 lost, or everybody settled across, or limit
export function run(s,limit=70){while(s.time<limit&&s.lost<3&&!(s.spawned===10&&across(s)+s.lost===10&&!s.lems.some(b=>b.alive&&b.x<330&&b.dir<0)))R.step(s,F);return s;}
