// Standable places, from the raw grid: column i, row j: solid at j, 17 clear rows above, no water at the body.
import {ground,any,wet} from './h.mjs';
export function floors(s,{x0=4,x1,y0=0,y1}={}){
  const {w,h}=s.level.size;x1??=w-5;y1??=h-1;const out=[];
  for(let i=x0;i<=x1;i++){let clear=0;for(let j=Math.max(0,y0-30);j<=y1;j++){if(any(s,i,j)){if(clear>=17&&j>=y0&&!wet(s,i,j-2))out.push([i,j]);clear=0;}else clear++;}}
  return out;
}
// brinks: where, walking in dir from a floor, the next column has no floor within 9 below (a drop of more than a step) or is water
export function brinks(s,opt){
  const F=floors(s,opt),set=new Set(F.map(([i,j])=>i+','+j)),out=[];
  for(const [i,j] of F)for(const dir of [1,-1]){
    const n=i+dir;let f=null;let blocked=false;
    for(let k=1;k<=17;k++)if(k>9&&any(s,n,j-k))blocked=true;
    for(let k=-9;k<=9&&f===null;k++)if(any(s,n,j+k)&&!any(s,n,j+k-1))f=j+k;
    if(blocked)continue;
    const isWet=f!==null?wet(s,n,f-2):false;
    if(f===null||isWet){let d=0;while(j+d<s.level.size.h&&!any(s,n,j+d)&&!wet(s,n,j+d))d++;out.push({x:dir>0?i+1:i,i,j,dir,wet:isWet||wet(s,n,j+d),drop:d});}
  }
  return out;
}
