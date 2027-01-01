import {R,level,make,DT,until,run,end,kind,onFloor} from './l.mjs';
{const s=make();let first;while(!s.over&&s.time<60){R.step(s,DT);if(s.lost&&!first)first=s.time;if(s.hopeless&&!s.h)s.h=s.time;}
 console.log('idle: first out at',level.spawn.first,'first death',first?.toFixed(2),'=',(first-level.spawn.first).toFixed(2),'s after; level lost at',s.h?.toFixed(1));}
const demo=(await import(process.env.DEMO||'/home/claude/work/out/levels6/A2/my/demo7.js')).default;
{const s=make(),sent=[];const tt=[];while(!s.over&&s.time<150){for(let i=0;i<demo.length;i++){const a=demo[i];if(sent[i])continue;const b=s.lems.find(l=>l.alive&&(!a.release||l.state==='guard')&&a.when(l,s));if(b&&(a.release?R.release(s,b):R.give(s,b,a.job))){sent[i]=1;tt.push(a.key+'#'+b.id+' x'+b.x.toFixed(0)+' t'+s.time.toFixed(1));}}R.step(s,DT);}
 console.log('demo home',s.home,'lost',s.lost,'t',s.time.toFixed(1),tt.join('; '));}
