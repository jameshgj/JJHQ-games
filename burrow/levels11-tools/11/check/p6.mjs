import {playScript} from '/home/claude/work/critter/tests/lib/run.mjs';
import {R,level,cells,play,at,top,walk,brief} from './k.mjs';
const demo=(await import('/home/claude/work/critter/levels/break-the-fall/demo.js')).default;
for(const d of[.5,1,2,3])console.log('all taps',d,'late: home',playScript(level,cells,demo,demo.map(()=>d)).state.home);
const rnd=R.createRandom(777);for(const m of[1,2]){let p=0,t=0;for(let i=0;i<300;i++){const q=playScript(level,cells,demo,demo.map(()=>rnd()*m));if(q.won)p++;if(q.all)t++;}console.log('300 sloppy runs up to',m,'s: pass',p/3+'%','ten',t/3+'%');}
const G={job:'guard',when:b=>top(b)&&b.x>350};
let o=play([G,{job:'slant',when:at(205,-1)}]);console.log('guard + L205: stuck card at',o.stuck,'lost',o.lost);
o=play([G]);console.log('guard only, then nothing: stuck card at',o.stuck,'lost',o.lost);
// persistent first-timer: guard at lip, then Slant tapped on the first walker coming back, again every 0.4 s until taken
for(const wait of[0,1,2,3,4]){let t0=null,next=0,done=false;const s=R.createGame(level,cells);let g=null,ref=0,px;while(!s.over&&s.time<250){if(!g){const b=s.lems.find(b=>top(b)&&b.x>345);if(b){R.give(s,b,'guard');g=b;}}
 else if(!done){const b=s.lems.find(b=>top(b)&&b.dir<0);if(b){t0??=s.time+wait;if(s.time>=Math.max(t0,next)){if(R.give(s,b,'slant')){done=true;px=b.x}else{ref++;next=s.time+.4}}}}
 if(s.guardsOnly)R.release(s,g);if(s.stuck)break;R.step(s,1/30);}console.log('guard at lip, Slant on first one back after',wait,'s, retrying: refused',ref,'taken at x',px?.toFixed(0),'home',s.home);}
