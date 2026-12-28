// Peregrine: level-one test flight. Game logic, input, HUD and sound.
// Frame coordinates travel with the camera: x right, y ahead, z up, metres. The ground scrolls underneath.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const wrap=$('wrap'),cv=$('gl'),hudC=$('hud'),hx=hudC.getContext('2d');
const A=12;                                             // flight altitude above the plain
const CAM={h:A+41,y:-57,pitch:-19.2,fov:55,roll:0};
const SUN={az:-145,el:30},EARTH={az:3.2,el:4.0,r:1.25};
const BX=12.6,BY0=-9,BY1=46,SCROLL=72;                  // play bounds, ground speed m/s
const HERO_F=[];for(let r=-36;r<=36;r+=3)HERO_F.push(r);       // one path-traced frame every 3 degrees of bank
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
let rnd=Math.random;
function seedRng(a){rnd=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const R=(a,b)=>a+(b-a)*rnd();
let E=null,W=390,H=844,DPR=1,scale=1,frameAvg=16;

const G={mode:'load',t:0,scroll:1234,score:0,best:0,mult:1,comboT:0,hull:6,hullMax:6,inv:0,shake:0,kills:0,fired:0,landed:0,
  hero:{x:0,y:0,z:A,tx:0,ty:0,vx:0,vy:0,bank:0,fire:0,gun:1,alive:true},
  en:[],sh:[],es:[],sp:[],fl:[],sc:[],pk:[],pops:[],hits:[],ev:[],evI:0,boss:null,toast:null,toastT:0,told:{},endT:0,auto:false,firing:false,paused:false};

// ------------------------------------------------------------------ sound (all synthesised; original cues and loop)
const Snd=(function(){
  let ac=null,out=null,mus=null,nbuf=null,timer=null,next=0,step=0,muted=false,hot=0,lastShot=0;
  function init(){ if(ac)return; try{ const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return; ac=new AC();
      out=ac.createGain();out.gain.value=muted?0:.9;const lim=ac.createDynamicsCompressor();out.connect(lim);lim.connect(ac.destination);
      mus=ac.createGain();mus.gain.value=.42;mus.connect(out);
      nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }catch(e){ac=null;} }
  function resume(){ try{ac&&ac.state==='suspended'&&ac.resume();}catch(e){} }
  function env(g,t,a,peak,dur){ g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur); }
  function tone(f0,f1,dur,vol,type,dest,when){ if(!ac)return; try{ const t=when||ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';
      o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,.005,vol,dur);o.connect(g);g.connect(dest||out);o.start(t);o.stop(t+dur+.02);}catch(e){} }
  function noise(dur,f0,f1,q,vol,type,dest,when){ if(!ac)return; try{ const t=when||ac.currentTime,s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();
      s.buffer=nbuf;s.loop=true;fl.type=type||'lowpass';fl.Q.value=q;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);
      env(g,t,.004,vol,dur);s.connect(fl);fl.connect(g);g.connect(dest||out);s.start(t,Math.random()*.5);s.stop(t+dur+.02);}catch(e){} }
  // a four-bar loop of my own: pulsing bass, a sparse answer line, kick and tick
  const ROOT=[73.42,73.42,58.27,65.41],CH=[[293.66,349.23,440],[293.66,349.23,440],[233.08,293.66,349.23],[261.63,329.63,392]];
  const BASS=[1,0,0,1,0,0,1,0,1,0,0,1,0,0,2,0],ARP=[0,0,0,0,1,0,0,2,0,0,3,0,0,2,0,0];
  function tick(){ if(!ac)return; const spb=60/124/4;
    while(next<ac.currentTime+.12){ const bar=(step>>4)&3,s=step&15,t=next;
      if(BASS[s]){ const f=ROOT[bar]*(BASS[s]===2?2:1);tone(f,f,.19,.30,'sawtooth',lp,t);tone(f/2,f/2,.2,.22,'sine',mus,t); }
      if(s%4===0)tone(130,42,.16,.55,'sine',mus,t);
      if(s%4===2||(hot&&s%2===1))noise(.035,7000,5000,1,.07,'highpass',mus,t);
      if(ARP[s]){ const f=CH[bar][ARP[s]-1]*(((step>>6)&1)?2:1);tone(f,f,.22,.085,'triangle',mus,t);tone(f*1.005,f*1.005,.30,.03,'triangle',mus,t+spb*3); }
      next+=spb;step++; } }
  let lp=null;
  function music(on){ if(!ac)return; try{ if(on&&!timer){ if(!lp){lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=620;lp.Q.value=4;lp.connect(mus);} next=ac.currentTime+.08;step=0;timer=setInterval(tick,40); }
      else if(!on&&timer){clearInterval(timer);timer=null;} }catch(e){} }
  return {init,resume,music,
    heat(v){hot=v;},
    mute(b){muted=b;if(out)out.gain.value=b?0:.9;},
    get muted(){return muted;},
    shot(){ if(!ac)return;const n=ac.currentTime;if(n-lastShot<.08)return;lastShot=n;tone(1250,330,.10,.085,'sawtooth');tone(1900,520,.07,.05,'square');noise(.03,6000,2500,2,.04,'bandpass'); },
    hit(){ noise(.04,3200,1800,3,.10,'bandpass');tone(900,500,.04,.04,'triangle'); },
    boom(big){ noise(big?.9:.42,big?900:1400,60,1,big?.75:.42,'lowpass');tone(big?90:120,34,big?.6:.3,big?.6:.36,'sine'); },
    hurt(){ noise(.3,500,120,2,.5,'lowpass');tone(190,95,.32,.35,'sawtooth');tone(880,880,.09,.12,'square',null,ac?ac.currentTime+.05:0);tone(880,880,.09,.12,'square',null,ac?ac.currentTime+.2:0); },
    pick(){ tone(660,660,.09,.16,'triangle');tone(990,990,.16,.16,'triangle',null,ac?ac.currentTime+.08:0); },
    warn(){ for(let i=0;i<3;i++)tone(330,330,.16,.16,'square',null,ac?ac.currentTime+i*.26:0); },
    charge(){ tone(110,520,.78,.20,'sawtooth');tone(220,1040,.78,.07,'square'); }};
})();

