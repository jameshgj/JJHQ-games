// What a refused Tunnel on a stair says, old and new, along one stair over the water (Level 9, its own build place) and others
import {N,O,load,empty,lem,clone,twig,any,ground,DT} from './h.mjs';
for(const [n,x,y,dir] of [['long-way-round',200,361,1],['hold-the-line',318,441,1],['home-before-dark',200,302,1],['up-and-over',190,560,1],['level1',180,855,1]]){
  const L=load(n,{build:9,tunnel:9});let y0=null;
  for(const [tag,R] of [['new',N],['old',O]]){
    const s=empty(R,L,[lem(0,x,y,dir)]);for(let r=-9;r<=9;r++)if(any(s,x,y+r)&&!any(s,x,y+r-1)){s.lems[0].y=y+r;break;}
    const b=s.lems[0];if(!R.give(s,b,'build')){console.log(n,tag,'build refused',s.refusal.text);continue;}let k=0;while((b.state==='build'||b.aim)&&k++<900)R.step(s,DT);
    const P=s.ev.steps;let line='';const H={};
    for(let px=P[0].i0+1.5;px<P.at(-1).i1;px+=1){let yy=null;for(let r=P[0].j0-45;r<=P[0].j0+3;r++)if(twig(s,Math.floor(px),r)&&!any(s,Math.floor(px),r-1)){yy=r;break;}if(yy===null)continue;
      const c=clone(s);c.lems=[lem(1,px,yy,dir)];const ok=R.give(c,c.lems[0],'tunnel');const w=ok?'T':({noWall:'w',nothing:'n',hard:'h',edge:'e'})[c.refusal.code]||'?';line+=w;H[w]=(H[w]||0)+1;}
    console.log(n.padEnd(18),tag,P.length,'pieces',JSON.stringify(H),line);
  }
}
console.log('T taken, w "No wall ahead to tunnel.", n "There is nothing there to dig.", h ice and stone, e edge');
