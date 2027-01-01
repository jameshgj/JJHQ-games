import {R,load,make,DT,clone} from './lib.mjs';import {toEnd,taps} from './tree.mjs';
for(const roof of [394,406,410,412]){const L=load('hold-the-line');for(let j=390;j<roof;j++)for(let i=352;i<460;i++)L.cells[j*480+i]|=1;
 const s=make(L);let G=0;while(!(s.lems[0]&&s.lems[0].x>=240))R.step(s,DT);R.give(s,s.lems[0],'build');
 while(!G){R.step(s,DT);const g=s.lems.find(b=>b.dir<0&&b.x<185&&b.state==='walk'&&b.y>430&&b.y<450);if(g){R.give(s,g,'guard');G=1;}}
 const h={};const bad=[];for(const a of taps(s,{every:0.15,bin:1,jobs:['build'],maxT:45})){if(a.at.y>450||a.at.y<430||a.at.x<336||a.at.dir<0)continue;const v=a.ok?toEnd(clone(a.s)).home:'ref';h[v]=(h[v]||0)+1;if(v<8)bad.push(a.at.x+':'+v);}
 console.log('roof',roof,'demo home',toEnd(clone(s)).home,JSON.stringify(h),bad.join(' '));}
