// Item 3: Guard on #1 at X; ONE Build each way at every unit from 72 to 250, given on the floor, the slope or the bottom.
// Lost? Home with one stair? Pinned (a walker that in the last 45 s does not go the whole way rock to Guard)? Biggest fall? Highest feet near the rock?
import {play,isStair} from './lib.mjs';
const X=+(process.argv[2]??400), edit=process.argv[3]||null;
const near=(x,dir,w=0.6)=>(s)=>s.lems.find(b=>b.alive&&b.state==='walk'&&!(b.turn>0)&&b.dir===dir&&!isStair(s,b.x,b.y+0.5)&&Math.abs(b.x-x)<w)??null;
for(const dir of [-1,1]){const out={lost:[],home:[],pinned:[],refused:[]};let drop=0,dropAt='',top=999,topAt='',n=0;
  for(let x=72;x<=250;x++){const rng=new Map();let hi=999;
    const r=play([{job:'guard',id:0,x:X,dir:1},{job:'build',pick:near(x,dir)}],{until:105,stopStuck:false,edit,onStep:(s)=>{for(const b of s.lems)if(b.alive&&b.state!=='guard'){
      if(b.x<76&&b.state==='walk'&&b.y<hi)hi=b.y; if(s.time>58){const q=rng.get(b.id)??[b.x,b.x];q[0]=Math.min(q[0],b.x);q[1]=Math.max(q[1],b.x);rng.set(b.id,q);}}}});
    const g=r.given[1];if(!g)continue;if(!g.ok){out.refused.push(g.x);continue;}n++;const k=`${g.x}(y${g.y})`;
    if(r.lost)out.lost.push(k+':'+r.lost);if(r.home)out.home.push(k+':'+r.home);
    for(const [id,q] of rng)if(r.state.lems[id].alive&&(q[0]>100||q[1]<X-20)){out.pinned.push(`${k} #${id+1} ${q.map(v=>v.toFixed(0))}`);break;}
    for(const e of r.events)if(e.type==='landed'&&e.drop>drop){drop=e.drop;dropAt=k+' lands x '+e.x;}
    if(hi<top){top=hi;topAt=k;}}
  console.log(`Guard ${X} ${edit??''} dir ${dir>0?'right':'left'}: ${n} taken, refused ${out.refused.length}${out.refused.length?` (x ${Math.min(...out.refused)}..${Math.max(...out.refused)})`:''}; biggest fall ${drop} (${dropAt}); highest feet at the rock y ${top} (${topAt})`);
  for(const k of ['lost','home','pinned'])console.log(`   ${k}: ${out[k].length} ${out[k].slice(0,8).join(' | ')}`);}
