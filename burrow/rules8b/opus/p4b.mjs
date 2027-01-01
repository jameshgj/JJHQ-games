// After a Tunnel on a stair: the band. Followers from the builder's place, some while it is at work, some after. Who falls through, sticks, or ends inside ground?
import {N,O,load,make,clone,empty,lem,draw,DT,rng,any,ground,twig,wet,hardc} from './h.mjs';import {floors} from './places.mjs';
const [name,want,seed]=[process.argv[2],+process.argv[3]||200,+process.argv[4]||1];
const L=load(name,{build:20,tunnel:20});const rnd=rng(seed*15485863+5);const base=make(N,L);const F=floors(base,{x0:12,x1:L.level.size.w-13});
const H={},ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};
let done=0,tries=0,twigs=0,cracks={};
while(done<want&&tries++<want*40){
  const [i,j]=F[Math.floor(rnd()*F.length)];const dir=rnd()<0.5?1:-1;const x=i+rnd();
  const s=empty(N,L,[lem(0,x,j,dir)]);const b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/30);
  if(s.ev.steps.length<1)continue;const P=s.ev.steps.length;
  const ok=N.give(s,b,'tunnel');if(!ok)continue;            // the builder itself, on its last piece
  if(!twig(s,Math.floor(b.x),Math.floor(b.y+.5))&&!b.aim)continue;
  const start=clone(s);
  // (a) the band right behind: five, 1.2 s apart, from the builder's place
  for(const mode of ['behind','after']){
    const c=clone(start);const t=c.lems[0];const dt=[1/60,1/30,1/20,1/10][Math.floor(rnd()*4)];
    if(mode==='after'){let n=0;while(n++<9000&&(t.aim||t.state==='tunnel'))N.step(c,1/30);}
    const tw=c.ev.steps.slice(P);
    const band=[];let next=c.time;let T=0;const bad=new Set();const inS=new Map();const end=c.time+90;const last=new Map(),rg=new Map();
    while(c.time<end){if(band.length<5&&c.time>=next){const f=lem(10+band.length,x,j,dir,{v:24*(0.93+0.14*rnd())});band.push(f);c.lems.push(f);next+=1.2;}
      N.step(c,dt);if(c.over)break;
      const tws=c.ev.steps.slice(P);
      for(const f of c.lems){if(!f.alive||f.state==='dead')continue;
        const lf=last.get(f.id)||{state:'walk'};
        if(f.state==='fall'&&lf.state!=='fall'){for(const q of tws){const a=Math.min(q.i0,q.i1)-2,z=Math.max(q.i0,q.i1)+2;if(f.x>=a&&f.x<=z&&Math.abs(f.y-q.j0)<14&&!f.through)bad.add('FALLS AT THE TWIG lemming '+f.id+' at '+f.x.toFixed(1)+','+f.y.toFixed(0)+' dir '+f.dir+' t+'+(c.time-start.time).toFixed(1)+' twig '+q.i0+'-'+q.i1+' at '+q.j0);}}
        if(ground(c,Math.floor(f.x),Math.floor(f.y-2))&&ground(c,Math.floor(f.x),Math.floor(f.y-11))){const t0=inS.get(f.id)??c.time;inS.set(f.id,t0);if(c.time-t0>0.6)bad.add('INSIDE GROUND lemming '+f.id+' at '+f.x.toFixed(1)+','+f.y);}else inS.delete(f.id);
        last.set(f.id,{state:f.state,x:f.x});if(c.time>end-25&&f.id>=10){const r=rg.get(f.id)||[1e9,-1e9,0,f.y];r[0]=Math.min(r[0],f.x);r[1]=Math.max(r[1],f.x);r[2]++;r[3]=f.y;rg.set(f.id,r);}}
    }
    for(const [id,r] of rg)if(r[2]*dt>20&&r[1]-r[0]<16)bad.add('STUCK IN '+(r[1]-r[0]<4?'UNDER 4':'UNDER 16')+' units: x '+r[0].toFixed(0)+' to '+r[1].toFixed(0)+' at '+r[3]);
    const tw2=c.ev.steps.slice(P);if(tw2.length>1)bad.add('MORE THAN ONE TWIG '+JSON.stringify(tw2.map(q=>[q.i0,q.i1,q.j0])));
    if(mode==='after'&&tw2.length){twigs++;const w=Math.abs(tw2[0].len)+1;cracks[w]=(cracks[w]||0)+1;}
    for(const e of bad)put(e.split(' ').slice(0,3).join(' '),mode+' | '+name+' stair from '+x.toFixed(2)+','+j+' dir '+dir+' pieces '+P+' dt '+dt.toFixed(4)+' | '+e);
    // where are they after 90 s? lost ones: where
    for(const q of c.ev.lost)put('lost '+q.how+' '+mode,name+' stair from '+x.toFixed(2)+','+j+' dir '+dir+' pieces '+P+' lost at '+q.x.toFixed(0)+','+q.y.toFixed(0));
    if(!bad.size)put('fine '+mode,'');
  }
  done++;
}
console.log(name,'seed',seed,'tunnels followed',done,'of which with a twig',twigs,'twig lengths',JSON.stringify(cracks),JSON.stringify(H));
for(const k in ex)if(/^[A-Z]/.test(k)){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,8))console.log('   ',e);}
for(const k in ex)if(/^lost/.test(k)){const m={};for(const e of ex[k]){const p=e.split('lost at ')[1];m[p]=(m[p]||0)+1;}console.log('##',k,ex[k].length,Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,8).map(q=>q.join(' x')).join('; '));}
