// joined3, no stair: 7 (and 8) columns of snow with ice right behind, the Tunnel given from far off and from close by
const R=await import('/home/claude/work/out/rules8/stair/before_game/engine/rules.js');
for(const deep of [7,8])for(const from of [40,150,199.6]){const w=320,h=240,cells=new Uint8Array(w*h);const fill=(x0,y0,x1,y1,v)=>{for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++)cells[j*w+i]=v;};
fill(0,100,w,180,1);fill(200,20,200+deep,100,1);fill(200+deep,20,240,100,3);
const s=R.createGame({size:{w,h},total:1,need:1,jobs:{tunnel:4},spawn:{x:40,y:100,dir:1,first:0,every:1},backLimit:-14,door:{x:9999,y:0},text:{start:'',allHome:''}},cells);
while(!s.lems[0])R.step(s,1/30);const b=s.lems[0];while(b.x<from-0.4)R.step(s,1/30);const ok=R.give(s,b,'tunnel');console.log('snow',deep,'from',b.x.toFixed(1),ok?'taken':s.refusal.code);}
