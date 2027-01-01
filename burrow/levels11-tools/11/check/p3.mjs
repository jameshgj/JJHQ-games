import {play,at,top,walk,inCave,brief} from './k.mjs';
const G={job:'guard',when:b=>top(b)&&b.x>350}, S={job:'slant',when:at(260,-1)};
const any=(x,d,id)=>b=>walk(b)&&b.dir===d&&(id===undefined||b.id===id)&&Math.abs(b.x-x)<3;
const cave=(x,d)=>b=>walk(b)&&inCave(b)&&b.dir===d&&Math.abs(b.x-x)<4, foot=(x,d)=>b=>walk(b)&&b.y>600&&b.dir===d&&Math.abs(b.x-x)<4;
const T={
'1 Slant R on the ice cap x296 first lemming, then demo':[{job:'slant',when:at(296,1,0)},G,S],
'2 Slant L x303 by guard (on ice), then at 260':[G,{job:'slant',when:at(303,-1)},S],
'3a Slant L x205 (4 short)':[G,{job:'slant',when:at(205,-1)}],
'3b ..then spare L 260':[G,{job:'slant',when:at(205,-1)},S],
'4a Slant R first lemming at burrow x171':[{job:'slant',when:at(170,1,0)}],
'4b ..then R x150 on one coming back from the left':[{job:'slant',when:at(170,1,0)},{job:'slant',when:at(150,1)}],
'5a after guard, Slant R x168 (3 late)':[G,{job:'slant',when:at(168,1)}],
'5b ..then L 260':[G,{job:'slant',when:at(168,1)},S],
'5c ..then R 120':[G,{job:'slant',when:at(168,1)},{job:'slant',when:at(120,1)}],
'6 R220 first, then R in the trench x245':[{job:'slant',when:at(220,1,0)},{job:'slant',when:any(245,1)}],
'7 R220 first, then L in the trench x265':[{job:'slant',when:at(220,1,0)},{job:'slant',when:any(265,-1)}],
'7b R220 first, then L in the trench x235':[{job:'slant',when:at(220,1,0)},{job:'slant',when:any(235,-1)}],
'8a demo, Slant R in cave x250':[G,S,{job:'slant',when:cave(250,1)}],
'8b demo, Slant R at cave mouth x374':[G,S,{job:'slant',when:cave(374,1)}],
'8c demo, Slant L in cave x180':[G,S,{job:'slant',when:cave(180,-1)}],
'9 demo, Slant at foot x400 R':[G,S,{job:'slant',when:foot(400,1)}],
'10a Guard at burrow x171, Slant L 120':[{job:'guard',when:at(171,1,0)},{job:'slant',when:at(120,-1)}],
'10b ..then R 120':[{job:'guard',when:at(171,1,0)},{job:'slant',when:at(120,-1)},{job:'slant',when:at(120,1)}],
'10c Guard at burrow, Slant R 120':[{job:'guard',when:at(171,1,0)},{job:'slant',when:at(120,1)}],
'11a R220, R100, Guard in first trench':[{job:'slant',when:at(220,1,0)},{job:'guard',when:b=>walk(b)&&b.y>405&&b.y<440}, {job:'slant',when:at(100,1)}],
'11b R220, then Guard on slope of R100 (y420)':[{job:'slant',when:at(220,1,0)},{job:'slant',when:at(100,1)},{job:'guard',when:(b,s)=>walk(b)&&b.y>405&&b.y<440&&b.x<190}],
'12 R220,R100, Guard in the cave x250':[{job:'slant',when:at(220,1,0)},{job:'slant',when:at(100,1)},{job:'guard',when:cave(250,1)}],
'12b R220,R100, Guard at the cave mouth x375':[{job:'slant',when:at(220,1,0)},{job:'slant',when:at(100,1)},{job:'guard',when:cave(375,1)}],
'13 R220,R100, Guard at the foot x400':[{job:'slant',when:at(220,1,0)},{job:'slant',when:at(100,1)},{job:'guard',when:foot(400,1)}],
'14 two Slants in a row, same place x220, lemmings 1 and 2':[{job:'slant',when:at(220,1,0)},{job:'slant',when:any(220,1,1)}],
'15 two L Slants in a row at x200 after guard':[G,{job:'slant',when:at(200,-1)},{job:'slant',when:any(198,-1)}],
'16 demo but guard released at once after slant (20s)':[G,S,{release:true,when:(b,s)=>s.time>20&&b.state==='guard'}],
'17 demo, guard released before any slant':[G,{release:true,when:(b,s)=>s.time>16&&b.state==='guard'}],
};
for(const[k,t]of Object.entries(T)){const r=play(t,{rel:'stuck',limit:250});console.log(k,'\n    ',brief(r),'| left',JSON.stringify(r.counts.slant),'slants');}
console.log('\nSECOND SLANT MAP: after a wasted first, how many of the places for the spare win (any walker passing x,dir; x 10..340 step 6)');
const firsts=[...[40,90,140,180,200,208].map(x=>['G, L'+x,[G,{job:'slant',when:at(x,-1)}]]),...[170,200,230,260,290].map(x=>['G, R'+x,[G,{job:'slant',when:at(x,1)}]]),...[171,200,220,250,275,283].map(x=>['no G, first lemming R'+x,[{job:'slant',when:at(x,1,0)}]])];
for(const[n,f]of firsts){const w={};let tot=0,ok=0;for(const d of[-1,1])for(let x=10;x<=340;x+=6){const r=play([...f,{job:'slant',when:any(x,d)}],{rel:'stuck',limit:150});const l=r.log.at(-1);if(r.log.length<=f.length||!l.ok)continue;tot++;if(r.home>=8){ok++;(w[d>0?'R':'L']??=[]).push(x);} if(r.lost)(w.lost??=[]).push(x+(d>0?'R':'L')+':'+r.lost);}
 console.log(n,`spare taken at ${tot}, wins at ${ok}`,JSON.stringify(w));}
