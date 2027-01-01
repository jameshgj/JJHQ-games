// node P.mjs rooms N seed | node P.mjs level N seed.   (i) and (ii) of B
import {NEW,OLD,FORCE,load,clone,st,sol,gr,hd,draw,ahead,W,H} from './lib.mjs';
import fs from 'node:fs';
const [,,mode,N,S0]=process.argv[1].endsWith('P.mjs')?process.argv:[0,0,'rooms',0,1];const rnd=NEW.createRandom(+S0),int=(a,z)=>a+Math.floor(rnd()*(z-a+1)),pick=a=>a[Math.floor(rnd()*a.length)];
const RW=320,RH=200;
export function room(){const c=new Uint8Array(RW*RH);for(let j=120;j<RH;j++)for(let i=0;i<RW;i++)c[j*RW+i]=1;
 const level={size:{w:RW,h:RH},spawn:{x:-50,y:50,dir:1,first:1e9,every:1e9},door:{x:-500,y:-500},need:1,total:8,jobs:{build:9,dig:9,tunnel:9,slant:9,guard:9,glide:9},text:{start:'',allHome:''},backLimit:-14};
 const s=NEW.createGame(level,c,()=>{});s.spawned=8;s.home=1;return s;}
export function put(s,x,dir,y){const b={id:s.lems.length,x,y,dir,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,through:false,alive:true,lane:0,v:24*(0.93+0.14*rnd()),aim:null};s.lems.push(b);return b;}
function fill(s,i,j0,j1,v){if(i<3||i>=RW-3)return;for(let j=Math.max(0,j0);j<Math.min(RH,j1);j++){const c=j*RW+i;if(s.grid.stair[c]&&!v)continue;s.grid.solid[c]=v&1;s.grid.hard[c]=v>>1&1;s.grid.stair[c]=0;s.grid.wood[c]=0;}}
export function makeRoom(){const s=room(),dir=pick([1,-1]),mx=i=>dir>0?i:RW-1-i;const foot=20+rnd()*110;let stair=rnd()<0.8;let end=Math.floor(foot),top=120;
 if(stair){const b=put(s,dir>0?foot:RW-foot,dir,120);NEW.give(s,b,'build');const nq=int(2,12);let k=0;while(b.state==='build'&&b.q<nq&&k++<2000)NEW.step(s,1/30);s.lems=[];
  for(let j=0;j<120;j++)for(let i=0;i<RW;i++)if(s.grid.stair[j*RW+i]){end=Math.max(end,mx(i));top=Math.min(top,j);}}
 const gap=stair?int(-2,12):int(5,60),near=end+gap+1,thick=pick([2,3,5,8,12,20,40,60]);const shape=pick(['up','lean','steps','jag','hang','foot','hole','back']);
 // underside / start profile per column
 let bot=120,t0=int(20,top-14);let off=0;const slope=(rnd()*2.2-1.1);const hang=int(-14,16);let und=top-hang;
 for(let k=0;k<thick;k++){const c=near+k;let a=t0,z=120;
  if(shape==='lean'){z=Math.min(120,Math.floor(top+1+k*Math.abs(slope)*4)+int(0,1)*0+Math.max(0,int(-3,1)));} // leans out: bottom recedes
  if(shape==='back'){a=Math.max(20,Math.floor(top-2-k*Math.abs(slope)*4));}
  if(shape==='hang'){z=und;und+=int(-2,2);}
  if(shape==='jag'){off+=int(-4,4);z=Math.min(120,Math.max(top-15,top+6+off));}
  if(shape==='steps'){z=k<thick/3?top-int(0,3)+3:k<2*thick/3?top+8:120;}
  fill(s,mx(c),a,z,1);
  if(shape==='hole'&&k>2&&k<2+int(3,20))fill(s,mx(c),top-int(5,18),top+int(-3,12),0);}
 if(shape==='foot')for(let k=1;k<=int(1,12);k++)fill(s,mx(near-k),top+int(-1,10),120,1);
 if(shape==='jag'&&rnd()<0.5)for(let k=1;k<=int(1,6);k++)fill(s,mx(near-k),top+int(-14,6),top+int(6,20),1);
 const open=rnd()<0.5?int(0,30):null;if(open!==null)for(let i=Math.floor(foot)+int(0,60);i<316;i++)fill(s,mx(i),top+open,RH,0);
 const nice=rnd()<0.3?int(1,3):0;for(let k=0;k<nice;k++){const a=near+int(-12,Math.min(40,thick)),y=top+int(-28,14),ww=int(1,12),hh=int(1,8);for(let i=a;i<a+ww;i++)for(let j=y;j<y+hh;j++){const c=j*RW+mx(i);if(i>3&&i<RW-3&&s.grid.solid[c]&&!s.grid.stair[c])s.grid.hard[c]=1;}}
 // walker
 let x=rnd()<0.25?foot-rnd()*25:foot+rnd()*(end-foot);if(!stair)x=near-rnd()*30;x=Math.max(5,x);let X=dir>0?x:RW-x;let y=20;while(y<RH-1&&!sol(s,Math.floor(X),y))y++;if(y<30||y>=RH-1)return null;
 const b=put(s,X,rnd()<0.93?dir:-dir,y);return {s,b,note:shape+' gap '+gap+' thick '+thick+' open '+open+' stair '+stair};}
