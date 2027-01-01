const B='/home/claude/work/out/rules8/t3/critter/engine/rules.js';
for (const [n,p] of [['base',B],['keep','./rules_keep.js'],['held','./rules_held.js']]) {
  const R = await import(p), W=200, H=200, cells=new Uint8Array(W*H);
  for (let j=97;j<H;j++) for (let i=0;i<W;i++) cells[j*W+i]=1;
  const level={size:{w:W,h:H},spawn:{x:100,y:90,dir:1,first:0,every:99},total:1,need:1,jobs:{dig:1},door:{x:5,y:5},backLimit:0,text:{start:'',allHome:''}};
  const s=R.createGame(level,cells);
  for (let j=90;j<=93;j++) for (let i=85;i<=115;i++) { const c=j*W+i; s.grid.solid[c]=s.grid.wood[c]=s.grid.stair[c]=1; }
  R.step(s,0.001); const b=s.lems[0]; const ok=R.give(s,b,'dig');
  for (let k=0;k<100;k++) R.step(s,0.02);
  let over=0; for (let j=90;j<=93;j++) for (let i=Math.floor(b.x-6.5);i<=Math.floor(b.x+6.5);i++) over+=s.grid.stair[j*W+i];
  console.log(n,'given',ok,'state',b.state,'digger y',b.y.toFixed(1),'stair cells left over the shaft',over,'of',14*4);
}