// ------------------------------------------------------------------ level one
// The cast: three robot fighters and the glass skull. size is the sprite frame in metres; eng are the nozzles
// (x, y behind the centre), eye is how far ahead the sensor lens sits, tip is the wingtip light (x, y).
const FOE={dart:{size:15.6,r:4.0,hp:6,score:100,gain:1.08,col:[1,.10,.04],eng:[[0,6.2]],eye:3.3,tip:[4.8,4.7]},
  scout:{size:14.5,r:4.4,hp:10,score:150,gain:1.05,col:[1,.48,.06],eng:[[-3.3,4.1],[3.3,4.1]],eye:2.8,tip:[4.2,.9]},
  diver:{size:16.9,r:4.0,hp:4,score:120,gain:1.15,col:[.22,.40,1],eng:[[-1.4,6.6],[1.4,6.6]],eye:3.6,tip:[5.9,-1.3]},
  skull:{size:42,r:10.5,hp:220,score:2500,gain:1,col:[1,.05,.03],eng:[],eye:0,tip:[0,0]}};
function spawn(o){ const e=Object.assign({kind:'weave',x:0,y:690,z:A+R(.2,1.3),x0:0,amp:6,om:1.6,ph:R(0,6.28),hold:64,life:8,dir:1,t:0,px:0,vx:0,flash:0,fire:R(1.0,2.2),heavy:false,drop:false,jaw:0,charge:0,jawHold:0},o);
  e.type=e.type||(e.heavy?'skull':e.kind==='hold'?'scout':e.kind==='dive'?'diver':'dart');const F=FOE[e.type];
  if(e.hp==null)e.hp=F.hp;if(e.r==null)e.r=F.r;if(e.size==null)e.size=F.size;if(e.score==null)e.score=F.score;
  e.x=e.x0+e.amp*Math.sin(e.ph);e.px=e.x;e.max=e.hp;G.en.push(e);return e; }
function script(){ const ev=[],at=(t,f)=>ev.push({t,f});
  [[1.2,'WAVE 1'],[7.6,'WAVE 2'],[15,'WAVE 3'],[25.4,'WAVE 4'],[33,'WAVE 5'],[43.4,'WAVE 6']].forEach(w=>at(w[0],()=>banner(w[1])));
  for(let i=0;i<5;i++)at(1.6+i*.6,()=>spawn({x0:0,amp:8,om:1.5,ph:0,fire:99}));                                   // 1 first contact: a slow weave, no return fire
  for(let i=0;i<4;i++){at(8+i*.65,()=>spawn({x0:-7,amp:3.5,om:2.0,ph:0,fire:R(2,4)}));at(8.3+i*.65,()=>spawn({x0:7,amp:3.5,om:2.0,ph:3.14,fire:R(2,4),drop:i===3}));}   // 2 two columns
  for(let i=0;i<5;i++)at(15.5+Math.abs(i-2)*.25,()=>spawn({kind:'hold',x0:(i-2)*5.4,hold:44+Math.abs(i-2)*11,amp:2.2,om:1.2,life:9,fire:1.2+i*.35}));      // 3 a wall that stops and shoots
  for(let i=0;i<7;i++)at(26+i*.7,()=>spawn({kind:'dive',x0:(i%2?1:-1)*(4+3*(i%3)),amp:1.5,om:3,hp:3,fire:99,drop:i===6}));    // 4 divers come straight for you
  for(let i=0;i<5;i++)at(33.5+i*.6,()=>spawn({x0:R(-3,3),amp:9,om:1.9,ph:i*.9,fire:R(1.5,3)}));                   // 5 a wide weave with two gunners behind
  at(34,()=>spawn({kind:'hold',x0:-8,hold:78,amp:2,life:9}));at(34,()=>spawn({kind:'hold',x0:8,hold:78,amp:2,life:9}));
  for(let i=0;i<10;i++)at(44+i*.5,()=>spawn({x0:(i%2?1:-1)*(2+i*.8),amp:4,om:2.2,ph:i,fire:R(1.5,3.5),drop:i===9}));   // 6 the big one, in two arcs
  for(let i=0;i<4;i++)at(50+i*.8,()=>spawn({kind:'dive',x0:(i-1.5)*5,amp:1,om:3,hp:3,fire:99}));
  const sweep=(t,dir,hold)=>at(t,()=>spawn({kind:'sweep',dir,x0:-dir*27,y:hold,hold,amp:0,fire:R(.8,1.6),hp:6}));
  sweep(12,1,34);sweep(19.5,-1,30);sweep(21,1,52);sweep(29,-1,40);sweep(30.5,1,26);sweep(38,1,46);sweep(39.5,-1,30);sweep(47,-1,36);sweep(48,1,54);sweep(53,1,30);
  at(57,()=>{toast('GLASS SKULL INBOUND',3);Snd.warn();Snd.heat(1);});
  at(59.5,()=>{G.boss=spawn({kind:'heavy',heavy:true,x0:0,amp:0,hold:74,fire:2.2,z:A+9});});
  at(63,()=>tell('skull','The crystal skull in the British Museum is real rock crystal: clear quartz. It was cut on spinning wheels, probably in the 1800s.'));
  at(20.5,()=>tell('nav','Red light on the left wingtip, green on the right, on every aircraft. Red on your right means it is flying toward you.'));
  return ev.sort((a,b)=>a.t-b.t); }

function reset(){ G.t=0;G.score=0;G.mult=1;G.comboT=0;G.hull=G.hullMax;G.inv=0;G.shake=0;G.kills=0;G.fired=0;G.landed=0;G.endT=0;G.boss=null;G.toast=null;G.ban=null;G.banT=0;G.told={};
  G.en.length=G.sh.length=G.es.length=G.sp.length=G.fl.length=G.sc.length=G.pk.length=G.pops.length=G.hits.length=0;
  Object.assign(G.hero,{x:0,y:0,tx:0,ty:0,vx:0,vy:0,bank:0,fire:0,gun:1,alive:true});G.ev=script();G.evI=0;Snd.heat(0); }

