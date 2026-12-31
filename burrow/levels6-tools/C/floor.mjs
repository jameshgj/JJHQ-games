import fs from 'node:fs';
// floor of the first cave (first solid cell at or below y 420) and ice top, per column, for a mask file
const m=new Uint8Array(fs.readFileSync(process.argv[2]));const row=[];
for(let x=140;x<=336;x+=2){let y=420;while(!(m[y*480+x]&1))y++;let i=y;while(i<480&&!(m[i*480+x]&2))i++;row.push(x+':'+y+'/'+i);}
console.log(row.join(' '));
