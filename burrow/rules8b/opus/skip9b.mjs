import {N,O,load,make,draw,twig} from './h.mjs';
const L=load('long-way-round');const DT=1/30;const X=+process.argv[2];
for(const [tag,R] of [['new',N],['old',O]]){const s=make(R,L);let b1=false,b2=null,t=null,tn=false,sl=false,log=[];
  while(!s.over&&s.time<200){for(const b of s.lems){if(!b.alive||b.state!=='walk')continue;
      if(!b1&&b.id===0&&b.x>=200&&b.dir>0&&Math.abs(b.y-360)<8){b1=R.give(s,b,'build');log.push(s.time.toFixed(1)+' Build 1 to 0 at '+b.x.toFixed(0));}
      if(b1&&!b2&&b.dir<0&&Math.abs(b.y-360)<8&&b.x<=X&&b.x>50&&R.give(s,b,'build')){b2=b;log.push(s.time.toFixed(1)+' Build 2 to '+b.id+' at '+b.x.toFixed(1)+','+b.y);}
      if(b2&&t===null&&b2.state==='walk'){t=R.give(s,b2,'tunnel');log.push(s.time.toFixed(1)+' Tunnel to '+b2.id+' at '+b2.x.toFixed(1)+','+b2.y+' '+(t?'taken':s.refusal.text));s.mark=true;}
      if(!tn&&(b.id===0||b.id===5)&&b.dir>0&&b.x>=332&&b.x<334&&Math.abs(b.y-360)<8){tn=R.give(s,b,'tunnel');log.push(s.time.toFixed(1)+' Tunnel to '+b.id+' at the step: '+tn);}
      if(!sl&&b.dir<0&&b.x<420&&b.x>400&&Math.abs(b.y-470)<8){sl=R.give(s,b,'slant');log.push(s.time.toFixed(1)+' Slant to '+b.id+': '+sl);}}
    R.step(s,DT);if(s.stuck)break;}
  console.log(tag,log.join(' | '),'| home',s.home,'lost',s.lost,JSON.stringify(s.ev.lost.map(q=>q.how+'@'+q.x.toFixed(0)+','+q.y.toFixed(0))),'time',s.time.toFixed(1));console.log(draw(s,2,80,318,372));}
