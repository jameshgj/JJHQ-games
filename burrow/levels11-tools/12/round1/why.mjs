import fs from 'node:fs';
let s=fs.readFileSync('nodead.mjs','utf8');
s=s.replace("const bad=wasted.filter(w=>!w.ok);","const bad=wasted; const agg={}; for(const w of wasted){const k=w.stage+' '+w.job+' opened:'+w.open; (agg[k]??=[]).push(Math.round(w.x)+(w.dir>0?'>':'<')+'@'+w.t)} for(const k in agg) console.log(k, agg[k].length, agg[k].slice(0,8).join(' '));").replace("for(const w of bad.slice(0,15))","for(const w of [])").replace("wasted.push({","wasted.push({open:PLACES.slice(0,k).map(q=>q.open(probe)?1:0).join(''), ");
fs.writeFileSync('why_run.mjs',s);