// ------------------------------------------------------------------ effects
function flash(x,y,z,size,grow,life,kind,r,g,b,gain,world){G.fl.push({x,y,z,size,grow,t:0,life,kind,r,g,b,gain,world:!!world,roll:R(0,90)});}
function spark(x,y,z,vx,vy,vz,life,w,r,g,b,gain,glint){G.sp.push({x,y,z,vx,vy,vz,t:0,life,w,r,g,b,gain,glint:!!glint});}
function pop(x,y,z,text,big){G.pops.push({x,y,z,text,t:0,big:!!big});}
function toast(text,dur){G.toast=text;G.toastT=dur||3.5;}
function banner(text){G.ban=text;G.banT=1.8;}
function tell(key,text){ if(G.told[key])return;G.told[key]=1;toast(text,5); }
// a hit in vacuum: no fireball and no smoke. A flash, a thin fast shell of gas, fragments that keep going and fall slowly.
function boom(x,y,z,s){
  flash(x,y,z,9*s,10,.26,2,1,.82,.52,3.6);
  flash(x,y,z,16*s,24*s,.55,1,1,.45,.16,.42);
  flash(x,y,z,5*s,52*s,.62,3,.9,.75,.6,.6);
  const n=Math.round(34*s);
  for(let i=0;i<n;i++){ const th=R(0,6.283),ph=Math.acos(R(-1,1)),v=R(20,78)*Math.sqrt(s),hot=rnd();
    spark(x,y,z,Math.sin(ph)*Math.cos(th)*v,Math.cos(ph)*v*.7-18,Math.sin(ph)*Math.sin(th)*v,R(.4,1.05),.11*s*R(.7,1.5),1,.55+.35*hot,.2+.5*hot,R(1.6,3.8)); }
  for(let i=0;i<9*s;i++){ const th=R(0,6.283),ph=Math.acos(R(-1,1)),v=R(4,20);
    spark(x,y,z,Math.sin(ph)*Math.cos(th)*v,Math.cos(ph)*v-26,Math.sin(ph)*Math.sin(th)*v+4,R(1.0,2.0),R(.45,.9)*s,1,.72,.30,R(1.8,3.6),true); }
  for(let k=0;k<2;k++)G.hits.push({t:G.t+R(.3,.75),x:x+R(-6,6)*s,yw:y+G.scroll+R(-2,10),r:R(1.1,2.2)*s});      // wreckage reaching the ground
}
function hitGround(h){ const y=h.yw-G.scroll;
  G.sc.push({x:h.x,yw:h.yw,r:h.r,k:1});if(G.sc.length>8)G.sc.shift();
  flash(h.x,y,h.r*1.1,h.r*3.2,h.r*5,.9,4,.30,.28,.25,.8,true); }
function kill(e){ G.kills++;G.mult=Math.min(8,G.mult+(e.heavy?0:1));G.comboT=2.2;
  const pts=e.score*G.mult;G.score+=pts;pop(e.x,e.y,e.z+3,'+'+pts,e.heavy);
  boom(e.x,e.y,e.z,e.heavy?3.0:1.5);Snd.boom(e.heavy);G.shake=Math.max(G.shake,e.heavy?.6:.12);
  tell('air','No air on the Moon: no smoke, no fireball. Pieces fall slowly in one-sixth gravity.');
  if(e.drop&&G.hull<G.hullMax)G.pk.push({x:e.x,y:e.y,z:A,t:0});
  if(e.heavy){G.boss=null;G.endT=G.t+2.6;Snd.heat(0);for(const o of G.en)if(o!==e)o.hp=0;G.es.length=0;} }
function hurt(){ if(G.inv>0||!G.hero.alive)return;G.hull--;G.inv=1.5;G.shake=.4;G.mult=1;G.comboT=0;Snd.hurt();
  $('hurt').style.opacity=1;
  const h=G.hero;for(let i=0;i<12;i++)spark(h.x,h.y,h.z,R(-26,26),R(-30,10),R(-8,22),R(.3,.7),.08,1,.8,.5,2.5);
  if(G.hull<=0){h.alive=false;boom(h.x,h.y,h.z,2.2);Snd.boom(true);G.endT=G.t+1.8;Snd.music(false);} }

