// Level 9 (or another): can it be passed without a Guard? The level's own build, tunnel and slant as a scaffold, and everything that is left tapped at random, most of it where a stair goes left over the shaft. Now and before.
import {N,O,load,make,rng,twig} from './h.mjs';import {pathToFileURL} from 'node:url';
const [name,games,seed,from]=[process.argv[2],+process.argv[3],+process.argv[4]||1,process.argv[5]||'both'];const L=load(name);const SK=process.argv[6]==='skip';const script=(await import(pathToFileURL('/home/claude/work/out/rules8/words/levels/'+name+'/demo.js').href)).default.filter(a=>a.job!=='guard'&&!a.release);
const sets=from==='now'?[['now',N]]:[['now',N],['before',O]];const DT=1/30,T0=Date.now();
for(const [tag,R] of sets){const H={},ex=[];let n=0;for(let g=0;g<games&&Date.now()-T0<(tag==='now'?50000:95000);g++){n++;const r=rng(seed*100003+g);const s=make(R,L);const used=new Set();const late=r()<0.5?0:r()*2;const X=50+r()*100,who=Math.floor(r()*4),mode=Math.floor(r()*5),tx=r()*70;let b2=null,t2=null,log=[],stairT=0;const skipT=r()<0.25;const need={};
    while(!s.over&&s.time<170){
      for(const [i,a] of script.entries()){if(used.has(i)||(skipT&&a.job==='tunnel')||(SK&&a.job==='build'))continue;const b=s.lems.find(q=>q.alive&&a.when(q,s));if(b){used.add(i);R.give(s,b,a.job);}}
      const floorY=L.level.spawn.y;
      if(!b2&&(used.size||SK)&&s.counts.build>0){let k=0;for(const b of s.lems){if(!b.alive||b.state!=='walk'||b.dir>0||Math.abs(b.y-floorY)>12)continue;if(k++<who%3)continue;if(b.x<=X){if(R.give(s,b,'build')){b2=b;log.push('build '+b.id+'@'+b.x.toFixed(1));}break;}}}
      if(b2&&t2===null&&b2.state!=='build'&&s.counts.tunnel>0){let q=null;
        if(mode===0)q=b2;else if(mode===1)q=s.lems.find(l=>l.alive&&l!==b2&&l.state==='walk'&&l.dir<0&&twig(s,Math.floor(l.x),Math.floor(l.y+.5))&&l.x<X-tx*0.5);
        else if(mode===2)q=s.lems.find(l=>l.alive&&l!==b2&&l.state==='walk'&&l.dir<0&&l.x>X&&l.x<X+tx+4&&Math.abs(l.y-floorY)<12);       // on the ground before the stair
        else if(mode===3)q=s.lems.find(l=>l.alive&&l.state==='walk'&&l.x<X&&twig(s,Math.floor(l.x),Math.floor(l.y+.5))&&r()<0.02);else q=s.lems.find(l=>l.alive&&l.state==='walk'&&r()<0.004);
        if(q){const on=twig(s,Math.floor(q.x),Math.floor(q.y+.5));if(R.give(s,q,'tunnel')){t2=q;log.push('tunnel '+q.id+'@'+q.x.toFixed(1)+','+q.y+(on?' on the stair':''));if(on||q.aim)stairT=1;}else if(mode!==3&&mode!==4)t2=undefined;need[s.refusal?.code]=1;}}
      if(r()<0.0006&&s.counts.slant>0){const q=s.lems.find(l=>l.alive&&l.state==='walk'&&r()<0.3);if(q&&R.give(s,q,'slant'))log.push('slant '+q.id+'@'+q.x.toFixed(0)+','+q.y);}
      R.step(s,DT);if(s.stuck)break;if(s.lost>2)break;}
    const k=(s.home>=8?'PASSED':'not')+(t2?' tunnel taken':t2===undefined?' tunnel refused':' no second tunnel')+(b2?'':' no second build');H[k]=(H[k]||0)+1;if(s.home>=8)ex.push('seed '+g+' home '+s.home+' '+log.join(', '));}
  console.log(tag,name,'games',n,JSON.stringify(H));for(const e of ex.slice(0,8))console.log('   ',e);}
