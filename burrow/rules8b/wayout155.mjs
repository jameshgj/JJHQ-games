// First Snow, the Build at (155,506) heading left covers the hole. Is there a way out with what is left (a Dig, a Slant, a Tunnel), for it and for its neighbours? New rules and old.
import fs from 'node:fs';import {pathToFileURL} from 'node:url';
for(const [tag,root] of [['old','/home/claude/work/out/rules8/game_before2'],['new','/home/claude/work/out/rules8/game_after']]){const R=await import(pathToFileURL(root+'/engine/rules.js').href);
 const d=root+'/levels/level1/',L=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin')),script=(await import(pathToFileURL(d+'demo.js').href)).default;
 const build=script.find(a=>a.key==='build');
 for(const X of [155,165,180]){const wins=[];let tried=0;for(const job of ['dig','slant'])for(let px=120;px<=360;px+=8)for(const pd of [1,-1]){const s=R.createGame(L,cells,()=>{});s.script={};const sent=new Set();let given=false,out=null,b2=false;
  while(!s.over&&s.time<260){for(const [i,a] of script.entries()){if(sent.has(i)||a.key==='build')continue;const b=s.lems.find(l=>l.alive&&a.when(l,s));if(b&&R.give(s,b,a.job))sent.add(i);}
   if(!given){const b=s.lems.find(l=>l.alive&&l.state==='walk'&&l.dir<0&&l.y>495&&l.y<512&&l.x<=X&&l.x>X-1);if(b&&sent.size>=11)given=R.give(s,b,'build');}
   else if(out===null){const b=s.lems.find(l=>l.alive&&l.state==='walk'&&!l.aim&&l.dir===pd&&l.y>470&&l.y<530&&Math.abs(l.x-px)<1);if(b)out=R.give(s,b,job);}
   else if(!b2&&out){const b=s.lems.find(l=>l.alive&&build.when(l,s));if(b)b2=R.give(s,b,'build');}
   R.step(s,1/30);if(s.stuck&&(out===false||out===null||s.time>200))break;if(s.hopeless)break;}
  tried++;if(s.home>=8)wins.push(job+' '+px+(pd>0?'>':'<')+' '+s.home);}
  console.log(tag,'Build at',X,'then one more job: tried',tried,'won',wins.length,wins.slice(0,10).join('; '));}
}
