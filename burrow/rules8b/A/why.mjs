// One replay: the state of the named lemming's job at every step around the failure. Usage: node why.mjs <copy> <level> <seed> <lemming>
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const [root,level,seed,lem]=process.argv.slice(2);
let s=fs.readFileSync(root+'/tests/fuzz_rules.mjs','utf8');
const rep=(a,b)=>{if(!s.includes(a))throw new Error('hook missing: '+a);s=s.replace(a,b);};
rep("    const none = {dig: [], tunnel: [], slant: []};","    const none = {dig: [], tunnel: [], slant: []};\n    for (const [b, c] of cutting) if (b.id === "+lem+") console.log('t', state.time.toFixed(3), b.state, 'x', b.x.toFixed(2), 'y', b.y.toFixed(2), 'dir', b.dir, 'job', c.job, 'took', c.took, 'bit', b.bit, 'aim', !!b.aim, 'counts', state.counts[c.job], 'had', had[c.job], JSON.stringify(state.say));");
rep("    if (type in events) events[type]++;","    if (type in events) events[type]++;\n    if ((type === 'digging' || type === 'tunnelling') && data.lem.id === "+lem+") console.log('  cut', type, data.lem.x.toFixed(2), data.lem.y.toFixed(2), 'held', held.map((h) => h.ground + '/' + h.twigs).join(' '));\n    if (type === 'digStopped') console.log('  digStopped', data.lem.id, data.why);");
rep("held.push({box: data, ground, twigs, cells});","held.push({box: data, ground, twigs, cells});\n      if (state.time > 38.9 && state.time < 38.97) console.log('  dug', JSON.stringify(data), ground, twigs);");
rep("    if (type === 'digging' || type === 'tunnelling') {","    if ((type === 'digging' || type === 'tunnelling') && state.time > 38.9 && state.time < 38.97) console.log('  named', type, data.lem.id, data.lem.x.toFixed(2), data.lem.y.toFixed(2), 'named before', named?.id);\n    if (type === 'digging' || type === 'tunnelling') {");
const tmp=root+'/tests/_why.mjs';fs.writeFileSync(tmp,s);
try{console.log(execFileSync('node',[tmp,'--level',level,'--replay',seed],{encoding:'utf8',maxBuffer:1e8}).split('\n').filter(l=>!l.startsWith('actions')).join('\n'));}catch(e){console.log((e.stdout||String(e)).split('\n').filter(l=>!l.startsWith('actions')).join('\n'));}
