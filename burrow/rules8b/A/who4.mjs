// One replay, following every Build: where it was given, and what the builder found at each turn.
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const [root,level,seed]=process.argv.slice(2);
let s=fs.readFileSync(root+'/tests/fuzz_rules.mjs','utf8');
const rep=(a,b)=>{if(!s.includes(a))throw new Error('hook missing: '+a);s=s.replace(a,b);};
rep("if (ok && job === 'build') builds.push({b, laid: false, ended: false});","if (ok && job === 'build') { builds.push({b, laid: false, ended: false}); console.log('GIVE build to', b.id, 't', state.time.toFixed(2), 'x', b.x.toFixed(2), 'y', b.y, 'dir', b.dir, b.state, 'aim', JSON.stringify(b.aim), 'q', b.q, 'baked', b.baked); }");
rep("    const held_ = null;".replace("    const held_ = null;","for (const r of builds) if (!r.laid && !r.ended) r.ended"), "for (const r of builds) if (!r.laid) console.log(state.time > (globalThis.LAST ?? 0) + 0.5 || r.b.state !== 'build' ? ((globalThis.LAST = state.time), 'unlaid ' + r.b.id + ' t ' + state.time.toFixed(2) + ' ' + r.b.state + ' x ' + r.b.x.toFixed(2) + ' y ' + r.b.y + ' q ' + r.b.q + ' aim ' + JSON.stringify(r.b.aim) + ' alive ' + r.b.alive + ' | ' + state.say) : '.');\n    for (const r of builds) if (!r.laid && !r.ended) r.ended");
const tmp=root+'/tests/_who4.mjs';fs.writeFileSync(tmp,s);
try{console.log(execFileSync('node',[tmp,'--level',level,'--replay',seed],{encoding:'utf8',maxBuffer:1e8}).split('\n').filter(l=>!l.startsWith('actions')&&l!=='.').join('\n'));}catch(e){console.log((e.stdout||String(e)).split('\n').filter(l=>!l.startsWith('actions')&&l!=='.').join('\n'));}
