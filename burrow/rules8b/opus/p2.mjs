// Claim 2. Tunnels with no stair about: old and new side by side, every floor column, both ways, on the ten levels. Where do they differ, and who is right?
import {N,O,load,make,clone,empty,lem,any,ground,hardc,DT,hash,draw} from './h.mjs';import {floors} from './places.mjs';
const only=process.argv[2]&&process.argv[2]!=='all'?process.argv[2].split(','):['dig-down','stand-guard','soft-landing','turn-back','level1','up-and-over','hold-the-line','two-ways-down','long-way-round','home-before-dark'];
const nG=(s)=>{let n=0;const g=s.grid;for(let c=0;c<g.solid.length;c++)if(g.solid[c]&&!g.stair[c])n++;return n;};
const run=(R,L,x,y,dir,job,s0)=>{const s=s0?clone(s0):empty(R,L,[lem(1,x,y,dir)]);if(s0)s.lems=[lem(1,x,y,dir)];const b=s.lems[0],n0=s.counts[job];const ok=R.give(s,b,job);if(!ok)return {ok,why:s.refusal.code,s};let st=null,k=0;const g0=nG(s);
  while(k++<4000&&(b.aim||b.state===job||k<2)){R.step(s,DT);if(!st&&b.state===job)st=[+b.x.toFixed(1),b.y];}return {ok,s,end:[+b.x.toFixed(1),b.y,b.state],dug:g0-nG(s),back:s.counts[job]===n0,st,say:s.say};};
for(const n of only){const L=load(n,{tunnel:9,slant:9,dig:9});const s0=make(N,L);const T={};const ex=[];
  for(const job of (process.argv[3]||'tunnel').split(','))for(const [i,j] of floors(s0))for(const dir of [1,-1]){const x=i+0.37;const a=run(N,L,x,j,dir,job),b=run(O,L,x,j,dir,job);const k=job+' ';
    T[k+'tries']=(T[k+'tries']||0)+1;
    if(a.ok!==b.ok||(!a.ok&&a.why!==b.why)){T[k+'answer differs']=(T[k+'answer differs']||0)+1;ex.push([job,n,x,j,dir,'new',a.ok?'taken dug '+a.dug+' '+a.end:a.why,'old',b.ok?'taken dug '+b.dug+' '+b.end:b.why].join(' '));continue;}
    if(!a.ok){T[k+'refused alike']=(T[k+'refused alike']||0)+1;continue;}
    if(hash(a.s)===hash(b.s)&&a.back===b.back){T[k+'same']=(T[k+'same']||0)+1;if(a.end.join()!==b.end.join()){T[k+'same cells, other end']=(T[k+'same cells, other end']||0)+1;ex.push(['END',job,n,x,j,dir,'new',a.end,'old',b.end].join(' '));}}
    else{T[k+'DIFFERENT']=(T[k+'DIFFERENT']||0)+1;ex.push([job,n,x,j,dir,'new dug',a.dug,a.back?'back':'',a.end,'| old dug',b.dug,b.back?'back':'',b.end].join(' '));}
    if(a.dug<60&&!a.back){T[k+'new: spent under 60 cells']=(T[k+'new: spent under 60 cells']||0)+1;ex.push(['SLIVER new',job,n,x,j,dir,'dug',a.dug,'started',a.st,'end',a.end,'say',a.say,'| old dug',b.dug].join(' '));}
  }
  console.log(n,JSON.stringify(T));for(const e of ex.slice(0,+process.argv[4]||14))console.log('    ',e);if(ex.length>14)console.log('     ...',ex.length,'in all');}
