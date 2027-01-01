// Beyond the claims: a Tunnel given on a stair with others about: a guard or a builder in the way, a second tunneller, a glider, a stair still being built.
import {N,O,load,make,clone,empty,lem,draw,DT,rng,any,ground,twig,wet,hardc} from './h.mjs';import {floors} from './places.mjs';
const [name,tries,seed]=[process.argv[2],+process.argv[3]||300,+process.argv[4]||1];
const L=load(name,{build:20,tunnel:20,guard:20,dig:20,slant:20,glide:20});const rnd=rng(seed*7368787+5);const base=make(N,L);const F=floors(base,{x0:14,x1:L.level.size.w-15});
const H={},ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};const nG=(s)=>{let n=0;const g=s.grid;for(let c=0;c<g.solid.length;c++)if(g.solid[c]&&!g.stair[c])n++;return n;};const nT=(s)=>{let n=0;const g=s.grid;for(let c=0;c<g.stair.length;c++)n+=g.stair[c];return n;};
const on=(s,x,y0)=>{for(let r=y0-14;r<=y0+4;r++)if(twig(s,Math.floor(x),r)&&!any(s,Math.floor(x),r-1))return r;return null;};
let made=0,guardN=0;
while(made<tries&&guardN++<tries*60){const [i,j]=F[Math.floor(rnd()*F.length)];const dir=rnd()<0.5?1:-1;const x=i+rnd();const s=empty(N,L,[lem(0,x,j,dir)]);const b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/30);
  const P=s.ev.steps;if(P.length<3)continue;const top=P.at(-1);
  // does a Tunnel from the top find its wall?
  const t=clone(s);if(!N.give(t,t.lems[0],'tunnel')||!twig(s,Math.floor(b.x),Math.floor(b.y+.5)))continue;const wallx=t.lems[0].aim?t.lems[0].aim.x:b.x,wally=t.lems[0].aim?t.lems[0].aim.y:b.y;
  made++;const mode=['guard','builder','second','glide','dig the twig','slant the twig','dig after'][Math.floor(rnd()*7)];const dt=[1/120,1/60,1/30,1/15,1/10][Math.floor(rnd()*5)];
  const c=clone(s);c.lems=[];const px=wallx-dir*(3+rnd()*60);const py=on(c,px,top.j0+Math.round(Math.abs(px-wallx)*0.3));if(py===null){made--;continue;}
  const q=lem(1,px,py,dir);const at=[name,'stair',x.toFixed(2)+','+j,'dir',dir,'pieces',P.length,'top',wallx.toFixed(1)+','+wally,'| tunneller',px.toFixed(2)+','+py,'dt',dt.toFixed(3)].join(' ');
  const g0=nG(c),t0=nT(c),n0=c.counts.tunnel,e0=c.ev.steps.length;
  if(mode==='guard'||mode==='builder'){const gx=wallx-dir*rnd()*Math.max(0,(wallx-px)*dir-9.5);const gy=on(c,gx,py-4);if(gy===null)continue;const g=lem(2,gx,gy,dir);c.lems=[q,g];
    const first=rnd()<0.5;let ok;
    if(first){ok=N.give(c,q,'tunnel');if(mode==='guard'){if(!N.give(c,g,'guard'))continue;}else{g.x=wallx-dir*12;const y2=on(c,g.x,py-4);if(y2===null)continue;g.y=y2;if(!N.give(c,g,'build')){put(mode+': no second build there','');continue;}}}
    else{if(mode==='guard'){if(!N.give(c,g,'guard'))continue;}else if(!N.give(c,g,'build')){put(mode+': no second build there','');continue;}ok=N.give(c,q,'tunnel');}
    if(!ok){put(mode+(first?' after':' before')+': refused '+c.refusal.code,at+' other at '+g.x.toFixed(1)+','+g.y);continue;}
    let n=0,st=null;while(n++<4000&&(q.aim||q.state==='tunnel'||n<3)){N.step(c,dt);if(!st&&q.state==='tunnel')st=[+q.x.toFixed(1),q.y];if(!q.alive)break;}
    const back=c.counts.tunnel===n0,dug=g0-nG(c),cut=t0+c.ev.steps.slice(e0).reduce((a,z)=>a+0,0)-nT(c);const tw=c.ev.steps.slice(e0).filter(z=>Math.abs(z.len)<20&&z.q===0).length;
    const low=st&&Math.abs(st[1]-wally)>2;put(mode+(first?' after':' before')+': '+(back?'given back':dug<120?'SLIVER':'tunnelled')+(low?', STARTED LOWER THAN THE TOP':''),at+' other at '+g.x.toFixed(1)+','+g.y+' started '+st+' dug '+dug+' stair cells lost '+(t0-nT(c))+' new pieces '+(c.ev.steps.length-e0)+' end '+q.state+'@'+q.x.toFixed(1)+','+q.y+' say '+c.say);
    if(mode==='guard'){let w=0;while(w++<300)N.step(c,dt);if(g.state!=='guard')put('guard: no longer a guard afterwards ('+g.state+')',at+' guard at '+g.x.toFixed(1)+','+g.y+' started '+st);}
  }else if(mode==='second'){const gap=(rnd()<0.3?0:rnd()*40);const px2=px-dir*gap;const py2=on(c,px2,py+Math.round(gap*0.3))??null;if(py2===null)continue;const q2=lem(2,px2,py2,dir);c.lems=rnd()<0.5?[q,q2]:[q2,q];const ok=N.give(c,q,'tunnel');const delay=rnd()<0.5?0:rnd()*6;let ok2=null,n=0,T=c.time;while(n++<6000&&(ok2===null||q.aim||q.state==='tunnel'||q2.aim||q2.state==='tunnel')){if(ok2===null&&c.time>=T+delay)ok2=N.give(c,q2,'tunnel')?'taken':c.refusal.code;N.step(c,dt);}
    const pieces=c.ev.steps.slice(e0);put('second tunneller: '+ok2+', back '+(n0-(ok?1:0)-(ok2==='taken'?1:0)-c.counts.tunnel)*-1+', twigs '+pieces.length,at+' gap '+gap.toFixed(1)+' delay '+delay.toFixed(1)+' pieces '+JSON.stringify(pieces.map(z=>[z.i0,z.i1,z.j0])));
  }else if(mode==='glide'){q.glide=true;c.lems=[q];const ok=N.give(c,q,'tunnel');let n=0;while(n++<4000&&(q.aim||q.state==='tunnel'||n<3))N.step(c,dt);put('with a glider: '+(ok?(c.counts.tunnel===n0?'given back':g0-nG(c)<120?'SLIVER':'tunnelled'):'refused '+c.refusal.code),at);
  }else{ // a job given on the twig or in the tunnel's mouth afterwards
    c.lems=[q];if(!N.give(c,q,'tunnel')){put('refused '+c.refusal.code,at);continue;}let n=0;while(n++<4000&&(q.aim||q.state==='tunnel'||n<3))N.step(c,dt);const tw=c.ev.steps.slice(e0)[0];if(!tw){put(mode+': no twig here','');continue;}
    const w=lem(3,tw.i0+rnd()*(tw.i1-tw.i0+1),tw.j0,rnd()<0.6?dir:-dir);c.lems=[w];const job=mode==='dig the twig'?'dig':mode==='slant the twig'?'slant':'dig';if(mode==='dig after')w.x=(dir>0?tw.i1+1:tw.i0)+dir*rnd()*12;const h0=nT(c),gg=nG(c),m0=c.counts[job];const ok=N.give(c,w,job);if(!ok){put(mode+': refused '+c.refusal.code,at);continue;}let m=0;while(m++<4000&&(w.aim||w.state===job||m<3))N.step(c,dt);
    const lostT=h0-nT(c),took=gg-nG(c),back=c.counts[job]===m0;put(mode+': taken, '+(back?'given back':'spent')+(took<60&&!back?' ON UNDER 60 CELLS':'')+(lostT>0?', stair cells cut':''),at+' twig '+tw.i0+'-'+tw.i1+' at '+tw.j0+' given at '+w.x.toFixed(1)+' dir '+w.dir+' ground '+took+' stair cells '+lostT+' end '+w.state);}
}
console.log(name,'seed',seed,'tried',made,JSON.stringify(H,null,1));for(const k in ex)if(/[A-Z]{3}|no longer|stair cells cut/.test(k)){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,+process.argv[5]||3))console.log('   ',e);}
