import {level,cells} from './lib.mjs';
const w=480,h=1040,c=(x,y)=>cells[y*w+x];
const ch=v=>v&4?'~':!(v&1)?'.':(v&2)?'#':(v&8)?'o':'s';
// runs down each sampled column
for(let x=0;x<480;x+=+(process.argv[2]||12)){let o='',p='',s=0;for(let y=0;y<=h;y++){const k=y<h?ch(c(x,y)):'';if(k!==p){if(p)o+=p+s+'-'+(y-1)+' ';p=k;s=y;}}console.log(x,o);}
