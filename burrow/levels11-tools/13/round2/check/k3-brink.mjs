// Item 4, the sensible place to a unit: first Build at x1 (every unit 214..246), second 2..30 back from the real end (every 2): how many of 15 win with two Builds?
import {play,isStair} from './lib.mjs'; import {second} from './m9-two.mjs';
const edit=process.argv[2]||null,[a,b,d]=(process.argv[3]??'214,246,1').split(',').map(Number);
const first=(x)=>(s)=>s.lems.find(b=>b.alive&&b.state==='walk'&&!(b.turn>0)&&b.dir<0&&!isStair(s,b.x,b.y+0.5)&&Math.abs(b.x-x)<0.6)??null;
let out=[];for(let x1=a;x1<=b;x1+=d){let w=0,n=0,l=0;for(let off=2;off<=30;off+=2){const r=play([{job:'guard',id:0,x:330,dir:1},{job:'build',pick:first(x1)},{job:'build',pick:second(off)}],{until:100,edit});n++;if(r.home>=8)w++;if(r.lost)l++;}out.push(`${x1}:${w}${l?' LOST'+l:''}`);}
console.log((edit??'as it is')+', wins of 15: '+out.join(' '));
