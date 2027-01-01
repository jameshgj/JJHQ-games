import {R,load,make,DT} from './lib.mjs';import {toEnd} from './tree.mjs';import {readFileSync} from 'node:fs';
const demo=(await import((process.env.ROOT||'/home/claude/work/critter')+'/levels/hold-the-line/demo.js')).default;
for(const x of [214,170,150,130]){const L=load('hold-the-line');L.level={...L.level,jobs:{...L.level.jobs,build:3},spawn:{...L.level.spawn,x}};for(let j=390;j<406;j++)for(let i=352;i<460;i++)L.cells[j*480+i]|=1;
 let s=make(L),fd=0,h=0;while(s.time<30&&!h){R.step(s,DT);if(s.lost&&!fd)fd=s.time;if(s.hopeless)h=s.time;}
 const g=make(L),sent=[];while(!g.over&&g.time<150){for(let i=0;i<demo.length;i++){const a=demo[i];if(sent[i])continue;const b=g.lems.find(l=>l.alive&&(!a.release||l.state==='guard')&&a.when(l,g));if(b&&(a.release?R.release(g,b):R.give(g,b,a.job)))sent[i]=1;}R.step(g,DT);}
 console.log('spawn x',x,'first death',fd.toFixed(1),'lost at',h.toFixed(1),'demo home',g.home);}
