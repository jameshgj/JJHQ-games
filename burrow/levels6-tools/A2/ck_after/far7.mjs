import {R,load,make,clone,DT} from './lib.mjs';import {taps,toEnd,rescue,show} from './tree.mjs';
const L=load('hold-the-line');
for(const withGuard of [false,true]){const s=make(L);while(!(s.lems[0]&&s.lems[0].x>=315))R.step(s,DT);R.give(s,s.lems[0],'build');
 if(withGuard){let g;while(!(g=s.lems.find(b=>b.dir<0&&b.x<185&&b.y>430&&b.y<450)))R.step(s,DT);R.give(s,g,'guard');}
 const m={};let worst=null;for(const a of taps(s,{every:0.1,bin:2,jobs:['build'],maxT:60})){if(a.at.y>450||a.at.y<430||a.at.x<410||a.at.dir<0)continue;const x=a.at.x,id=a.at.id;const v=a.ok?toEnd(clone(a.s)).home:'ref';(m[x]??=new Set()).add(v);
  if(a.ok&&v<8&&(!worst||v<worst.v)){worst={v,at:a.at,s:a.s};}}
 console.log('guard',withGuard,Object.entries(m).map(([x,v])=>x+':'+[...v].join('/')).join(' '));
 if(worst)console.log('worst',show(worst.at),worst.v,JSON.stringify(rescue(worst.s,1,{every:0.5,bin:6})));}