// ------------------------------------------------------------------ update
function update(dt){
  const h=G.hero;G.t+=dt;G.scroll+=SCROLL*dt;
  while(G.evI<G.ev.length&&G.ev[G.evI].t<=G.t)G.ev[G.evI++].f();
  // hero: ease toward the finger target, bank into the move
  if(h.alive){
    if(G.auto)bot(dt);
    const k=1-Math.exp(-dt/.055),ox=h.x,oy=h.y;h.x+=(h.tx-h.x)*k;h.y+=(h.ty-h.y)*k;
    h.vy+=((h.y-oy)/Math.max(dt,1e-4)-h.vy)*(1-Math.exp(-dt/.14));
    const vx=(h.x-ox)/Math.max(dt,1e-4);h.vx+=(vx-h.vx)*(1-Math.exp(-dt/.09));
    h.bank+=(clamp(h.vx*1.9,-36,36)-h.bank)*(1-Math.exp(-dt/.10));
    h.fire-=dt;
    if((G.firing||G.auto)&&h.fire<=0){ h.fire=.12;G.fired+=2;
      for(let g=-1;g<=1;g+=2){const gx=h.x+g*2.62;G.sh.push({x:gx,y:h.y+3.3,py:h.y+3.3,y0:h.y});flash(gx,h.y+3.6,A+.2,1.9,0,.06,2,.45,.85,1,2.6);}
      Snd.shot(); }
  }
  G.inv=Math.max(0,G.inv-dt);G.shake=Math.max(0,G.shake-dt);
  if(G.comboT>0){G.comboT-=dt;if(G.comboT<=0)G.mult=1;}
  // our rounds
  for(let i=G.sh.length-1;i>=0;i--){ const s=G.sh[i];s.py=s.y;s.y+=420*dt;let gone=s.y-s.y0>132;
    for(let j=0;j<G.en.length&&!gone;j++){ const e=G.en[j];if(e.hp<=0||e.y>134)continue;
      if(e.y>s.py-e.r&&e.y<s.y+e.r&&Math.abs(e.x-s.x)<e.r){ gone=true;e.hp--;e.flash=e.heavy?.03:.07;G.landed++;Snd.hit();
        for(let q=0;q<4;q++)spark(s.x,e.y-e.r*.6,A+R(-.5,1.5),R(-26,26),R(-50,-12),R(-6,24),R(.18,.4),.09,.6,.9,1,2.8);
        flash(s.x,e.y-e.r*.6,A+.5,3.6,2,.08,2,.5,.85,1,2.6); } }
    if(gone)G.sh.splice(i,1); }
  // the enemy
  for(let i=G.en.length-1;i>=0;i--){ const e=G.en[i];
    if(e.hp<=0){kill(e);G.en.splice(i,1);continue;}
    e.t+=dt;e.flash=Math.max(0,e.flash-dt);let vy;
    if(e.kind==='sweep'){vy=0;e.x0+=e.dir*10.5*dt;e.y=e.hold+5*Math.sin(e.t*1.3+e.ph);}
    else if(e.y>130)vy=-(110+(e.y-130)*1.3);                                   // in from the horizon fast, slowing as it arrives
    else if(e.kind==='weave')vy=e.y>30?-17:-70;
    else if(e.kind==='dive'){vy=-52;e.x0+=clamp(h.x-e.x0,-7*dt,7*dt);}
    else if(e.kind==='leave')vy=-84;
    else { vy=-clamp((e.y-e.hold)*1.3,0,60);if(e.y<e.hold+3){e.life-=dt;if(!e.heavy&&e.life<0)e.kind='leave';}
      if(e.heavy)e.x0=7*Math.sin(e.t*.45); }
    e.y+=vy*dt;e.px=e.x;e.x=e.x0+e.amp*Math.sin(e.om*e.t+e.ph);e.vx=(e.x-e.px)/Math.max(dt,1e-4);
    if(e.y<128&&e.y>22&&Math.abs(e.x)<17&&h.alive){ e.fire-=dt;
      if(e.fire<=0){ if(e.heavy){ const m=(e.shots=(e.shots||0)+1)%4;
            if(m===3){e.charge=.8;e.fire=2.4;Snd.charge();}                 // the jaw drops and the mouth lights: the wide volley follows
            else{eshot(e,-7,-6);eshot(e,0,0);eshot(e,7,6);e.fire=e.hp<e.max*.4?.85:1.15;} }
        else{eshot(e,0);e.fire=e.kind==='hold'||e.kind==='sweep'?R(1.4,2.1):R(2.4,4.2);} } }
    if(e.heavy){ if(e.charge>0){e.charge-=dt;if(e.charge<=0&&h.alive){const n=e.hp<e.max*.4?3:2;for(let a=-n;a<=n;a++)eshot(e,a*8,0);e.jawHold=.3;G.shake=Math.max(G.shake,.1);Snd.boom(false);}}
      if(e.jawHold>0)e.jawHold-=dt;e.jaw+=((e.charge>0||e.jawHold>0?1:0)-e.jaw)*(1-Math.exp(-dt/.13)); }
    if(h.alive&&G.inv<=0){ const dx=e.x-h.x,dy=e.y-h.y,rr=e.r+2.2;if(dx*dx+dy*dy<rr*rr){hurt();if(!e.heavy)e.hp=0;} }
    if(e.y<-34||Math.abs(e.x)>34){G.en.splice(i,1);if(e.y<-34&&G.comboT>0){G.mult=1;G.comboT=0;}} }
  // their rounds: green tracer, slow enough to read and dodge
  for(let i=G.es.length-1;i>=0;i--){ const s=G.es[i];s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(s.y<-26||Math.abs(s.x)>40){G.es.splice(i,1);continue;}
    if(h.alive&&G.inv<=0){ const dx=s.x-h.x,dy=s.y-h.y;if(dx*dx+dy*dy<2.9){G.es.splice(i,1);hurt();} } }
  // repair cells
  for(let i=G.pk.length-1;i>=0;i--){ const p=G.pk[i];p.t+=dt;p.y-=30*dt;
    if(p.y<-28){G.pk.splice(i,1);continue;}
    const dx=p.x-h.x,dy=p.y-h.y;if(h.alive&&dx*dx+dy*dy<26){G.pk.splice(i,1);G.hull=Math.min(G.hullMax,G.hull+1);pop(h.x,h.y+4,A+3,'HULL +1');Snd.pick();} }
  // fragments: straight lines, then a slow lunar fall (1.62 m/s2)
  for(let i=G.sp.length-1;i>=0;i--){ const s=G.sp[i];s.t+=dt;if(s.t>s.life||s.z<.3){G.sp.splice(i,1);continue;}
    s.vz-=1.62*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt; }
  for(let i=G.fl.length-1;i>=0;i--){ const f=G.fl[i];f.t+=dt;if(f.t>f.life){G.fl.splice(i,1);continue;}if(f.world)f.y-=SCROLL*dt; }
  for(let i=G.hits.length-1;i>=0;i--)if(G.hits[i].t<=G.t){hitGround(G.hits[i]);G.hits.splice(i,1);}
  for(let i=G.pops.length-1;i>=0;i--){G.pops[i].t+=dt;if(G.pops[i].t>1.1)G.pops.splice(i,1);}
  if(G.toastT>0)G.toastT-=dt;
  if(G.banT>0)G.banT-=dt;
  if(G.t>1.5)tell('earth','That is Earth, 384,400 km away. From Mare Smythii it never sets.');
  if(G.t>11&&G.fired)tell('laser','Real laser beams are invisible in space. With no air or dust, nothing scatters the light sideways to your eye.');
  if(G.t>31)tell('plume','With no air to hold it in, real rocket exhaust spreads into a wide, faint fan. Ours is drawn bright so you can see the thrust.');
  if(G.endT&&G.t>=G.endT){G.endT=0;finish(h.alive);}
}
function eshot(e,deg,ox){ const h=G.hero,x0=e.x+(ox||0),dx=h.x-x0,dy=h.y-(e.y-e.r*.5),l=Math.hypot(dx,dy)||1,a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const ux=(dx*c-dy*s)/l,uy=(dx*s+dy*c)/l,sp=e.heavy?50:44;G.es.push({x:x0,y:e.y-e.r*.5,vx:ux*sp,vy:uy*sp}); }
// the autopilot used for the title backdrop and for filmed clips
function bot(dt){ const h=G.hero;let tx=h.tx,best=1e9;
  for(const e of G.en){ if(e.y<12||e.y>130||Math.abs(e.x)>15)continue;const d=e.y+Math.abs(e.x-h.x)*5;if(d<best){best=d;tx=e.x+e.vx*.25;} }
  let push=0;for(const s of G.es){ const ty=(h.y-s.y)/(s.vy||-1);if(ty<0||ty>.9)continue;const px=s.x+s.vx*ty-h.x;if(Math.abs(px)<3.6)push+=(px>0?-1:1)*(3.8-Math.abs(px))*6; }
  for(const e of G.en){ if(e.y<30&&e.y>-8&&Math.abs(e.x-h.x)<e.r+4)push+=(e.x>h.x?-1:1)*12; }
  h.tx=clamp(h.tx+clamp(tx+push-h.tx,-34*dt,34*dt),-BX,BX);h.ty=6+4*Math.sin(G.t*.7); }

