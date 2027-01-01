// Replays one fuzz game printing every named cut and the removed cells near one lemming's job. Usage: node who3.mjs <copy> <level> <seed> <lemming>
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const [root,level,seed,lem]=process.argv.slice(2);
let s=fs.readFileSync(root+'/tests/fuzz_rules.mjs','utf8');
const rep=(a,b)=>{if(!s.includes(a))throw new Error('hook missing: '+a);s=s.replace(a,b);};
rep("if (main) charge(named, main);","if (main && (named.id === +LEM || main.cells.some(([i]) => Math.abs(i - (globalThis.X ?? -99)) < 14))) { if (named.id === +LEM) globalThis.X = Math.floor(named.x); const c = cutting.get(named); console.log('t', state.time.toFixed(3), type, named.id, 'x', named.x.toFixed(2), 'y', named.y.toFixed(2), 'ground', main.ground, 'twigs', main.twigs, 'rows', main.box.j0 + '-' + main.box.j1, 'cols', main.box.i0 + '-' + main.box.i1, 'owes', c?.owes?.toFixed(3) ?? '-', c?.stretch ? 'work ' + JSON.stringify(c.stretch.work.map((b) => b.map((v) => +v.toFixed(1)))) : ''); }\n      if (main) charge(named, main);");
s=s.replace("async function load(name) {","const LEM = "+lem+";\nasync function load(name) {");
const tmp=root+'/tests/_who3.mjs';fs.writeFileSync(tmp,s);
try{console.log(execFileSync('node',[tmp,'--level',level,'--replay',seed],{encoding:'utf8',maxBuffer:1e8}).split('\n').filter(l=>!l.startsWith('actions')).join('\n'));}catch(e){console.log((e.stdout||String(e)).split('\n').filter(l=>!l.startsWith('actions')).join('\n'));}
