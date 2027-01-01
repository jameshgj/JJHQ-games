import fs from 'node:fs';
const C='/home/claude/work/critter/';
const {createGame,step,give}=await import(C+'engine/rules.js');
const n='home-before-dark',d=C+'levels/'+n+'/';
const level=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin'));
const r=JSON.parse(fs.readFileSync(C+'tests/reports/'+n+'.json'));
for(const w of r.search.wins.slice(0,2)){const s=createGame(level,cells);let i=0,k=0;while(!s.over&&s.time<w.time+1){while(i<w.actions.length&&w.actions[i].step<=k){const a=w.actions[i++],b=s.lems[a.id];const x=Math.round(b.x),y=Math.round(b.y),dd=b.dir;give(s,b,a.job);console.log(a.job,a.id,x,y,dd)}step(s,1/30);k++;}console.log('home',s.home)}
