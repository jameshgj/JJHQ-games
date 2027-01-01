// Mask proof: from the cliff top, through anything not hard, WITHOUT the cave: does it reach the face or below y 514?
import {cells} from './k.mjs'; const W=480,at=(x,y)=>cells[y*W+x];
const kind=(x,y)=>{const c=at(x,y);return !(c&1)?'air':c&2?'hard':'soft'};
const face={};for(let y=375;y<625;y++){const k=kind(379,y)+'/'+kind(380,y);(face[k]??=[]).push(y);} console.log('face col 379/380:',Object.entries(face).map(([k,v])=>k+' y '+v[0]+'..'+v.at(-1)+' ('+v.length+')').join('; '));
function fill(cave){const seen=new Uint8Array(W*1040),q=[];for(let x=0;x<380;x++){q.push([x,379]);seen[379*W+x]=1}
 let exitFace=[],deep=0,inC=0;while(q.length){const[x,y]=q.pop();deep=Math.max(deep,y);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<379||X>=W)continue;
  if(X>=380){if(Y>=380)exitFace.push(Y);continue;} if(seen[Y*W+X]||kind(X,Y)==='hard')continue;
  if(kind(X,Y)==='air'&&Y>=455&&Y<500){inC++;if(!cave)continue;} seen[Y*W+X]=1;q.push([X,Y]);}}
 return{deepest:deep,exits:exitFace.length?[Math.min(...exitFace),Math.max(...exitFace)]:'none',touchesCave:inC>0};}
console.log('cave barred:',fill(false),' cave allowed:',fill(true));
