export function dump(s,id,o,SEC,NEW,clone,dt){
 const b=s.lems.find(l=>l.id===id),W=s.level.size.w;
 console.log('lem',b.x.toFixed(2),b.y,b.dir,'oracle',JSON.stringify(o),'edge solid from',s.level.leftEdgeSolidFromY);
 const g=clone(s);
 const draw=(st,x0,x1,y0,y1)=>{for(let j=y0;j<y1;j++){let r='';for(let i=x0;i<x1;i++){const c=j*W+i;r+=!st.grid.solid[c]?'.':st.grid.stair[c]?'=':st.grid.hard[c]?'I':'#';}console.log(String(j).padStart(3),r);}};
 const face=o.face??Math.floor(o.x);
 console.log('columns',Math.max(0,face-20),'..',face+24);
 draw(g,Math.max(0,face-20),Math.min(W,face+24),Math.floor(o.y)-24,Math.floor(o.y)+14);
 for(const [tag,R] of [['second',SEC],['mine',NEW]]){const c=clone(s),m=c.lems.find(l=>l.id===id);const ev=[];
  c.emit=(t,d)=>{if(t==='say')ev.push('say '+c.say+' @'+m.x.toFixed(1)+','+m.y+' '+m.state);if(t==='step')ev.push('piece x0 '+d.x0+' len '+d.len+' top '+d.top+' at '+m.x.toFixed(2)+','+m.y);if(t==='dug')ev.push('dug '+[d.i0,d.i1,d.j0,d.j1]+' at '+m.x.toFixed(2)+','+m.y+' '+m.state);if(t==='digStopped')ev.push('stop '+d.why);};
  const ok=R.give(c,m,'tunnel');let last='';const log=[];
  for(let k=0;k<60/dt&&m.alive&&(m.aim||m.state==='tunnel');k++){const before=m.state;R.step(c,dt);if(m.state!==before)log.push(before+'>'+m.state+' @'+m.x.toFixed(1)+','+m.y);}
  console.log(tag,ok,c.refusal?.code,JSON.stringify(log),JSON.stringify(ev),'end',m.x.toFixed(1),m.y,m.state);}
}
