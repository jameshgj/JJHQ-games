// Items 2 and 4: first Build (walking left) at x1, second on the stair `off` units back from that stair's real far end, once it is finished.
// 9/8 home: O. Lost: L. Second refused (kept): x. Nobody that way: -. Taken but under eight home: the number.
import {play,isStair} from './lib.mjs';
const X=+(process.argv[2]??330), step=+(process.argv[3]??3), edit=process.argv[4]||null, lo=+(process.argv[5]??76), hi=+(process.argv[6]??298);
export const on=(s,b)=>isStair(s,b.x,b.y+0.5);
const first=(x)=>(s)=>s.lems.find(b=>b.alive&&b.state==='walk'&&!(b.turn>0)&&b.dir<0&&!on(s,b)&&Math.abs(b.x-x)<0.6)??null;
export const second=(off)=>{let id=null,end=null;return (s)=>{const w=s.lems.find(b=>b.state==='build');if(w){id=w.id;end=w.b=w.x-6;return null;}if(end===null)return null;
  return s.lems.find(b=>b.alive&&b.state==='walk'&&!(b.turn>0)&&b.dir<0&&on(s,b)&&Math.abs(b.x-(end+off))<0.9)??null;};};
if(process.argv[1].endsWith('m9-two.mjs')){const offs=[2,5,8,12,16,20,26,32,40,50,60,70,80,90,100,110];console.log('x1    off: '+offs.map(o=>String(o).padStart(3)).join(''));let n=0;const t0=Date.now();let prev='',from=0;
for(let x1=lo;x1<=hi;x1+=step){let row='';for(const off of offs){const r=play([{job:'guard',id:0,x:X,dir:1},{job:'build',pick:first(x1)},{job:'build',pick:second(off)}],{until:105,edit});n++;
  const a=r.given[1],g=r.given[2];row+=(!a?'?':!a.ok?'r':r.lost?'L'+r.lost:!g?'-':!g.ok?'x':r.home>=8?'O':String(r.home)).padStart(3);}
  if(row!==prev){if(prev)console.log(`${from}-${x1-step}`.padEnd(11)+prev);prev=row;from=x1;}}
console.log(`${from}-${hi}`.padEnd(11)+prev);console.log(n,'games',((Date.now()-t0)/n).toFixed(0),'ms');}
