// My own probe. node M.mjs N seed
import {NEW,OLD,S2,FORCE,clone,draw,W,H,sol,gr,st} from './rc/lib.mjs';import {room,put,follow,kind} from './rc/P.mjs';import fs from 'node:fs';
const SN3=await import('/home/claude/work/out/rules8/snap3/critter/engine/rules.js');
const [,,N,S0]=process.argv;const rnd=NEW.createRandom(+S0||77),int=(a,z)=>a+Math.floor(rnd()*(z-a+1)),pick=a=>a[Math.floor(rnd()*a.length)];
const w=320,F=120;
export function make(){const s=room(),dir=pick([1,-1]),mx=i=>dir>0?i:w-1-i;const set=(i,a,z,v)=>{if(i<1||i>=w-1)return;for(let j=Math.max(0,a);j<Math.min(200,z);j++){const c=j*w+mx(i);s.grid.solid[c]=v;s.grid.stair[c]=s.grid.wood[c]=s.grid.hard[c]=0;}};
 const face=130,shape=pick(['lean','lip','hang','ceil','thin','pit','pit']);const stair=rnd()<0.4;const hit=int(0,60)+(rnd()<.5?rnd():0);let gap=0,note='';
 const y=stair?80:F;
 if(shape==='lean'){const k=rnd()*3-1.5,t=pick([4,8,12,20,40,80]);for(let j=20;j<F;j++){const off=Math.round((y-j)*k);for(let i=face+off;i<face+off+t;i++)set(i,j,j+1,1);}note='k '+k.toFixed(2)+' t '+t;}
 if(shape==='lip'){const t=pick([3,6,10,40]);for(let i=face;i<face+t;i++)set(i,20,F,1);const n=int(1,3);for(let q=0;q<n;q++){const a=face-int(1,22),ww=int(1,8),b0=y-int(0,20),hh=int(1,12);for(let i=a;i<a+ww;i++)set(i,b0-hh,b0,1);note+=`lump@${a-face} w${ww} up${y-b0}..${y-b0+hh} `;}note+='t '+t;}
 if(shape==='hang'){const up=int(0,22),t=int(1,60);for(let i=face;i<face+t;i++)set(i,20,y-up,1);if(stair===false&&rnd()<.3)for(let i=face+int(-10,10);i<300;i++)set(i,F,200,0);note='up '+up+' t '+t;}
 if(shape==='ceil'){const up=int(17,21),t=pick([2,5,12,40]);for(let i=40;i<face;i++)set(i,20,y-up,1);for(let i=face;i<face+t;i++)set(i,20,F,1);note='ceil '+up+' t '+t;}
 if(shape==='thin'){const d=int(1,13),at=int(-20,20),t=int(1,40);for(let i=face;i<face+t;i++)set(i,20,y,1);if(!stair)for(let i=face+at;i<316;i++)set(i,F+d,200,0);else for(let i=face;i<face+t;i++)set(i,y,y+d,1);note='floor '+d+' from '+at+' t '+t;}
 if(shape==='pit'){const t=int(1,12),wd=int(1,20);for(let i=face;i<300;i++)set(i,20,F,1);for(let i=face+t;i<face+t+wd;i++)set(i,20,F+int(10,70),0);note='t '+t+' pit '+wd;}
 if(stair){gap=pick([0,0,0,1,2,3,4,5,6,7,8,9,10,11]);let end=face-gap;if(shape==='lean'||shape==='lip'){} for(let i=40;i<end;i++)for(let j=y;j<y+5;j++){const c=j*w+mx(i);if(!s.grid.solid[c])s.grid.solid[c]=s.grid.stair[c]=s.grid.wood[c]=1;}note+=' stair gap '+gap;}
 const x=face-gap-hit-0.01;if(x<45&&stair)return null;const X=dir>0?x:w-x;for(let k=1;k<=10;k++)if(sol(s,Math.floor(X),y-k))return null;if(!sol(s,Math.floor(X),y))return null;
 const b=put(s,X,dir,y);return {s,b,shape,stair,note:shape+(stair?'+':'')+' '+note+' hit '+hit.toFixed(2)+' dir '+dir};}
