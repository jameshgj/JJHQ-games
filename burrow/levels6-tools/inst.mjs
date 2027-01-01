import fs from 'node:fs';
const C='/home/claude/work/critter/';
const {playScript}=await import(C+'tests/lib/run.mjs');
const n=process.argv[2], d=+(process.argv[3]||0), dir=C+'levels/'+n+'/';
const level=JSON.parse(fs.readFileSync(dir+'level.json')),cells=new Uint8Array(fs.readFileSync(dir+'mask.bin'));
const s=(await import(dir+'demo.js')).default;
const r=playScript(level,cells,s,new Float64Array(s.length).fill(d),+(process.argv[4]||200));
console.log(s.map((a,i)=>a.key+':'+(r.sent[i]?(r.accepted[i]?'ok':'REF')+'@'+r.at[i].toFixed(1)+' #'+r.who[i].id:'never')).join(' '));
console.log(r.state.home,r.state.lost,r.state.lems.filter(b=>b.alive).map(b=>b.id+':'+b.state+' '+Math.round(b.x)+','+Math.round(b.y)).join('; '));
