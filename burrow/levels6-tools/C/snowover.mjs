import fs from 'node:fs';
// columns x 150..333: snow cells left between the first cave's floor and the ice under it
const m=new Uint8Array(fs.readFileSync(process.argv[2]));let cols=0,cells=0;const xs=[];
for(let x=150;x<334;x++){let y=420;while(!(m[y*480+x]&1))y++;let n=0;while(y<480&&!(m[y*480+x]&2)){n++;y++;}if(n){cols++;cells+=n;xs.push(x+':'+n);}}
console.log('snow over ice: cols',cols,'cells',cells,xs.slice(0,30).join(' '));
