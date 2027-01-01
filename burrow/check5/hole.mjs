import {V,load,game,lem,clone,draw} from './lib.mjs';import {world} from './world.mjs';
const [n,x,y,dir,v='rB',sd]=process.argv.slice(2);let s;if(n==='world')s=clone(world(+sd+200000,{ice:.15}).s);else{s=game(V.rB,await load(n));s.spawned=10;s.counts.build=9;}
const R=V[v];const b=lem(s,+x,+y,+dir);console.log(v,R.give(s,b,'build'),s.refusal?.code);while(b.state==='build'&&b.q<1)R.step(s,1/30);const f=lem(s,+x,+y,+dir);const path=[];for(let k=0;k<60&&f.state==='walk';k++){path.push(f.x.toFixed(1)+','+f.y+(R.isStair(s,f.x,f.y+.5)?'s':''));R.step(s,1/30);}console.log(path.join(' '),f.state,f.x.toFixed(1),f.y);
console.log(draw(s,Math.floor(+x)-18,Math.floor(+x)+18,+y-20,+y+14,[{x:+x,y:+y}]));
