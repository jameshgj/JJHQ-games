import {R,load,make,DT} from './lib.mjs';
const N=+process.argv[3],L=load(process.argv[2]),rnd=R.createRandom(77);const sites={};let g=0,maxd=0,wins=0;
for(;g<N;g++){const s=make(L);let next=rnd()*8;const log=[];while(!s.over&&!s.stuck&&s.time<200){if(s.time>next){next=s.time+0.5+rnd()*10;const w=s.lems.filter(b=>b.alive);const j=R.JOB_KEYS.filter(k=>s.counts[k]>0);if(w.length&&j.length){const b=w[Math.floor(rnd()*w.length)];if(b.state==='guard')R.release(s,b);else{const k=j[Math.floor(rnd()*j.length)];if(R.give(s,b,k))log.push(k+Math.round(b.x)+','+Math.round(b.y));}}}R.step(s,DT);}
 if(s.home>=8)wins++;for(const d of s.deaths){const [h,xy]=d.split('@'),[x,y]=xy.split(',').map(Number);const k=h+' x'+Math.floor(x/40)*40+' y'+Math.floor(y/60)*60;(sites[k]??={n:0,ex:log.join(' ')}).n++;}maxd=Math.max(maxd,s.maxDrop);}
console.log(process.argv[2],'games',g,'wins',wins,'max safe drop',maxd.toFixed(0));for(const k in sites)console.log(k,sites[k].n,sites[k].ex.slice(0,110));