let L=null;export function setLevel(n){L=load(n);L.level={...L.level,jobs:{build:9,dig:9,tunnel:9,slant:9,guard:9,glide:9}};G0=NEW.createGame(L.level,L.cells,()=>{});}
if(mode!=='rooms'){L=load(mode);L.level={...L.level,jobs:{build:9,dig:9,tunnel:9,slant:9,guard:9,glide:9}};}
var G0=L&&NEW.createGame(L.level,L.cells,()=>{});
export function makeReal(){const s=clone(G0);s.lems=[];s.spawned=s.level.total;s.home=1;
 let x,y,tr=0;for(;;){if(tr++>500)return null;x=4+rnd()*(W(s)-8);y=int(30,H(s)-3);const i=Math.floor(x);if(sol(s,i,y))continue;while(y<H(s)&&!sol(s,i,y))y++;if(y>=H(s)-1)continue;let r=true;for(let k=1;k<=17;k++)if(sol(s,i,y-k))r=false;if(!r||NEW.isWater(s,x,y-2))continue;break;}
 const dir=pick([1,-1]);let b=put(s,x,dir,y);const st0=rnd();
 if(st0<0.6){ // a real stair first; then the builder itself or a walker put on it or before it
  if(NEW.give(s,b,'build')){let k=0;const nq=int(1,12);while(b.state==='build'&&b.q<nq&&k++<2500)NEW.step(s,1/30);if(!b.alive)return null;
   if(b.state==='build')b.state='walk';
   if(rnd()<0.6){s.lems=[];const xx=x+(b.x-x)*rnd()*1.0-(rnd()<0.2?dir*rnd()*20:0);let yy=Math.floor(b.y)-20;while(yy<H(s)-1&&!sol(s,Math.floor(xx),yy))yy++;if(yy>=H(s)-1||xx<3||xx>W(s)-3)return null;for(let k=1;k<=17;k++)if(gr(s,Math.floor(xx),yy-k))return null;b=put(s,xx,dir,yy);}
  }else return null;}
 b.turn=0;b.land=0;if(b.state!=='walk')return null;return {s,b,note:'real'};}
export function follow(R,s0,b0,dt){const s=clone(s0),b=s.lems.find(l=>l.id===b0.id),n=s.counts.tunnel,base=s.grid.solid.slice(),bst=s.grid.stair.slice();let stop=null,pieces=0,at=null;s.emit=(t,d)=>{if(t==='digStopped')stop=d.why;if(t==='step')pieces++;if(t==='tunnelling')at={x:b.x,y:b.y};};
 const ok=R.give(s,b,'tunnel');if(!ok)return {ok,code:s.refusal.code};const walked=!!b.aim;let k=0,sx=null;while(k++<70/0.016&&b.alive&&(b.aim||b.state==='tunnel')){if(sx===null&&b.state==='tunnel')sx=b.x;R.step(s,typeof dt==='function'?dt(k):dt);}
 let g=0;for(let c=0;c<base.length;c++)if(base[c]&&!s.grid.solid[c]&&!bst[c])g++;
 const p=at||b;const a=ahead(s,p.x,p.y,b.dir);let thru=false;if(at&&sx!==null){const w=W(s),y=Math.floor(p.y),gone=q=>{let v=0;for(let j=y-16;j<y;j++){const c=j*w+q;if(j>=0&&q>=0&&q<w&&base[c]&&!bst[c]&&!s.grid.solid[c])v++;}return v;},was=q=>{let v=0;for(let j=y-16;j<y;j++){const c=j*w+q;if(j>=0&&q>=0&&q<w&&base[c]&&!bst[c])v++;}return v;};/* columns bored at body height since the start, and beyond them, within a lemming's reach, an open column the wall used to shut off */let turned=0,q=Math.floor(sx);const e=Math.floor(p.x)+b.dir*7;for(;(e-q)*b.dir>=0;q+=b.dir){if(gone(q)>=8)turned++;else if(turned&&was(q)===0){thru=true;break;}}}return {ok,walked,g,ret:s.counts.tunnel===n,over:s.counts.tunnel>n,stop,pieces,ahead:a,thru,end:b.state,x:+p.x.toFixed(1),y:+p.y.toFixed(1),aim:!!b.aim,sx,s,base,k,alive:b.alive};}
