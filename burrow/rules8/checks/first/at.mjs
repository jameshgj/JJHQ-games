// replay to a B situation and draw it: node at.mjs level seed t lem [dirflip] 
import {NEW,OLD,load,clone,tryIt,sol,st,hd} from './lib.mjs';
export function draw(s,x0,x1,y0,y1,marks=[]){for(let j=y0;j<y1;j++){let r=String(j).padStart(4)+' ';for(let i=x0;i<x1;i++){const m=marks.find(b=>Math.floor(b.x)===i&&Math.floor(b.y)-1===j);r+=m?'@':st(s,i,j)?'=':hd(s,i,j)?'#':sol(s,i,j)?'x':'.';}console.log(r);}}
