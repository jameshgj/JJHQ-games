// every column a single Dig can open, through the top ground and through the upper cave floor: do any coincide?
// usage: node shafts.mjs [levelFolder]
import fs from 'node:fs';
const ROOT='/home/claude/work/critter';
const R=await import(ROOT+'/engine/rules.js');
const d=process.argv[2]||ROOT+'/levels/two-ways-down';
const level=JSON.parse(fs.readFileSync(d+'/level.json')),cells=new Uint8Array(fs.readFileSync(d+'/mask.bin'));
function floorAt(s,x,from){let y=from;while(y<1040&&!R.isSolid(s,x,y))y++;return y;}
function open(yFrom,yTo,x0,x1){const cols=new Set(),digs=[];
  for(let x=x0;x<=x1;x+=0.5)for(const dir of [1,-1]){
    const s=R.createGame(level,cells);while(!s.lems.length)R.step(s,1/30);const b=s.lems[0];
    b.x=x;b.y=floorAt(s,x,yFrom);b.dir=dir;s.nextSpawn=1e9;
    if(!R.give(s,b,'dig'))continue;let n=0;while((b.state==='dig'||b.aim)&&n++<3000)R.step(s,1/30);
    const got=[];for(let i=Math.floor(x)-24;i<=x+24;i++){if(i<0||i>=480)continue;let clear=true;for(let j=yFrom+6;j<yTo;j++)if(s.grid.solid[j*480+i]){clear=false;break;}if(clear)got.push(i);}
    if(got.length){got.forEach(i=>cols.add(i));digs.push(x);}
  }
  return {cols:[...cols].sort((a,b)=>a-b),from:Math.min(...digs),to:Math.max(...digs)};}
const top=open(290,372,2,370),mid=open(432,512,31,329);
const range=c=>{const o=[];for(const i of c){const l=o.at(-1);if(l&&i===l[1]+1)l[1]=i;else o.push([i,i]);}return o.map(r=>r.join('-')).join(', ');};
console.log('top ground: digs from x',top.from,'to',top.to,'open columns',range(top.cols));
console.log('upper cave floor: digs from x',mid.from,'to',mid.to,'open columns',range(mid.cols));
const both=top.cols.filter(i=>mid.cols.includes(i));
console.log('columns open in BOTH (a fall of 280):',both.length?range(both):'none');
