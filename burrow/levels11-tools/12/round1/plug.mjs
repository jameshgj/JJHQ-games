// probe: on an ice floor of thickness T with a snow plug (surface [P,Q], widened by F below the surface row), which Dig/Slant taps are taken, and do they get through?
import {createGame, step, give} from '/home/claude/work/critter/engine/rules.js';
const W=480,H=600, Y=200;
function run(T,P,Q,F,x,dir,job){
  const cells=new Uint8Array(W*H);
  for(let j=Y;j<Y+T;j++) for(let i=0;i<W;i++){ const soft = j===Y ? (i>=P&&i<Q) : (i>=P-F&&i<Q+F); cells[j*W+i]= soft?1:3; }
  for(let j=Y+120;j<H;j++) for(let i=0;i<W;i++) cells[j*W+i]=3;
  const level={size:{w:W,h:H},spawn:{x,y:Y,dir,first:0,every:99},door:{x:5,y:500},total:1,need:1,jobs:{dig:1,slant:1},text:{start:''},seed:1};
  const s=createGame(level,cells); step(s,0.001); const b=s.lems[0]; b.x=x;
  if(!give(s,b,job)) return s.refusal.code;
  for(let t=0;t<12;t+=1/30){ step(s,1/30); if(b.y>Y+T+20) return 'THROUGH'; if(!b.alive) break; }
  return s.counts[job]?'givenback':'PARTIAL';
}
const T=+process.argv[2], F=+process.argv[3], width=+(process.argv[4]||30);
const P=200,Q=P+width;
for(const job of ['dig','slant']) for(const dir of [1,-1]){
  const out={}; for(let x=P-15;x<=Q+15;x+=0.5){ const r=run(T,P,Q,F,x,dir,job); (out[r]??=[]).push(x); }
  console.log(job,dir>0?'right':'left ', Object.entries(out).map(([k,v])=>k+' '+v[0]+'..'+v.at(-1)+' ('+v.length+')').join(' | '));
}
