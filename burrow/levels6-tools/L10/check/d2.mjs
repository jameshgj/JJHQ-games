// d, second part: Build to lemming 0 at x196. Guard 1 to the 1st/2nd/3rd coming back while x>160 (every 2nd frame). Guard 2 to the next one
// walking left at x<=X2; guard 1 sent walking DL s after that (or only at the end, DL=99).
import {R,F,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import fs from 'node:fs';
const base=fresh();let built=0,fr=0;const back=[],out=[];
while(base.time<11){if(!built){const b=base.lems[0];if(b&&b.x>=196)built=R.give(base,b,'build');}
 for(const b of base.lems)if(built&&b.id&&b.alive&&b.dir<0&&b.x<240&&!back.includes(b.id))back.push(b.id);
 if(built&&fr++%2===0)for(let k=0;k<3&&k<back.length;k++){const b=base.lems[back[k]];if(!b.alive||b.state!=='walk'||b.dir>0||b.x<=160)continue;
  const row={k:k+1,x:+b.x.toFixed(1),t:+base.time.toFixed(2),r:{}};
  for(const X2 of [145,110,75])for(const DL of [.3,2,5,99]){const s=clone(base);R.give(s,s.lems[b.id],'guard');let g2=0,rel=0;
   const r=play(s=>{if(!g2){const l=s.lems.find(l=>l.alive&&l.id!==b.id&&l.state==='walk'&&l.dir<0&&l.x<=X2&&l.x>54.6&&Math.abs(l.y-300)<10);if(l&&R.give(s,l,'guard'))g2=s.time;}
    else if(!rel&&s.time>=g2+DL&&s.lems[b.id].state==='guard'){R.release(s,s.lems[b.id]);rel=1;}},{state:s,limit:140});
   row.r[X2+'/'+DL]=r.home;}
  out.push(row);}
 R.step(base,F);}
fs.writeFileSync('d2.json',JSON.stringify(out));
for(const k of [1,2,3]){const a=out.filter(o=>o.k===k);console.log('back#',k,'places',a.length,'x',a[0].x,'..',a.at(-1).x,'best per place min/max',Math.min(...a.map(o=>Math.max(...Object.values(o.r)))),Math.max(...a.map(o=>Math.max(...Object.values(o.r)))));
 for(const q in a[0].r){const h={};for(const o of a)h[o.r[q]]=(h[o.r[q]]||0)+1;console.log('  ',q,JSON.stringify(h));}}
