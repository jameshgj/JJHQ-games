// real levels in random play with many digs and cuts (few stairs): each try on the three rules
import {NEW,OLD,S2,load,clone,st,draw} from './lib.mjs';import {follow,kind} from './P.mjs';
const MD=await import('./brk/mend/engine/rules.js'),SN3=await import('/home/claude/work/out/rules8/snap3/critter/engine/rules.js');
const [,,name,N,S0]=process.argv;const L=load(name);L.level={...L.level,jobs:{dig:9,slant:9,tunnel:9,guard:3,build:4,glide:10}};
const T={};let n=0,seed=+S0,ref=0,ex=[];const diff={};
while(n<+N){seed++;const rnd=NEW.createRandom(seed),s=NEW.createGame(L.level,L.cells,()=>{});let next=4;
 while(!s.over&&s.time<100&&n<+N){NEW.step(s,1/30);if(s.time<next)continue;next=s.time+0.8+rnd()*2;const w=s.lems.filter(b=>b.alive&&b.state==='walk'&&!b.aim);if(!w.length)continue;const b=w[Math.floor(rnd()*w.length)];
  if(rnd()<0.6){NEW.give(s,b,['dig','dig','dig','slant','tunnel','guard','build','glide'][Math.floor(rnd()*8)]);continue;}
  if(rnd()<0.3)b.dir=-b.dir;const t=clone(s);t.counts.tunnel=9;t.lems=t.lems.filter(l=>l===t.lems.find(q=>q.id===b.id)||l.state==='guard');t.spawned=10;
  const me=t.lems.find(q=>q.id===b.id);n++;const r=[OLD,S2,NEW,MD,SN3].map(R=>follow(R,t,me,1/30)),k=r.map(kind);k.forEach((x,i)=>{(T[x]??=[0,0,0,0,0])[i]++;});
  if((r[4].ok&&!r[2].ok&&!r[4].ret)||(name==='level1'&&r[0].thru&&!r[2].ok)){const p=r[4].ok?r[4]:r[0];const y=Math.floor(p.y);console.log('SNAP3-took-now-refused',name,'seed',seed,'t',s.time.toFixed(1),'lem',b.id,'at',me.x.toFixed(1),me.y,'dir',me.dir,'snap3',kind(r[4]),r[4].g,'morning',k[0],r[0].g,'now',r[2].code);console.log(draw(p.s,Math.floor(Math.min(me.x,p.x))-6,Math.floor(Math.max(me.x,p.x))+24,y-26,y+14,[{x:me.x,y:me.y}],p.base));}
  if(r[0].ok&&!r[2].ok&&!r[0].ret){const x=k[0]+' '+(r[0].thru?'through':'')+' -> '+k[2]+' (mend '+k[3]+')'+(st(t,Math.floor(me.x),me.y)?' stair':'');diff[x]=(diff[x]||0)+1;if(r[0].thru&&ex.length<2)ex.push([seed,s.time.toFixed(1),b.id,r[0].g,draw(r[0].s,Math.floor(r[0].x)-25,Math.floor(r[0].x)+25,Math.floor(r[0].y)-20,Math.floor(r[0].y)+12,[{x:r[0].x,y:r[0].y}],r[0].base)]);}
 }}
console.log(name,'tries',n,'[morning,snap2,now,mend(of snap3),snap3]',JSON.stringify(T));console.log('  taken this morning, refused now:',JSON.stringify(diff));for(const e of ex)console.log(e.slice(0,4).join(' ')+'\n'+e[4].split('\n').filter((_,i)=>i%2).join('\n'));
