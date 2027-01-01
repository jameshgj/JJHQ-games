// Item 4: first Build (left) at x1, second near its top (off units back from the real end). Under eight home: what can still be done?
//  second refused (kept, two left): "begin again": Build at the brink x 238, next near ITS top. Second taken (one left): a third Build anywhere:
//  on any stair going left every 5 units, on the floor going left every 12. Share of the third's places that win.
import {play,isStair} from './lib.mjs';
const on=(s,b)=>isStair(s,b.x,b.y+0.5), X=+(process.argv[3]??330), edit=process.argv[4]||null;
const pick=(x,st,w=0.9)=>(s)=>s.lems.some(b=>b.state==='build')?null:s.lems.find(b=>b.alive&&b.state==='walk'&&!(b.turn>0)&&b.dir<0&&on(s,b)===st&&Math.abs(b.x-x)<w)??null;
const nearTop=(off,k)=>{let end=null,cnt=0,was=false;return (s)=>{const w=s.lems.find(b=>b.state==='build');if(w){if(!was)cnt++;was=true;end=w.x-6;return null;}was=false;if(cnt<k)return null;
  return s.lems.find(b=>b.alive&&b.state==='walk'&&!(b.turn>0)&&b.dir<0&&on(s,b)&&Math.abs(b.x-(end+off))<0.9)??null;};};
const G={job:'guard',id:0,x:X,dir:1},B=(p)=>({job:'build',pick:p});
const xs=(process.argv[2]??'').split(',').map(Number);let games=0;const t0=Date.now();
for(const x1 of xs){const cells=[];for(const off of [4,10,18]){
  const A=[G,B(pick(x1,false,0.6)),B(nearTop(off,1))];const r=play(A,{until:100,edit});games++;const g=r.given[2],a=r.given[1];
  if(a&&!a.ok){cells.push('first refused');break;} if(!g){cells.push('-');continue;} if(r.lost){cells.push('LOST '+r.lost);continue;} if(r.home>=8){cells.push('home');continue;}
  if(!g.ok){const q=play([...A,B(pick(238,false,0.6)),B(nearTop(6,1))],{until:160,edit});games++;cells.push('kept; again from the brink: '+(q.home>=8?'home':'home '+q.home+' lost '+q.lost));continue;}
  let n=0,w=0;const at=[];for(const [st,f,t,d] of [[true,72,x1,5],[false,80,298,12]])for(let x3=f;x3<=t;x3+=d){const q=play([...A,B(pick(x3,st))],{until:125,edit});games++;if(!q.given[3]?.ok)continue;n++;if(q.home>=8){w++;at.push(Math.round(q.given[3].x));}}
  cells.push(w?`third wins ${w}/${n} (x ${at.slice(0,6).join(' ')})`:`NO WAY (${n} tried)`);}
  console.log(x1+': '+cells.join(' | '));}
console.log(games,'games',((Date.now()-t0)/1000).toFixed(0),'s');
