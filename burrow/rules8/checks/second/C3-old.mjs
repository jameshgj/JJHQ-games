// random small rooms, many cutters: invariants. node C3.mjs new|old N seed0
import {room,box,tw,put,G,S,w,h} from './Clib.mjs';import {OLD,NEW,sol,st,gr} from './lib.mjs';
const [,,tag,N,S0]=process.argv,R=tag==='old'?OLD:NEW,F={},T={};
const f=(k,seed,d)=>{(F[k]??={n:0,ex:[]}).n++;if(F[k].ex.length<4)F[k].ex.push(seed+': '+d);};
for(let n=0;n<+N;n++){const seed=+S0+n,r=R.createRandom(seed),I=(a,b)=>a+Math.floor(r()*(b-a+1));
 const s=room(R,{guard:9,dig:9,tunnel:9,slant:9,build:9});box(s,0,100+I(0,2)*20,w,180,1);if(r()<.3)box(s,I(60,160),90,I(170,260),180,0);
 for(let k=I(1,5);k>0;k--){const x=I(-10,300),y=I(20,110);box(s,Math.max(0,x),y,Math.min(w,x+I(3,60)),y+I(3,70),r()<.12?3:1);}
 for(let k=I(1,6);k>0;k--){let x=I(5,260),y=I(40,110);const d=r()<.5?1:-1;for(let q=0;q<I(1,9);q++){tw(s,Math.max(0,x),y,Math.min(w,x+15),y+5);x+=10*d;y-=3;}}
 const lems=[];for(let k=I(2,6);k>0;k--){const x=I(30,290);let c=[];for(let y=20;y<178;y++)if(sol(s,x,y)&&![...Array(17).keys()].some(q=>gr(s,x,y-1-q)))c.push(y);if(c.length)lems.push(put(s,x+r(),r()<.5?1:-1,c[I(0,c.length-1)]));}
 if(!lems.length)continue;
 const near=r()<.5;if(near&&lems.length>1){lems[1].x=lems[0].x+(r()-.5)*12;lems[1].y=lems[0].y;}
 const start={...s.counts};let turn=null;const led=new Map();const sh=new Uint8Array(w*h);const snap=()=>{for(let c=0;c<w*h;c++)sh[c]=!s.grid.solid[c]?0:s.grid.stair[c]?2:1;};snap();
 for(const l of lems){let t=0;Object.defineProperty(l,'t',{enumerable:true,get:()=>t,set:v=>{t=v;turn=l;}});}
 s.emit=(t,d)=>{if(t==='step'){snap();const e=led.get(turn);if(e&&e.job==='tunnel')e.sill=true;}
  if(t==='dug'){let g=0,q=0;for(let c=0,z=s.grid.solid;c<w*h;c++)if(sh[c]&&!z[c]){if(sh[c]===2)q++;else g++;const i=c%w,j=(c-i)/w;if(i<d.i0||i>d.i1||j<d.j0||j>d.j1)f('cell outside the dug box',seed,'');sh[c]=0;}
   if(q&&!g)f('pieces went without ground',seed,s.time.toFixed(2));const e=led.get(turn);if(e){if(g&&e.back)f('ground after given back',seed,e.job);e.g+=g;}else if(g)f('ground cut by one with no job on my list',seed,turn&&turn.state);}
  if(t==='say'&&/given back/.test(s.say)){const e=led.get(turn);if(!e)f('given back, not on my list',seed,s.say);else{if(e.back)f('given back twice',seed,e.job);if(e.g)f('given back after ground',seed,e.job);if(!s.say.includes(e.job))f('wrong job named',seed,s.say);e.back=true;}}};
 const dt=[1/60,1/30,1/20,.0127][I(0,3)],stick=new Map();
 for(let k=0;k<24/dt;k++){
  if(s.time<14&&r()<dt*1.6){const a=lems.filter(l=>l.alive);if(a.length){const b=a[I(0,a.length-1)],j=['tunnel','tunnel','tunnel','dig','slant','build','guard'][I(0,6)];
    const b4=JSON.stringify([b.x,b.y,b.state,b.dir]);const ok=R.give(s,b,j);if(ok&&j!=='guard'&&j!=='build'){led.set(b,{job:j,g:0,back:false,x:b.x,y:b.y,onst:!!st(s,Math.floor(b.x),Math.floor(b.y))});T[j]=(T[j]||0)+1;}else if(ok)led.set(b,{job:j,g:0});}}
  if(r()<dt*.2){const g=lems.find(l=>l.state==='guard');if(g)R.release(s,g);}
  R.step(s,dt);
  for(const j in s.counts)if(s.counts[j]<0||s.counts[j]>start[j])f('count out of range',seed,j);
  let out={tunnel:0,dig:0,slant:0};
  for(const [b,e] of led)if(['tunnel','dig','slant'].includes(e.job)&&!e.done&&(b.state!==e.job)&&b.aim?.job!==e.job){e.done=true;
    const no=!e.back&&s.counts[e.job]>=0;if(!e.g&&!e.back&&s.say!==R.REFUSAL.hard)f('SPENT NO GROUND',seed,e.job+' t'+s.time.toFixed(2));if(e.back)T.back=(T.back||0)+1;
    if(e.job==='tunnel'&&e.g){let left=false;for(let c=1;c<=9&&!left;c++){const q=Math.floor(b.x)+b.dir*c;if(q<9||q>w-9)break;let t=true;for(let m=1;m<=10;m++)if(!gr(s,q,Math.floor(b.y)-m)||s.grid.hard[(Math.floor(b.y)-m)*w+q])t=false;left=t;}
      if(left&&e.g<190&&s.say!==R.REFUSAL.hard){const k=(e.onst?'sliver, given on a stair':'sliver, given on ground')+(e.sill?', piece laid':'');T[k]=(T[k]||0)+1;}}}
  for(const b of lems)if(b.alive&&b.state!=='dead'){const X=Math.floor(b.x),Y=Math.floor(b.y);
    const ins=gr(s,X,Y-2)&&gr(s,X,Y-11);const air=['walk','guard'].includes(b.state)&&![...Array(11).keys()].some(q=>sol(s,X,Y+q));
    if(ins||air){const z=stick.get(b)??0;stick.set(b,z+dt);if(z<1&&z+dt>=1)f(ins?'inside ground 1 s':'walking on air 1 s',seed,b.state+' '+X+','+Y+' t'+s.time.toFixed(1));}else stick.delete(b);
    if(!Number.isFinite(b.x+b.y))f('NaN',seed,'');}
 }}
console.log(tag,N,JSON.stringify(T));for(const k in F)console.log('  ',k,F[k].n,F[k].ex.join(' | '));
