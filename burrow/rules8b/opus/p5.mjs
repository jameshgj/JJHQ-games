// Claim 5. Two and three lemmings at the same ground, in every order and distance. Exact bookkeeping: whose step removed which cell.
import {N,O,load,make,clone,empty,lem,any,ground,twig,DT,rng} from './h.mjs';import {floors} from './places.mjs';
const [name,want,seed,who]=[process.argv[2],+process.argv[3]||500,+process.argv[4]||1,process.argv[5]||'new'];const R=who==='old'?O:N;
const CUT=['dig','tunnel','slant'];
const L=load(name,{dig:3,tunnel:3,slant:3,build:3,guard:3});const rnd=rng(seed*32452843+11);const base=make(R,L);const F=floors(base,{x0:26,x1:L.level.size.w-27});
const W=L.level.size.w;const H={},ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};
// an array that remembers which lemming the game is moving
function watched(arr,box){arr[Symbol.iterator]=function*(){for(let k=0;k<this.length;k++){const p=box.cur;box.cur=this[k];try{yield this[k];}finally{box.cur=p;}}};return arr;}
let games=0;
while(games<want){
  const [i,j]=F[Math.floor(rnd()*F.length)];const n=rnd()<0.6?2:3;const dir=rnd()<0.5?1:-1;const s=empty(R,L,[]);
  const box={cur:null};const ls=[];const jobs=[];
  const main=CUT[Math.floor(rnd()*3)];
  for(let k=0;k<n;k++){const x=i+rnd()+(k?(rnd()-0.5)*(rnd()<0.5?6:50):0);if(x<26||x>W-26)continue;let y=null;for(let q=0;q<=12&&y===null;q++)for(const r of [q,-q])if(y===null&&any(s,Math.floor(x),j+r)&&!any(s,Math.floor(x),j+r-1))y=j+r;if(y===null)continue;
    ls.push(lem(k,x,y,rnd()<0.75?dir:-dir,{v:24*(0.93+0.14*rnd())}));jobs.push({job:rnd()<0.75?main:['dig','tunnel','slant','build'][Math.floor(rnd()*4)],at:rnd()<0.4?0:rnd()*6,done:false});}
  if(ls.length<2)continue;games++;
  s.lems=watched(ls,box);const shadow=s.grid.solid.slice(),st=s.grid.stair.slice();
  const led=new Map();   // running job of each lemming
  const note=[];
  s.emit=(t,d)=>{if(t==='lost')s.ev.lost.push({});if(t==='step'){for(let c=0;c<0;c++);const w=W;for(let b=d.j0;b<=Math.floor(d.top+d.th);b++)for(let a=Math.max(0,d.i0);a<=Math.min(w-1,d.i1);a++){const c=b*w+a;if(s.grid.solid[c]&&!shadow[c]){shadow[c]=1;st[c]=1;}}const r=led.get(box.cur);if(r&&r.job==='build')r.laid=(r.laid||0)+1;else note.push('twig by '+(box.cur?box.cur.id:'give'));}
    if(t==='dug'){let g=0,q=0;for(let b=d.j0;b<=d.j1;b++)for(let a=d.i0;a<=d.i1;a++){const c=b*W+a;if(shadow[c]&&!s.grid.solid[c]){if(st[c])q++;else g++;shadow[c]=0;st[c]=0;}}const r=led.get(box.cur);if(!r)put('A CUT WITH NO JOB',(box.cur?box.cur.id:'?')+' '+g+' '+q);else{r.g+=g;r.q+=q;}}};
  const t0=s.time,start=JSON.stringify(ls.map((b,k)=>[+b.x.toFixed(2),b.y,b.dir,jobs[k].job,+jobs[k].at.toFixed(2)]));
  const max={...L.level.jobs};const dt=[1/120,1/60,1/30,1/20,1/10][Math.floor(rnd()*5)];
  let spentOK=0;const spent={dig:0,tunnel:0,slant:0,build:0};
  const where=()=>name+' dt '+dt.toFixed(4)+' '+start;
  let bad=false;
  while(s.time<t0+70&&!bad){
    for(let k=0;k<ls.length;k++){const q=jobs[k];if(!q.done&&s.time>=t0+q.at&&ls[k].state==='walk'&&ls[k].alive){q.done=true;const before=s.counts[q.job];box.cur=ls[k];const ok=R.give(s,ls[k],q.job);box.cur=null;q.ok=ok;if(ok){if(s.counts[q.job]!==before-1)put('COUNT AFTER GIVE',where());led.set(ls[k],{job:q.job,g:0,q:0,laid:0});}}}
    const had={...s.counts};R.step(s,dt);
    const ended={dig:[],tunnel:[],slant:[],build:[]};
    for(const [b,r] of led){const busy=b.state===r.job||b.aim?.job===r.job;if(busy)continue;led.delete(b);ended[r.job].push([b,r]);}
    for(const k of ['dig','tunnel','slant','build']){if(s.counts[k]>max[k]){put('COUNT ABOVE THE LEVEL\'S NUMBER',where()+' '+k+' '+s.counts[k]);bad=true;}
      const back=s.counts[k]-had[k],none=ended[k].filter(([b,r])=>k==='build'?!r.laid:r.g===0).length;
      if(back!==none){put(back>none?'GIVEN BACK THOUGH IT TOOK GROUND (or twice)':'NOT GIVEN BACK THOUGH IT TOOK NOTHING',where()+' '+k+' back '+back+' ended '+JSON.stringify(ended[k].map(([b,r])=>[b.id,r.g,r.q,r.laid,b.state]))+' t '+(s.time-t0).toFixed(2));bad=true;}
      for(const [b,r] of ended[k]){if(k==='build')put(r.laid?'build: laid':'build: back',"");else if(r.g===0){put(k+': back, took nothing',where());if(r.q)put(k+': BACK, BUT IT CUT '+(r.q>20?'over 20':'up to 20')+' STAIR CELLS',where()+' lemming '+b.id+' stair cells '+r.q);}else if(r.g<=10)put(k+': spent on 10 cells or fewer',where()+' lemming '+b.id+' cells '+r.g+' end '+b.state+'@'+b.x.toFixed(1)+','+b.y+' say '+s.say);else if(r.g<60)put(k+': spent on 11 to 59 cells',where()+' lemming '+b.id+' cells '+r.g+' say '+s.say);else put(k+': spent, real work','');}}
    if(s.over||ls.every(b=>!b.alive))break;if(jobs.every(q=>q.done)&&!led.size)break;
  }
  if(note.length)put('twigs of a Tunnel',note.join());
}
console.log(name,who,'seed',seed,'games',games,JSON.stringify(H,null,0));
for(const k in ex)if(/^[A-Z]/.test(k)||/10 cells|BACK,|11 to 59/.test(k)){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,+process.argv[6]||4))console.log('   ',e);}
