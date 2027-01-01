// The cases of "think these through", one by one, on made rooms. Prints what happens. GAME=<folder> picks the copy.
const ROOT=process.env.GAME||'/home/claude/work/out/rules8/stair/critter';
const R=await import(ROOT+'/engine/rules.js');const DT=1/30;
function empty(jobs={},extra={}){const w=320,h=240,cells=new Uint8Array(w*h);const fill=(x0,y0,x1,y1,v)=>{for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++)cells[j*w+i]=v;};
 fill(0,100,w,180,1);fill(0,0,4,100,3);fill(w-4,0,w,100,3);fill(0,220,w,240,3);
 const level={size:{w,h},total:8,need:1,jobs:{guard:4,dig:4,tunnel:4,slant:4,climb:0,glide:4,build:6,...jobs},spawn:{x:40,y:100,dir:1,first:0,every:1},backLimit:-14,door:{x:9999,y:0},text:{start:'',allHome:''},...extra};
 const s=R.createGame(level,cells);s.spawned=8;s.home=1;return s;}
const box=(s,x0,y0,x1,y1,v)=>{const w=s.level.size.w;for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const c=j*w+i;s.grid.solid[c]=v&1;s.grid.hard[c]=v>>1&1;s.grid.stair[c]=0;s.grid.wood[c]=0;}};
const twigs=(s,x0,y0,x1,y1)=>{const w=s.level.size.w;for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const c=j*w+i;s.grid.solid[c]=s.grid.wood[c]=s.grid.stair[c]=1;}};
const put=(s,x,dir=1,y=100)=>{const b={id:s.lems.length,x,y,dir,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,alive:true,lane:0,v:24,aim:null};s.lems.push(b);return b;};
const until=(s,f,l=40)=>{for(const end=s.time+l;s.time<end&&!s.over;){R.step(s,DT);if(f())return true;}return false;};
const build=(s,x,dir,y=100)=>{const b=put(s,x,dir,y);R.give(s,b,'build');until(s,()=>b.state!=='build',20);b.alive=false;return b;};
const span=(s)=>{const w=s.level.size.w;let lo=1e9,hi=-1,top=1e9;s.grid.stair.forEach((v,c)=>{if(v){lo=Math.min(lo,c%w);hi=Math.max(hi,c%w);top=Math.min(top,Math.floor(c/w));}});return [lo,hi,top];};
const count=(a)=>a.reduce((n,v)=>n+v,0);
function go(s,b,label){const st=s.grid.stair.slice(),g=()=>s.grid.solid.reduce((n,v,c)=>n+(v&&!s.grid.stair[c]?1:0),0),g0=g(),n=s.counts.tunnel,from=[b.x.toFixed(1),b.y];
 const ok=R.give(s,b,'tunnel');let y=null,at=null;if(ok)until(s,()=>{if(b.state==='tunnel'&&y===null){y=b.y;at=b.x.toFixed(1);}return y!==null?b.state!=='tunnel':!b.aim;});
 let cut=0;st.forEach((v,c)=>{if(v&&!s.grid.stair[c])cut++;});
 console.log(label.padEnd(58),ok?'taken from '+from+' starts '+at+','+y+' ends '+b.x.toFixed(1)+','+b.y+' '+b.state+' dug '+(g0-g())+' stairCut '+cut+' spent '+(n-s.counts.tunnel)+' | '+s.say:'refused '+s.refusal.code+' from '+from);return ok;}
// walking DOWN a stair to a wall behind its foot
for(const gap of [0,6,20]){const s=empty();build(s,60,1);const [lo,hi,top]=span(s);box(s,lo-gap-30,20,lo-gap,100,1);const b=put(s,hi-2,-1,top);go(s,b,'down the stair, wall '+gap+' behind the foot');}
// stair low over the ground
for(const d of [60,20,5]){const s=empty();twigs(s,60,96,120,99);box(s,120,20,150,100,1);const b=put(s,120-d,1,d<60?96:100);go(s,b,'stair 4 over the ground, wall at its end, from '+d+' short');}
// guard / builder between
for(const who of ['guard','builder'])for(const from of [30,120]){const s=empty();build(s,60,1);const h=span(s)[1];box(s,h+6,20,h+36,100,1);const w=put(s,40,1);until(s,()=>w.x>=150);w.state=who==='guard'?'guard':'build';if(who==='builder'){w.t=-99;w.q=0;w.sx=w.x+3;w.sy=w.y+1.2;w.baked=false;}const b=put(s,30,1);if(from>30)until(s,()=>b.x>=from);go(s,b,who+' on the stair between, given at '+from);}
// the red door before the wall
{const s=empty();build(s,60,1);const h=span(s)[1];box(s,h+6,20,h+36,100,1);s.level.door={x:160,y:70};let y=20;while(!R.isStair(s,160,y+0.5))y++;s.level.door={x:160,y};const b=put(s,30,1);go(s,b,'the red door on the stair before the wall');}
// a second stair crossing the first
{const s=empty();build(s,60,1);const [lo,hi,top]=span(s);build(s,200,-1);box(s,hi+6,20,hi+36,100,1);const b=put(s,30,1);go(s,b,'a second stair crossing the first, wall 5 past the first');
 const s2=empty();build(s2,60,1);const h2=span(s2)[1];box(s2,h2+6,20,h2+36,100,1);build(s2,h2+4,-1);const b2=put(s2,30,1);go(s2,b2,'a second stair built back from the wall over the first');}
// level sides
for(const dir of [1,-1]){const s=empty();const b0=build(s,dir>0?320-134:134,dir);const [lo,hi,top]=span(s);const b=put(s,dir>0?320-160:160,dir);go(s,b,'stair ending at the level side, heading '+dir+' ('+lo+'..'+hi+')');}
// First Snow's open left edge
for(const sf of [40,100]){const s=empty({},{leftEdgeSolidFromY:sf,backLimit:-14});box(s,0,0,4,100,0);const b0=build(s,130,-1);const [lo,hi,top]=span(s);const b=put(s,160,-1);go(s,b,'stair to the open left edge, solid from '+sf+' ('+lo+'..'+hi+' top '+top+')');}
// glider
{const s=empty();build(s,60,1);const h=span(s)[1];box(s,h+8,20,h+38,100,1);const b=put(s,30,1);b.glide=true;go(s,b,'a glider, crack 7');}
// a stair that leads OVER a low wall
for(const t of [70,82,90]){const s=empty();box(s,160,t,175,100,1);build(s,60,1);const [lo,hi,top]=span(s);const b=put(s,30,1);go(s,b,'low wall (top '+t+') under the stair');const c=put(s,165,1,0);let y=0;while(!R.isStair(s,165,y+0.5)&&y<100)y++;c.y=y;go(s,c,'  and from on the stair above it');}
// crack, ice under the crack / water over the walker height
{const s=empty();build(s,60,1);const h=span(s)[1];box(s,h+9,20,h+39,100,1);for(let j=55;j<100;j++)for(let i=h+1;i<h+9;i++)s.grid.water[j*320+i]=1;const b=put(s,30,1);go(s,b,'water standing over the stair height in the crack');}
// crack 0..2 with ice floor next to the stair end behind (twig over ground)
