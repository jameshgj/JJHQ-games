// whole level as a coarse picture, 4 by 8 cells a character
import {N,load,make,LEVELS} from './h.mjs';
const n=process.argv[2];const L=load(n);const s=make(N,L);const {w,h}=L.level.size;
for(let j=0;j<h;j+=8){let r='';for(let i=0;i<w;i+=4){let so=0,ha=0,wa=0;for(let b=0;b<8;b++)for(let a=0;a<4;a++){const c=(j+b)*w+i+a;if(s.grid.solid[c]){so++;if(s.grid.hard[c])ha++;}if(s.grid.water[c])wa++;}r+=so>=16?(ha>=so/2?'H':'#'):wa>=12?'~':so>0?(ha?'h':'+'):'.';}console.log(String(j).padStart(4)+' '+r);}