// ------------------------------------------------------------------ draw
const S={cam:CAM,sun:SUN,earth:EARTH,exposure:2.5,scrollX:40,scrollY:0,shadowTex:'hero_shadow.png',sprites:[],shadows:[],scars:[]};
const pool=[];for(let i=0;i<24;i++)pool.push({tex:'',x:0,y:0,z:0,size:1,roll:0,gain:1,alpha:1,add:0});
const shp=[];for(let i=0;i<12;i++)shp.push({x:0,y:0,alt:A,half:3,hero:false,aspect:1});
const scp=[];for(let i=0;i<8;i++)scp.push({x:0,y:0,r:1,k:1});
function foeTex(e){ const el=Math.atan2(CAM.h-e.z,e.y-CAM.y)*57.2958;return e.type+(el<10?'_e6.png':el<19?'_e14.png':el<29?'_e24.png':'_e34.png'); }   // the frame rendered nearest the angle we see it from
function draw(){
  const h=G.hero;S.scrollY=G.scroll;
  const sk=G.shake>0?G.shake*G.shake*6:0;CAM.pitch=-19.2+sk*Math.sin(G.t*71);CAM.roll=sk*.8*Math.sin(G.t*53);
  E.begin();let n=0,ns=0;const sp=S.sprites,sh=S.shadows;sp.length=0;sh.length=0;
  if(h.alive){ const f=clamp((h.bank+36)/3,0,23.999),i0=Math.floor(f),fr=clamp((f-i0-.25)*2,0,1),blink=G.inv>0&&((G.t*12)|0)%2?.45:1;   // neighbours are 3 degrees apart, and only the middle of each step is blended
    let s=pool[n++];s.tex='hero_r'+HERO_F[i0]+'.png';s.x=h.x;s.y=h.y;s.z=h.z;s.size=15.38;s.roll=0;s.gain=1;s.alpha=blink;s.add=0;sp.push(s);
    if(fr>.04){s=pool[n++];s.tex='hero_r'+HERO_F[i0+1]+'.png';s.x=h.x;s.y=h.y;s.z=h.z;s.size=15.38;s.roll=0;s.gain=1;s.alpha=blink*fr;s.add=0;sp.push(s);}
    const d=shp[ns++];d.x=h.x;d.y=h.y+.6;d.alt=A;d.half=8;d.hero=true;sh.push(d);
    // three engines in a row: a white-blue core inside a wider blue plume, with a flare at each nozzle.
    // The plumes stretch when you push forward and shorten when you fall back.
    const thr=clamp(1+h.vy/34,.55,1.7),fl=1+.13*Math.sin(G.t*47)+.08*Math.sin(G.t*113+1);
    for(let k=-1;k<=1;k++){const ex=h.x+k*1.68,ey=h.y-(k?5.87:6.37),L=(k?6.0:7.4)*thr*fl,sw=h.vx*.03;
      E.rib(ex,ey,A+.2,ex-sw*1.5,ey-L*1.55,A-.35,k?.9:1.05,1,.20,.42,1,1.05*fl);
      E.rib(ex,ey,A+.2,ex-sw,ey-L,A-.2,k?.30:.36,1,.72,.90,1,3.6*fl);
      E.glow(ex,ey-.1,A+.2,2.5*Math.sqrt(thr),1,0,2,.55,.80,1,1.25*fl);E.glow(ex,ey-.3,A+.2,4.4,1,0,1,.25,.5,1,.55*fl);}
  }
  for(let i=0;i<G.en.length&&n<pool.length-1;i++){ const e=G.en[i],F=FOE[e.type],c=F.col;let s=pool[n++];
    if(e.heavy){ const jf=clamp(e.jaw,0,.999)*2,j0=Math.floor(jf),fr=jf-j0,sway=2.2*Math.sin(e.t*.8),pul=.72+.28*Math.sin(G.t*5.2);      // the skull: three jaw frames, cross-faded
      s.tex='skull_j'+j0+'.png';s.x=e.x;s.y=e.y;s.z=e.z;s.size=e.size;s.roll=sway;s.gain=F.gain;s.alpha=1;s.add=e.flash>0?.3:0;sp.push(s);
      if(fr>.03){s=pool[n++];s.tex='skull_j'+(j0+1)+'.png';s.x=e.x;s.y=e.y;s.z=e.z;s.size=e.size;s.roll=sway;s.gain=F.gain;s.alpha=fr;s.add=e.flash>0?.3:0;sp.push(s);}
      E.glow(e.x,e.y-11,e.z-.7,30,.16,sway,1,c[0],c[1],c[2],.8*pul);                                        // the eye bar breathes
      if(e.jaw>.05)E.glow(e.x,e.y-12,e.z-11.5,13*e.jaw,.8,0,1,1,.32,.06,2.2*e.jaw);                         // the charge behind the teeth
      if(ns<12&&e.y<420){const d=shp[ns++];d.x=e.x;d.y=e.y;d.alt=e.z-15;d.half=12;d.hero=false;d.aspect=1;sh.push(d);}
      continue; }
    s.tex=foeTex(e);s.x=e.x;s.y=e.y;s.z=e.z;s.size=e.size;s.roll=clamp(-e.vx*.9,-14,14);s.gain=F.gain;s.alpha=1;s.add=e.flash>0?.9:0;sp.push(s);
    if(ns<12&&e.y<420){const d=shp[ns++];d.x=e.x;d.y=e.y;d.alt=e.z-1.2;d.half=e.size*.27;d.hero=false;d.aspect=1;sh.push(d);}
    for(const g of F.eng){ const ex=e.x+g[0],ey=e.y+g[1];                                                    // engines burn behind them, seen past the airframe
      E.rib(ex,ey,e.z+.1,ex,ey+3.4,e.z+.1,.75,1,c[0],c[1],c[2],.9);E.glow(ex,ey,e.z+.1,2.6,1,0,1,c[0],c[1],c[2],.8); }
    E.glow(e.x,e.y-F.eye,e.z+.7,1.2+e.y*.004,1,0,1,c[0],c[1],c[2],1.6);                                      // the sensor eye shows as a point of light long before the craft does
    if(e.y<170){ E.glow(e.x+F.tip[0],e.y+F.tip[1],e.z,.8,1,0,1,1,.04,.02,1.5);E.glow(e.x-F.tip[0],e.y+F.tip[1],e.z,.8,1,0,1,.04,1,.22,1.5); } }   // wingtip lights: red on its left, green on its right
  for(const s of G.sh){const f=clamp((132-(s.y-s.y0))/24,0,1),t0=Math.max(s.y-30,s.y0+3.4);      // laser bolts: white-hot core in a cyan sheath
    E.rib(s.x,t0,A+.2,s.x,s.y,A+.22,.50,2,.10,.55,1,1.6*f);E.rib(s.x,t0,A+.2,s.x,s.y,A+.22,.12,2,.75,.95,1,9.0*f);}
  for(const s of G.es){ const l=Math.hypot(s.vx,s.vy)||1;E.rib(s.x-s.vx/l*6.5,s.y-s.vy/l*6.5,A+.4,s.x,s.y,A+.3,.24,0,.35,1,.45,5.0);E.glow(s.x,s.y,A+.3,2.0,1,0,1,.3,1,.4,1.3); }
  for(const p of G.sp){ const k=1-p.t/p.life;
    if(p.glint)E.glow(p.x,p.y,p.z,p.w*(.6+.8*Math.abs(Math.sin(p.t*23+p.x))),1,0,1,p.r,p.g,p.b,p.gain*k);
    else E.rib(p.x-p.vx*.04,p.y-p.vy*.04,p.z-p.vz*.04,p.x,p.y,p.z,p.w,0,p.r,p.g,p.b,p.gain*k); }
  for(const f of G.fl){ const k=f.t/f.life;E.glow(f.x,f.y,f.z,f.size+f.grow*k,f.kind===4?.7:1,f.kind===2?f.roll:0,f.kind,f.r,f.g,f.b,f.gain*(f.kind===3?(1-k):(1-k)*(1-k))); }
  for(const p of G.pk){ const q=.75+.25*Math.sin(p.t*7);E.glow(p.x,p.y,p.z,3.4,1,0,3,.3,.9,1,1.3*q);E.glow(p.x,p.y,p.z,1.5,1,0,1,.5,1,1,2.2*q); }
  const sc=S.scars;sc.length=0;for(let i=0;i<G.sc.length;i++){const a=G.sc[i],o=scp[i];o.x=a.x;o.y=a.yw-G.scroll;o.r=a.r;o.k=a.k;if(o.y>-80)sc.push(o);}
  E.frame(S);drawHud();
}

