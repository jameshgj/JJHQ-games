const M=await import('/home/claude/work/critter/engine/rules.js');
export function dump(s,id,o,SEC,NEW,clone,dt){
 const c=clone(s),m=c.lems.find(l=>l.id===id),W=c.level.size.w;const ok=SEC.give(c,m,'tunnel');let prev=null;
 while((m.aim||m.state==='walk')&&m.alive){prev=clone(c);SEC.step(c,dt);if(m.state==='tunnel')break;}
 const p=prev.lems.find(l=>l.id===id);
 console.log('at arrival',m.x.toFixed(2),m.y,m.state,'prev',p.x.toFixed(2),p.y,JSON.stringify(p.aim));
 for(let j=m.y-24;j<m.y+14;j++){let r='';for(let i=380;i<430;i++){const k=j*W+i;r+=!c.grid.solid[k]?'.':c.grid.stair[k]?'=':c.grid.hard[k]?'I':'#';}console.log(String(j).padStart(3),r);}
}
