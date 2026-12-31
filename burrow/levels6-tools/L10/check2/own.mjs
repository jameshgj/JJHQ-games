import {R,fresh,F} from './lib.mjs';import {play} from './full.mjs';
// my own play of the solution
let b=0,g=0;const r=play(s=>{if(!b){const l=s.lems[0];if(l&&l.x>=196)b=R.give(s,l,'build');}
 else if(!g){const l=s.lems.find(l=>l.dir<0&&l.state==='walk'&&l.x<146&&l.y===300);if(l)g=R.give(s,l,'guard');}});
const s=r.s;const by={};for(const f of s.falls){const k=f.y;by[k]=Math.max(by[k]||0,f.drop);}
console.log('own play home',r.home,'t',r.t,'did',JSON.stringify(r.did),'longest falls by landing y',JSON.stringify(by));
