// The open space of each column, as runs of air [from,to], columns with the same runs joined.
import {load} from './lib.mjs';
const {cells:C}=load();let last='',from=0;
const runs=(x)=>{const o=[];let s=-1;for(let y=300;y<1040;y++){const a=!(C[y*480+x]&1);if(a&&s<0)s=y;if(!a&&s>=0){o.push([s,y-1]);s=-1;}}if(s>=0)o.push([s,1039]);return o.filter(r=>r[1]>=370);};
const lines=[];for(let x=0;x<480;x++){const k=JSON.stringify(runs(x));if(k!==last){if(x)lines.push(`${from}-${x-1} ${last}`);last=k;from=x;}}lines.push(`${from}-479 ${last}`);
console.log(lines.filter(l=>{const a=+l.split('-')[0];return a<80||(a>=170&&a<262)||a>=420;}).join('\n'));
