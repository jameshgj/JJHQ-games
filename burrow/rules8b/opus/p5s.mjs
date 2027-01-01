// Two or three lemmings given a Tunnel on the same stair, in every order and distance, with exact bookkeeping of who took what. And Slants/Digs on stairs and twigs, old and new.
import {N,O,load,make,clone,empty,lem,DT,rng,any,ground,twig,hardc} from './h.mjs';import {floors} from './places.mjs';
const [name,tries,seed]=[process.argv[2],+process.argv[3]||300,+process.argv[4]||1];
const L=load(name,{build:20,tunnel:3,dig:20,slant:20});const rnd=rng(seed*86028121+5);const base=make(N,L);const F=floors(base,{x0:14,x1:L.level.size.w-15});const W=L.level.size.w;
const H={},ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};
const on=(s,x,y0)=>{for(let r=y0-14;r<=y0+4;r++)if(twig(s,Math.floor(x),r)&&!any(s,Math.floor(x),r-1))return r;return null;};
function watched(arr,box){arr[Symbol.iterator]=function*(){for(let k=0;k<this.length;k++){const p=box.cur;box.cur=this[k];try{yield this[k];}finally{box.cur=p;}}};return arr;}
let made=0,g=0;
while(made<tries&&g++<tries*60){const [i,j]=F[Math.floor(rnd()*F.length)];const dir=rnd()<0.5?1:-1;const x=i+rnd();const s=empty(N,L,[lem(0,x,j,dir)]);const b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/30);
  const P=s.ev.steps;if(P.length<3)continue;const t=clone(s);if(!N.give(t,t.lems[0],'tunnel')||!twig(s,Math.floor(b.x),Math.floor(b.y+.5)))continue;const wx=t.lems[0].aim?t.lems[0].aim.x:b.x,wy=t.lems[0].aim?t.lems[0].aim.y:b.y;made++;
  const n=rnd()<0.6?2:3,c=clone(s),ls=[],at=[];for(let q=0;q<n;q++){const px=wx-dir*rnd()*(rnd()<0.5?8:60);const py=on(c,px,P.at(-1).j0+Math.round(Math.abs(px-wx)*0.3));if(py===null)continue;ls.push(lem(q+1,px,py,dir,{v:24*(0.93+0.14*rnd())}));at.push(rnd()<0.4?0:rnd()*7);}
  if(ls.length<2)continue;const box={cur:null};c.lems=watched(ls,box);const shadow=c.grid.solid.slice(),st=c.grid.stair.slice();const led=new Map();const pieces=[];
  c.emit=(ty,d)=>{if(ty==='step'){for(let y=d.j0;y<=Math.floor(d.top+d.th);y++)for(let a=Math.max(0,d.i0);a<=Math.min(W-1,d.i1);a++){const z=y*W+a;if(c.grid.solid[z]&&!shadow[z]){shadow[z]=1;st[z]=1;}}pieces.push([d.i0,d.i1,d.j0,box.cur&&box.cur.id]);}
    if(ty==='dug'){let gr=0,tw=0;for(let y=d.j0;y<=d.j1;y++)for(let a=d.i0;a<=d.i1;a++){const z=y*W+a;if(shadow[z]&&!c.grid.solid[z]){if(st[z])tw++;else gr++;shadow[z]=0;st[z]=0;}}const r=led.get(box.cur);if(r){r.g+=gr;r.q+=tw;}else put('A CUT WITH NO JOB','');}};
  const t0=c.time,dt=[1/60,1/30,1/20,1/10][Math.floor(rnd()*4)];const ans=ls.map(()=>null);const txt=()=>name+' stair '+x.toFixed(2)+','+j+' dir '+dir+' pieces '+P.length+' wall at '+wx.toFixed(1)+','+wy+' dt '+dt.toFixed(3)+' '+JSON.stringify(ls.map((l,q)=>[l.id,at[q].toFixed(1),ans[q],led0[q]]))+' twigs '+JSON.stringify(pieces);const led0=ls.map(()=>null);
  while(c.time<t0+45){ls.forEach((l,q)=>{if(ans[q]===null&&c.time>=t0+at[q]){if(l.state!=='walk'||!l.alive){ans[q]='-';return;}box.cur=l;const ok=N.give(c,l,'tunnel');box.cur=null;ans[q]=ok?'taken':c.refusal.code;if(ok){led0[q]={g:0,q:0};led.set(l,led0[q]);}}});
    const had=c.counts.tunnel;N.step(c,dt);let none=0;for(const [l,r] of led){if(l.state==='tunnel'||l.aim)continue;led.delete(l);if(r.g===0){none++;r.back=true;}r.end=l.state+'@'+l.x.toFixed(0)+','+l.y;}
    const back=c.counts.tunnel-had;if(back!==none)put('COUNTS WRONG back '+back+' none '+none,txt());if(c.counts.tunnel>3)put('COUNT OVER THE LEVEL\'S',txt());if(c.over||(ans.every(a=>a!==null)&&!led.size))break;}
  const taken=led0.filter(Boolean);for(const r of taken)put(r.back?'given back':r.g<=10?'spent on 1 to 10 cells':r.g<120?'spent on 11 to 119 cells':'real work',txt());
  const ow=new Set(pieces.map(p=>p[3]));if(pieces.length>1)put('MORE THAN ONE TWIG',txt());
  if(pieces.length&&led0.some((r,q)=>r&&r.back&&pieces.some(p=>p[3]===ls[q].id)))put('TWIG LAID, AND ITS TUNNEL GIVEN BACK',txt());
}
console.log(name,'seed',seed,'stairs',made,JSON.stringify(H));for(const k in ex)if(/^[A-Z]|spent on/.test(k)){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,+process.argv[5]||2))console.log('   ',e);}
