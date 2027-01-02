// 4. my own taps
import {level,P,JOBS,DT,clone,fresh,nOpen,give,step,settle,walker,canFinish} from './lib.mjs';
function play(upto){ let s=fresh(); const sol=['dig','tunnel','slant','tunnel','dig']; const st=[clone(s)]; for(let k=0;k<5;k++){ const p=P[k]; for(let f=0;f<4000&&nOpen(s)===k;f++){ step(s,DT); for(const b of s.lems) if(walker(b)&&b.y===p.y){ if(p.t==='gap'&&!(b.dir>0?b.x>=p.a+2&&b.x<p.a+6:b.x<=p.b-2&&b.x>p.b-6)) continue; const d=clone(s); if(give(d,d.lems[b.id],sol[k])){ settle(d); if(nOpen(d)>k){ s=d; break; } } } } st.push(clone(s)); } return st; }
const st=play(); 
function at(s,y,x,dir){ s=clone(s); for(let f=0;f<9000;f++){ step(s,DT); const b=s.lems.find(b=>walker(b)&&b.y===y&&b.dir===dir&&Math.abs(b.x-x)<.5); if(b) return {s,b}; } return null; }
function tap(name,stage,y,x,dir,job){ const q=at(st[stage],y,x,dir); if(!q){ console.log(name,'| no walker comes there'); return; } const {s,b}=q; const before=s.counts[job], ok=give(s,b,job); const txt=ok?'taken':'refused: '+s.refusal.text; settle(s); const r=canFinish(s);
  console.log(`${name} | ${job} x${x} y${y} ${dir>0?'R':'L'} | ${txt} | openings ${stage}->${nOpen(s)}, ${job} ${before}->${s.counts[job]} | then finished: ${r.ok} home ${r.home} | said: ${s.say}`); return s; }
tap('1 Dig 5 short of gap 1',0,300,365,1,'dig');
tap('2 Dig just past gap 1, coming back',0,300,366,-1,'dig');
tap('3 Slant late on gap 1 (on white snow)',0,300,391,1,'slant');
tap('4 Slant where gap 2 needs it, walking left, late',2,430,156,-1,'slant');
tap('5 Dig on the buried pocket by the burrow',0,300,209,1,'dig');
tap('6 Slant at the pocket under room 1',1,430,333,-1,'slant');
tap('6b Dig on the pocket in the third floor',3,560,104,1,'dig');
tap('7 Tunnel facing away from wall 1',1,430,400,1,'tunnel');
tap('8 Slant at the foot of wall 1',1,430,286,-1,'slant');
tap('9 Dig at the foot of wall 1',1,430,286,-1,'dig');
tap('10 Tunnel beside the burrow',0,300,110,1,'tunnel');
tap('11 Dig last unit of gap 3',4,560,380,1,'dig');
tap('12 Dig at the left lip of gap 2, walking right',2,430,154,1,'dig');
tap('13 Dig on snow left beside open gap 1',1,300,390,-1,'dig');
tap('14 Tunnel wrong way in room 2L',3,560,200,-1,'tunnel');
// 15 two Tunnels at each wall = the double-tap habit
let s=clone(st[1]); for(const [k,y] of [[1,430],[3,560]]){ let n=0; for(let f=0;f<6000&&nOpen(s)<=k;f++){ step(s,DT); if(nOpen(s)===2&&k===3){ for(const b of s.lems) if(walker(b)&&b.y===430&&b.x>153&&b.x<170&&s.counts.slant===2) give(s,b,'slant'); } const b=s.lems.find(b=>walker(b)&&b.y===y&&b.dir===P[k].from&&(k!==1||b.x>284)); if(n<2&&b&&s.counts.tunnel){ if(give(s,b,'tunnel')) n++; } } console.log('15 double Tunnel at',P[k].n,'taken',n,'tunnels left',s.counts.tunnel,'openings',nOpen(s)); }
for(let f=0;f<120*30&&!s.stuck;f++) step(s,DT); console.log('   after: stuck said',s.stuck,'at',s.time.toFixed(0),'lost',s.lost,'can finish',canFinish(s).ok);
