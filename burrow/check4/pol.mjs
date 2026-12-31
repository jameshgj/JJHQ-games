// a competent player, reacting `delay` s after a wrong job, on L7 / L9. Imperfect: looks every 0.4 s, one tap a look, guard on first back
import {R,load,make,clone,DT} from './lib.mjs';
export const GEO={'hold-the-line':{y:440,water:358,far:412,guardMax:205,lo:285,hi:352,near:210},'long-way-round':{y:360,water:241,far:300,guardMax:155,lo:170,hi:230,near:160}};
export function crosses(s,L){const G=GEO[L.name];const c=clone(s);c.emit=()=>{};const g=c.lems.filter(b=>false);const p={...c.lems[0],id:99,state:'walk',alive:true,x:G.near,y:G.y,dir:1,aim:null,turn:0,land:0,through:false,glide:false,gliding:false,v:24};
 c.lems=[p];c.spawned=10;c.counts={...c.counts};for(let t=0;t<14;t+=DT){R.step(c,DT);if(!p.alive||p.dir<0)return false;if(p.x>=G.far)return true;if(p.state==='exit')return true;}return false;}
export function play(s0,L,{delay=1,look=0.4,limit=170,V={}}={}){const G=GEO[L.name];const s=clone(s0);const t0=s.time+delay;let next=t0;const log=[];s.log=log;let cr=null;
 const on=(b)=>b.state==='walk'&&!b.aim&&Math.abs(b.y-G.y)<40;
 while(!s.over&&!s.hopeless&&s.time<limit){R.step(s,DT);if(s.time<next)continue;next=s.time+look;
  const act=(b,j)=>{if(log.length>60)return false;const ok=j==='release'?R.release(s,b):R.give(s,b,j);log.push(`${s.time.toFixed(1)} ${j}#${b.id} x${b.x.toFixed(0)}${ok?'':' REF'}`);return ok;};
  const guards=s.lems.filter(b=>b.alive&&b.state==='guard');const left=guards.find(b=>b.x<=G.guardMax+3&&b.y<G.y+20);const right=guards.filter(b=>b!==left);
  // 1 danger on the left: someone heading left with no guard there
  if(!left&&s.counts.guard>0){const b=s.lems.filter(b=>on(b)&&b.dir<0&&b.x<=G.guardMax&&b.x>30&&b.y<=G.y+3).sort((a,b)=>a.x-b.x)[0];if(b){if(act(b,'guard'))continue;}}
  cr=crosses(s,L);const building=s.lems.some(b=>b.state==='build');
  // 2 no way over: build
  if(!cr&&!building&&s.counts.build>0){const w=s.lems.filter(b=>on(b)&&b.dir>0&&b.x<G.water-3);
    // on the short stair near its end, else on the ground in the stretch
    const front=s.lems.filter(b=>on(b)&&b.y<G.y-6).sort((a,b)=>b.x-a.x)[0];const st=front&&front.dir>0&&front.x>G.lo-60&&front.x<G.far-25?front:null;if(front&&!st&&!V.ground)continue;const b=st||w.filter(b=>b.x>=G.lo&&b.x<=G.hi).sort((a,b)=>b.x-a.x)[0];if(b&&act(b,'build'))continue;}
  // stair-ends out over the water: a walker there
  if(!cr&&!building&&s.counts.build>0){const b=s.lems.filter(b=>on(b)&&b.dir>0&&b.x>=G.water-3&&b.x<G.far-20&&b.y<G.y-6).sort((a,b)=>b.x-a.x)[0];if(b&&act(b,'build'))continue;}
  // 3 send off any guard on the right once the left is held, and the way is open or the band is boxed in short of the building place
  if(right.length&&left&&(cr||(!building&&right[0].x<G.hi&&!s.lems.some(b=>on(b)&&b.x>right[0].x)))){act(right[0],'release');continue;}
  if(L.name==='long-way-round'){const o=(b,yy)=>b.state==='walk'&&!b.aim&&Math.abs(b.y-yy)<8;
   if(s.counts.tunnel>0&&R.isGround(s,375,350)&&!s.lems.some(b=>b.state==='tunnel')){const b=s.lems.find(b=>o(b,360)&&b.dir>0&&b.x>=325&&b.x<352);if(b)act(b,'tunnel');}
   if(s.counts.slant>0&&!s.lems.some(b=>b.state==='slant'||b.y>560&&b.x>60)){const b=s.lems.find(b=>o(b,470)&&b.dir<0&&b.x<425&&b.x>330);if(b)act(b,'slant');}}
  if(s.guardsOnly)for(const b of guards)R.release(s,b);
  if(s.stuck){if(!guards.length&&++s.stk>12)break;s.stk??=0;for(const b of guards)R.release(s,b);}}
 return s;}
if(process.argv[1].endsWith('pol.mjs')){const {taps,show}=await import('./tree.mjs');
 const L=load(process.argv[2]),every=+(process.argv[3]||0.5),bin=+(process.argv[4]||8);const s0=make(L);const D=[0.8,2,4];
 console.log('clean policy',D.map(d=>play(s0,L,{delay:d}).home).join('/'));const p=play(s0,L);console.log(p.log.join(' ; '));
 const rows={},bad={};
 for(const a of taps(s0,{every,bin,maxT:30})){const j=a.at.job+(a.at.dir>0?' R':' L');if(!a.ok){(rows[j]??={})['ref']=((rows[j]??={}).ref||0)+1;continue;}
  const es=D.map(d=>{let m=null;for(const V of [{},{ground:1}])for(const look of [0.4,0.7,1.1]){const e=play(a.s,L,{delay:d,V,look});if(!m||e.home>m.home)m=e;if(m.home>=8)break;}return m;});const k=es.map(e=>e.home>=8?'W':'x').join('');(rows[j]??={})[k]=(rows[j][k]||0)+1;if(k!=='WWW')console.log(show(a.at),es.map(e=>e.home).join('/'),[...new Set(es[0].deaths.map(d=>d.split(',')[0]))].join(' '),'|',es[0].log.join(' ; '));}
 console.log(JSON.stringify(rows));}
