// Claim (c): the same seed played by both sets of rules in step. Where do they first differ, and does (a), (b) or the words account for it?
import {N,O,load,make,rng,twig,any,draw} from './h.mjs';let drawn=0;import {pathToFileURL} from 'node:url';
const [name,games,seed,sec]=[process.argv[2],+process.argv[3],+process.argv[4]||1,+process.argv[5]||40];
const ADD={'up-and-over':{tunnel:3,dig:2,slant:2,guard:2},'two-ways-down':{build:4,slant:2,guard:2},'hold-the-line':{tunnel:3,dig:2,slant:2}};const L=load(name,ADD[name]);const script=(await import(pathToFileURL('/home/claude/work/out/rules8/words/levels/'+name+'/demo.js').href)).default;
const JOBS=Object.keys(L.level.jobs).filter(j=>L.level.jobs[j]>0&&j!=='climb');const H={},ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};
const snap=(s)=>JSON.stringify([s.home,s.lost,s.stuck,s.over,s.counts,s.say,s.lems.map(b=>[b.x,b.y,b.state,b.dir,b.alive,b.aim])]);
let n=0,gives=0,steps=0,tunOnStair=0;const T0=Date.now();
for(let g=0;g<games&&Date.now()-T0<sec*1000;g++){n++;const r=rng(seed*700001+g);const a=make(N,L),b=make(O,L);const guided=r()<0.6,late=r()*2,dt=[1/60,1/30,1/20,1/10][Math.floor(r()*4)],rate=[0.05,0.2,0.6][Math.floor(r()*3)];const used=new Set(),due=new Map();let done=null;
  const act=(id,job,rel)=>{const x=a.lems[id],y=b.lems[id];if(rel){const p=N.release(a,x),q=O.release(b,y);return p===q;}
    const on=x&&twig(a,Math.floor(x.x),Math.floor(x.y+.5));const at=x?name+' seed '+g+' t '+a.time.toFixed(2)+' '+job+' to '+id+' at '+x.x.toFixed(1)+','+x.y+' dir '+x.dir+(on?' on a stair':''):'';gives++;if(job==='tunnel'&&on)tunOnStair++;
    const p=N.give(a,x,job),q=O.give(b,y,job);const pr=p?'taken':a.refusal.code,qr=q?'taken':b.refusal.code;if(pr===qr)return true;
    const key=job+(on?' on a stair':' off a stair')+': '+qr+' -> '+pr;put(key,at);if(process.env.DRAW&&q&&!p&&pr!=='edge'&&drawn++<40){console.log(key,at,'before:',y.state,y.aim?'on its way to '+y.aim.x.toFixed(1)+','+y.aim.y:'started there','others',a.lems.filter(l=>l.alive&&l!==x&&Math.abs(l.x-x.x)<40&&Math.abs(l.y-x.y)<30).map(l=>l.id+':'+l.state+'@'+l.x.toFixed(1)+','+l.y).join(' '));const X=Math.floor(x.x);{const g=(z)=>{let n=0;for(const v of z.grid.solid)n+=v;return n;};const g0=g(b),c0=b.counts.tunnel;let k=0;while(k++<3000&&(y.aim||y.state==='tunnel'))O.step(b,1/30);console.log('the tunnel as it was: dug',g0-g(b),'given back',b.counts.tunnel>c0,'ended',y.state+'@'+y.x.toFixed(1)+','+y.y,b.say);}if(process.env.DRAW==='2')console.log(draw(a,Math.max(0,X-32),Math.min(479,X+32),x.y-26,x.y+12,[{x:x.x,y:x.y}]));}
    if(!p&&!q){a.say=b.say;return true;}             // words only: play goes on alike
    done=key;return false;};
  while(!done&&!a.over&&a.time<220){
    if(guided)for(const [i,c] of script.entries()){if(used.has(i))continue;if(!due.has(i)){const q=a.lems.find(l=>l.alive&&(!c.release||l.state==='guard')&&c.when(l,a));if(q)due.set(i,[q.id,a.time+r()*late]);}const d=due.get(i);if(d&&a.time>=d[1]){used.add(i);if(!act(d[0],c.job,c.release))break;}}
    if(!done&&r()<rate*dt&&a.lems.length){const al=a.lems.filter(l=>l.alive&&l.state==='walk');const onS=al.filter(l=>twig(a,Math.floor(l.x),Math.floor(l.y+.5)));const q=onS.length&&r()<0.6?onS[Math.floor(r()*onS.length)]:al.length?al[Math.floor(r()*al.length)]:null;if(q){const j=onS.includes(q)&&r()<0.6&&JOBS.includes('tunnel')?'tunnel':JOBS[Math.floor(r()*JOBS.length)];act(q.id,j);}}
    if(!done&&r()<0.02*dt){const q=a.lems.find(l=>l.alive&&l.state==='guard');if(q)act(q.id,null,true);}
    if(done)break;N.step(a,dt);O.step(b,dt);steps++;
    if(steps%15===0&&snap(a)!==snap(b)){put('PLAY DIFFERS WITH NO SUCH CAUSE',name+' seed '+g+' t '+a.time.toFixed(2));done='x';}}
  if(!done){let same=true;for(const k in a.grid)for(let c=0;c<a.grid[k].length;c++)if(a.grid[k][c]!==b.grid[k][c]){same=false;break;}if(!same||snap(a)!==snap(b))put('END DIFFERS WITH NO SUCH CAUSE',name+' seed '+g);else H['played to the end alike']=(H['played to the end alike']||0)+1;}}
console.log(name,'games',n,'gives',gives,'of them Tunnels on a stair',tunOnStair,'steps',steps,JSON.stringify(H));for(const k in ex)if(/[A-Z]{4}|off a stair|-> taken|taken ->/.test(k)){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,3))console.log('   ',e);}
