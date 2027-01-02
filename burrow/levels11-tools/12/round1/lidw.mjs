// lid of width w in ice over a hollow: after a first Dig or Slant, is a second Dig/Slant taken on the snow that is left?
import {createGame, step, give} from '/home/claude/work/critter/engine/rules.js';
const W=480,H=600,Y=200,P=200;
function mk(w){ const c=new Uint8Array(W*H); for(let j=Y;j<Y+28;j++) for(let i=0;i<W;i++){ let v=3; if(j<Y+10&&i>=P&&i<P+w) v=1; if(j>=Y+10&&i>=P-7&&i<P+w+7) v=0; c[j*W+i]=v;} for(let j=Y+130;j<H;j++) for(let i=0;i<W;i++) c[j*W+i]=3; return c; }
const level={size:{w:W,h:H},spawn:{x:100,y:Y,dir:1,first:0,every:0.01},door:{x:5,y:500},total:2,need:1,jobs:{dig:3,slant:3},text:{start:''},seed:1};
function game(w){ const s=createGame(level,mk(w)); step(s,0.005); step(s,0.02); return s; }
const run=(s,b)=>{ for(let t=0;t<8;t+=1/30){ step(s,1/30); if(!b.alive||(b.y>Y+20)) break; } };
for(let w=14;w<=24;w++){
  let acc={dig:0,slant:0,ref:0}, bad=[], tot={dig:0,slant:0};
  for(const j1 of ['dig','slant']) for(const d1 of [1,-1]) for(let x=P+0.25;x<P+w;x+=0.5){
    const s=game(w), a=s.lems[0], b=s.lems[1]; a.x=x; a.dir=d1; b.x=50; tot[j1]++;
    if(!give(s,a,j1)) continue; acc[j1]++; run(s,a);
    // second lemming at every x of the lid that still has floor under it
    for(let x2=P+0.25;x2<P+w;x2+=0.5) for(const d2 of [1,-1]){
      if(!s.grid.solid[Y*W+Math.floor(x2)]) continue;
      for(const j2 of ['dig','slant']){
        const t=createGame(level,mk(w)); for(const k of Object.keys(s)) if(!['level','emit','random'].includes(k)) t[k]=structuredClone(s[k]);
        const q=t.lems[1]; q.x=x2; q.y=Y; q.dir=d2; q.state='walk'; q.alive=true; q.aim=null;
        const n=t.counts[j2]; if(!give(t,q,j2)) continue; run(t,q); if(t.counts[j2]<n) bad.push(j1+'@'+(x-P)+'/'+d1+' then '+j2+'@'+(x2-P));
      }
    }
  }
  const k={}; for(const s of bad){ const [a,,c]=s.split(' '); const key=a.split('@')[0]+' then '+c.split('@')[0]; k[key]=(k[key]||0)+1; }
  console.log('w='+w,'first taken dig '+acc.dig+'/'+tot.dig+' slant '+acc.slant+'/'+tot.slant,'second spent:',bad.length,JSON.stringify(k), bad[0]||'');
}
