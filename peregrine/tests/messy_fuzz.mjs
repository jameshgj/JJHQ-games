// Seeded random messy play: one, two and three fingers in any order (with cancels), taps on whatever buttons show, pause, both gun modes, sound, restarts,
// hide and show, screen size changes, and steps of game time so flights get somewhere, die and end.  After every action A1 and A2 are checked and the ship must be on the screen.
// usage: node peregrine/tests/messy_fuzz.mjs      (SESSIONS=30 ACTIONS=400; SEED=<n> replays that one session; exit code 1 on failure)
import {launch,open,wait} from './messy_lib.mjs';
const SESSIONS=+(process.env.SESSIONS||30),ACTIONS=+(process.env.ACTIONS||400),BASE=+(process.env.BASE||1000);
const seeds=process.env.SEED?process.env.SEED.split(',').map(Number):Array.from({length:SESSIONS},(_,i)=>BASE+i);
const SIZES=[[375,667],[393,852],[430,932],[844,390]];
let b=await launch(),failed=0,done=0,total=0;const kinds={};
for(const seed of seeds){
  let a=seed|0;const rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},ri=n=>rnd()*n|0,pick=v=>v[ri(v.length)];
  const t0=Date.now(),log=[],bad={},tally={};let q,n=0,scr='',ev=[];
  const note=(what,x)=>{if(!bad[what])bad[what]={n:0,first:{action:n,x,screen:scr},last30:log.slice(-30),events:ev};bad[what].n++;};
  try{
    if(!b.connected)b=await launch();
    q=await open(b,{w:390,h:844});await q.load('#q=low&mp=.03');const {p,hand}=q;await p.evaluate(()=>{window.__chose='LEVEL';addEventListener('click',e=>{const v=e.target.dataset&&e.target.dataset.look;if(v)__chose=v;},true);});const pic=new Set();/* fingers on the picture: they keep their places through pause and restart */let W=390,H=844,hidden=false,next=1,errN=0,prev=null;
    const xy=()=>[rnd()<.1?pick([0,1,W-2,W-1]):ri(W),rnd()<.1?pick([0,1,H-2,H-1]):ri(H)];
    const buttons=()=>p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>__shown(e)&&!['raised','toBoss','toBoss2'].includes(e.id)).map(e=>{const r=e.getBoundingClientRect();return [e.id||(e.dataset.guns?'guns='+e.dataset.guns:'look='+e.dataset.look),Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)];}));
    for(n=0;n<ACTIONS;n++){
      const s0=await p.evaluate(()=>__S()),k=rnd();let act;
      const panel=()=>p.evaluate(()=>({mode:__game.mode,paused:__game.paused,panel:__shown('paused'),card:__shown('end'),title:__shown('title'),set:[__game.guns,document.getElementById('sound').textContent].join(),t:__game.t}));
      if(hidden){ act=['show'];await q.show();hidden=false; }
      else if(k<.34&&!(s0.title||s0.card||s0.panel)||k<.10){ // fingers
        const c=rnd(),ids=[...hand.F.keys()];
        if(ids.length<3&&(c<.34||!ids.length)){const [x,y]=xy();act=['down',next,x,y];await hand.down(next,x,y);
          // on the picture or on a button is what the browser says, not what is under the point: a touch just beside a button is given to the button
          const on=await p.evaluate(()=>{const e=__ev.filter(e=>e.t==='pointerdown').pop();return e&&e.on;});if(on==='gl')pic.add(next);next++;}
        else if(c<.64){const id=pick(ids),[x,y]=rnd()<.15?[pick([-500,W+500]),pick([-500,H+500,ri(H)])]:xy();act=['move',id,x,y];await hand.move(id,x,y);}
        else if(c<.94){const id=pick(ids);act=['up',id];const u0=await panel();await hand.up(id);
          // a finger that did not start on a button presses nothing when it lifts
          if(pic.has(id)){const u1=await panel();if(u0.panel!==u1.panel||u0.card!==u1.card&&u1.mode==='play'||u0.title!==u1.title||u0.set!==u1.set||u1.t<u0.t-.5)note('F7 lifting a finger that started on the picture pressed a button',{act,before:u0,after:u1});}pic.delete(id);}
        else{act=['cancel'];await hand.cancel();pic.clear();} }
      else if(k<.40){ const B=await buttons();if(B.length){const want=B.filter(x=>x[0]!=='pause'),m=rnd()<.5&&want.length?pick(want):pick(B),dbl=rnd()<.15;act=['tap',m[0],dbl?'twice':''];for(let i=0;i<(dbl?2:1);i++)await hand.tap(m[1],m[2],next++);}else{const [x,y]=xy();act=['tap',x,y];await hand.tap(x,y,next++);} }
      else if(k<.42){const [x,y]=xy();act=['tap',x,y];await hand.tap(x,y,next++);}
      else if(k<.445){act=['hide'];await q.hide();hidden=true;}
      else if(k<.455){const m=pick(SIZES);[W,H]=m;act=['size',W,H];await p.setViewport({width:W,height:H,deviceScaleFactor:1,hasTouch:true,isMobile:true});await q.frames();}
      else if(k<.47){act=['wait'];await wait(400);}
      else if(k<.49&&s0.mode==='play'&&!s0.paused){const at=ri(63);act=['jump to',at];await hand.all();pic.clear();await p.evaluate(at=>{__go(at,true);__game.auto=false;},at);}          // a way to reach late moments: the flight as the autopilot would have left it
      else if(k<.52&&s0.mode==='play'&&!s0.paused&&s0.alive){const sec=2+ri(10);act=['fly well',sec];await hand.all();pic.clear();await p.evaluate(sec=>{__game.auto=true;__adv(sec);__game.auto=false;},sec);}
      else{const sec=+(rnd()<.8?rnd()*.8:rnd()*5).toFixed(2);act=['time',sec];await p.evaluate(sec=>__adv(sec),sec);}
      if(!act)act=['nothing'];log.push(n+':'+act.join(' '));tally[act[0]]=(tally[act[0]]||0)+1;
      // ---- what must hold after every action
      scr=W+'x'+H;ev=ev.concat(await p.evaluate(()=>__events().filter(e=>e.t.startsWith('pointer')).map(e=>`${e.t.slice(7)} ${e.id} ${e.on} ${e.x},${e.y}`))).slice(-14);
      const s=await p.evaluate(()=>({...__S(),nan:__nan(),look:__game.look,view:__game.view,chose:__chose,shownLook:[...document.querySelectorAll('[data-look][aria-checked=true]')].map(e=>e.dataset.look).join(),ring:__game.mode==='play'&&__game.hero.alive?(()=>{const m=__aim.px(),c=document.getElementById('gl');return {x:+m[0].toFixed(1),y:+m[1].toFixed(1),W:c.clientWidth,H:c.clientHeight};})():null,box:__game.mode==='play'&&__game.hero.alive?__shipBox():null,lost:document.getElementById('gl').getContext('webgl2').isContextLost(),vis:document.visibilityState,two:__game.edge}));
      for(;errN<q.errs.length;errN++)note('A1 error: '+q.errs[errN].slice(0,120),act);
      if(s.look!==s.chose)note('P7 the view in force is not the one last tapped',{act,tapped:s.chose,look:s.look});
      if(s.shownLook!==s.look)note('P7 the choice shown is not the choice in force',{act,shown:s.shownLook,look:s.look});
      if(!['chase','chaseHIGH'].includes(s.view)||(s.mode==='play'&&s.view!==(s.look==='HIGH'?'chaseHIGH':'chase')))note('P7 the camera in force is not that of the chosen view',{act,look:s.look,view:s.view,mode:s.mode});
      // the far mark (the ring, radius about 18 px) wholly on the picture
      if(s.ring&&!(s.ring.x>=18&&s.ring.x<=s.ring.W-18&&s.ring.y>=18&&s.ring.y<=s.ring.H-18))note('A3 the far mark is not on the screen',{act,ring:s.ring,paused:s.paused,view:s.look,s:Math.round(s.s)});
      if(s.nan.length)note('A1 not a number',s.nan);if(s.lost)note('A1 picture lost',act);
      if((s.mode==='play'&&s.paused!==s.panel)||(s.mode==='title'&&(s.paused||s.panel)))note('A2 paused without the panel, or the panel without paused',{act,mode:s.mode,paused:s.paused,panel:s.panel});
      if(s.card!==(s.mode==='end'))note('A2 card and end of flight disagree',{act,mode:s.mode,card:s.card});
      if(s.mode==='play'&&s.panel&&s.card||s.mode!=='play'&&s.panel)note('A2 two panels, or pause panel outside a flight',{act,mode:s.mode,panel:s.panel,card:s.card});
      if(s.box&&!s.box.on&&!s.paused&&!['size','jump to'].includes(act[0]))note('F3 ship not wholly on the screen',{act,box:s.box,s:Math.round(s.s),roll:Math.round(s.roll)});
      if(s.box&&s.box.rock>.5&&!s.paused&&act[0]!=='jump to')note('F3 ship inside rock',{act,rock:s.box.rock,s:Math.round(s.s)});
      if(prev&&prev.paused&&s.paused&&prev.mode===s.mode&&(s.t!==prev.t||s.tx!==prev.tx||s.x!==prev.x))note('P2 something moved while paused',{act,t:[prev.t,s.t],tx:[prev.tx,s.tx]});
      if(s.vis==='hidden'&&s.mode==='play'&&!s.paused)note('V1 hidden and not paused',act);
      for(const id of pic)if(!hand.F.has(id))pic.delete(id);
      if(s.mode==='play'&&!s.paused&&s.alive){
        if(!hand.F.size&&(s.firing||s.two))note('F5 no finger down but still firing or rolled',{act,firing:s.firing,edge:s.two});
        if((pic.size>=2)!==(s.two!==0))note('F5 roll on other than exactly while two or more fingers are on the picture',{act,fingersOnPicture:pic.size,edge:s.two});
        if((pic.size>=1)!==!!s.firing)note('F9 guns armed other than exactly while a finger is on the picture',{act,fingersOnPicture:pic.size,firing:s.firing}); }
      if(!hidden&&s.mode==='play'&&!s.paused&&n%25===0){await wait(700);const t2=await p.evaluate(()=>[__game.t,__game.mode,__game.paused]);if(t2[1]==='play'&&!t2[2]&&!(t2[0]>s.t))note('A2 the clock does not run',{t:[s.t,t2[0]]});}
      prev=hidden?null:s;total++;
    }
    await hand.all();
  }catch(e){note('the session broke off: '+e.message.split('\n')[0],null);}
  done++;const names=Object.keys(bad);if(names.length)failed++;
  console.log(`${names.length?'FAIL':'PASS'} A1,A2 session seed ${seed} ${JSON.stringify({actions:n,seconds:Math.round((Date.now()-t0)/1000),did:tally,failures:Object.fromEntries(names.map(k=>[k,bad[k].n]))})}`);
  for(const k of names){kinds[k]=kinds[k]||[];kinds[k].push(seed);console.log(`#   ${k} (${bad[k].n} times; first at action ${bad[k].first.action} ${JSON.stringify(bad[k].first.x)})\n#   replay: SEED=${seed} node messy_fuzz.mjs ; screen ${bad[k].first.screen}; last touches: ${bad[k].events.join(' / ')}\n#   last 30 actions before it: ${bad[k].last30.join(' | ')}`);}
  try{await q.ctx.close();}catch(e){}
}
console.log(`# ${done} sessions, ${total} actions, ${failed} with failures`);console.log('# by kind '+JSON.stringify(kinds));await b.close();process.exit(failed?1:0);