// ------------------------------------------------------------------ HUD (canvas; thin instrument lines, real numbers)
function drawHud(){
  const x=hx,k=W/390;x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,W,H);
  if(G.mode==='title'||G.mode==='load')return;
  const font=(w,s)=>`${w} ${Math.round(s*k*10)/10}px Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`,ink=a=>`rgba(255,255,255,${a})`;
  const ls=v=>{try{x.letterSpacing=(v*k)+'px';}catch(e){}};
  x.textBaseline='alphabetic';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=6;x.shadowOffsetY=1;
  const top=30*k;
  x.textAlign='left';x.fillStyle=ink(.62);x.font=font(600,9.5);ls(1.6);x.fillText('SCORE',18*k,top);
  x.fillStyle=ink(.96);x.font=font(600,21);ls(.5);x.fillText(G.score.toLocaleString('en-US'),18*k,top+24*k);
  if(G.mult>1){ x.fillStyle='rgba(255,214,120,.98)';x.font=font(700,13);ls(.6);x.fillText('×'+G.mult,18*k,top+44*k);
    x.fillStyle='rgba(255,214,120,.9)';x.fillRect(46*k,top+38*k,46*k*clamp(G.comboT/2.2,0,1),2*k); }
  // field note pinned to the Earth for the first seconds
  if(G.t>1.2&&G.t<8.5){ const a=clamp(Math.min(G.t-1.2,8.5-G.t)*1.4,0,1),p=E.dirToScreen(EARTH.az,EARTH.el),r=23*k;
    x.globalAlpha=a;x.strokeStyle=ink(.7);x.lineWidth=1;x.beginPath();x.arc(p[0],p[1],r,0,7);x.stroke();
    x.beginPath();x.moveTo(p[0]-r,p[1]-2*k);x.lineTo(p[0]-r-14*k,p[1]-9*k);x.lineTo(p[0]-r-24*k,p[1]-9*k);x.stroke();
    x.textAlign='right';x.fillStyle=ink(.95);x.font=font(600,10.5);ls(1.8);x.fillText('EARTH',p[0]-r-28*k,p[1]-5.5*k);
    x.fillStyle=ink(.66);x.font=font(500,9.5);ls(.6);x.fillText('384,400 km away',p[0]-r-28*k,p[1]+8*k);x.globalAlpha=1; }
  // the skull's strength
  if(G.boss){ const bw=150*k,bx=W/2-bw/2,by=104*k,f=clamp(G.boss.hp/G.boss.max,0,1);
    x.textAlign='center';x.fillStyle=ink(.9);x.font=font(600,9.5);ls(2);x.fillText('GLASS SKULL',W/2,by-7*k);
    x.fillStyle=ink(.25);x.fillRect(bx,by,bw,3*k);x.fillStyle='rgba(255,70,60,.98)';x.fillRect(bx,by,bw*f,3*k); }
  // score pops rise from where the craft was
  for(const p of G.pops){ const q=E.project(p.x,p.y,p.z);if(q[2]<=0)continue;const a=clamp(1.2-p.t,0,1);
    x.globalAlpha=a;x.textAlign='center';x.fillStyle=p.big?'rgba(255,214,120,1)':ink(.98);x.font=font(700,p.big?20:13.5);ls(.5);x.fillText(p.text,q[0],q[1]-p.t*34*k);x.globalAlpha=1; }
  if(G.banT>0&&G.ban){ const a=clamp(Math.min(G.banT,1.8-G.banT)*3,0,1);x.globalAlpha=a;x.textAlign='center';x.fillStyle=ink(.96);x.font=font(700,26);ls(7);x.fillText(G.ban,W/2+3.5*k,H*.36);
    x.fillRect(W/2-34*k,H*.36+10*k,68*k,1.5*k);x.globalAlpha=1; }
  const bot=H-22*k;
  x.textAlign='left';x.fillStyle=ink(.62);x.font=font(600,9.5);ls(1.6);x.fillText('HULL',18*k,bot-16*k);
  for(let i=0;i<G.hullMax;i++){ x.fillStyle=i<G.hull?(G.hull<=2?'rgba(255,110,90,.98)':ink(.94)):ink(.22);x.fillRect(18*k+i*17*k,bot-10*k,13*k,6*k); }
  x.textAlign='center';x.fillStyle=ink(.92);x.font=font(600,10);ls(2.2);x.fillText('MARE SMYTHII',W/2,bot-16*k);
  const pw=86*k,px=W/2-pw/2,py=bot-7*k,pr=clamp(G.t/66,0,1);x.fillStyle=ink(.32);x.fillRect(px,py,pw,1);x.fillStyle=ink(.95);x.fillRect(px,py-.5*k,pw*pr,2*k);
  x.textAlign='right';const rows=[['ALT',A+' m'],['SPD',SCROLL+' m/s']];
  rows.forEach((r,i)=>{ const yy=bot-4*k-(rows.length-1-i)*16*k;x.fillStyle=ink(.6);x.font=font(600,9.5);ls(1.6);x.fillText(r[0],W-18*k-58*k,yy);
    x.fillStyle=ink(.95);x.font=font(600,13);ls(.4);x.fillText(r[1],W-18*k,yy); });
  if(G.toastT>0&&G.toast){ const a=clamp(Math.min(G.toastT,1)*1.5,0,1);x.globalAlpha=a;x.textAlign='center';x.font=font(600,11.5);ls(.3);
    const words=G.toast.split(' '),lines=[];let cur='';for(const w of words){ const t=cur?cur+' '+w:w;if(x.measureText(t).width>W-70*k&&cur){lines.push(cur);cur=w;}else cur=t; }lines.push(cur);
    const lh=16*k,bh=lines.length*lh+14*k,by=124*k;x.shadowColor='transparent';x.fillStyle='rgba(0,0,0,.55)';x.fillRect(24*k,by,W-48*k,bh);
    x.fillStyle=ink(.96);lines.forEach((l,i)=>x.fillText(l,W/2,by+19*k+i*lh));x.globalAlpha=1; }
  x.shadowColor='transparent';
}