// what became of it: judged by a walker sent after it (rules NEW), and by the column behind the last one cut
export function judge(m,r){if(!r.ok||r.ret||!r.g)return null;const s=r.s,dir=m.b.dir,y=Math.floor(r.y);let L=null;for(let i=0;i<w;i++){let n=0;for(let j=y-17;j<y;j++)if(r.base[j*w+i]&&!sol(s,i,j))n++;if(n>=3&&(L===null||(i-L)*dir>0))L=i;}
 if(L===null)return {open:false,nib:true};
 const fr=(g,stg,i)=>{for(let j=y-17;j<y;j++)if(j>=0&&i>=0&&i<w&&g[j*w+i]&&!stg[j*w+i])return false;return i>=0&&i<w;};
 let first=null;const d0=dir>0?0:w-1;for(let q=0,i=d0;q<w;q++,i+=dir){let n=0;for(let j=y-17;j<y;j++)if(r.base[j*w+i]&&!sol(s,i,j))n++;if(n){first=i;break;}}
 let beyond=false;if(first!==null)for(let i=first;(L+dir*2-i)*dir>=0;i+=dir){if(!fr(s.grid.solid,s.grid.stair,i))break;if(i!==first&&fr(r.base,m.s.grid.stair,i)){beyond=true;break;}}
 const t=clone(s);t.lems=[];t.spawned=8;const q=put(t,m.b.x,dir,m.b.y);let mxx=q.x,why='time';for(let k=0;k<60*25;k++){NEW.step(t,1/30);if(!q.alive||q.state==='dead'){why='dead';break;}if(q.dir!==dir){why='turn';break;}mxx=q.x;if(Math.abs(q.y-y)>20){why='fell';break;}}
 return {L,beyond,why,far:+mxx.toFixed(1),pass:(Math.floor(mxx)-L)*dir>=1,open:beyond||(Math.floor(mxx)-L)*dir>=1};}
if(process.argv[1].endsWith("/M.mjs")){
const T={},ex={};const add=(R,k)=>{(T[R]??={})[k]=(T[R][k]||0)+1;};let n=0;
while(n<+N){const m=make();if(!m)continue;n++;const odd=0.004+rnd()*0.07;const dt=pick([1/60,1/30,1/20,odd]);const res={};
 for(const [nm,R] of [['morning',OLD],['snap2',S2],['snap3',SN3],['snap6',NEW]]){const r=follow(R,m.s,m.b,dt),j=judge(m,r);let k=!r.ok?'refused':r.ret?(r.g?'BACK+GROUND':'given back'):!r.g?'SPENT0':r.stop?'stopped ice/edge':j.open?(m.shape==='lip'&&r.g<190&&!j.pass?'opened a lump only':'opened'):r.g<190?'SLIVER':r.g<400?'190-399 wall left':'400+';res[nm]=[k,r,j];add(nm,k);}
 const [k6,r6,j6]=res.snap6;const rec=(c,r,j)=>{(ex[m.shape+(m.stair?'+':'')+': '+c]??=[]).push({n,note:m.note,dt,g:r.g,end:[r.x,r.y,r.end],sx:r.sx,j,all:Object.entries(res).map(([a,b])=>a+':'+b[0]+' '+(b[1].g??'')).join(' | '),pic:draw(r.s,Math.floor(Math.min(m.b.x,r.x))-12,Math.floor(Math.max(m.b.x,r.x))+30,Math.floor(r.y)-23,Math.floor(r.y)+13,[m.b,{x:r.x,y:r.y}],r.base)});};
 if(['SLIVER','SPENT0','BACK+GROUND','opened a lump only'].includes(k6))rec('(i) '+k6,r6,j6);
 if(k6==='refused'||k6==='given back'){const f=follow(FORCE,m.s,m.b,dt);if(f.ok&&!f.ret&&f.g){const j=judge(m,f);const c=f.stop?'forced stopped ice/edge':j.open?'forced OPENED':f.g>=400?'forced 400+':f.g>=190?'forced 190-399':'forced sliver';add('refused by getsIn alone',c);if(!/sliver/.test(c))rec('(ii) '+c,f,j);}}
 if(k6==='SLIVER')for(const v of ['morning','snap2','snap3'])add('snap6 sliver; '+v+' was',res[v][0]);
 if(k6==='refused')for(const v of ['snap2','snap3'])if(['opened','400+'].includes(res[v][0])){add('opened by '+v+', snap6 refuses',m.shape+(m.stair?'+':''));rec('REGR refused, '+v+' opened',res[v][1],res[v][2]);}
 if(!r6.ok&&['opened','400+','190-399 wall left'].includes(res.morning[0]))add('morning good, snap6 refused',res.morning[0]+(m.stair?' stair':''));
}
console.log('tries',n,'seed',S0);for(const k in T)console.log(k,JSON.stringify(T[k]));for(const k of Object.keys(ex).sort())console.log(k,ex[k].length);fs.writeFileSync('M_'+S0+'.json',JSON.stringify(ex));}
