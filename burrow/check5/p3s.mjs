// 3. the level's own solution with the Build given in the last units before the water: lemming 0 put at exactly x
import {V,load,game,clone,DT} from './lib.mjs';
const [name,a,b,by]=process.argv.slice(2);const L=await load(name);const Y=L.level.spawn.y;const o={};
for(const v of ['r0','rB'])for(let x=+a;x<=+b+1e-9;x+=+by){const R=V[v];const s=game(R,L);s.script={build:true};let put=false,res='';
 while(!s.over&&s.time<220){if(!put){const l=s.lems[0];if(l&&l.state==='walk'&&l.dir>0&&l.x>=x-.9){if(l.x<x)l.x=x;else l.x=x;put=true;res=R.give(s,l,'build')?'taken':'R:'+s.refusal.code;}else if(l&&!l.alive)break;}
  for(const q of L.script){if(s.script[q.key])continue;const g=s.lems.find(z=>z.alive&&(!q.release||z.state==='guard')&&q.when(z,s));if(g){if(q.release?R.release(s,g):R.give(s,g,q.job))s.script[q.key]=true;break;}}
  R.step(s,DT);if(s.guardsOnly)for(const g of s.lems)if(g.alive&&g.state==='guard')R.release(s,g);if(s.stuck)break;}
 (o[x.toFixed(2)]??=[]).push(v+' '+(put?res:'never there')+' '+s.home+'/'+s.lost);}
let prev='',st='';for(const k in o){const q=o[k].join(' | ');if(q!==prev){if(prev)console.log(name,st,'to',last,prev);st=k;prev=q;}var last=k;}console.log(name,st,'to',last,prev);