// ------------------------------------------------------------------ flow
function show(id,on){$(id).classList.toggle('on',!!on);}
function start(){ reset();G.mode='play';G.auto=false;G.paused=false;show('title',0);show('end',0);show('paused',0);$('pause').style.display='flex';Snd.music(true); }
function finish(won){ G.mode='end';G.auto=false;Snd.music(false);$('pause').style.display='none';
  if(G.score>G.best){G.best=G.score;try{localStorage.setItem('peregrine.best',String(G.best));}catch(e){}}
  $('endKick').textContent=won?'MARE SMYTHII':'PEREGRINE DOWN';$('endTitle').textContent=won?'CLEARED':'HULL LOST';
  $('endScore').textContent=G.score.toLocaleString('en-US');$('endBest').textContent=G.best.toLocaleString('en-US');
  $('endAcc').textContent=(G.fired?Math.round(100*G.landed/G.fired):0)+'%';
  $('endNote').textContent=won?'This is one test level. Tell me what felt right and what felt off.':'Green rounds are theirs. Keep moving: they aim at where you are.';
  show('end',1); }
function pause(on){ if(G.mode!=='play')return;G.paused=on;show('paused',on);if(on)Snd.music(false);else{Snd.resume();Snd.music(true);last=0;} }

// input: the ship moves by exactly what the finger moves, from wherever it touches
let pid=null,lx=0,ly=0,sxT=0,syT=0;
function toTarget(){ const p=E.unproject(sxT,syT,A);if(!p)return;G.hero.tx=clamp(p[0],-BX,BX);G.hero.ty=clamp(p[1],BY0,BY1);
  const q=E.project(G.hero.tx,G.hero.ty,A);sxT=q[0];syT=q[1]; }
