// The stairs on a level whose end comes near a soft wall (chest height within 24) but whose Tunnel is refused for want of a floor: how near is the wall, how wide the crack?
import {N,load,make,clone,empty,lem,draw,DT,rng,any,ground,twig,hardc} from './h.mjs';import {floors} from './places.mjs';
const [name,showN]=[process.argv[2],+process.argv[3]||0];const L=load(name,{build:20,tunnel:20});const base=make(N,L);const F=floors(base,{x0:12,x1:L.level.size.w-13});
const tab={};const ex=[];let n=0,near=0,taken=0;
for(const [i,j] of F)for(const dir of [1,-1]){const s=empty(N,L,[lem(0,i+0.5,j,dir)]);const b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/20);if(s.ev.steps.length<2)continue;n++;
  const p=s.ev.steps.at(-1),end=dir>0?p.i1:p.i0,y=p.j0;let chest=null,floor=null;for(let d=1;d<=40;d++){const c=end+dir*d;if(c<2||c>L.level.size.w-3)break;if(chest===null&&ground(s,c,y-11))chest=hardc(s,c,y-11)?-1:d;if(floor===null)for(let q=0;q<=9;q++)if(ground(s,c,y+q))floor=d;}
  if(chest===null||chest<0||chest>24)continue;near++;const ok=N.give(s,b,'tunnel');if(ok){taken++;continue;}
  const key='wall at chest '+(chest<=7?'1-7':chest<=14?'8-14':'15-24')+', '+(floor===null?'no floor within 40':floor<=15?'floor at '+floor:floor<=20?'floor 16-20 away':'floor 21-40 away')+', '+s.refusal.code;tab[key]=(tab[key]||0)+1;ex.push([chest,floor,i,j,dir,end,y,s.refusal.text,s]);}
console.log(name,'stairs',n,'ending within 24 of a soft wall at chest height',near,'Tunnel from the top taken',taken,JSON.stringify(tab,null,1));
ex.sort((a,b)=>a[0]-b[0]);for(const e of ex.filter((_,q)=>q%Math.ceil(ex.length/Math.max(1,showN))===0).slice(0,showN)){const [c,f,i,j,dir,end,y,t,s]=e;console.log('build from',i+0.5,j,dir>0?'right':'left','stair ends at column',end,'row',y,'| wall at chest',c,'floor',f,'|',t);console.log(draw(s,Math.max(0,Math.min(end-20,end+dir*34)),Math.min(479,Math.max(end+20,end+dir*34)),y-22,y+14));}
