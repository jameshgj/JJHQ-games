// (a) changes OFF stairs, a made case for each: this morning | snap2 | snap3
import {NEW,OLD,S2,FORCE,draw} from './lib.mjs';import {room,box,tw,put,G} from './Clib.mjs';
const run=(name,mk,opt={})=>{const out=[];for(const R of [OLD,S2,NEW]){const s=room(R);const b=mk(s,R);const n=s.counts.tunnel,g=G(s);const says=[];s.emit=(t,d)=>{if(t==='say')says.push(s.say);};const j=opt.job||'tunnel',m=s.counts[j];const ok=R.give(s,b,j);let x0=null;for(let i=0;i<40*60&&b.alive&&(b.aim||b.state===j);i++){if(x0===null&&b.state===j)x0=b.x;R.step(s,1/60);opt.at?.(s,b,R,i);}
 out.push((ok?(s.counts[j]===m?'GIVEN BACK':'spent')+' '+(g-G(s))+' cells, began '+(x0?.toFixed(0))+', '+b.state+' at '+b.x.toFixed(0)+','+b.y.toFixed(0):'refused '+s.refusal.code));}console.log(name,'\n     ',out.join('\n      '));};
const floor=(s,y=100)=>box(s,0,y,320,180,1);
const thin=(s,t,x0=60,x1=300)=>box(s,x0,100,x1,100+t,1);
run('thin floor 6 deep, wall 40 thick on it',s=>{thin(s,6);box(s,160,40,200,100,1);return put(s,120,1,100);});
run('thin floor 6 deep, wall 2 thick on it, open beyond',s=>{thin(s,6);box(s,160,40,162,100,1);return put(s,120,1,100);});
run('thin floor 6 deep, wall 5 thick on it, open beyond',s=>{thin(s,6);box(s,160,40,165,100,1);return put(s,120,1,100);});
run('thin floor 6 deep, wall 7 thick on it, open beyond',s=>{thin(s,6);box(s,160,40,167,100,1);return put(s,120,1,100);});
run('thin floor 6 deep, wall 9 thick on it, open beyond',s=>{thin(s,6);box(s,160,40,169,100,1);return put(s,120,1,100);});
run('thin floor 6 deep, two walls 3 thick, 6 apart',s=>{thin(s,6);box(s,160,40,163,100,1);box(s,169,40,172,100,1);return put(s,120,1,100);});
run('thin floor 6 deep, wall 3 thick, low roof 24 up beyond',s=>{thin(s,6);box(s,160,40,163,100,1);box(s,163,40,240,76,1);return put(s,120,1,100);});
run('thick floor, wall 2 thick, pit 14 wide, snow beyond',s=>{floor(s);box(s,160,40,300,100,1);box(s,162,40,176,170,0);return put(s,120,1,100);});
run('thick floor, wall 3 thick, pit 14 wide, snow beyond',s=>{floor(s);box(s,160,40,300,100,1);box(s,163,40,177,170,0);return put(s,120,1,100);});
run('lump hanging 9 above (rows 85..90) then thick wall 60 on',s=>{floor(s);box(s,140,70,150,90,1);box(s,230,40,300,100,1);return put(s,130,1,100);});
run('snow curtain hanging to 6 above the floor, 4 thick, then open',s=>{floor(s);box(s,140,40,144,94,1);return put(s,130,1,100);});
run('snow curtain to 6 above over a hole, wall 40 on',s=>{floor(s);box(s,138,40,142,94,1);box(s,144,100,160,170,0);box(s,176,40,300,100,1);return put(s,130,1,100);});
run('wall 20 ahead, half its foot cut away (floor lost in 4)',s=>{floor(s);box(s,150,40,300,180,1);box(s,154,100,300,180,0);return put(s,130,1,100);});
run('ditto but floor lost in 8',s=>{floor(s);box(s,150,40,300,180,1);box(s,158,100,300,180,0);return put(s,130,1,100);});
run('snow skin 1 thick on ice',s=>{floor(s);box(s,150,40,300,100,3);box(s,149,40,150,100,1);return put(s,120,1,100);});
run('snow skin 3 thick on ice',s=>{floor(s);box(s,150,40,300,100,3);box(s,147,40,150,100,1);return put(s,120,1,100);});
run('tunnel begun on plain ground, comes out on to a stair, wall further on',s=>{box(s,0,100,190,180,1);box(s,160,40,190,100,1);tw(s,190,100,250,105);box(s,240,40,300,180,1);return put(s,120,1,100);});
run('ground walker: ice low in its bite, way leads down a slope to a snow wall',s=>{floor(s,120);for(let i=0;i<60;i++)box(s,60+i,100+Math.floor(i/3),61+i,120,3);box(s,180,40,240,120,1);return put(s,62,1,100);});
run('ditto on a stair',s=>{floor(s,120);for(let i=0;i<5;i++)tw(s,56+i*12,100+i*4,70+i*12,104+i*4);box(s,70,100,74,101,3);box(s,66,79,72,82,3);box(s,180,40,240,120,1);return put(s,62,1,100);});
// (b) number 8: on a stair, ice in its bite
const st8=(s)=>{floor(s,120);tw(s,60,100,150,105);};
run('8: ice block 20 above its feet, way flat on the stair to a snow wall',s=>{st8(s);box(s,86,79,90,82,3);box(s,150,40,210,120,1);return put(s,80,1,100);});
run('8: same, wall of ice',s=>{st8(s);box(s,86,79,90,82,3);box(s,150,40,210,120,3);return put(s,80,1,100);});
run('8: same, wall snow 2 thick over ice',s=>{st8(s);box(s,86,79,90,82,3);box(s,150,40,152,120,1);box(s,152,40,210,120,3);return put(s,80,1,100);});
run('8: same, a drop, no wall',s=>{st8(s);box(s,86,79,90,82,3);return put(s,80,1,100);});
run('8: same, wall across a gap of 6',s=>{st8(s);box(s,86,79,90,82,3);box(s,156,40,210,120,1);return put(s,80,1,100);});
run('8: same, wall across a gap of 12',s=>{st8(s);box(s,86,79,90,82,3);box(s,162,40,210,120,1);return put(s,80,1,100);});
run('8: same, a guard before the snow wall',s=>{st8(s);box(s,86,79,90,82,3);box(s,150,40,210,120,1);const b=put(s,80,1,100);put(s,130,1,100).state='guard';return b;});
run('8: ice wall 3 ahead under its feet to 5 up, snow above, at the wall already',s=>{st8(s);box(s,85,40,150,100,1);box(s,85,95,150,100,3);return put(s,80,1,100);});
