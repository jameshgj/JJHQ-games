// The fault as replays: lemming number, place, direction alone.
import {play,brief,showTaps} from './lib.mjs';
const R=1,L=-1,tap=(job,n,x,dir,after=0)=>({job,id:n-1,x,dir,after});
const run=(n,taps,o={})=>{const r=play(taps,{until:110,stopStuck:false,...o});console.log(n+': '+brief(r)+'\n    '+showTaps(r)+(r.lost?'\n    lost '+r.events.filter(e=>e.type==='lost').map(e=>e.t+'s x '+e.x).join(', '):''));};
for(const edit of [null,'roof487']){const o={edit};
run('N1 '+edit+' Guard 300, wrong-way Build at x 230',[tap('guard',1,300,R),tap('build',2,230,R)],o);
run('N2 '+edit+' Guard 300, wrong-way Build at x 224',[tap('guard',1,300,R),tap('build',3,224,R)],o);
run('N3 '+edit+' good game, the second tap slips to a right-walker on the slope',[tap('guard',1,300,R),tap('build',2,238,L),tap('build',3,224,R)],o);
run('N4 '+edit+' Guard 400, wrong-way Build at x 230',[tap('guard',1,400,R),tap('build',2,230,R)],o);}
