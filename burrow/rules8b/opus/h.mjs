// My own harness: both sets of rules side by side, cloning, one-lemming games, drawings of the grid.
import fs from 'node:fs';
export const A='/home/claude/work/out/rules8/game_after', B='/home/claude/work/out/rules8/game_before2';
export const N=await import((process.env.NEW||A)+'/engine/rules.js'), O=await import((process.env.OLD||B)+'/engine/rules.js');
const cache=new Map();
export function load(name,jobs){
  const d=A+'/levels/'+name+'/';
  const level=JSON.parse(fs.readFileSync(d+'level.json','utf8'));
  if(jobs)level.jobs={...level.jobs,...jobs};
  return {name,level,cells:new Uint8Array(fs.readFileSync(d+'mask.bin'))};
}
export const LEVELS=['dig-down','stand-guard','soft-landing','turn-back','level1','up-and-over','hold-the-line','two-ways-down','long-way-round','home-before-dark'];
// events kept on the state itself: s.ev = {lost:[], steps:[], dug:0, landed:[]}
export function wire(s,ev){
  s.ev=ev||{lost:[],steps:[],landed:[],dug:[],stopped:[]};
  s.emit=(t,d)=>{const e=s.ev;
    if(t==='lost')e.lost.push({how:d.how,x:d.x,y:d.y,t:s.time});
    else if(t==='step')e.steps.push({i0:d.i0,i1:d.i1,j0:d.j0,top:d.top,q:d.q,x0:d.x0,len:d.len,baked:d.baked,t:s.time});
    else if(t==='landed')e.landed.push({id:d.lem.id,drop:d.drop});
    else if(t==='digStopped')e.stopped.push({id:d.lem.id,why:d.why});
  };
  return s;
}
export function make(R,L){const s=R.createGame(L.level,L.cells);return wire(s);}
export function clone(s){
  const grid={};for(const k in s.grid)grid[k]=s.grid[k].slice();
  const lems=s.lems.map(l=>({...l,aim:l.aim?{...l.aim}:null}));
  const o={...s,grid,lems,seen:new Set(s.seen),counts:{...s.counts}};
  return wire(o,{lost:s.ev.lost.slice(),steps:s.ev.steps.slice(),landed:s.ev.landed.slice(),dug:s.ev.dug.slice(),stopped:s.ev.stopped.slice()});
}
export const DT=1/30;
// a lemming put down at (x,y)
export function lem(id,x,y,dir,extra){return {id,x,y,dir,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,through:false,alive:true,lane:0,v:24,aim:null,...extra};}
// a game of this level with nobody in it but those given; no more will come
export function empty(R,L,lems=[]){const s=make(R,L);s.spawned=L.level.total;s.nextSpawn=1e9;s.home=0;s.time=100;s.newAt=s.busyAt=s.homeAt=100;s.lems=lems;return s;}
// raw grid reading, mine
export const cell=(s,i,j)=>{const {w,h}=s.level.size;if(j>=h||j<0||i<0||i>=w)return j>=h?'#':j<0?' ':'|';const c=j*w+i,g=s.grid;
  return g.solid[c]?(g.stair[c]?'=':g.hard[c]?(g.wood[c]?'w':'H'):g.wood[c]?'t':'#'):g.water[c]?'~':'.';};
export function draw(s,x0,x1,y0,y1,marks=[]){
  const out=[];out.push('      '+[...Array(x1-x0+1).keys()].map(i=>(x0+i)%10===0?String(Math.floor((x0+i)/10)%10):((x0+i)%10)).join(''));
  for(let j=y0;j<=y1;j++){let r='';for(let i=x0;i<=x1;i++){const m=marks.find(m=>Math.floor(m.x)===i&&(Math.floor(m.y)-1)===j);r+=m?(m.c||'@'):cell(s,i,j);}out.push(String(j).padStart(5)+' '+r);}
  return out.join('\n');
}
export const ground=(s,i,j)=>{const {w,h}=s.level.size;if(i<0||i>=w||j<0||j>=h)return false;const c=j*w+i;return s.grid.solid[c]===1&&s.grid.stair[c]!==1;};
export const twig=(s,i,j)=>{const {w,h}=s.level.size;if(i<0||i>=w||j<0||j>=h)return false;const c=j*w+i;return s.grid.stair[c]===1&&s.grid.solid[c]===1;};
export const any=(s,i,j)=>ground(s,i,j)||twig(s,i,j);
export const wet=(s,i,j)=>{const {w,h}=s.level.size;if(i<0||i>=w||j<0||j>=h)return false;return s.grid.water[j*w+i]===1;};
export const hardc=(s,i,j)=>{const {w,h}=s.level.size;if(i<0||i>=w||j<0||j>=h)return false;const c=j*w+i;return s.grid.solid[c]===1&&s.grid.hard[c]===1&&!s.grid.wood[c];};
export const hash=(s)=>{let h=2166136261;const g=s.grid;for(let c=0;c<g.solid.length;c++){const v=g.solid[c]|(g.stair[c]<<1)|(g.wood[c]<<2);h=Math.imul(h^v,16777619)>>>0;}return h;};
export const count=(s,f)=>{let n=0;const g=s.grid;for(let c=0;c<g.solid.length;c++)if(f(g,c))n++;return n;};
export const nGround=(s)=>count(s,(g,c)=>g.solid[c]&&!g.stair[c]);
export const nStair=(s)=>count(s,(g,c)=>g.stair[c]);
export function rng(seed){return N.createRandom(seed);}
