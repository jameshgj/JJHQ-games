import {R} from './lib.mjs';import {play} from './full.mjs';
// builds: [id, time] pairs
export function two(id1,t1,id2,t2,o){let a=0,b=0;const log=[];return {...play((s)=>{
 if(!a&&s.time>=t1-1e-3){const l=s.lems[id1];log.push(['build1',id1,+l.x.toFixed(1),l.y,l.dir,+s.time.toFixed(3),R.give(s,l,'build')]);a=1;}
 if(a&&!b&&s.time>=t2-1e-3){const l=s.lems[id2];log.push(['build2',id2,+l.x.toFixed(1),l.y,l.dir,+s.time.toFixed(3),R.give(s,l,'build')]);b=1;}
},o),log};}
if(process.argv[2]){const [a,b,c,d,f]=process.argv.slice(2).map(Number);const r=two(a,b,c,d,f?{frame:1/f}:{});
console.log(JSON.stringify({log:r.log,home:r.home,lost:r.lost,t:r.t,over:r.over,stuck:r.stuck,did:r.did,deaths:r.deaths,counts:r.s.counts}));}
