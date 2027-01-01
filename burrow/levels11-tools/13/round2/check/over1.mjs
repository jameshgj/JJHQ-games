// Can a stair lead over the Guard? Guard on #1 at X; then ONE Build to a right-walker at every unit from 72 to X-2 (any feet height).
// More than one lost with no further tap: the band is carried over (or through) the Guard.
import {play} from './lib.mjs';
const near=(x,dir,w=0.6)=>(s)=>s.lems.find(b=>b.alive&&b.state==='walk'&&!(b.turn>0)&&b.dir===dir&&Math.abs(b.x-x)<w)??null;
const Gs=(process.argv[2]??'250.4,251,252,254,256,260,264,268,272,276,280,284,288,292,296,300,310,330,360,400').split(',').map(Number);
const dx=+(process.argv[3]??1), edit=process.argv[4]??null, from=+(process.argv[5]??72), to=+(process.argv[6]??999); const t0=Date.now(); let n=0;
for(const X of Gs){let one=0,many=[],ref=0,places=0,gx=0;
  for(let x=from;x<Math.min(X-2,to);x+=dx){const r=play([{job:'guard',id:0,x:X,dir:1},{job:'build',pick:near(x,1)}],{until:75,stopStuck:false,edit});n++;
    gx=r.given[0]?.x;const g=r.given[1];if(!g)continue;if(!g.ok){ref++;continue;}places++;
    if(r.lost===1)one++;if(r.lost>1)many.push(`${g.x}(y${g.y}):${r.lost}`);}
  console.log(`guard ${gx}: ${places} places, refused ${ref}, one lost ${one}, MORE lost ${many.length}${many.length?' -> '+many.slice(0,14).join(' ')+(many.length>14?' ...':''):''}`);}
console.log('games',n,'ms each',((Date.now()-t0)/n).toFixed(1));
