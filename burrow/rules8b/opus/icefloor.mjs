// No stair at all: a Tunnel given on every floor column. Refused "hard" although, left alone, the lemming walks on and is turned by a wall that is soft at every row a tunnel would cut?
import {N,O,load,make,clone,empty,lem,any,ground,hardc,DT} from './h.mjs';import {floors} from './places.mjs';
for(const n of process.argv.slice(2)){const L=load(n,{tunnel:9});const s0=make(N,L);const res={new:[],old:[]};let tot=0;
  for(const [i,j] of floors(s0))for(const dir of [1,-1]){const x=i+0.5;
    // alone
    const c=empty(N,L,[lem(1,x,j,dir)]);const b=c.lems[0];let q=[x,j],how='long';for(let t=0;t<2400;t++){q=[b.x,b.y];N.step(c,1/30);if(!b.alive||b.state==='dead'){how='dead';break;}if(b.state==='exit'){how='home';break;}if(b.state==='fall'){how='fall';break;}if(b.dir!==dir){how='turn';break;}}
    if(how!=='turn')continue;
    // the wall where it turned: soft in all 21 rows over the next 12 columns?
    let soft=true,some=false;const cx=Math.floor(q[0]),y=q[1];for(let d=1;d<=12;d++)for(let k=1;k<=21;k++){if(hardc(s0,cx+dir*d,y-k))soft=false;if(ground(s0,cx+dir*d,y-k))some=true;}
    if(!soft||!some||cx+dir*14<2||cx+dir*14>L.level.size.w-3)continue;tot++;
    for(const [tag,R] of [['new',N],['old',O]]){const d=empty(R,L,[lem(1,x,j,dir)]);if(!R.give(d,d.lems[0],'tunnel')&&d.refusal.code==='hard')res[tag].push([i,j,dir,Math.floor(q[0]),q[1]]);}
  }
  const runs=(a)=>{const m={};for(const [i,j,dir,wx,wy] of a){const k=(dir>0?'right':'left')+' to the wall at '+wx+','+wy;(m[k]??=[]).push([i,j]);}return Object.entries(m).filter(([k,v])=>v.length>1).map(([k,v])=>'      '+k+': '+v.length+' columns: '+(()=>{const r=[];let st=null,pv=null;for(const [i] of v){if(pv!==null&&i===pv+1){pv=i;continue;}if(st!==null)r.push(st+'-'+pv);st=pv=i;}r.push(st+'-'+pv);return r.join(' ');})()).join('\n');};
  console.log(n,'places where the walk ends at a soft wall:',tot,'| refused as ice and stone: new',res.new.length,'old',res.old.length,JSON.stringify(res.new)===JSON.stringify(res.old)?'(the same places)':'(DIFFERENT places)');if(res.new.length)console.log(runs(res.new));}
