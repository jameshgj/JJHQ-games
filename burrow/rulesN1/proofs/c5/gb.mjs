// 5: Digs on a real stair that are taken, walk aside (clearSpot) and are then handed back because only stair pieces are there
import {V,load,game,lem,clone} from './lib.mjs';
for(const [n,y,xs] of [['long-way-round',360,[200,220,236]],['home-before-dark',300,[200,220,236]],['hold-the-line',440,[300,340]]]){const L=await load(n),W=L.level.size.w;for(const v of ['r0','rA','rB']){const R=V[v],t={taken:0,refused:0,walksAside:0,givenBack:0,cutStair:0,cutIce:0};let ex='';
 for(const bx of xs){const s0=game(V.rB,L);for(const k in s0.counts)s0.counts[k]=9;while(!(s0.lems[0]?.x>=bx)){s0.spawned=0;V.rB.step(s0,1/60);}const b=s0.lems[0];V.rB.give(s0,b,'build');while(b.state==='build')V.rB.step(s0,1/60);s0.lems=[];s0.spawned=10;const g=s0.grid;
 for(let i=0;i<W;i++)for(let j=y-60;j<y+10;j++){const c=j*W+i;if((!g.stair[c]&&!g.wood[c])||g.solid[c-W])continue;for(const dir of [1,-1]){const s=clone(s0),q=lem(s,i+.6,j,dir);if(!R.give(s,q,'dig')){t.refused++;continue;}t.taken++;if(q.aim)t.walksAside++;for(let k=0;k<90;k++)R.step(s,1/30);if(s.counts.dig===9){t.givenBack++;ex||=[bx,i+.6,j,dir,s.say].join(' ');}
  for(let c=0;c<g.solid.length;c++)if(g.stair[c]&&!s.grid.solid[c]){t.cutStair++;break;}for(let c=0;c<g.solid.length;c++)if(g.solid[c]&&g.hard[c]&&!g.stair[c]&&!s.grid.solid[c]){t.cutIce++;break;}}}}
 console.log(n,v,JSON.stringify(t),ex);}}
