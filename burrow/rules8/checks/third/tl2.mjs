// floor lost at the very first step: start on a thin floor, wall t thick, d away; fractions of a unit; step lengths. taken+sliver or refused+opens?
import * as NEW from './brk/ledge/engine/rules.js';
import {OLD,FORCE,W} from './rc/lib.mjs';import {room,put,follow,kind} from './rc/P.mjs';
let T={},ex={};const w=320;
for(const dir of [1,-1])for(let t=1;t<=12;t++)for(let d=0;d<=7;d++)for(const f of [.02,.2,.5,.8,.83,.85,.9,.98])for(const dt of [1/60,1/30,1/20,0.007]){const s=room(),mx=i=>dir>0?i:w-1-i;for(let i=3;i<317;i++)for(let j=126;j<200;j++)s.grid.solid[j*w+mx(i)]=0;for(let i=130;i<130+t;i++)for(let j=20;j<120;j++)s.grid.solid[j*w+mx(i)]=1;
 const x=130-d-1+f,X=dir>0?x:w-x;const b=put(s,X,dir,120);const thick=t;const res=(R)=>{const r=follow(R,s,b,dt);if(!r.ok)return 'refused';if(r.ret)return 'given back';let c=0;for(let i=130;i<130+t;i++)if(r.s.grid.solid[110*w+mx(i)])c++;return c?'sliver(left '+c+')':'opened';};const n=res(NEW),o=res(OLD);const fo=n==='refused'?res(FORCE):'-';const k=n+' | forced '+fo+' | morning '+o;T[k]=(T[k]||0)+1;(ex[k]??=`dir ${dir} t ${t} d ${d} f ${f} dt ${dt.toFixed(3)}`);}
console.table(Object.entries(T).map(([k,v])=>({k,v,ex:ex[k]})));
