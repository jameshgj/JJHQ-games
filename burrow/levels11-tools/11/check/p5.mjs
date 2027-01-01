import {play,at,top,walk,brief,cells,level} from './k.mjs';
const G={job:'guard',when:b=>top(b)&&b.x>350}, any=(x,d)=>b=>walk(b)&&b.dir===d&&Math.abs(b.x-x)<3;
let n=0,lost=0,w=[];for(const f of[...[40,90,140,180,200,208].map(x=>[G,{job:'slant',when:at(x,-1)}]),...[170,200,230,260,290].map(x=>[G,{job:'slant',when:at(x,1)}]),...[171,200,220,250,275,283].map(x=>[{job:'slant',when:at(x,1,0)}])])for(const d of[-1,1])for(let x=10;x<=340;x+=6){const r=play([...f,{job:'slant',when:any(x,d)}],{limit:150});n++;if(r.lost&&r.log.length>f.length){lost++;w.push(x+','+d+':'+r.lost)}}
console.log('two slants, guard NOT released on the stuck card:',n,'games, with a loss:',lost,w.join(' '));
const S={job:'slant',any:true,when:(b,s)=>s.lems.some(q=>q.state==='guard')&&at(255,-1)(b)};
console.log('after the x scratch, foremost walker made guard at T, then L255: home');
for(const x of[284,286,288,290,292]){const row=[];for(let T=7;T<=13;T+=.5){const r=play([{job:'slant',when:b=>b.id===0&&top(b)&&b.x>=x},{job:'guard',when:(b,s)=>s.time>=T&&top(b)&&b.dir>0&&b.x===Math.max(...s.lems.filter(q=>top(q)&&q.dir>0).map(q=>q.x))},S]);row.push(T+':'+r.home);}console.log(' x',x,row.join(' '));}
// strip for lemmings 2..4 as the first slanter
for(const id of[1,2,3]){let s=[];for(let x=276;x<=294;x++){const r=play([{job:'slant',when:at(x,1,id)}],{limit:90});s.push(x+':'+(r.log[0]?.ok?r.lost:'ref'));}console.log('slanter',id+1,'lost:',s.join(' '));}
// CURE, in memory only: raise the ice cap's top by h
const save=cells.slice();
for(const h of[4,6,7,8]){cells.set(save);for(let y=380-h;y<380;y++)for(let x=300;x<380;x++)cells[y*480+x]=save[400*480+350];
 const bad=[];for(let x=171;x<=300;x+=.5){const r=play([{job:'slant',when:b=>b.id===0&&top(b)&&b.dir>0&&b.x>=x}],{limit:60});if(r.log[0]?.ok&&r.lost)bad.push(x);}
 const g=[];for(let id=0;id<4;id++)for(const x of[171,290,310,350,378]){const sl={job:'slant',when:(b,s)=>{const q=s.lems.find(q=>q.state==='guard');return q&&(q.x>275?at(260,-1)(b):at(100,1)(b));}};g.push(play([{job:'guard',when:b=>b.id===id&&top(b)&&b.dir>0&&b.x>=x},sl]).home);}
 const L=[];for(let x=206;x<=300;x+=2)if(play([G,{job:'slant',when:at(x,-1)}]).home===10)L.push(x);
 console.log('cure h',h,'scratch strip that loses:',bad.length?bad[0]+'..'+bad.at(-1)+' ('+bad.length/2+' units)':'none','| guards',g.join(' '),'| L wins',L[0]+'..'+L.at(-1),L.length,'| idle first death',play([],{limit:60}).dead[0].t);}
cells.set(save);
