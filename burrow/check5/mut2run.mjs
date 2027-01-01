// breaks the rules on purpose, one scratch copy each, and runs the new and the old fuzz check on them
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const H='/home/claude/work/out/check5/';const src=fs.readFileSync(H+'v/rB.mjs','utf8');const M={cutAlone:[["if (here !== 'stair') return false;\n  const found","return false;\n  const found"],["stair: 'nothing', none","stair: undefined, none"],["if (here === 'stair') return 'nothing'; ","if (here === 'stair') { startTunnel(b, 'tunnel'); return null; } "]],iceWood:[["hard[j * LW + i] && !stair[j * LW + i]) return 'hard'","hard[j * LW + i] && !wood[j * LW + i]) return 'hard'"]]};
const [lv,seed,games]=process.argv.slice(2);
for(const k in M){const d=H+'mut/'+k+'/';fs.mkdirSync(d+'engine',{recursive:true});fs.mkdirSync(d+'tests',{recursive:true});let s=src;for(const [a,b] of M[k]){if(!s.includes(a)){console.log('no match',k,a.slice(0,40));continue;}s=s.replace(a,b);}
 fs.writeFileSync(d+'engine/rules.js',s);fs.writeFileSync(d+'package.json','{"type":"module"}');fs.copyFileSync(H+'snap/tests/fuzz_rules.mjs',d+'tests/new.mjs');fs.copyFileSync('/home/claude/work/out/rules_before_r8b/fuzz_rules.mjs',d+'tests/old.mjs');try{fs.symlinkSync(H+'snap/levels',d+'levels');}catch{}
 for(const f of ['new','old']){let o='';try{o=execFileSync('node',[d+'tests/'+f+'.mjs','--games',games,'--level',lv,'--seed',seed]).toString();}catch(e){o=e.stdout.toString();}
  console.log(k.padEnd(15),f,lv,(o.match(/failed games \d+/)||['?'])[0],[...o.matchAll(/FAIL (.*?) in (\d+) games/g)].map(m=>m[1]+' x'+m[2]).join('; '));}}
