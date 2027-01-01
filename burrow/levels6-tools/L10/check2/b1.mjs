// 4: the ONE Build misplaced after a wrong first Guard. Guard 1 on lemming 0 at x>=GX; Guard 2 on the first one back at x<=X2; guard 1 sent walking 0.3 s later;
// then the Build to the first walker at x BX..BX+3 going DIR (right 1 / left -1), every x from the lip to 240 by 4. Rest to the end. Also: guard1 left standing (BR) for left walkers.
import {R,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import fs from 'node:fs';
const out=[];
for(const GX of [165,200,235])for(const X2 of [110,70])for(const dir of [1,-1])for(let BX=60;BX<=240;BX+=4){let g1=0,g2=0,rt=0,bt=0,who=null,bend=null,bid;
 const r=play(s=>{const l0=s.lems[0];if(!g1){if(l0&&l0.x>=GX)g1=R.give(s,l0,'guard');return;}
  if(!g2){const l=s.lems.find(l=>l.alive&&l.id>0&&l.state==='walk'&&l.dir<0&&l.x<=X2&&l.x>54.5);if(l&&R.give(s,l,'guard'))g2=s.time;return;}
  if(!rt&&s.time>=g2+.3){R.release(s,l0);rt=1;}
  if(rt&&!bt){const l=s.lems.find(l=>l.alive&&l.state==='walk'&&l.dir===dir&&l.x>=BX&&l.x<BX+3&&Math.abs(l.y-300)<10&&(l.id!==0||dir<0));if(l){const x=l.x;if(R.give(s,l,'build')){bt=s.time;who=[l.id,+x.toFixed(1)];bid=l.id;}else who??='refused '+s.refusal.code;}}
  if(bt&&!bend&&s.lems[bid].state!=='build')bend=[+s.lems[bid].x.toFixed(0),s.lems[bid].y];
 },{limit:140});
 out.push({GX,X2,dir,BX,who,bend,home:r.home,lost:r.lost,over:r.over,stuck:r.stuck,how:[...new Set(r.deaths.map(d=>d.how+Math.round(d.x/10)*10))].join()});}
fs.writeFileSync('b1.json',JSON.stringify(out));
for(const dir of [1,-1])for(const GX of [165,200,235])for(const X2 of [110,70]){console.log('guard1 at',GX,'guard2',X2,dir>0?'Build walking RIGHT':'Build walking LEFT',out.filter(o=>o.dir===dir&&o.GX===GX&&o.X2===X2).map(o=>o.BX+(Array.isArray(o.who)?'':'-none')+':'+o.home).join(' '));}
