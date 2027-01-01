const M=await import('./dbg_rules.mjs');
export function dump(s,id,o,SEC,NEW,clone,dt){const c=clone(s),m=c.lems.find(l=>l.id===id);M.give(c,m,'tunnel');for(let k=0;k<60/dt&&m.alive&&(m.aim||m.state==='tunnel');k++)M.step(c,dt);}
