// the two "spare 0" rows of Level 8 (dig3 given early at x 145/150 on the first cave floor): finish with any tunneller and digger
const R=await import('/home/claude/work/critter/engine/rules.js');import fs from 'node:fs';
const d='/home/claude/work/critter/levels/two-ways-down';const level=JSON.parse(fs.readFileSync(d+'/level.json')),cells=new Uint8Array(fs.readFileSync(d+'/mask.bin'));
for(const [x,t] of [[145,17.7],[150,17.5]]){const s=R.createGame(level,cells);let d1=0,mv=0,tn=0,d3=0;const on=(b,y)=>b.state==='walk'&&!b.aim&&Math.abs(b.y-y)<7;const log=[];
  while(!s.over&&s.time<200){
    if(!d1){const b=s.lems.find(b=>on(b,300)&&b.dir>0&&b.x>=225&&b.x<240);if(b)d1=R.give(s,b,'dig');}
    if(!mv&&s.time>=t-0.3){const b=s.lems.find(b=>b.state==='walk'&&b.dir<0&&Math.abs(b.x-x)<2&&b.y>420&&b.y<446);if(b&&R.give(s,b,'dig')){mv=1;log.push('early dig x'+b.x.toFixed(0));}}
    if(mv&&!tn){const b=s.lems.find(b=>on(b,580)&&b.dir>0&&b.x>=176&&b.x<190);if(b&&R.give(s,b,'tunnel')){tn=1;log.push('tunnel x'+b.x.toFixed(0)+' t'+s.time.toFixed(0));}}
    if(tn&&!d3){const b=s.lems.find(b=>on(b,580)&&b.x>292&&b.x<315);if(b&&R.give(s,b,'dig')){d3=1;log.push('dig x'+b.x.toFixed(0)+' t'+s.time.toFixed(0));}}
    R.step(s,1/30);if(s.stuck&&d3)break;}
  console.log(s.lems.map(l=>l.id+':'+l.x.toFixed(0)+','+l.y.toFixed(0)+(l.dir>0?'R':'L')+l.state[0]).join(' '),'t',s.time.toFixed(0),'stuck',s.stuck);
  console.log('dig at',x,'->',log.join(', '),'-> home',s.home,'lost',s.lost,'left',JSON.stringify(s.counts));}
