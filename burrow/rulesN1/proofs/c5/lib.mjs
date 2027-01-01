// checker's harness: any rules version on any level, with full event record
import fs from 'node:fs'; import crypto from 'node:crypto';
const GAME=process.env.GAME;if(!GAME)throw new Error('set GAME=<tree>');
const {AUTO_SPEED,TAP_SLOW,TAP_AT,nextTap}=await import(GAME+'/engine/replay.js');
const FIX='/home/claude/work/out/rulesN1/proofs/v/';
export const V={}; for(const k of ['r0','r3','rA','rB'])V[k]=await import(k==='rB'?process.env.RULES||GAME+'/engine/rules.js':FIX+k+'.mjs');
export const NAMES=['dig-down','stand-guard','soft-landing','turn-back','level1','up-and-over','hold-the-line','two-ways-down','long-way-round','home-before-dark'];
export async function load(n){const d=GAME+'/levels/'+n+'/';return {name:n,level:JSON.parse(fs.readFileSync(d+'level.json','utf8')),cells:new Uint8Array(fs.readFileSync(d+'mask.bin')),script:(await import(d+'demo.js')).default};}
export const DT=1/30;
// plain: a flat made level. put(x0,y0,x1,y1,bits) fills cells (inclusive)
export function made(w=480,h=400,extra={}){const cells=new Uint8Array(w*h);const L={name:'made',cells,level:{size:{w,h},seed:1,text:{start:'',allHome:''},total:10,need:8,
 jobs:{guard:9,dig:9,tunnel:9,slant:9,climb:0,glide:9,build:9},spawn:{first:1e9,every:1,x:50,y:200,dir:1},door:{x:-999,y:-999},backLimit:3,...extra},script:[]};
 L.put=(x0,y0,x1,y1,v)=>{for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(i>=0&&i<w&&j>=0&&j<h)cells[j*w+i]=v;return L;};return L;}
export const SNOW=1,HARD=3,WATER=4;
let nid=100;
export function lem(s,x,y,dir=1,o={}){const b={id:nid++,x,y,dir,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,through:false,alive:true,lane:0,v:24,aim:null,...o};s.lems.push(b);return b;}
export function game(R,L,emit=()=>{}){return R.createGame(L.level,L.cells,emit);}
export function clone(s){const o={...s,grid:{},counts:{...s.counts},seen:new Set(s.seen),emit:()=>{}};for(const k in s.grid)o.grid[k]=s.grid[k].slice();
 o.lems=s.lems.map(l=>({...l,aim:l.aim?{...l.aim}:null}));if(s.script)o.script={...s.script};return o;}
export const hash=(s,ks=Object.keys(s.grid))=>{const h=crypto.createHash('md5');for(const k of ks)h.update(s.grid[k]);return h.digest('hex').slice(0,10);};
export const r=(v)=>typeof v==='number'?+v.toFixed(6):v;
export function slim(t,d){const o={};for(const k in d)o[k]=k==='lem'?[d.lem.id,r(d.lem.x),r(d.lem.y),d.lem.state]:r(d[k]);return o;}
export function draw(s,x0,x1,y0,y1,lems=[]){const w=s.level.size.w;const out=['      '+[...Array(x1-x0+1).keys()].map(i=>(x0+i)%10).join('')];
 for(let j=y0;j<=y1;j++){let q='';for(let i=x0;i<=x1;i++){const c=j*w+i;q+=lems.some(b=>Math.floor(b.x)===i&&Math.floor(b.y)-1===j)?'@':s.grid.stair[c]?'=':s.grid.solid[c]?(s.grid.hard[c]?'H':s.grid.wood[c]?'w':'#'):s.grid.water[c]?'~':'.';}out.push(String(j).padStart(5)+' '+q);}return out.join('\n');}
export {AUTO_SPEED,TAP_SLOW,TAP_AT,nextTap};
