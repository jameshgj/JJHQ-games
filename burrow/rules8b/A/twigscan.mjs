// How much stair does a Tunnel given a little short of the wall cut now? A made room, the stair touching a snow wall.
const root=process.argv[2];const R=await import(root+'/engine/rules.js');
const hit=[];for(let d=1;d<=60;d+=0.5){const w=320,h=240,cells=new Uint8Array(w*h);const fill=(x0,y0,x1,y1,v)=>{for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++)cells[j*w+i]=v;};
 fill(0,100,w,180,1);fill(0,0,4,100,3);fill(w-4,0,w,100,3);fill(188,20,218,100,1);
 const level={size:{w,h},total:1,need:1,jobs:{build:1,tunnel:1},spawn:{x:40,y:100,dir:1,first:0,every:1},backLimit:-14,door:{x:9999,y:0},text:{start:'',allHome:''}};
 const s=R.createGame(level,cells);s.spawned=1;const put=(x)=>{const b={id:s.lems.length,x,y:100,dir:1,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,alive:true,lane:0,v:24,aim:null};s.lems.push(b);return b;};
 fill(188,20,218,100,0);s.grid.solid.fill(0);for(let c=0;c<cells.length;c++)s.grid.solid[c]=cells[c]&1;
 const a=put(60);R.give(s,a,'build');while(a.state==='build')R.step(s,1/30);a.alive=false;
 for(let j=20;j<100;j++)for(let i=188;i<218;i++){s.grid.solid[j*w+i]=1;s.grid.stair[j*w+i]=0;}
 const n=()=>s.grid.stair.reduce((x,v)=>x+v,0);const b=put(30);while(b.x<188-d)R.step(s,1/30);const was=n(),y=b.y,ok=R.give(s,b,'tunnel');for(let k=0;k<900&&(b.aim||b.state==='tunnel');k++)R.step(s,1/30);
 const f=put(30);let turned=false;for(let k=0;k<1500&&!(f.x>230&&f.state==='walk');k++){R.step(s,1/30);if(f.dir<0)turned=true;}const cut=was-n();if(cut||turned||!(f.x>230)||!f.alive)hit.push(d+':'+(ok?cut:s.refusal.code)+(turned||!(f.x>230)?' FOLLOWER STOPPED':''));}
console.log('distances where stair was cut or a follower did not get through:',hit.join(', ')||'none');
