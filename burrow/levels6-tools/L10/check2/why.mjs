// what a Dig on the stair cuts: cells of the level's own ice that a stair piece was laid over (wood on hard) near the lip and the kerb, per Build place
import {R,F,fresh,cells} from './lib.mjs';
for(const BX of [200,208,214,220,226,231,235,238]){const s=fresh();let b=0;while(s.time<18){const l=s.lems[0];if(!b&&l&&l.x>=BX)b=R.give(s,l,'build');for(const q of s.lems)if(q.id)q.alive=false;R.step(s,F);}
 const o=[];let n=0;for(let x=160;x<372;x++)for(let y=240;y<345;y++){const c=y*480+x;if(s.grid.wood[c]&&(cells[c]&1)){n++;o.push([x,y]);}}
 const xs=o.map(a=>a[0]),band=(a,b)=>o.filter(q=>q[0]>=a&&q[0]<b).length;console.log('build',BX,'stair laid over the level\'s ice:',n,'cells; x',Math.min(...xs)+'..'+Math.max(...xs),'| lip 226-240:',band(226,241),'| kerb 276-279:',band(276,280),'| block 290-307:',band(290,308));}
