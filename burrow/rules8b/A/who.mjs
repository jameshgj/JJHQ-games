// Replays one fuzz game with a trace of who cut what. Usage: node who.mjs <critter folder> <level> <seed> [out name]
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const [root,level,seed]=process.argv.slice(2);
let s=fs.readFileSync(root+'/tests/fuzz_rules.mjs','utf8');
const rep=(a,b)=>{if(!s.includes(a))throw new Error('hook missing: '+a);s=s.replace(a,b);};
rep("if (main) charge(named, main);","if (main) charge(named, main);\n      { const b=data.lem, k=b.id+type; const T=(globalThis.T??=new Map()); let r=T.get(k+'@'+[...cutting.keys()].indexOf(b)); if(!r||state.time-r.t1>0.2){r={id:b.id,type,t0:state.time,n:0,g:0,tw:0,x0:b.x,y0:b.y,dir:b.dir};T.set(k+'@'+[...cutting.keys()].indexOf(b),r);(globalThis.L??=[]).push(r);} r.t1=state.time;r.x1=b.x;r.y1=b.y;r.n++; if(main){r.g+=main.ground;r.tw+=main.twigs;} }");
rep("const fail = (kind, detail) => { ","const fail = (kind, detail) => { if (!out.fails.some((f) => f.kind === kind)) console.log('FAIL at', state.time.toFixed(2), kind, detail); ");
rep("const ok = give(state, b, job);","const ok = give(state, b, job); if (ok && CUTS.includes(job)) console.log('GIVE', job, 'to', b.id, 'at', state.time.toFixed(2), b.x.toFixed(2), b.y.toFixed(2), 'dir', b.dir, b.state, b.aim ? 'aim ' + b.aim.x.toFixed(2) + ',' + b.aim.y : '');");
s+='\n';
s=s.replace("process.exit(bad ? 1 : 0);","for (const r of globalThis.L ?? []) console.log('CUT', r.type, 'lem', r.id, r.t0.toFixed(2), '-', r.t1.toFixed(2), 'from', r.x0.toFixed(2), r.y0.toFixed(1), 'to', r.x1.toFixed(2), r.y1.toFixed(1), 'dir', r.dir, 'steps', r.n, 'ground', r.g, 'twigs', r.tw);\nprocess.exit(bad ? 1 : 0);");
const tmp=root+'/tests/_who.mjs';fs.writeFileSync(tmp,s);
try{console.log(execFileSync('node',[tmp,'--level',level,'--replay',seed],{encoding:'utf8',maxBuffer:1e8}).split('\n').filter(l=>!l.startsWith('actions')).join('\n'));}catch(e){console.log((e.stdout||String(e)).split('\n').filter(l=>!l.startsWith('actions')).join('\n'));}
fs.unlinkSync(tmp);
