// The bank's brink on a level, as cells, with the first pieces of a stair begun at x
import {R,load,make,clone,DT} from '/home/claude/work/out/rules8/brink/check4/lib.mjs';
const [n,xs,dirs]=[process.argv[2],process.argv[3].split(',').map(Number),+(process.argv[4]||1)];const L=load(n);
for(const X of xs){const s=make(L);while(!(s.lems[0]&&(s.lems[0].x-X)*dirs>=-0.8&&s.lems[0].dir===dirs))R.step(s,DT);const b=s.lems[0];b.x=X;const y=b.y;
 const ok=R.give(s,b,'build');console.log(n,'x',X,'y',y,ok?'taken':s.refusal.text);let k=0;while(b.state==='build'&&b.q<2&&k++<200)R.step(s,DT);
 const w=s.level.size.w;const x0=Math.floor(X)-8,x1=Math.floor(X)+22;console.log('      '+[...Array(x1-x0+1).keys()].map(i=>(x0+i)%10).join(''));
 for(let j=y-10;j<=y+16;j++){let r='';for(let i=x0;i<=x1;i++){const c=j*w+i;r+=i===Math.floor(X)&&j===y-1?'@':s.grid.stair[c]?'=':s.grid.solid[c]?(s.grid.hard[c]?'H':'#'):s.grid.water[c]?'~':'.';}console.log(String(j).padStart(5),r);}}
