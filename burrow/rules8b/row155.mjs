// First Snow, the one sweep row that changed: the Build given at (155,506) heading left. What each rule set makes of it, and of Builds a little before it.
import fs from 'node:fs';import {pathToFileURL} from 'node:url';
for(const [tag,root] of [['old','/home/claude/work/out/rules8/game_before2'],['new','/home/claude/work/out/rules8/game_after']]){const R=await import(pathToFileURL(root+'/engine/rules.js').href);
 const d=root+'/levels/level1/',L=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin')),script=(await import(pathToFileURL(d+'demo.js').href)).default;
 for(const X of [154.6,155,156,157,158,160,165,170]){const s=R.createGame(L,cells,()=>{});s.script={};const sent=new Set();let given=null;const where={};
  while(!s.over&&s.time<200){for(const [i,a] of script.entries()){if(sent.has(i)||a.key==='build')continue;const b=s.lems.find(l=>l.alive&&a.when(l,s));if(b&&R.give(s,b,a.job))sent.add(i);}
   if(!given){const b=s.lems.find(l=>l.alive&&l.state==='walk'&&l.dir<0&&l.y>495&&l.y<512&&l.x<=X&&l.x>X-1);if(b&&sent.size>=11){const at=[b.x.toFixed(1),b.y];given=R.give(s,b,'build')?at:['refused',s.refusal.code];}}
   R.step(s,1/30);if(s.stuck)break;}
  const out=s.lems.filter(b=>b.alive).map(b=>Math.round(b.x)+','+Math.round(b.y));
  console.log(tag,'X',X,'given',given&&given.join(),'| home',s.home,'lost',s.lost,s.stuck?'stuck':s.over?'over':'','t',s.time.toFixed(0),'out at',out.slice(0,10).join(' '));}
}
// the cells round the hole with the new stair
const R=await import('/home/claude/work/out/rules8/game_after/engine/rules.js');const d='/home/claude/work/out/rules8/game_after/levels/level1/';const L=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin'));
const s=R.createGame(L,cells,()=>{});while(!s.lems[0])R.step(s,1/30);s.spawned=10;s.nextSpawn=1e9;const b=s.lems[0];Object.assign(b,{x:155.2,y:500,dir:-1});while(!R.isSolid(s,b.x,b.y+0.5))b.y++;console.log('feet',b.y,R.give(s,b,'build'));let k=0;while(b.state==='build'&&k++<900)R.step(s,1/30);
const w=L.size.w;for(let j=450;j<=530;j+=2){let r='';for(let i=4;i<=200;i+=2){const c=j*w+i;r+=s.grid.stair[c]?'=':s.grid.solid[c]?(s.grid.hard[c]?'H':'#'):s.grid.water[c]?'~':'.';}console.log(String(j).padStart(5),r);}
