import fs from 'node:fs';
const [,,n,x0,x1,y0,y1,sx=2,sy=4]=process.argv;const d='/home/claude/work/out/rules8/snap2/critter/levels/'+n+'/';const L=JSON.parse(fs.readFileSync(d+'level.json'));const m=fs.readFileSync(d+'mask.bin');
for(let j=+y0;j<+y1;j+=+sy){let r=String(j).padStart(5)+' ';for(let i=+x0;i<+x1;i+=+sx){const v=m[j*L.size.w+i];r+=v&4?'~':v&2?'#':v&1?'x':'.';}console.log(r);}
