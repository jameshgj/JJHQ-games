// made cases: refused, yet the real tunnel (copy with getsIn always yes) takes the whole wall
const N=await import('/home/claude/work/critter/engine/rules.js'),Y=await import('/home/claude/work/out/rules8/build4/yes/rules.js');
const W=320,H=240,F=160;
for(const [name,th,build] of [
 ['wall 3, pit 8 wide, tall snow beyond',3,(s,box)=>{box(s,F,40,F+41,100,1);box(s,F+3,40,F+11,170,0)}],
 ['wall 8, floor 6 deep under it from its face',8,(s,box)=>{box(s,F,40,F+8,100,1);box(s,F,106,320,180,0)}],
 ['wall 9, floor 6 deep under it from its 2nd column',9,(s,box)=>{box(s,F,40,F+9,100,1);box(s,F+1,106,320,180,0)}]])
for(const [tag,R] of [['now',N],['forced',Y]]){const s=R.createGame({size:{w:W,h:H},total:8,need:1,jobs:{tunnel:4},spawn:{x:40,y:100,dir:1,first:1e9,every:1},backLimit:-14,door:{x:9999,y:0},text:{start:'',allHome:''}},new Uint8Array(W*H));s.spawned=8;s.home=1;
 const box=(s,x0,y0,x1,y1,v)=>{for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++)s.grid.solid[j*W+i]=v;};box(s,0,100,320,180,1);build(s,box);
 const b={id:0,x:F-26,y:100,dir:1,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,alive:true,lane:0,v:24,aim:null};s.lems.push(b);
 const count=()=>{let n=0;for(let j=79;j<100;j++)for(let i=F;i<F+th;i++)n+=s.grid.solid[j*W+i];return n};const was=count();
 const ok=R.give(s,b,'tunnel');for(let i=0;i<900&&ok&&(b.aim||b.state==='tunnel');i++)R.step(s,1/30);
 console.log(name,'|',tag,ok?'taken':'refused '+s.refusal.code,'| wall cells',was,'->',count(),'| x',b.x.toFixed(1),b.state);}
