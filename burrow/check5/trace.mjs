// instrument a replay: node trace.mjs <new|old> level seed lem t0 t1
import fs from 'node:fs';import {execFileSync} from 'node:child_process';const [v,l,sd,id,t0,t1]=process.argv.slice(2);
let s=fs.readFileSync('snap/tests/'+(v==='new'?'fuzz_j':'fuzz_j0')+'.mjs','utf8');
s=s.replace("      steps++;\n","      steps++; if(state.time>"+t0+"&&state.time<"+t1+"){const q=(b)=>b.id+':'+b.state+'@'+b.x.toFixed(2)+','+b.y.toFixed(2)+(b.dir>0?'>':'<')+(b.aim?'aim'+b.aim.job+b.aim.x.toFixed(1):'');const b=state.lems["+id+"];console.log(state.time.toFixed(3),state.lems.filter(o=>o.alive&&Math.abs(o.x-b.x)<30&&Math.abs(o.y-b.y)<30).map(q).join(' '),JSON.stringify(state.counts),state.say);}\n");
fs.writeFileSync('snap/tests/tr.mjs',s);let o;try{o=execFileSync('node',['snap/tests/tr.mjs','--level',l,'--replay',sd]).toString();}catch(e){o=e.stdout.toString();}console.log(o.split('\n').filter(x=>/^\d/.test(x)).map(x=>x.slice(0,330)).join('\n'));