cv.addEventListener('pointerdown',e=>{ if(G.mode!=='play'||G.paused)return;e.preventDefault();pid=e.pointerId;lx=e.clientX;ly=e.clientY;G.firing=true;Snd.resume();
  const q=E.project(G.hero.tx,G.hero.ty,A);sxT=q[0];syT=q[1];try{cv.setPointerCapture(pid);}catch(_){} });
cv.addEventListener('pointermove',e=>{ if(e.pointerId!==pid)return;e.preventDefault();sxT+=(e.clientX-lx)*1.12;syT+=(e.clientY-ly)*1.12;lx=e.clientX;ly=e.clientY;toTarget(); });
const up=e=>{ if(e.pointerId===pid){pid=null;G.firing=false;} };
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const keys={};
addEventListener('keydown',e=>{ keys[e.code]=1;if(e.code==='KeyP'||e.code==='Escape')pause(!G.paused);if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault(); });
addEventListener('keyup',e=>{keys[e.code]=0;});
function keyMove(dt){ const dx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),dy=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);
  if(dx||dy){G.hero.tx=clamp(G.hero.tx+dx*30*dt,-BX,BX);G.hero.ty=clamp(G.hero.ty+dy*34*dt,BY0,BY1);}
  if(pid===null)G.firing=!!keys.Space; }
$('start').addEventListener('click',()=>{Snd.init();Snd.resume();start();});
$('again').addEventListener('click',()=>{Snd.init();Snd.resume();start();});
$('pause').addEventListener('click',()=>pause(true));
$('resume').addEventListener('click',()=>pause(false));
$('restart').addEventListener('click',()=>{Snd.resume();start();});
$('sound').addEventListener('click',()=>{Snd.mute(!Snd.muted);$('sound').textContent='SOUND: '+(Snd.muted?'OFF':'ON');});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);});
addEventListener('contextmenu',e=>e.preventDefault());

function layout(){ const vw=innerWidth,vh=innerHeight;H=vh;W=Math.round(Math.min(vw,vh*.62));wrap.style.width=W+'px';
  DPR=Math.min(window.devicePixelRatio||1,3);hudC.width=Math.round(W*DPR);hudC.height=Math.round(H*DPR);
  if(E)E.resize(W,H,scale); }
addEventListener('resize',layout);

let last=0,slow=0;
function loop(ts){ requestAnimationFrame(loop);if(!E)return;
  if(!last)last=ts;let dt=(ts-last)/1000;last=ts;
  frameAvg+=((dt*1000)-frameAvg)*.05;
  if(dt>.05)dt=.05;
  if(G.paused){return;}
  if(G.mode==='play'){keyMove(dt);update(dt);}
  else if(G.mode==='title'||G.mode==='end'){G.scroll+=SCROLL*dt;G.t+=dt;for(let i=G.fl.length-1;i>=0;i--){const f=G.fl[i];f.t+=dt;if(f.t>f.life)G.fl.splice(i,1);}for(let i=G.sp.length-1;i>=0;i--){const s=G.sp[i];s.t+=dt;if(s.t>s.life)G.sp.splice(i,1);}}
  const o=+$('hurt').style.opacity||0;if(o>0)$('hurt').style.opacity=Math.max(0,o-dt*2.2);
  draw();
  // ease the render size down on slower phones rather than drop frames
  if(frameAvg>24&&++slow>90&&scale>DPR*.5){slow=0;scale=Math.max(DPR*.5,scale*.85);E.resize(W,H,scale);frameAvg=16;}
}

async function boot(saved){
  try{G.best=+(localStorage.getItem('peregrine.best')||0)||0;}catch(e){}
  if(saved&&saved.best>G.best)G.best=saved.best;
  try{window.claude&&window.claude.hot&&window.claude.hot.snapshot(()=>({best:G.best}));}catch(e){}
  try{
    E=Flight.create(cv,{preserve:location.hash==='#film'});
    layout();scale=Math.min(DPR,2.2)*.82;E.resize(W,H,scale);
    const meta=await (await fetch('assets/meta.json')).json();
    const sprites=HERO_F.map(r=>'hero_r'+r+'.png').concat(['hero_shadow.png','skull_j0.png','skull_j1.png','skull_j2.png']);
    for(const t of ['dart','scout','diver'])for(const el of [6,14,24,34])sprites.push(t+'_e'+el+'.png');
    await E.load({assets:'assets/',tiles:['tileA','tileB'],tileExt:'jpg',meta,sprites,ground:{gain:.205},progress:p=>{$('bar').firstElementChild.style.width=Math.round(p*100)+'%';}});
  }catch(err){ $('start').textContent='CANNOT START';document.querySelector('#title .sub').textContent=String(err&&err.message||err);return; }
  reset();G.mode='title';$('bar').style.visibility='hidden';$('start').disabled=false;$('start').textContent='TAP TO LAUNCH';
  window.__ready=true;requestAnimationFrame(loop);
}
// filmed clips (toolkit/film.mjs): a seeded run flown by the autopilot, stepped frame by frame
window.__simInit=()=>{seedRng(11);Snd.mute(true);start();G.auto=true;G.paused=true;return 1;};
window.__simFrame=async(o)=>{ if(W!==o.w||H!==o.h){W=o.w;H=o.h;DPR=1;wrap.style.width=W+'px';wrap.style.height=H+'px';hudC.width=W;hudC.height=H;scale=o.scale||1;E.resize(W,H,scale);}
  const n=o.sub||2;for(let i=0;i<n;i++)update(o.dt/n);draw();E.gl.finish();
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(cv,0,0,W,H);x.drawImage(hudC,0,0,W,H);return c.toDataURL('image/jpeg',.9); };
window.__simSkip=(sec)=>{for(let t=0;t<sec;t+=1/60)update(1/60);return G.t;};
window.__game=G;
if(window.claude&&window.claude.hot&&window.claude.hot.ready)window.claude.hot.ready(d=>boot(d||{}));else boot((window.claude&&window.claude.hot&&window.claude.hot.data)||{});
})();