export const kind=r=>!r.ok?'refused '+r.code:r.aim?'STILL ON ITS WAY':r.ret?(r.g?'given back, ground taken!':r.pieces?'given back after a piece':'given back'):r.g===0?'SPENT ON NOTHING':r.stop?(r.g<190?'stopped by '+r.stop+' <190':'stopped by '+r.stop+' 190+'):r.ahead&&r.g<190?(r.thru?'THIN WALL OPENED, more beyond':'SLIVER'):r.g>=400?'bored 400+':r.g>=190?'bored 190-399':'small, out';

const Q=await import('./why.mjs');const SN3=await import('/home/claude/work/out/rules8/snap3/critter/engine/rules.js');
let n=0;const cls={},ex={};
while(n<+N){const m=mode==='rooms'?makeRoom():makeReal();if(!m)continue;n++;const odd=0.005+rnd()*0.065,di=int(0,4);const dt=[1/60,1/30,1/20,odd,null][di]??(k=>0.005+((k*7919)%97)/97*0.055);
 const r=follow(NEW,m.s,m.b,dt);if(r.ok)continue;const f=follow(FORCE,m.s,m.b,dt);if(!f.ok)continue;const K=kind(f);if(!['THIN WALL OPENED, more beyond','small, out','bored 190-399'].includes(K))continue;const sn=follow(SN3,m.s,m.b,dt).ok;
 const t=clone(m.s);globalThis.WHY=[];Q.give(t,t.lems.find(l=>l.id===m.b.id),'tunnel');const w=globalThis.WHY.at(-1);globalThis.WHY=null;
 let c='refused by another line than the floor one';
 if(w){const W_=W(m.s),y=w.y,d=w.dir;const c7=Math.floor(w.x+d*7),c85=Math.floor(w.x+d*8.5);const cells=[];for(let i=Math.min(c7,c85);i<=Math.max(c7,c85);i++)for(let j=Math.max(0,Math.floor(y-21));j<=Math.floor(y-0.01);j++)if(gr(m.s,i,j))cells.push([i,j]);
  const left=cells.filter(([i,j])=>f.s.grid.solid[j*W_+i]);
  // furthest column the forced tunnel cut in those rows
  let last=null;for(let i=0;i<W_;i++)for(let j=Math.max(0,Math.floor(y-21));j<=Math.floor(y-0.01);j++)if(f.base[j*W_+i]&&!f.s.grid.solid[j*W_+i]&&(last===null||(i-last)*d>0))last=i;
  if(!cells.length)c='floor line not the one (no ground in the strip)';
  else if(!left.length)c='A: the forced tunnel cut all of the strip\'s ground';
  else if(left.every(([i])=>(i-last)*d>0))c='B: ground left only beyond the last column cut, '+Math.min(...left.map(([i])=>(i-last)*d))+' column on';
  else c='C: strip ground left beside or behind the cut (the forced tunnel stopped sooner, or a different height)';
  if(!ex[c+K])ex[c+K]={n,note:m.note,g:f.g,x:m.b.x,y:m.b.y,dir:m.b.dir,pic:draw(f.s,Math.floor(w.x)-16,Math.floor(w.x)+18,Math.floor(y)-24,Math.floor(y)+14,[{x:w.x,y:w.y}],f.base)};}
 const key=K+' | '+(sn?'snap3 TOOK it':'snap3 refused too')+' | '+c.replace(/, \d+ column on/,'');cls[key]=(cls[key]||0)+1;}
console.log('seed',S0,JSON.stringify(cls));fs.writeFileSync('out/wide_'+S0+'.json',JSON.stringify(ex));
