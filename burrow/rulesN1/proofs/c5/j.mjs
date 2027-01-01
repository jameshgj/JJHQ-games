// replay given fuzz seeds with the checker's judge (the fuzz check of before_tree, so the taps are those he saw), under the version under test and r0
// GAME=<tree> [RULES=<rules.js>] node j.mjs level seed...
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const P='/home/claude/work/out/rulesN1/proofs',GAME=process.env.GAME,[l,...ss]=process.argv.slice(2);
const mk=(tag,rules)=>{const d='jt_'+tag+'/';fs.mkdirSync(d+'engine',{recursive:true});fs.mkdirSync(d+'tests',{recursive:true});fs.copyFileSync(rules,d+'engine/rules.js');
 fs.writeFileSync(d+'package.json','{"type":"module"}');fs.copyFileSync('/home/claude/work/out/rulesN1/before_tree/tests/fuzz_rules.mjs',d+'tests/f.mjs');try{fs.symlinkSync(GAME+'/levels',d+'levels');}catch{}return d+'tests/f.mjs';};
const f={new:mk('new',process.env.RULES||GAME+'/engine/rules.js'),old:mk('old',P+'/v/r0.mjs')};
for(const s of ss)for(const k in f){let o='';try{o=execFileSync('node',[f[k],'--level',l,'--replay',s]).toString();}catch(e){o=e.stdout.toString();}console.log(k,l,s,o.split('actions [step')[0].replace(/\s+/g,' ').slice(0,420));}
