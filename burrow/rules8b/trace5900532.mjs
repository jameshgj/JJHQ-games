// Replays fuzz game 5900532 (the recorded actions, not the random draws) up to lemming 6's tunnel and prints what it does.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const root=process.argv[2]||'/home/claude/work/out/rules8/game_shape';
const src=fs.readFileSync(root+'/tests/fuzz_rules.mjs','utf8');
// hook the fuzz itself: after each step print lemming 6 while its tunnel is on
const tmp=root+'/tests/_trace.mjs';
let s=src.replace("step(state, dt);\n      steps++;","const T6=state.lems[6]; if(state.time>92.3&&state.time<94.4&&T6) globalThis.PRE={s:T6.state,x:T6.x,y:T6.y,aim:T6.aim&&{...T6.aim}}; step(state, dt); if(state.time>92.3&&state.time<94.4&&T6) console.log(state.time.toFixed(3),T6.state,T6.x.toFixed(2),T6.y.toFixed(2),'dir',T6.dir,'t',T6.t.toFixed(2),'bit',T6.bit,'aim',JSON.stringify(T6.aim),'tun',state.counts.tunnel,'|',state.say);\n      steps++;");
s=s.replace("const ok = give(state, b, job);","const ok = give(state, b, job); if(state.time>92.3&&state.time<92.5&&b&&b.id===6) { console.log('GIVE',job,'to 6 ->',ok,state.refusal&&state.refusal.text,'at',b.x.toFixed(2),b.y,b.dir,b.state,JSON.stringify(b.aim)); if(job==='tunnel'&&ok) globalThis.dump(state,b);} ");
s=s.replace("if (type === 'dug') {","if (type === 'dug' && state.time>92.3 && state.time<94.4) console.log('   dug',JSON.stringify(data)); if (type === 'dug') {");
fs.writeFileSync(tmp,"globalThis.dump=(st,b)=>{const w=st.level.size.w;const x0=Math.floor(b.x)-20,x1=Math.floor(b.x)+50,y0=b.y-40,y1=b.y+14;for(let j=y0;j<=y1;j++){let r='';for(let i=x0;i<=x1;i++){const c=j*w+i;r+=i===Math.floor(b.x)&&j===b.y-1?'@':st.grid.stair[c]?'=':st.grid.solid[c]?(st.grid.hard[c]?'H':'#'):st.grid.water[c]?'~':'.';}console.log(String(j).padStart(4),r);}};\n"+s);
try{console.log(execFileSync('node',[tmp,'--level','long-way-round','--replay','5900532'],{encoding:'utf8',maxBuffer:1e8}).split('\n').filter(l=>!l.startsWith('actions')).join('\n'));}catch(e){console.log(e.stdout.split('\n').filter(l=>!l.startsWith('actions')).join('\n'));}
fs.unlinkSync(tmp);
