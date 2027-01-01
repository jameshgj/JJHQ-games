// breaks the rules on purpose, one scratch copy each, and runs the new and the old fuzz check on them
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const GAME=process.env.GAME,H=(process.env.OUT||'.')+'/';const src=fs.readFileSync(process.env.RULES||GAME+'/engine/rules.js','utf8');const M={
 none:[],
 aloneCuts:[["if (here !== 'stair') return false;\n  const found","return false;\n  const found"],["if (here === 'stair') return 'nothing'; ","if (0) return 0; "],["if (twigs ? 'stair'","if (twigs ? 'stair'"]],
 noBiteNoRefuse:[["return {hard: 'hard', edge: 'edge', stair: 'nothing', none: 'nothing'}[bite(state, b, job)] ?? null;","return null;"]],
 tenthSliver:[["  const why = carve(state, Math.min(nx, fx), ny - 21","  if (b.t < 0.05 && b.state === 'tunnel' && b.id % 3 === 0) { b.state = 'walk'; return; }\n  const why = carve(state, Math.min(nx, fx), ny - 21"]],
 oldFloor:[["for (let k = 0; k <= STEP + 1; k++) if (isSolid(state, x, y + k)) return true;\n  return false;","return isSolid(state, x, y + STEP + 1);"]],
 noReach:[["const back = b.q === 0 && !b.baked ? reachBack(state, b, x0, top) : 0;","const back = 0;"]],
};
const [lv,seed,games]=process.argv.slice(2);
for(const k in M){const d=H+'mut/'+k+'/';fs.mkdirSync(d+'engine',{recursive:true});fs.mkdirSync(d+'tests',{recursive:true});let s=src;for(const [a,b] of M[k]){if(!s.includes(a)){console.log('no match',k,a.slice(0,40));continue;}s=s.replace(a,b);}
 fs.writeFileSync(d+'engine/rules.js',s);fs.writeFileSync(d+'package.json','{"type":"module"}');fs.copyFileSync(GAME+'/tests/fuzz_rules.mjs',d+'tests/new.mjs');fs.copyFileSync('/home/claude/work/out/rulesN1/proofs/v/fuzz_old.mjs',d+'tests/old.mjs');try{fs.symlinkSync(GAME+'/levels',d+'levels');}catch{}
 for(const f of ['new','old']){let o='';try{o=execFileSync('node',[d+'tests/'+f+'.mjs','--games',games,'--level',lv,'--seed',seed]).toString();}catch(e){o=e.stdout.toString();}
  console.log(k.padEnd(15),f,lv,(o.match(/failed games \d+/)||['?'])[0],[...o.matchAll(/FAIL (.*?) in (\d+) games/g)].map(m=>m[1]+' x'+m[2]).join('; '));}}
