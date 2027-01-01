// made case: two tunnellers, stair flush with the wall: the second is spent on leftovers
const R=await import('/home/claude/work/critter/engine/rules.js');
for(const apart of [1,3,8,15,24]){const W=320,s=R.createGame({size:{w:W,h:240},total:8,need:1,jobs:{tunnel:4},spawn:{x:40,y:100,dir:1,first:1e9,every:1},backLimit:-14,door:{x:9999,y:0},text:{start:'',allHome:''}},new Uint8Array(W*240));s.spawned=8;s.home=1;
 const box=(x0,y0,x1,y1,tw)=>{for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const c=j*W+i;s.grid.solid[c]=1;if(tw)s.grid.stair[c]=s.grid.wood[c]=1;}};box(0,100,320,180);box(60,70,150,75,1);box(150,20,220,100);
 const put=x=>{const b={id:s.lems.length,x,y:70,dir:1,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,alive:true,lane:0,v:24,aim:null};s.lems.push(b);return b;};
 const a=put(125),b=put(125-apart);let n=()=>s.grid.solid.reduce((q,v,c)=>q+(v&&!s.grid.stair[c]?1:0),0);const g=n();const ok=[R.give(s,a,'tunnel'),R.give(s,b,'tunnel')];for(let i=0;i<1200&&[a,b].some(q=>q.aim||q.state==='tunnel');i++)R.step(s,1/60);
 console.log('apart',apart,'taken',ok,'ground cells',g-n(),'tunnels spent',4-s.counts.tunnel);}
