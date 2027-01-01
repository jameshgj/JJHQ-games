const L=await import(process.argv[2]||'/home/claude/work/critter/engine/rules.js');
const {createGame,step,give}=L;
const W=320,H=240;
function mk(){const level={size:{w:W,h:H},total:8,need:1,jobs:{tunnel:4,dig:4,build:4},spawn:{x:40,y:100,dir:1,first:1e9,every:1},backLimit:-14,door:{x:9999,y:0},text:{start:'',allHome:''}};
 const s=createGame(level,new Uint8Array(W*H));s.spawned=8;s.home=1;return s;}
const box=(s,x0,y0,x1,y1,v)=>{for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const c=j*W+i;s.grid.solid[c]=v;s.grid.hard[c]=0;s.grid.stair[c]=0;}};
const put=(s,x,y=100)=>{const b={id:s.lems.length,x,y,dir:1,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,alive:true,lane:0,v:24,aim:null};s.lems.push(b);return b;};
const F=160;
function go(s,b){const ok=give(s,b,'tunnel');if(!ok)return 'ref';for(let i=0;i<900&&(b.aim||b.state==='tunnel');i++)step(s,1/30);return s.counts.tunnel===3?'ok':'back';}
function left(s,th){let n=0;for(let j=79;j<100;j++)for(let i=F;i<F+th;i++)n+=s.grid.solid[j*W+i];return n;}
const floor=(s)=>{box(s,0,100,320,180,1);box(s,0,220,320,240,1)};
console.log('pit, tall beyond: per th/wd: answers at d=3,22,26,40 (5 quarter places each), left');
for(const th of [1,3,5,8])for(const wd of [8,9,12,16]){const o=[];for(const d of [3,22,26,40]){let r='';let l=0;for(let k=0;k<5;k++){const s=mk();floor(s);box(s,F,40,F+th+wd+30,100,1);box(s,F+th,40,F+th+wd,170,0);const b=put(s,F-d-k/4);const a=go(s,b);r+=a[0];if(a==='ok')l=Math.max(l,left(s,th));}o.push(r+(l?' left'+l:''));}console.log(th,wd,o.join(' | '));}
console.log('floor 6 deep under wall from column k on (thick floor before)');
for(const th of [1,3,5,7,8,9,12,40])for(const k0 of [0,1,3]){const o=[];for(const d of [3,22,26,40]){let r='';let l=0;for(let k=0;k<5;k++){const s=mk();floor(s);box(s,F,40,F+th,100,1);box(s,F+k0,106,320,180,0);const b=put(s,F-d-k/4);const a=go(s,b);r+=a[0];if(a==='ok')l=Math.max(l,left(s,th));}o.push(r+(l?' left'+l:''));}console.log(th,'k',k0,o.join(' | '));}
