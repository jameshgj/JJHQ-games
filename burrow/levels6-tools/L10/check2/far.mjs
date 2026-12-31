// the solution's Build and Guard, then NO dig: when does anyone turned at the far wall drown? And a Dig 1 at the last moment.
import {R,fresh,F} from './lib.mjs';import {top} from './e_top.mjs';
const s=fresh(),d={};let cross=null,ret=null;while(s.time<80){top(s,d);R.step(s,F);const l=s.lems[0];if(l&&!cross&&l.x>330)cross=s.time;if(l&&!ret&&cross&&l.dir<0)ret=[s.time,l.x];}
console.log('lemming 0 past x330 at',cross,'turned at',ret,'lost by 80 s',s.lost,JSON.stringify(s.deaths.slice(0,10)));
