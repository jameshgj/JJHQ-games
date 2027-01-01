import {NEW,OLD,S2,st,clone,sol,W,H} from './lib.mjs';import * as P from './P.mjs';import {room,box,tw,put} from './Clib.mjs';
export function pair(R,s0,ids,dt,delay=0){const s=clone(s0),n=s.counts.tunnel;const [a,b]=ids.map(i=>s.lems.find(l=>l.id===i));let turn=null;const took=new Map([[a,0],[b,0]]);
 for(const l of s.lems){let t=l.t;Object.defineProperty(l,'t',{enumerable:true,configurable:true,get:()=>t,set:v=>{t=v;turn=l;}});}
 const w=W(s),sh=s.grid.solid.map((v,c)=>v&&!s.grid.stair[c]?1:0);const stops=new Map();const backs=new Map();
 s.emit=(t,d)=>{if(t==='digStopped')stops.set(d.lem,d.why);if(t==='say'&&/tunnel is given back/.test(s.say))backs.set(turn,1);if(t==='dug'){let k=0;for(let j=Math.max(0,d.j0);j<=Math.min(H(s)-1,d.j1);j++)for(let i=Math.max(0,d.i0);i<=Math.min(w-1,d.i1);i++){const c=j*w+i;if(sh[c]&&!s.grid.solid[c]){sh[c]=0;k++;}}took.set(turn,(took.get(turn)||0)+k);}};
 const ok1=R.give(s,a,'tunnel');for(let k=0;k<delay/dt;k++)R.step(s,dt);const ok2=b.alive&&R.give(s,b,'tunnel');let k=0;while(k++<60/dt&&[a,b].some(q=>q.alive&&(q.aim||q.state==='tunnel')))R.step(s,dt);
 return {ok:[ok1,ok2],took:[took.get(a),took.get(b)],spent:n-s.counts.tunnel,back:[!!backs.get(a),!!backs.get(b)],stops:[stops.get(a),stops.get(b)]};}
if(process.argv[1].endsWith('F3.mjs')){
const flat=(gap,x)=>{const s=room(NEW);box(s,0,100,320,180,1);tw(s,60,70,150,75);box(s,150+gap,20,220+gap,100,1);put(s,x,1,70);return s;};
console.log('made: stair end 150, wall 70 thick; first at 125. took [first,second], spent; this morning | snap2 | snap3');
for(const gap of [0,3,6,9])for(const bk of [0,1,3,8,15,24,40]){const s=flat(gap,125);put(s,125-bk,1,70);console.log('gap',gap,'second',bk,'behind:',[OLD,S2,NEW].map(R=>{const r=pair(R,s,[0,1],1/60);return JSON.stringify(r.took)+' spent '+r.spent+(r.ok.includes(false)?' ('+r.ok.filter(x=>!x).length+' refused)':'');}).join(' | '));}
// real levels: two walkers near each other
const pr={};for(const l of ['long-way-round','home-before-dark','level1','up-and-over']){P.setLevel(l);const rnd=NEW.createRandom(99);const T={};let n=0;while(n<500){const m=P.makeReal();if(!m)continue;const {s,b}=m;const q={...b,id:777,x:b.x-b.dir*rnd()*14,v:23+rnd()*3,aim:null};let y=b.y-9;while(y<b.y+10&&!sol(s,Math.floor(q.x),y))y++;if(y>=b.y+10||q.x<4||q.x>W(s)-4)continue;q.y=y;s.lems.push(q);const dl=rnd()<0.5?0:rnd()*4;n++;
 [['old',OLD],['snap2',S2],['snap3',NEW]].forEach(([t,R])=>{const r=pair(R,s,[b.id,777],1/30,dl);const t2=T[t]??={bothTaken:0,spentTwo:0,oneUnder190:0,oneUnder64:0,cells:[]};if(r.ok[0]&&r.ok[1]){t2.bothTaken++;if(r.spent===2){t2.spentTwo++;const lo=Math.min(...r.took);const i=r.took.indexOf(lo);if(lo<190&&!r.stops[i]){t2.oneUnder190++;if(lo<64)t2.oneUnder64++;t2.cells.push(lo);}}}});}
 for(const t in T){T[t].cells=T[t].cells.sort((a,b)=>a-b).slice(0,14).join(',');}console.log(l,n,'pairs');console.table(T);}
}
