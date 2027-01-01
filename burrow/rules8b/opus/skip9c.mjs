// Level 9: can a second Build and a Tunnel now close the deadly shaft on the left, so that no Guard is needed? Old and new rules.
import {N,O,load,make,clone,lem,draw,any,ground,twig} from './h.mjs';
const L=load('long-way-round');if(process.argv[2]==='ice'){const w=L.level.size.w;for(let j=328;j<=372;j++)for(let i=0;i<20;i++){const c=j*w+i;if(L.cells[c]&1)L.cells[c]|=2;}}if(process.argv[2]==='one')L.level.jobs={...L.level.jobs,tunnel:1};const DT=1/30;
for(const [tag,R] of [['new',N],['old',O]]){const best={};let n=0,ok8=[];const H={};
  // the level's own first build at 196..208 by the first; then the first who walks left is given the second Build at X
  for(let X=54.3;X<=110;X+=1.1)for(const who of [0,1]){const s=make(R,L);let b1=false,b2=null,t=null,tn=false,sl=false;const said=[];
    while(!s.over&&s.time<200){for(const b of s.lems){if(!b.alive||b.state!=='walk')continue;
        if(!b1&&b.id===0&&b.x>=200&&b.dir>0&&Math.abs(b.y-360)<8)b1=R.give(s,b,'build');
        if(b1&&b2===null&&b.dir<0&&Math.abs(b.y-360)<8&&b.x<=X&&b.x>50){if(R.give(s,b,'build'))b2=b;else{b2=undefined;said.push('build '+s.refusal.code);}}
        if(b2&&b2!==undefined&&t===null&&b2.state!=='build'){const q=who===0?b2:s.lems.find(l=>l.alive&&l!==b2&&l.state==='walk'&&l.dir<0&&twig(s,Math.floor(l.x),Math.floor(l.y+.5)));if(q&&q.alive&&q.state==='walk'){t=R.give(s,q,'tunnel')?'taken':'refused '+s.refusal.code;}}
        if(!tn&&(b.id===0||b.id===5)&&b.dir>0&&b.x>=332&&b.x<334&&Math.abs(b.y-360)<8)tn=R.give(s,b,'tunnel');
        if(!sl&&b.dir<0&&b.x<420&&b.x>400&&Math.abs(b.y-470)<8)sl=R.give(s,b,'slant');}
      R.step(s,DT);if(s.stuck)break;}
    n++;const k=(b2?'built':'build '+(said[0]||'none'))+', tunnel '+t+', home '+(s.home>=8?'8+':s.home>=4?'4-7':'0-3');H[k]=(H[k]||0)+1;if(s.home>=8)ok8.push([X.toFixed(1),who,s.home,t].join('/'));}
  console.log(tag,'games',n,JSON.stringify(H,null,1),'passed with no Guard:',ok8.length,ok8.slice(0,12).join(' '));}
