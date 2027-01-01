import {cells} from './lib.mjs';const c=(x,y)=>cells[y*480+x];
let p='',o=[];for(let x=230;x<=375;x++){let y=265;while(y<340&&!(c(x,y)&5))y++;const k=y+((c(x,y)&4)?'W':(c(x,y)&2)?'ice':'snow');if(k!==p){o.push('x'+x+':'+k);p=k;}}console.log(o.join(' '));
let hard=0,tot=0;for(let x=276;x<308;x++)for(let y=270;y<300;y++)if(c(x,y)&1){tot++;if(c(x,y)&2)hard++;}console.log('block cells',tot,'ice',hard);
