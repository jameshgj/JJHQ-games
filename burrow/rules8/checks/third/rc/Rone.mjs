import {NEW,OLD,S2,FORCE,load,clone,st,draw} from './lib.mjs';import {follow,kind} from './P.mjs';
const SN3=await import('/home/claude/work/out/rules8/snap3/critter/engine/rules.js');
const [,,name,N,S0,w]=process.argv;const L=load(name);L.level={...L.level,jobs:{dig:9,slant:9,tunnel:9,guard:3,build:4,glide:10}};
let n=0,seed=+S0;const T={};
while(n<+N){seed++;const rnd=NEW.createRandom(seed),s=NEW.createGame(L.level,L.cells,()=>{});let next=4;
 while(!s.over&&s.time<100&&n<+N){NEW.step(s,1/30);if(s.time<next)continue;next=s.time+0.8+rnd()*2;const w=s.lems.filter(b=>b.alive&&b.state==='walk'&&!b.aim);if(!w.length)continue;const b=w[Math.floor(rnd()*w.length)];
  if(rnd()<0.6){NEW.give(s,b,['dig','dig','dig','slant','tunnel','guard','build','glide'][Math.floor(rnd()*8)]);continue;}
  if(rnd()<0.3)b.dir=-b.dir;const t=clone(s);t.counts.tunnel=9;t.lems=t.lems.filter(l=>l===t.lems.find(q=>q.id===b.id)||l.state==='guard');t.spawned=10;
  const me=t.lems.find(q=>q.id===b.id);n++;const x=follow(NEW,t,me,1/30);
  const sl=x.ok&&kind(x)==='SLIVER';let f=null;if(!x.ok){f=follow(FORCE,t,me,1/30);if(f.ok){const k=kind(f);T['ref '+k]=(T['ref '+k]||0)+1;}}
  if(sl||(f&&f.ok&&kind(f)!=='SLIVER')){const o=follow(OLD,t,me,1/30),z=sl?x:f;console.log(name,'seed',seed,'t',s.time.toFixed(1),'lem',b.id,'at',me.x.toFixed(3),me.y,'dir',me.dir,'snap6',kind(x),'| forced/real',kind(z),z.g,'end',z.x,z.y,z.end,'sx',z.sx,'| morning',kind(o),o.g,'| snap3',kind(follow(SN3,t,me,1/30)));
   console.log(draw(z.s,Math.floor(Math.min(me.x,z.x))-15,Math.floor(Math.max(me.x,z.x))+30,Math.floor(z.y)-24,Math.floor(z.y)+16,[me,{x:z.x,y:z.y}],z.base));}
 }}console.log(name,n,JSON.stringify(T));
