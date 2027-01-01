// Item 1: the tries of guess.txt, as written there.
import {play, brief, showTaps} from './lib.mjs';
const R=1,L=-1, G=(x,n=1)=>({job:'guard',id:n-1,x,dir:R});
// first lemming that passes x walking dir, at or after `after`, any id, and (near) on a stair top if y given
const any=(job,x,dir,after=0,ymin=0,ymax=9999)=>{const prev=new Map();return {job,pick:(s)=>{let f=null;for(const b of s.lems){const w=prev.get(b.id);if(!f&&b.alive&&b.state==='walk'&&b.dir===dir&&s.time>=after&&w!==undefined&&(w-x)*(b.x-x)<=0&&b.y>=ymin&&b.y<=ymax)f=b;prev.set(b.id,b.x);}return f;}};};
const rel=(t)=>({job:'release',pick:(s)=>s.time>=t?s.lems.find(b=>b.alive&&b.state==='guard')??null:null});
const run=(n,taps,o={})=>{const r=play(taps,{until:150,stopStuck:false,...o});console.log(n+': '+brief(r)+'\n    '+showTaps(r)+(r.lost?'\n    lost '+r.events.filter(e=>e.type==='lost').map(e=>e.t+'s x '+e.x).join(', '):''));return r;};
run('0  no taps',[]);
run('1  G400, B238 only',[G(400),any('build',238,L)]);
run('1b G400, B238, B128 on the stair',[G(400),any('build',238,L),any('build',128,L,0,0,500)]);
run('1c same, guard let go at 70 s',[G(400),any('build',238,L),any('build',128,L,0,0,500),rel(70)]);
run('2  G400, B250, B138',[G(400),any('build',250,L),any('build',138,L,0,0,500)]);
run('3  G400, B190 in the bottom, B80 at its top',[G(400),any('build',190,L),any('build',80,L,0,0,530)]);
run('3b G400, B190, then B250, then B138',[G(400),any('build',190,L),any('build',250,L),any('build',138,L,0,0,500)]);
run('4  no guard, B238',[any('build',238,L)]);
run('5  G400 on #2',[G(400,2),any('build',238,L),any('build',128,L,0,0,500),rel(80)]);
