// A Build that lays nothing: made place, low roof right over the builder's toes, the floor in front dug away by a neighbour after the Build was taken. Given back once, with words? And a neighbour who really digs.
import {N,O,empty,lem,draw} from './h.mjs';
const W=300,HH=200,mk=()=>{const c=new Uint8Array(W*HH);const set=(i0,i1,j0,j1)=>{for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)c[j*W+i]=1;};set(0,W-1,100,112);set(0,W-1,185,199);set(60,102,60,80);return {level:{size:{w:W,h:HH},total:10,need:8,jobs:{build:1,dig:3},spawn:{first:.6,every:1,x:20,y:100,dir:1},door:{x:-500,y:20},backLimit:-900,seed:1,text:{start:'',allHome:''}},cells:c};};
for(const [tag,R] of [['new',N],['old',O]]){
  // (a) the floor goes by hand
  {const L=mk(),s=empty(R,L,[lem(0,100.5,100,1)]);const b=s.lems[0];const ok=R.give(s,b,'build');for(let j=100;j<113;j++)for(let i=102;i<130;i++)s.grid.solid[j*W+i]=0;const c1=s.counts.build;for(let k=0;k<60;k++)R.step(s,1/60);console.log(tag,'(a) Build',ok,'count after the tap',c1,'a second later',s.counts.build,'pieces',s.ev.steps.length,b.state+'@'+b.x.toFixed(1)+','+b.y,JSON.stringify(s.say));}
  // (b) a neighbour digs at the same moment
  {const H={};for(let d=3;d<=14;d+=0.5)for(const order of [0,1]){const L=mk(),b=lem(0,100.5,100,1),n=lem(1,100.5+d,100,1);const s=empty(R,L,order?[b,n]:[n,b]);R.give(s,n,'dig');let k=0;while(n.state==='dig'&&n.y<111.5&&k++<300)R.step(s,1/60);b.x=100.5;b.y=100;b.state='walk';const ok=R.give(s,b,'build');const c1=s.counts.build;for(let q=0;q<120;q++)R.step(s,1/60);const key=ok?(s.ev.steps.length?'laid '+(s.ev.steps.length>11?'all':s.ev.steps.length):'laid nothing')+', count '+c1+'->'+s.counts.build:'refused '+s.refusal?.code;H[key]=(H[key]||0)+1;}console.log(tag,'(b)',JSON.stringify(H));}
}
