import fs from 'node:fs';let s=fs.readFileSync('snap/tests/fuzz_rules.mjs','utf8');const rep=(a,b)=>{if(!s.includes(a))throw new Error('no '+a);s=s.replace(a,b);};
rep("const charge = (b, {ground, twigs}) => {","const charge = (b, {ground, twigs, box}) => {\n    if (b && ground) cutlog.push([state.time, b.id, box.i0, box.j0, box.i1, box.j1]);");
rep("let held = [], named = null;","const cutlog = [], t0 = new Map(); let held = [], named = null;");
rep("cutting.set(b, {job,","cutting.set(b, {t: state.time, job,");
rep("if (c.began && !c.took && !c.back) fail('a spent Dig, Tunnel or Slant removed no ground', c.job + ' given at ' + c.at + ', lemming ' + b.id);",
"if (c.began && !c.took && !c.back) { const near = cutlog.filter((q) => q[1] !== b.id && q[0] >= c.t - 1e-9 && q[2] <= b.x + 20 && q[4] >= b.x - 20 && q[3] <= b.y + 20 && q[5] >= b.y - 25); fail('a spent Dig, Tunnel or Slant removed no ground', c.job + ' given at ' + c.at + ', lemming ' + b.id + (near.length ? ' | others cut here since: ' + [...new Set(near.map((q) => q[1]))] + ' x' + near.length : ' | NOBODY ELSE CUT HERE')); }");
rep("if (r.fails.length) failedGames++;","if (r.fails.length) { failedGames++; for (const f of r.fails) console.log('G', name, seed, f.at, f.kind, '|', f.detail); }");
if(process.argv[2])s=s.replace("'../engine/rules.js'",`'${process.argv[2]}'`);
fs.writeFileSync(process.argv[3]||'snap/tests/fuzz_j.mjs',s);
