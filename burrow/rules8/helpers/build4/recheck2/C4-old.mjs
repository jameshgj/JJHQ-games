// more: overhang at real slopes with BUILT stairs; free pieces; begin() blocked by a guard/builder; followers
import {room,box,tw,put,run,G,S,show,each,giveT} from './Clib.mjs';
const go=(t,f)=>(s,R,o,d)=>{const r=[];const g=(b,j='tunnel')=>r.push(j+(R.give(s,b,j)?' ok':' '+s.refusal.code));f(s,R,g,x=>run(R,s,x),d);run(R,s,t);return r.join(',');};
const flat=(gap,x=120)=>(s)=>{box(s,0,100,320,180,1);tw(s,60,70,150,75);box(s,150+gap,20,220,100,1);return put(s,x,1,70);};
for(const gx of [138,140,142,144,146,148,149.5])each('guard at '+gx+' set after the tunnel is taken',s=>{flat(6)(s);put(s,gx,1,70);},go(12,(s,R,g)=>{g(s.lems[0]);g(s.lems[1],'guard');}));
for(const x of [142,144,146,148])each('guard set behind the taker at its heels, taker '+x,s=>{flat(9,x)(s);put(s,x+3,1,70);},go(12,(s,R,g)=>{g(s.lems[0]);g(s.lems[1],'guard');}));
// a real builder's stair up to a wall that leans out 3 in 12
for(const lean of [0,2,3,5])for(const from of [60,63,66])each('real stair from '+from+', wall leans out '+lean+' in 12',s=>{box(s,0,100,320,180,1);for(let j=0;j<100;j++){const c=Math.floor((100-j)*lean/12);box(s,Math.max(0,190-c),j,260,j+1,1);}return put(s,from,1,100);},go(0,(s,R,g,w)=>{const b=s.lems[0];g(b,'build');for(let i=0;i<900&&b.state==='build';i++)R.step(s,1/30);g(b);w(20);}));
for(const lean of [1,2,3,5])for(const from of [60,63,66])each('real stair from '+from+', wall leans back '+lean+' in 12',s=>{box(s,0,100,320,180,1);for(let j=0;j<100;j++){const c=Math.floor(j*lean/12);box(s,Math.max(0,190-c),j,260,j+1,1);}return put(s,from,1,100);},go(0,(s,R,g,w)=>{const b=s.lems[0];g(b,'build');for(let i=0;i<900&&b.state==='build';i++)R.step(s,1/30);g(b);w(20);}));
// free piece: the first tunnel lays it, a second from the far side has taken the wall
each('thin wall taken from the far side after the piece is laid',s=>{box(s,0,100,320,180,1);tw(s,60,70,150,75);box(s,160,20,163,100,1);tw(s,163,70,200,75);put(s,148,1,70);put(s,171,-1,70);},go(15,(s,R,g,w)=>{g(s.lems[0]);w(.1);g(s.lems[1]);}));
