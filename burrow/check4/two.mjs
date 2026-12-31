// two random wrong taps (random job on random walker at random times within T s) in an otherwise good game; how often still answered; what kills / strands
import {R,load,make,clone,DT} from './lib.mjs';import {show} from './tree.mjs';
const n=process.argv[2],N=+process.argv[3],K=+process.argv[4],T=+process.argv[5];const L=load(n);
const pl=n==='two-ways-down'?(await import('./w8.mjs')).policy:(await import('./pol.mjs')).play;const P=(s,d,look,lim)=>n==='two-ways-down'?pl(s,d,{limit:lim??260}):pl(s,L,{delay:d,look,limit:lim??170});
const rnd=R.createRandom(4242);const h={};for(let g=0;g<N&&process.uptime()<105;g++){let s=make(L);const tt=Array.from({length:K},()=>0.8+rnd()*T).sort((a,b)=>a-b);const log=[];
 for(const t of tt){s=P(s,0.8,0.5,t);if(s.over||s.hopeless)break;for(let i=0;i<20;i++){const w=s.lems.filter(b=>b.alive&&['walk','guard'].includes(b.state)&&!b.aim);if(!w.length)break;const b=w[Math.floor(rnd()*w.length)];if(b.state==='guard'){if(rnd()<0.3){R.release(s,b);log.push('release x'+b.x.toFixed(0)+' t'+s.time.toFixed(0));break;}continue;}const js=R.JOB_KEYS.filter(k=>s.counts[k]>0&&k!=='glide');if(!js.length)break;const j=js[Math.floor(rnd()*js.length)];if(R.give(s,b,j)){log.push(show({job:j,id:b.id,x:Math.round(b.x),y:Math.round(b.y),dir:b.dir,t:+s.time.toFixed(0),lost:s.lost}));break;}}}
 const lb=s.lost;let m=null;for(const [d,l] of [[0.8,0.5],[1.5,0.4],[4,0.7]]){const e=P(s,d,l);if(!m||e.home>m.home)m=e;if(m.home>=8)break;}
 const k=m.home===10?'10':m.home>=8?'pass':m.hopeless||m.over?'lost':'stranded';h[k]=(h[k]||0)+1;if(m.home<8)console.log(k,m.home,'|',log.join(' + '),'|',[...new Set(m.deaths.map(d=>d.split(',')[0]))].join(' '),JSON.stringify(m.counts));}
console.log(n,'K',K,JSON.stringify(h));
