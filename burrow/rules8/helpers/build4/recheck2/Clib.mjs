import {NEW,OLD,sol,st,gr,clone} from './lib.mjs';
import {draw} from './at.mjs';
export const w=320,h=240;
export function room(R,jobs={},extra={}){const c=new Uint8Array(w*h);const s=R.createGame({size:{w,h},total:8,need:1,jobs:{guard:4,dig:4,tunnel:4,slant:4,glide:4,build:4,...jobs},spawn:{x:40,y:100,dir:1,first:1e9,every:1},backLimit:-14,door:{x:9999,y:0},text:{start:'',allHome:''},...extra},c);
 s.spawned=8;s.home=1;box(s,0,180,w,h,3);return s;}
export function box(s,x0,y0,x1,y1,v){for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const c=j*w+i;s.grid.solid[c]=v&1;s.grid.hard[c]=v>>1&1;s.grid.stair[c]=0;s.grid.wood[c]=0;s.grid.water[c]=v>>2&1;}}
export function tw(s,x0,y0,x1,y1){for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const c=j*w+i;if(!s.grid.solid[c])s.grid.solid[c]=s.grid.stair[c]=s.grid.wood[c]=1;}}
export function put(s,x,dir,y){const b={id:s.lems.length,x,y,dir,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,through:false,alive:true,lane:0,v:24,aim:null};s.lems.push(b);return b;}
export const run=(R,s,t,dt=1/30)=>{for(let i=0;i<t/dt;i++)R.step(s,dt);};
export const G=s=>{let n=0;for(let c=0;c<w*h;c++)n+=s.grid.solid[c]&&!s.grid.stair[c];return n;};
export const S=s=>s.grid.stair.reduce((a,v)=>a+v,0);
export const show=(s,...a)=>draw(s,...a,s.lems.filter(b=>b.alive));
// both rules, both directions via mirror
export function mirror(s){for(const k in s.grid){const g=s.grid[k];for(let j=0;j<h;j++)g.subarray(j*w,j*w+w).reverse();}for(const b of s.lems){b.x=w-b.x;b.dir=-b.dir;}}
export function each(name,build,after,dirs=[1,-1]){for(const [tag,R] of [['old',OLD],['new',NEW]])for(const d of dirs){const s=room(R);const o=build(s,R);if(d<0)mirror(s);const says=[],ev=[];s.emit=(t,x)=>{if(t==='say')says.push(s.say);if(t==='step')ev.push('piece'+(x.i1-x.i0+1));if(t==='digStopped')ev.push('stop '+x.why);if(t==='lost')ev.push('lost '+x.how);};
 const g=G(s),q=S(s);let r;try{r=after(s,R,o,d);}catch(e){r='THROW '+e.message;}
 console.log(name.padEnd(46),tag,d>0?'R':'L','|',r,'| ground -'+(g-G(s)),'stair '+(S(s)-q>=0?'+':'')+(S(s)-q),ev.filter(e=>!e.startsWith('piece')||true).slice(0,6).join(','),'| tunnels left '+s.counts.tunnel,'| '+[...new Set(says)].filter(t=>/back|cannot|edge/.test(t)).join(' / ').slice(0,90),'| '+s.lems.map(b=>b.id+':'+(b.alive?b.state:'gone')+'@'+b.x.toFixed(0)+','+b.y.toFixed(0)+(b.dir>0?'>':'<')).join(' '));}}
export const giveT=(t=20,k=0)=>(s,R,o)=>{const b=s.lems[k];const ok=R.give(s,b,'tunnel');const c=ok?'taken':'refused '+s.refusal.code;for(let i=0;i<t*30&&b.alive&&(b.aim||b.state==='tunnel');i++)R.step(s,1/30);return c;};
