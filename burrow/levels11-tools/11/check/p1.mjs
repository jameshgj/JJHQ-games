import {play,at,top,walk,brief,level} from './k.mjs';
const idle=play([],{limit:60}); console.log('IDLE first out',idle.out1.toFixed(2),'deaths',idle.dead.map(d=>d.t+'@'+d.x+','+d.y).join(' '),'home',idle.home);
let r=play([{job:'guard',when:b=>top(b)&&b.x>350},{job:'slant',when:at(260,-1)}]);
console.log('SOLUTION',brief(r)); console.log(' drops',JSON.stringify(r.land.map(l=>[l.id,l.x,l.y,l.drop])),'noCave',r.noCave);
console.log('GUARD WINDOW (slant L at 260 if walkers come that way, else R at 100)');
const sl={job:'slant',when:(b,s)=>{const g=s.lems.find(q=>q.state==='guard');return g&&(g.x>275?at(260,-1)(b):at(100,1)(b));}};
for(let id=0;id<4;id++){ const tally={}; let late=0,mn=999,mx=0;
  for(let x=171;x<=379;x+=2){ const q=play([{job:'guard',when:b=>b.id===id&&top(b)&&b.dir>0&&b.x>=x},sl]);
    const k=q.home+(q.stuck?'s':''); (tally[k]??=[]).push(x); if(q.log[0]?.ok){late=Math.max(late,q.log[0].t-q.out1);mx=Math.max(mx,q.log[0].x);} }
  console.log(' guard on',id+1,Object.entries(tally).map(([k,v])=>`home ${k}: x ${v[0]}..${v.at(-1)} (${v.length})`).join('; '),'latest tap',late.toFixed(2),'s after first out, x',mx); }
// how late can the first tap come: at time T guard on the foremost walker on top
console.log('FIRST TAP at time T (guard to foremost walker):');
for(let T=8;T<=16;T+=.5){ const q=play([{job:'guard',when:(b,s)=>s.time-.6>=T&&top(b)&&b.x===Math.max(...s.lems.filter(top).map(l=>l.x))},sl]); console.log(' T',T,'home',q.home,'lost',q.lost,'x',q.log[0]?.x);}
// slant places
console.log('SLANT place scan with guard at 350:');
for(const d of [-1,1]){ let run=[]; for(let x=4;x<=344;x+=2){const q=play([{job:'guard',when:b=>top(b)&&b.x>350},{job:'slant',when:at(x,d)}]); run.push([x,q.log[1]?(q.log[1].ok?`h${q.home}l${q.lost}${q.stuck?'s':''}`:'ref '+q.log[1].code):'never']);}
 let s=run[0]; for(let i=1;i<=run.length;i++) if(i===run.length||run[i][1]!==s[1]){console.log(d>0?' R':' L',s[0],'..',run[i-1][0],s[1]); s=run[i];} }
