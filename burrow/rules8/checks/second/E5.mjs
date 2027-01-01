import {NEW,draw} from './lib.mjs';import {room,box,tw,put,G} from './Clib.mjs';
for(const gap of [3,6,10])for(const from of [140,130,120,110,100,90]){const s=room(NEW);box(s,0,100,320,180,1);tw(s,20,70,150,75);box(s,150+gap,0,230,100,1);
 const b=put(s,24,1,70),q=put(s,from,1,70);b.v=22;const ok=NEW.give(s,b,'tunnel');NEW.give(s,q,'build');const says=[];s.emit=t=>{if(t==='say')says.push(s.say);};const g=G(s);
 let hold=b.v;b.v=0.0001;for(let i=0;i<60*20&&q.state==='build';i++)NEW.step(s,1/60);q.alive=false;b.v=22;let hx=null;for(let i=0;i<60*30&&(b.aim||b.state==='tunnel');i++){NEW.step(s,1/60);if(hx===null&&!b.aim)hx=b.x.toFixed(0)+','+b.y;}
 let k='';if(s.counts.tunnel===4){const p=s.lems[0];k=' given again there: '+(NEW.give(s,p,'tunnel')?'TAKEN':s.refusal.code);}
 console.log('gap',gap,'builder from',from,'pieces',q.q,ok?'':s.refusal.code,'| left its aim at',hx,'| tunnels left',s.counts.tunnel,'cells',g-G(s),(says.at(-1)??'').slice(0,60),k);}
