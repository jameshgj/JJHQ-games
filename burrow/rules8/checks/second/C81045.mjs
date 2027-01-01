// random play with many guards, builders, tunnels. node C.mjs level games seed
import * as R from './inst.mjs';import {load,draw} from './lib.mjs';
const [,,name,N,S0]=process.argv;const L=load(name);const jobs={guard:8,dig:3,tunnel:12,slant:3,glide:4,build:14};L.level={...L.level,jobs};
let rec=new Map(),bad=[],hist={},longest=0,gives=0,backs={},walk2=0,maxWhere=null,games=0,ends={};
let cur;
globalThis.H={give(s,b,j){if(['tunnel','dig','slant','build'].includes(j)){gives++;rec.set(b,{j,t:s.time,begins:0,back:0});}},
 begin(s,b,a){const r=rec.get(b);if(cur===81045&&s.time>85)console.log(s.time.toFixed(2),b.id,a,JSON.stringify(b.aim),b.x.toFixed(2),b.y,'builders',s.lems.filter(q=>q.state==='build'||q.state==='guard').map(q=>q.state[0]+q.x.toFixed(0)+','+q.y).join(' '));r.begins++;const j=b.aim.job;if(j==='tunnel'&&r.begins>1)walk2++;},
 back(s,b,j,w){backs[j+' '+w]=(backs[j+' '+w]||0)+1;const r=rec.get(b);if(!r||r.j!==j||r.back)bad.push([cur,s.time,'back twice or without a give',j,w]);else r.back++;if(s.counts[j]>jobs[j])bad.push([cur,s.time,'count above',j]);}};
let maxB=0;
for(let g=0;g<+N;g++){const seed=+S0+g;cur=seed;const rnd=R.createRandom(seed),dt=[1/60,1/30,1/20][seed%3];rec=new Map();const s=R.createGame(L.level,L.cells,()=>{});const spent={};
 const aims=new Map();
 while(!s.over&&s.time<150){R.step(s,dt);games;
  for(const b of s.lems){if(b.aim&&b.alive){const k=rec.get(b),d=s.time-k.t;if(d>longest){longest=d;maxWhere=[seed,b.id,s.time.toFixed(1),b.aim.job];}if(d>60&&!k.rep){k.rep=1;bad.push([seed,s.time.toFixed(1),'aim for 60 s',b.id,b.x,b.y,JSON.stringify(b.aim)]);}}
   const k=rec.get(b);if(k&&k.begins>maxB){maxB=k.begins;bad.push([seed,s.time.toFixed(1),'record begins',k.begins,k.j]);}}
  if(rnd()<dt*0.9){const w=s.lems.filter(b=>b.alive&&b.state!=='dead'&&b.state!=='exit');if(!w.length)continue;const onWay=w.filter(b=>b.aim);
   const r=rnd();
   if(onWay.length&&r<0.5){ // someone near in front of a lemming on its way: guard or builder
     const a=onWay[Math.floor(rnd()*onWay.length)];const f=w.filter(b=>b!==a&&b.state==='walk'&&!b.aim&&Math.abs(b.x-a.x)<120&&Math.abs(b.y-a.y)<60);if(f.length){R.give(s,f[Math.floor(rnd()*f.length)],rnd()<0.4?'guard':'build');continue;}}
   if(r>0.93){const q=w.filter(b=>b.state==='guard');if(q.length){R.release(s,q[Math.floor(rnd()*q.length)]);continue;}}
   const b=w[Math.floor(rnd()*w.length)];const j=['tunnel','tunnel','tunnel','tunnel','build','build','build','guard','dig','slant','glide'][Math.floor(rnd()*11)];R.give(s,b,j);}
 }
 for(const [b,r] of rec){}
 for(const j in jobs)if(s.counts[j]>jobs[j]||s.counts[j]<0)bad.push([seed,'end count',j,s.counts[j]]);
 for(const [b,r] of rec)hist[r.j+' begins '+r.begins]=(hist[r.j+' begins '+r.begins]||0)+1;
}
console.log(name,'games',N,'seed',S0,'gives of cutting/building jobs',gives,'tunnel begun again after a first look',walk2,'highest begins per job',maxB,'longest aim (s)',longest.toFixed(1),JSON.stringify(maxWhere));
console.log('last job of each lemming',JSON.stringify(hist));console.log('given back',JSON.stringify(backs));console.log('reports',bad.filter(b=>b[2]!=='record begins').length,JSON.stringify(bad.slice(0,12)));
