// d: Guard 1 on lemming 0 at every frame x 160..240 walking right. Guard 2 on the first one coming back when it is at x<=X2.
// Then BR: Build to the first walker going right that reaches x>=BX (between the guards), then guard 1 sent walking DL s later;
// RB: guard 1 sent walking first (DL s after guard 2), then the Build at the first walker going right at x>=BX. Rest to the end.
import {R,F,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import fs from 'node:fs';
const [ST,OFF]=process.argv.slice(2).map(Number);
const base=fresh();const out=[];let k=0;
while(true){const b=base.lems[0];if(base.time>5||b&&(b.x>240.5||!b.alive))break;
 if(b&&k++%ST===OFF){const gx=b.x;const s0=clone(base);if(R.give(s0,s0.lems[0],'guard')){
  const row={gx:+gx.toFixed(1),BR:{},RB:{}};
  for(const X2 of [110,70])for(const ord of ['BR','RB'])for(const DL of [.3,2])for(const BX of [165,185,200,215,228,236]){
   const s=clone(s0);let g2=0,bt=0,rt=0,g2id=-1;
   const r=play((s)=>{
    if(!g2){const l=s.lems.find(l=>l.alive&&l.id>0&&l.state==='walk'&&l.dir<0&&l.x<=X2&&l.x>54.5&&Math.abs(l.y-300)<10);if(l&&R.give(s,l,'guard')){g2=s.time;g2id=l.id;}return;}
    const canB=ord==='BR'||rt,canR=ord==='RB'?s.time>=g2+DL:bt&&s.time>=bt+DL;
    if(!bt&&canB){const l=s.lems.find(l=>l.alive&&l.state==='walk'&&l.dir>0&&l.x>=BX&&l.x<=BX+6&&Math.abs(l.y-300)<10);if(l&&R.give(s,l,'build'))bt=s.time;}
    if(!rt&&canR&&s.lems[0].state==='guard'){R.release(s,s.lems[0]);rt=s.time;}
   },{state:s,limit:140});
   const h=r.home;(row[ord].hist??={})[h]=(row[ord].hist[h]||0)+1;if(!(row[ord].best>=h)){row[ord].best=h;row[ord].how={X2,DL,BX,stuck:r.stuck};}}
  out.push(row);fs.writeFileSync(`d_${ST}_${OFF}.json`,JSON.stringify(out));}}
 R.step(base,F);}
fs.writeFileSync(`d_${ST}_${OFF}.json`,JSON.stringify(out));fs.writeFileSync(`d_${ST}_${OFF}.done`,'');
