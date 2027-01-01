// number 8: only gives on a stair piece where the rules without 8 say 'hard'
import {NEW,OLD,st,sol,hd,draw,clone,W,H} from './lib.mjs';import * as P from './P.mjs';import fs from 'node:fs';
const NO8=await import('./brk/no8_undone/engine/rules.js');
const [,,mode,N]=process.argv;const T={},To={},bad=[];let n=0,hits=0;
if(mode!=='rooms')P.setLevel(mode);const rnd=NEW.createRandom(4242);
while(n<+N){const m=mode==='rooms'?P.makeRoom():P.makeReal();if(!m)continue;const {s,b}=m;
 if(mode==='rooms'){ // more ice: a band of ice over the walls' upper or lower part, and both ways of facing
  if(rnd()<0.5)b.dir=-b.dir;const a=Math.floor(60+rnd()*60),z=a+3+Math.floor(rnd()*40),near=rnd()<0.5;for(let j=a;j<z;j++)for(let i=4;i<W(s)-4;i++){const c=j*W(s)+i;if(s.grid.solid[c]&&!s.grid.stair[c]&&j<120)s.grid.hard[c]=1;}
  if(near){const x=Math.floor(b.x+b.dir*(3+rnd()*25)),y=Math.floor(b.y-3-rnd()*20);for(let i=x;i<x+4;i++)for(let j=y;j<y+4;j++)if(i>4&&i<W(s)-4&&!s.grid.solid[j*W(s)+i]){s.grid.solid[j*W(s)+i]=1;s.grid.hard[j*W(s)+i]=1;}}
  // a snow wall at floor level behind the walker's way
  const wx=Math.floor(b.x+b.dir*(20+rnd()*110));for(let i=0;i<30;i++){const c=wx+b.dir*i;if(c>4&&c<W(s)-4)for(let j=60;j<120;j++)if(!sol(s,c,j)){s.grid.solid[j*W(s)+c]=1;s.grid.hard[j*W(s)+c]=0;}}}
 if(!st(s,Math.floor(b.x),Math.floor(b.y)))continue;let room=true;for(let k=1;k<=17;k++)if(sol(s,Math.floor(b.x),b.y-k)&&!st(s,Math.floor(b.x),b.y-k))room=false;if(!room)continue;n++;
 const t=clone(s),q=t.lems.find(l=>l.id===b.id);if(NO8.give(t,q,'tunnel')||t.refusal.code!=='hard')continue;hits++;
 const dt=[1/60,1/30,1/20][n%3],r=P.follow(NEW,s,b,dt),k=P.kind(r),o=P.follow(OLD,s,b,dt),ko=P.kind(o);T[k]=(T[k]||0)+1;To[ko]=(To[ko]||0)+1;
 if(r.ok&&(r.g<190||r.ret))bad.push({why:k,n,note:m.note,dt,x:b.x,y:b.y,dir:b.dir,on:1,k,g:r.g,old:ko,px:r.x,py:r.y,pic:draw(r.s,Math.floor(Math.min(b.x,r.x))-20,Math.floor(Math.max(b.x,r.x))+25,Math.floor(r.y)-26,Math.floor(r.y)+16,[b,{x:r.x,y:r.y}],r.base)});
}
console.log(mode,'gives on a stair',n,'with ice in the bite',hits,'\n this morning',JSON.stringify(To),'\n snap3       ',JSON.stringify(T));fs.writeFileSync('out/P_D'+mode+'.json',JSON.stringify(bad));
