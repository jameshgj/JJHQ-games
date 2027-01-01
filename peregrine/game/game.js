// Peregrine: level-one test flight. Game logic, input, HUD and sound.
// Frame coordinates travel with the camera: x right, y ahead, z up, metres. The ground scrolls underneath.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const wrap=$('wrap'),cv=$('gl'),hudC=$('hud'),hx=hudC.getContext('2d');
const A=12;                                             // flight altitude above the plain
const CAM={h:A+41,x:0,y:-57,pitch:-19.2,fov:55,roll:0,yaw:0};
// Trial views, off by default (G.view, or #chase / #shoulder in the address): metres behind and above the ship, pitch, field of view, half-width of the ground fan.
// The chase cameras: metres behind and above, tilt, field of view, half-width of the ground fan, how much of the ship's climb and lean they take, how far they drop when the ship is low.
// 'chase' is the one in the build: close and low, as in the picture picked on 29 December.  #view=A, B or C in the address flies the older ones (B was the build until then).
// m: the share of the screen's width kept clear on each side of the ship, whatever it does (keepWhole).  dn: how far under the middle of the picture the ship may sit, degrees.
// fov is the angle from top to bottom; across, in a 390 by 844 picture, 98 is 56 degrees and 75 is 39.
// 'chase' is round 5's, called LEVEL on the pause panel: farther back, wide and low, looking almost level, so that the ship is about 30% of the picture across, a little under the middle, and never lies over what it aims at (flyCam5; out, rise: the share of the ship's way aside and up that the camera goes along with).
// chaseHIGH is the other one the player can choose there: from higher up, the ship lower in the picture.  #view=LEVEL or HIGH in the address wins over the choice.  #view=R4: round 4's camera at round 4's speed.
const VIEWS={chase:{n:1,d:49.5,up:9.8,pitch:-1,fov:90.5,az:64,near:3,m:.05,out:.4,rise:.3},chaseHIGH:{n:1,d:45,up:30,pitch:-13,fov:88,az:62,near:4,m:.05,out:.4,rise:.3},
  chaseR4:{d:24.3,up:9.9,pitch:-10.8,fov:75,az:52,near:2,low:0,rush:4,lean:.12,m:.05,dn:13},chaseB:{d:34,up:7,pitch:2.5,fov:80,az:52,near:2.5,low:.45,rush:6,lean:.12},chaseA:{d:52,up:14,pitch:-6,fov:76,az:38,near:4,low:0,rush:0,lean:.12},chaseC:{d:25,up:4.6,pitch:4.5,fov:86,az:56,near:2,low:.4,rush:6,lean:.12},shoulder:{d:42,up:19,pitch:-13,fov:64,az:32}};
const SUN={az:-145,el:30},SUN0={az:-145,el:30},EARTH={az:3.2,el:4.0,r:1.25};
const BX=12.6,BY0=-14,BY1=150,SCROLL=/view=R4/.test(location.hash)?72:+(/speed=(\d+)/.exec(location.hash)||[0,125])[1],CARRY=SCROLL-72;                 // BX: the autopilot's lane. BY: how far back and forward you may fly. Ground speed m/s
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
let rnd=Math.random;
function seedRng(a){rnd=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const R=(a,b)=>a+(b-a)*rnd();
let E=null,W=390,H=844,DPR=1,scale=1;

const G={mode:'load',t:0,scroll:1234,score:0,best:0,mult:1,comboT:0,hull:4,hullMax:4,shield:3,shieldMax:5,pow:1,rapid:false,fast:false,barrier:0,guard:0,over:0,shFl:0,lab:null,labT:0,dropI:0,kc:0,inv:0,shake:0,kills:0,fired:0,landed:0,
  hero:{x:0,y:0,z:A,tx:0,ty:0,vx:0,vy:0,bank:0,roll:0,pitch:0,yaw:0,fire:0,gun:1,alive:true},
  en:[],tf:[],tb:[],tm:[],sh:[],es:[],sp:[],fl:[],sc:[],pk:[],pops:[],hits:[],ch:[],ev:[],evI:0,boss:null,toast:null,toastT:0,told:{},endT:0,auto:false,firing:false,paused:false,
  fly:false,top:false,edge:0,spd:1,big:false,parts:{L:0,R:0,H:0,E:0},partT:{L:-9,R:-9,H:-9,E:-9},dmg:null,hint:null,why:''};      // fly: the playable chase view. parts: 0 sound, 1 damaged, 2 lost

// ------------------------------------------------------------------ sound effects (all synthesised; original). The music is music.js
const Snd=(function(){
  let ac=null,out=null,nbuf=null,muted=false,lastShot=0;
  function init(){ if(ac)return; if(navigator.audioSession)try{navigator.audioSession.type='playback'}catch(e){}   // an iPhone plays it with its ring switch on silent; SOUND: OFF still stops it all
    try{ const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return; ac=new AC();
      out=ac.createGain();out.gain.value=muted?0:.9;const lim=ac.createDynamicsCompressor();out.connect(lim);lim.connect(ac.destination);
      nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }catch(e){ac=null;} }
  function resume(){ try{ac&&ac.state!=='running'&&ac.resume();}catch(e){} }
  function hold(){ try{ac&&ac.suspend();}catch(e){} }                                                       // the page is hidden: effects stop too
  function env(g,t,a,peak,dur){ g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur); }
  function tone(f0,f1,dur,vol,type,dest,when){ if(!ac)return; try{ const t=when||ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';
      o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,.005,vol,dur);o.connect(g);g.connect(dest||out);o.start(t);o.stop(t+dur+.02);}catch(e){} }
  function noise(dur,f0,f1,q,vol,type,dest,when){ if(!ac)return; try{ const t=when||ac.currentTime,s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();
      s.buffer=nbuf;s.loop=true;fl.type=type||'lowpass';fl.Q.value=q;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);
      env(g,t,.004,vol,dur);s.connect(fl);fl.connect(g);g.connect(dest||out);s.start(t,Math.random()*.5);s.stop(t+dur+.02);}catch(e){} }
  return {init,resume,hold,
    mute(b){muted=b;if(out)out.gain.value=b?0:.9;},
    get muted(){return muted;},
    shot(){ if(!ac)return;const n=ac.currentTime;if(n-lastShot<.08)return;lastShot=n;tone(1250,330,.10,.085,'sawtooth');tone(1900,520,.07,.05,'square');noise(.03,6000,2500,2,.04,'bandpass'); },
    hit(){ noise(.04,3200,1800,3,.10,'bandpass');tone(900,500,.04,.04,'triangle'); },
    boom(big){ if(big)Music.duck(.8);noise(big?.9:.42,big?900:1400,60,1,big?.75:.42,'lowpass');tone(big?90:120,34,big?.6:.3,big?.6:.36,'sine'); },
    hurt(){ noise(.3,500,120,2,.5,'lowpass');tone(190,95,.32,.35,'sawtooth');tone(880,880,.09,.12,'square',null,ac?ac.currentTime+.05:0);tone(880,880,.09,.12,'square',null,ac?ac.currentTime+.2:0); },
    pick(){ tone(660,660,.09,.16,'triangle');tone(990,990,.16,.16,'triangle',null,ac?ac.currentTime+.08:0); },
    warn(){ for(let i=0;i<3;i++)tone(330,330,.16,.16,'square',null,ac?ac.currentTime+i*.26:0); },
    charge(){ tone(110,520,.78,.20,'sawtooth');tone(220,1040,.78,.07,'square'); },
    track(){ tone(990,990,.05,.10,'triangle');tone(1480,1480,.10,.12,'triangle',null,ac?ac.currentTime+.06:0); },               // your computer has a target
    tick(f){ noise(.03,4200,2400,3,.10,'bandpass');tone(1500-600*(f>0?f:0),700,.045,.07,'triangle'); },                           // a bolt of yours struck: higher as it weakens
    kill(){ Music.duck(.4);noise(.6,1600,50,1,.62,'lowpass');tone(110,30,.5,.5,'sine');noise(.18,5200,900,2,.16,'bandpass');tone(740,1480,.16,.09,'triangle',null,ac?ac.currentTime+.10:0); },
    aimed(){ tone(620,930,.20,.09,'triangle'); },                                                                   // a scout is about to fire
    lock(){ tone(1480,1480,.07,.14,'square');tone(1480,1480,.07,.14,'square',null,ac?ac.currentTime+.11:0); },                 // a sight line has locked on you
    beam(){ noise(1.2,2600,700,6,.30,'bandpass');tone(70,52,1.2,.38,'sawtooth');tone(1760,880,1.1,.05,'square'); },             // the eye bar burning a lane
    roar(){ noise(1.3,260,60,3,.7,'lowpass');tone(62,31,1.3,.6,'sawtooth');tone(93,40,1.2,.3,'square'); },
    shield(down){ noise(.22,2400,500,3,.32,'bandpass');tone(down?520:760,down?130:420,down?.5:.2,.2,'sine');if(down)tone(180,60,.5,.25,'sawtooth'); }};
})();

const Music=window.Music||new Proxy({},{get:()=>()=>{}});           // music.js; the game still runs without it
Music.load('assets/music/');let musicCue='';
function cue(c){ if(c!==musicCue){musicCue=c;Music.section(c);} }
// ------------------------------------------------------------------ level one
// The cast: three robot fighters and the glass skull. size is the sprite frame in metres; eng are the nozzles
// (x, y behind the centre), eye is how far ahead the sensor lens sits, tip is the wingtip light (x, y).
const FOE={dart:{size:16.25,r:4.0,hp:6,score:100,gain:.8,gen:1,col:[1,.10,.04],eng:[[-.75,1.55,4.45],[.75,1.55,4.45]],eye:3.3,tip:[5.0,.9,2.6],rear:[[-1.7,-5.3],[1.7,-5.3]]},
  scout:{size:14.5,r:4.4,hp:10,score:150,gain:.68,gen:1,col:[1,.48,.06],eng:[[-1.93,-.97,-2.79,0],[2.08,-.98,-2.8,0]],eye:2.8,tip:[5.75,.76,2.18],rear:[[-1.75,-4.4],[1.75,-4.4]]},
  diver:{size:16.9,r:4.0,hp:4,score:120,gain:.85,gen:1,col:[.45,.25,1],eng:[[-2.2,1.65,4.7],[2.2,1.65,4.7]],eye:3.6,tip:[6.24,.91,2.6],rear:[[-1.86,-5.6],[1.86,-5.6]]},
  skull:{size:64,r:15,hp:810,score:2500,gain:.75,gen:1,col:[1,.05,.03],eng:[],eye:0,tip:[0,0]}};
function spawn(o){ const e=Object.assign({kind:'weave',x:0,y:690,z:A+R(.2,1.3),x0:0,amp:6,om:1.6,ph:R(0,6.28),hold:64,life:8,dir:1,t:0,px:0,vx:0,flash:0,fire:R(1.0,2.2),heavy:false,drop:false,jaw:0,charge:0,jawHold:0,st:0,from:'ahead',out:'away',va:0,dir:1},o);
  e.type=e.type||(e.heavy?'skull':e.kind==='dive'?'diver':'dart');const F=FOE[e.type];
  if(e.kind==='run'){ if(e.from==='behind'){e.y=-44;} else if(e.from==='drop'){e.y=e.hold+70;e.z=A+44;e.xt=e.x0;e.x0=e.dir*34;} else e.y=330; }   // runners arrive from behind you, over a wall, or as slower traffic ahead
  if(e.hp==null)e.hp=F.hp;if(e.r==null)e.r=F.r;if(e.size==null)e.size=F.size;if(e.score==null)e.score=F.score;
  e.x=e.x0+e.amp*Math.sin(e.ph);e.px=e.x;e.max=e.hp;G.en.push(e);return e; }
function script(){ const ev=[],at=(t,f)=>ev.push({t,f});
  [[1.2,'WAVE 1'],[7.6,'WAVE 2'],[15,'WAVE 3'],[25.4,'WAVE 4'],[33,'WAVE 5'],[43.4,'WAVE 6']].forEach(w=>at(w[0],()=>banner(w[1])));
  // Every craft flies nose-first, always, and nearly all of them come DOWN the canyon at you.  'pass' and 'dive' never stop.
  // 'flip' goes past just over your head, pulls half a loop behind you, rolls upright, comes back over the top and drops in ahead of you:
  // a red line shows where its burst will go, and once it has fired it is an ordinary target.
  // 'run' craft drop in over the canyon walls and hold ahead of you, tail-on.  Nothing arrives from behind unannounced.
  const run=(t,o)=>at(t,()=>spawn(Object.assign({kind:'run',amp:3,om:1.4,life:7,hold:70},o)));
  const pass=(t,o)=>at(t,()=>spawn(Object.assign({kind:'pass',amp:2.5,om:2.4,fire:R(.2,.7)},o)));
  const flip=(t,o)=>at(t,()=>spawn(Object.assign({kind:'flip',amp:1.5,om:2.2,fire:99},o)));
  const dive=(t,o)=>at(t,()=>spawn(Object.assign({kind:'dive',amp:1.2,om:3,hp:3,fire:99},o)));
  for(let i=0;i<6;i++)pass(1.4+i*.42,{x0:6*Math.sin(i*1.05),amp:1.2,fire:99});                                                // 1 first contact: a snaking line, head-on. It does not shoot
  for(let i=0;i<4;i++){pass(7.4+i*.45,{x0:-7,ph:0});pass(7.6+i*.45,{x0:7,ph:3.14,drop:i===3});}                                // 2 two columns, head-on
  flip(8.6,{x0:-5});                                                                                                           // the first one to flip, on its own so you can watch it
  for(let i=0;i<5;i++)run(14.6+i*.45,{type:'scout',from:'drop',dir:i%2?1:-1,x0:(i-2)*5.2,hold:46+Math.abs(i-2)*12,hp:10,life:9,fire:1.4+i*.3,out:'break'});   // 3 gunners drop in over the canyon walls
  flip(16.5,{x0:6});flip(18.8,{x0:-6});
  for(let i=0;i<7;i++)dive(24.6+i*.7,{x0:(i%2?1:-1)*(3+2*(i%3)),drop:i===6});                                                  // 4 divers come straight down the canyon at you
  for(let i=0;i<4;i++)flip(31.2+i*1.15,{x0:(i%2?1:-1)*(4+i*1.4),drop:i===3});                                                  // 5 a flight of four comes down, and each flips in turn
  run(35.6,{type:'scout',from:'drop',dir:-1,x0:-6,hold:84,hp:10,life:8,out:'break'});run(36,{type:'scout',from:'drop',dir:1,x0:6,hold:84,hp:10,life:8,out:'break'});
  for(let i=0;i<10;i++)pass(43+i*.42,{x0:(i%2?1:-1)*(2+i*.7),ph:i,drop:i===9});                                              // 6 the big one: head-on in two arcs, then divers and two more flips
  for(let i=0;i<4;i++)dive(49+i*.8,{x0:(i-1.5)*4.5});
  flip(45,{x0:7});flip(50.5,{x0:-7});
  at(13.6,()=>tell('flip','Half a loop, then half a roll: pilots call that an Immelmann turn. When its red line finds you, keep moving and the burst will miss.'));
  at(57,()=>{toast('GLASS SKULL INBOUND',3);Snd.warn();});
  at(59.5,()=>{G.boss=spawn({kind:'heavy',heavy:true,x0:0,amp:0,hold:84,y:300,z:A-54,ph:-1,si:0,eye:0,stag:0,roar:0});});
  at(63,()=>tell('skull','The crystal skull in the British Museum is real rock crystal: clear quartz. It was cut on spinning wheels, probably in the 1800s.'));
  at(20.5,()=>tell('nav','Red light on the left wingtip, green on the right, on every aircraft. Red on your right means it is flying toward you.'));
  return ev.sort((a,b)=>a.t-b.t); }

function reset(){ setWorld(!!G.fly,G.top);if(G.fly)G.scroll=1234;if(TRK.dirty&&E){buildTrack();E.setTrack(TRK);}else if(E&&G.topWorld)unbreak();(G.orb||(G.orb=[])).length=0;G.rocks=0;G.s0=G.scroll;G.t=0;G.score=0;G.mult=1;G.comboT=0;G.hull=G.hullMax;G.shield=3;G.pow=1;G.rapid=G.fast=false;G.barrier=G.guard=G.over=G.shFl=0;G.lab=null;G.labT=0;G.dropI=0;G.kc=0;G.inv=0;G.shake=0;G.kills=0;G.fired=0;G.landed=0;G.endT=0;G.boss=null;G.toast=null;G.toastT=0;G.note=null;G.busyT=-9;G.ban=null;G.banT=0;G.told={};
  G.en.length=G.sh.length=G.es.length=G.sp.length=G.fl.length=G.sc.length=G.pk.length=G.pops.length=G.hits.length=G.ch.length=0;
  Object.assign(G.hero,{x:0,y:0,tx:0,ty:0,vx:0,vy:0,bank:0,roll:0,pitch:0,yaw:0,fire:0,gun:1,alive:true,z:A,a:G.fly?CRUISE:A,ta:G.fly?CRUISE:A,va:0,rr:0,yk:0,rk:0,stun:0,invL:0,invR:0,invH:0,invE:0,fireL:0,fireR:0,spk:0,vent:0});G.edge=0;G.spd=1;G.why='';G.dmg=G.hint=null;for(const k in G.parts){G.parts[k]=0;G.partT[k]=-9;}for(const g of GATES)g.said=g.done=0;Music.muffle(false);G.ev=G.fly?[]:script();G.evI=0;G.fo=[];G.fs=[];G.hist=[];G.du=[];duN=0;Object.assign(G.hero,{px:undefined,dn:0,dr:0,md:0,dl:0,dive:false,air:undefined,cu:0,ride:0,cx:null,thumb:0,gs:undefined,gap:undefined,pull:0,pulled:false,hit:9,duA:0,qx:0,qa:0,pxX:0,pxY:0,pxV:0});G.encI=G.enc=G.took=0;G.next5=0;G.shots5=[];G.chain=0;G.lastK=null;G.hero.ring=null;G.hero.rk5=0;G.steady=false;G.hunt=null;G.gunT=-9;G.cap=null;LUMP.clear();if(G.fly)G.hero.z=baseAt(TS())+CRUISE; }

// ------------------------------------------------------------------ effects
function flash(x,y,z,size,grow,life,kind,r,g,b,gain,world){G.fl.push({x,y,z,size,grow,t:0,life,kind,r,g,b,gain,world:!!world,roll:R(0,90)});}
function spark(x,y,z,vx,vy,vz,life,w,r,g,b,gain,glint){G.sp.push({x,y,z,vx,vy,vz,t:0,life,w,r,g,b,gain,glint:!!glint});}
function pop(x,y,z,text,big){G.pops.push({x,y,z,text,t:0,big:!!big});}
function toast(text,dur){G.toast=text;G.toastT=dur||3.5;}
function banner(text){G.ban=text;G.banT=1.8;}
function tell(key,text,any){ if(G.told[key]||G.fly&&G.note&&(any||G.note.on))return;if(G.fly){if(G.note&&G.note.any)G.told[G.note.key]=0;G.note={key,text,any,t:0,on:false};}else toast(text,5);G.told[key]=1; }
// In the chase view a note waits for a quiet beat: no scout within 400 m ahead or behind and about 3 s to read it before the next flight is that near or the next gap calls, not in a squeeze or at a gap, 2 s since the last hit or kill.  One waits at a time, 15 s at most; a fight that begins sends it away.  any: true at any time, so if it was dropped it may be told later
function quiet(s){ return !G.fo.some(e=>Math.abs(e.s-s)<400)&&!(DEEP.on?DEEP.runs.some(r=>r[3]==='squeeze'&&s>r[0]&&s<r[1]):PINCH.some(p=>Math.abs(s-p)<110))&&!G.hint&&!G.dmg&&G.t-Math.max(G.busyT,...Object.values(G.partT).filter(t=>t<=G.t))>=2; }
function notes(dt,s){ const n=G.note;if(!n)return;n.t+=dt;const q=quiet(s);
  if(n.on){if(G.toast!==n.text||G.toastT<=0)G.note=null;else if(!q)G.toastT=Math.min(G.toastT,.5);return;}
  if(q&&!G.cap&&!(G.toastT>0)&&!ENC.slice(G.encI).some(e=>s<e.by&&s>e.s-(e.kind==='rear'?3:1.7)*SCROLL)&&!GATES.some(g=>!g.done&&g.s-g.len/2-s<290*SCROLL/72+3*SCROLL)){n.on=true;toast(n.text,n.key==='earth'&&ruled()?3:5);}else if(n.t>15){G.note=null;if(n.any)G.told[n.key]=0;} }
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
function hitGround(h){ const y=h.yw-G.scroll,zb=G.fly?gH(h.x,TS()+y):0;
  G.sc.push({x:h.x,yw:h.yw,r:h.r,k:1});if(G.sc.length>8)G.sc.shift();
  flash(h.x,y,zb+h.r*1.1,h.r*3.2,h.r*5,.9,4,.30,.28,.25,.8,true); }
// Capsules: supply canisters knocked loose from the craft that carried them. Catch one and its name and effect show on screen.
const CAPS={P:['POWER UP','guns hit harder',[1,.80,.22]],R:['RAPID FIRE','shots come much faster',[1,.50,.82]],T:['THRUSTERS','the ship answers your thumb faster',[.32,.85,1]],
  H:['REPAIR','hull +1',[.32,1,.58]],F:['FULL REPAIR','hull and shield restored',[.32,1,.58]],S:['SHIELD CELLS','shield +2',[.45,.78,1]],
  B:['BARRIER','stops their fire for 12 seconds',[.72,.58,1]],G:['ESCORT','three guards circle you for 30 seconds',[.95,.86,.72]],
  O:['OVERDRIVE','8 seconds: nothing can hurt you. Ram them',[1,1,.9]],X:['PULSE','everything small on screen is destroyed',[1,.32,.36]],N:['BONUS','+5,000 points',[1,.90,.62]]};
const DROPS=['P','R','S','T','P','B','G','P','O','X','N','P'];
function nextCap(){ if(G.fly){ if(G.parts.L||G.parts.R||G.parts.E||G.hull<G.hullMax)return 'H';return G.pow<4?'P':!G.rapid?'R':!G.fast?'T':'N'; }
  if(G.hull<=1)return 'F';if(G.hull<=2)return 'H';let k=DROPS[G.dropI++%DROPS.length];
  if(k==='P'&&G.pow>=4)k='N';if(k==='R'&&G.rapid)k='S';if(k==='T'&&G.fast)k='N';if(k==='S'&&G.shield>=G.shieldMax)k='N';return k; }
function pulse(){ const h=G.hero;for(const e of G.en){ if(e.heavy){e.hp-=14;e.flash=.25;}else if(e.y<220)e.hp=0; }
  G.es.length=0;flash(h.x,h.y,A+1,18,230,.7,3,1,.5,.5,2.2);flash(h.x,h.y,A+1,30,60,.35,1,1,.6,.5,1.6);G.shake=Math.max(G.shake,.4);Snd.boom(true); }
function applyCap(k){ const c=CAPS[k],h=G.hero;let eff=c[1];G.score+=250;Snd.pick();
  if(G.top)G.dmg=null;                                                   // from above the capsule's name takes the place of the last hit's notice
  if(k==='H'&&G.top){eff=topRepair();}else if(k==='P'){ if(G.pow>=4){G.score+=2000;eff='already at full power: +2,000';}else{G.pow++;eff='guns hit harder: power '+G.pow+' of 4';} }
  else if(k==='R')G.rapid=true;else if(k==='T')G.fast=true;
  else if(k==='H'&&G.fly){eff=mend();}
  else if(k==='H'){ if(G.hull<G.hullMax){G.hull++;eff='hull '+G.hull+' of '+G.hullMax;}else{G.shield=Math.min(G.shieldMax,G.shield+1);eff='hull is whole: shield +1';} }
  else if(k==='F'){G.hull=G.hullMax;G.shield=G.shieldMax;}
  else if(k==='S'){G.shield=Math.min(G.shieldMax,G.shield+2);eff='shield '+G.shield+' of '+G.shieldMax;}
  else if(k==='B')G.barrier=12;else if(k==='G')G.guard=30;else if(k==='O')G.over=8;else if(k==='X')pulse();else if(k==='N')G.score+=5000;
  Music.muffle(G.hull<=1);G.lab=[c[0],eff,c[2]];G.labT=2.6;G.shFl=Math.max(G.shFl,.3);
  flash(h.x,h.y,h.z+.3,7,24,.45,3,c[2][0],c[2][1],c[2][2],1.8);for(let i=0;i<10;i++)spark(h.x,h.y,h.z+.5,R(-22,22),R(-22,22),R(2,20),R(.4,.9),.5,c[2][0],c[2][1],c[2][2],2.4,true); }
function kill(e){ G.kills++;G.mult=Math.min(8,G.mult+(e.heavy?0:1));G.comboT=2.2;
  const pts=e.score*G.mult;G.score+=pts;pop(e.x,e.y,e.z+3,'+'+pts,e.heavy);
  boom(e.x,e.y,e.z,e.heavy?3.0:1.5);Snd.boom(e.heavy);G.shake=Math.max(G.shake,e.heavy?.6:.12);
  tell('air','No air on the Moon: no smoke, no fireball. Pieces fall slowly in one-sixth gravity.');
  if(!e.heavy&&(e.drop||++G.kc%7===0))G.pk.push({x:clamp(e.x,-16,16),y:e.y,z:A,t:0,k:nextCap()});
  if(e.heavy){G.boss=null;Music.stop(2.5);G.endT=G.t+2.6;for(const o of G.en)if(o!==e)o.hp=0;G.es.length=0;G.orb.length=0;} }
function hurt(){ const h=G.hero;if(G.inv>0||G.over>0||!h.alive)return;
  if(G.shield>0){ G.shield--;G.inv=.7;G.shFl=.5;G.shake=Math.max(G.shake,.16);Snd.shield(G.shield===0);        // the shield takes it, and shows where
    if(G.shield===0){toast('SHIELD DOWN. The next hits reach the hull.',2.4);flash(h.x,h.y,A+.3,16,26,.5,3,.4,.8,1,2.2);for(let i=0;i<14;i++)spark(h.x,h.y,A+.5,R(-30,30),R(-30,30),R(0,22),R(.3,.8),.4,.5,.85,1,2.2,true);}
    return; }
  G.hull--;Music.muffle(G.hull<=1);G.inv=1.5;G.shake=.4;G.mult=1;G.comboT=0;Snd.hurt();if(G.pow>1)G.pow--;
  $('hurt').style.opacity=1;
  for(let i=0;i<12;i++)spark(h.x,h.y,h.z,R(-26,26),R(-30,10),R(-8,22),R(.3,.7),.08,1,.8,.5,2.5);
  if(G.hull<=0){h.alive=false;boom(h.x,h.y,h.z,2.2);Snd.boom(true);G.endT=G.t+1.8;Music.stop(.4);} }

function crash(why){ const h=G.hero;if(!h.alive)return;G.hull=0;G.shield=0;h.alive=false;boom(h.x,h.y,h.z,2.6);flash(h.x,h.y+2,h.z,22,90,.5,3,1,.8,.5,2.4);if(G.fly){G.why=why;G.parts.H=2;G.partT.H=G.t;G.dmg={head:'SHIP LOST',why,st:2,t:0};}
  Snd.boom(true);G.shake=.7;G.endT=G.t+1.8;Music.stop(.4);toast(why||'You flew into rock. The ship is lost.',3); }
// ------------------------------------------------------------------ terrain
// The level's relief is one long strip of heights, built once from the description below and shared by the picture
// (engine.js draws it) and the rules (you can fly into it).  Along the strip: open mare with a few house-sized rocks,
// the way down into a rille, the canyon with its bends, pinches and rock stacks, then a wide floor for the boss.
// x is metres across (0 = the middle of your lane), s is metres along (the ground you have covered, G.scroll, plus y).
const TRK={w:256,l:4096,mpt:2,H:null,data:null};
const TS=()=>G.scroll-(G.s0||0);                               // metres flown since this run began: where we are along the strip
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
function hsh(i,j){let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;}
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return(hsh(i,j)*(1-u)+hsh(i+1,j)*u)*(1-v)+(hsh(i,j+1)*(1-u)+hsh(i+1,j+1)*u)*v;}
function fbm2(x,y){return vn(x,y)*.55+vn(x*2.1+5.3,y*2.1+1.7)*.30+vn(x*4.3+2.2,y*4.3+8.1)*.15;}
const PINCH=[2050,3150,3720];                                   // where the walls close in
// D: how deep we are (0 mare, 1 canyon).  c: where the middle of the floor is.  w: half the floor's width.
// The chase level is a second, much bigger canyon built to the size of the ship (13.2 m across): a floor about 105 m wide, walls about 85 m high.  G.big says which is in the strip.
const PINCH2=[2050,3300,3420];                                  // the third was at 3820, where it kept the first big flight hanging behind you for four seconds with no room to attack
// ---- THE DEEP CANYON, the one in the build since round 4.  #canyon=today in the address, or window.__canyon('today') in tests, flies the older, wider one.  Everything that belongs to the deep one alone is named DEEP or deep...
// The stretches, in metres along the level: from, to, width of the clear floor.  Between two rows the walls move in or out.  Wide ones are for fights, narrow ones ("squeeze") are for flying.
// The enemies' timetable is to be fitted to this table.  The shape is invented for the game: no canyon on the Moon is known to be this narrow and steep (reference/hadley-rille.md).
const DEEP={on:!/canyon=today/.test(location.hash),front:905,ceil:55,fill:1.6,sun:{az:-155,el:42},
  runs:[[880,985,60,'mouth'],[1020,1420,80,'wide'],[1465,1625,50,'squeeze'],[1665,2085,80,'wide'],[2125,2345,50,'squeeze'],[2385,2885,80,'wide'],[2925,3165,50,'squeeze'],[3205,3705,80,'wide'],[3745,3945,50,'squeeze'],[3985,4485,80,'wide'],[4525,4685,50,'squeeze'],[4725,5210,82,'wide'],
    [5250,5330,50,'squeeze'],[5370,5700,76,'wide'],[5740,6010,50,'squeeze'],[6050,6200,72,'wide'],[6240,6400,50,'squeeze'],[6440,7110,86,'wide'],[7150,7270,50,'squeeze'],[7310,8192,82,'wide']]};
function deepCanyon(s){ const Q=DEEP.runs;let w=Q[0][2];for(let i=0;i<Q.length;i++){const q=Q[i],n=Q[i+1];w=q[2];if(!n||s<=q[1])break;if(s<n[0]){w=q[2]+(n[2]-q[2])*smooth(q[1],n[0],s);break;}}
  const m=smooth(1130,1700,s);const b=smooth(2140,2480,s)*(1-smooth(2690,3060,s)),C=s=>42*Math.sin(s/305)+17*Math.sin(s/134+1.3);                               // straight before and through the second gap, so that a ship lined up with the crack stays lined up
  return {D:smooth(DEEP.front-15,DEEP.front+60,s),c:m*(C(s)*(1-b)+(b?C(2640)*b:0)),w:w/2}; }
function bigCanyon(s){ if(DEEP.on)return deepCanyon(s);const D=smooth(860,1500,s)*(1-.45*smooth(4300,4900,s)),m=smooth(1150,1800,s);
  let w=52+5*Math.sin(s/190+2)+40*smooth(4350,4900,s);for(const p of PINCH2)w-=(w-23)*Math.exp(-(((s-p)/105)**2));
  return {D,c:m*(38*Math.sin(s/310)+15*Math.sin(s/137+1.3)),w}; }
function canyonAt(s){ if(G.big)return bigCanyon(s);const D=smooth(820,1320,s)*(1-.55*smooth(4150,4520,s)),m=smooth(1150,1750,s)*(1-smooth(3950,4300,s));
  let w=17+3*Math.sin(s/131+2)+70*smooth(4150,4520,s);for(const p of PINCH)w-=6*Math.exp(-(((s-p)/55)**2));
  return {D,c:m*(5.5*Math.sin(s/178)+3*Math.sin(s/71+1.3)+1.2*Math.sin(s/37+.4))*Math.min(1,Math.max(0,w-8.5)/9.7),w}; }   // the bends never take the floor out of your lane
// Rock stacks standing in the lane: [s, metres left or right of the floor's middle, radius, height]
const STACKS=[[430,-5,6,19],[640,6,6.5,21],[790,-1,5.5,18]];
(function(){let a=7;const r=()=>{a=Math.imul(a,1103515245)+12345|0;return((a>>>8)&0xffff)/65535;};let side=1;
  for(let s=1560;s<4050;s+=185+r()*90){ if(PINCH.some(p=>Math.abs(s-p)<110))continue;STACKS.push([s,side*(2+r()*6.5),5+r()*1.6,17+r()*7]);side=-side; }})();
// Blocks that have come down off the walls, after Apollo 15's photographs of Hadley Rille: angular pieces of the lava layers lying on the
// rubble slopes and out on the floor.  Seen from above each is a box with its corners knocked off and a tilted top.  A grid decides where.
const CQ=new Map(),cq=j=>{let q=CQ.get(j);if(!q){q=canyonAt((j+.5)*11);CQ.set(j,q);}return q;};
function fallen(x,s){ const C=11,ci=Math.floor(x/C),cj=Math.floor(s/C);let h=0;
  for(let b=-1;b<=1;b++){ const j=cj+b,q=cq(j);if(q.D<.6)continue;
    for(let a=-1;a<=1;a++){ const i=ci+a,cx=(i+.25+.5*hsh(i*3+1,j))*C,cs=(j+.25+.5*hsh(i,j*5+2))*C,e=Math.abs(cx-q.c)-q.w;
      if(e<-9||e>10||hsh(i*7+3,j*13+5)>.42*smooth(-9,-2,e))continue;                                   // thick on the rubble at the foot of the wall, a few out on the floor
      const rr=2.2+2.6*hsh(i+11,j+4),th=6.283*hsh(i+6,j+17),ct=Math.cos(th),sn=Math.sin(th);
      const u=((x-cx)*ct+(s-cs)*sn)/rr,v=(-(x-cx)*sn+(s-cs)*ct)/(rr*(.62+.5*hsh(i+5,j+8))),d=Math.max(Math.abs(u),Math.abs(v),(Math.abs(u)+Math.abs(v))*.64);
      if(d<1)h=Math.max(h,(1.8+3.6*hsh(i+9,j+3))*(1+.3*u*(hsh(i,j+7)*2-1)+.25*v*(hsh(i+7,j)*2-1))*(1-smooth(.6,1,d))); } }
  return h; }
// How big a standing block is drawn (w by h metres) and the plainer shape the strip holds for it (a, b: half-sizes across and along; hm: height).
// Each slab shot off takes 7% off it.  BLK gives each picture's width over height and how much of the square sprite it fills.
const BLK={a:{asp:.60,fill:.938},b:{asp:.82,fill:.938}};
function blockDims(k){ if(G.big){const h=k[3]*(1-.1*(k[6]||0));return {h,w:2*k[2],a:k[2],b:k[2],hm:h};}const P=BLK[k[9]||(k[9]=hsh(k[0]|0,11)>.5?'a':'b')],f=1-.07*(k[6]||0),h=Math.min(k[3],14/P.asp)*f,w=h*P.asp;return {P,w,h,a:.40*w,b:.46*w,hm:.88*h}; }
// The big canyon's rock to fly round, after Hadley Rille: house-sized blocks of basalt that fell from the rim, alone, in piles, or leaning together.  No pillars.
// Each group: metres along, metres off the middle, then its pieces [shape from the kit, across, along, size in metres, turn, lift].  Its radius and height are read off the finished shape.
// Two groups are one giant block split in two (GATES): the crack is narrower than the ship's 13.2 m span.  The way past is on edge through it, round either side, or over the top.
const GATES=[{s:1080,off:-12,h:32,side:-1,yaw:0},{s:2640,off:14,h:33,side:1,yaw:180}],GAP=4.75;
const SMALL=STACKS.map(k=>k.slice()),BIG=[
  [380,-24,[['a',0,0,25,20,0],['e',15,-9,9,70,0]]],
  [545,20,[['d',0,0,29,-62,0],['b',-15,6,15,35,0],['e',12,-14,8,10,0]]],
  [720,-8,[['c',-5,0,24,15,0],['c',9,3,21,188,0]]],                                                  // two wedges leaning on each other
  [1500,-20,[['e',0,0,27,40,0],['b',16,-8,16,-30,0]]],
  [1760,16,[['a',-7,0,20,-35,0],['d',9,5,21,80,0],['b',3,3,14,15,8]]],                                // a pile: a slab across two blocks
  [2262,-24,[['d',0,0,30,150,0],['a',17,8,13,60,0]]],
  [2400,-8,[['a',0,0,24,-20,0]]],
  [2900,-14,[['b',0,-7,24,75,0],['a',-4,6,22,10,0],['c',11,6,18,170,0]]],
  [3080,18,[['c',0,0,27,-80,0],['e',-13,-7,10,0,0]]],
  [3600,-22,[['d',-6,0,24,20,0],['a',11,-2,18,-50,0],['e',-5,3,12,30,15]]],
  [3690,27,[['c',0,0,27,200,0],['b',4,-16,14,55,0]]],
  [4060,8,[['a',-8,3,24,75,0],['c',12,0,25,176,0]]],
  [4260,-26,[['e',0,0,29,200,0],['d',17,-10,12,25,0]]],
  [4560,18,[['d',0,0,28,-15,0],['a',-16,7,17,40,0],['b',3,-17,15,100,0]]],
  [5010,-44,[['a',0,0,27,30,0],['c',13,-6,16,120,0]]],
  [5330,40,[['d',0,0,26,65,0],['b',-14,5,14,10,0]]]];
// The deep canyon's own groups: only in the wide stretches, to one side, so that at least two wingspans stay clear beside each
const DEEPROCK=[...BIG.slice(0,2),[735,-46,BIG[2][2]],                         // the third stands aside, so that the mouth is seen from the first second
  [1300,23,[['d',0,0,24,-15,0],['b',-3,-15,11,60,0]]],
  [1745,-23,[['e',0,0,23,40,0],['a',5,13,12,-30,0]]],[1905,22,[['a',0,0,22,-35,0],['d',-2,14,13,80,0]]],[2030,-24,[['c',0,0,24,15,0]]],
  [2470,-22,[['a',0,0,22,-20,0],['e',9,11,9,70,0]]],[2790,-23,[['b',0,-6,22,75,0],['a',-4,7,20,10,0]]],
  [3290,23,[['c',0,0,24,-80,0],['e',-4,-14,9,0,0]]],[3440,-22,[['d',0,0,23,20,0],['a',4,12,13,-50,0]]],[3610,24,[['c',0,0,24,200,0],['b',-2,-15,12,55,0]]],
  [4090,-23,[['e',0,0,24,200,0]]],[4250,22,[['a',-1,-6,20,75,0],['d',2,8,18,170,0]]],[4400,-23,[['d',0,0,23,-15,0],['b',3,-13,12,100,0]]],
  [4850,23,[['a',0,0,23,30,0],['c',-3,13,14,120,0]]],[5030,-22,[['e',0,0,23,65,0]]],[5150,24,[['d',0,0,24,150,0],['b',-4,12,12,10,0]]],
  [5460,22,[['c',0,0,22,40,0],['e',3,-12,9,20,0]]],[5620,-21,[['d',0,0,23,75,0]]],[6120,21,[['a',0,0,20,-25,0],['b',2,11,11,40,0]]],[6530,-25,[['e',0,0,24,120,0],['d',4,13,14,10,0]]],[6700,25,[['c',0,0,25,-60,0]]],[6840,-25,[['a',0,0,23,55,0],['e',5,-12,10,0,0]]],[7010,25,[['d',0,0,24,200,0]]],[7410,-23,[['b',0,-5,21,30,0],['a',-3,8,20,85,0]]],[7590,24,[['e',0,0,24,-40,0]]]];
for(const g of GATES){g.len=31;g.x=bigCanyon(g.s).c+g.off;DEEPROCK.push([g.s,g.off,[['l',0,0,30,g.yaw,0],['r',0,0,30,g.yaw,0]]]);BIG.push([g.s,g.off,[['l',0,0,30,g.yaw,0],['r',0,0,30,g.yaw,0]]]);}
function setWorld(big,top){ top=!!(top&&big&&DEEP.on);if(G.big===big&&!!G.topWorld===top&&TRK.H)return;G.big=big;G.topWorld=top;STACKS.length=0;for(const k of big?(DEEP.on?DEEPROCK:BIG):SMALL)STACKS.push(big?[k[0],k[1],14,20,0,0,0,undefined,-9,undefined,k[2]]:k.slice(0,4));if(top)STACKS.push([500,0,14,20,0,0,0,undefined,-9,undefined,[['r',0,0,31,0,0]]]);      // from above, one more rock on the line of fire in the quiet start (TB12)
  CQ.clear();TRK.dirty=true; }      // two worlds, one strip: the next buildTrack() makes the other one
// The big canyon's own ground: a V, not a slot.  Rubble lies against each side at 32 to 35 degrees; near the top the lava beds it fell from stand out as two broken ledges,
// each a cliff 12 to 18 m high with bites out of it; above them the plain.  e: metres beyond the edge of the floor.  Gives where the ledges are too, so blocks can be set on them.
// The deep canyon's ground under its rock: five great steps, each about 29 m high, with a narrow shelf between.  Almost none of it is seen: the blocks of buildDeep stand on the shelves and in front of the steps.
const deepStep=(k,s,sd)=>12*k-(k?0:1)+(k?3.6:1.4)*2*(vn(s*.016+sd*40+k*17,k*3+4)-.5)+(k?2.4:1.2)*2*(vn(s*.05+sd*9+k*11,k*5+2)-.5),deepTall=(s,sd)=>29*(1+.26*(vn(s*.0085+sd*31,6)-.5));      // where the foot of the k-th row of blocks is, metres beyond the floor's edge; how high a step is
const deepFront=x=>DEEP.front+26*(vn(x*.012+3,2)-.5)+.10*Math.abs(x);                          // the canyon begins in a cliff that stands right across the plain
// Small fresh craters on the floor and the plain, a fifth as deep as they are wide, with a low sharp rim: 8 to 18 m across, one in most squares of 24 m
function pit(x,s){ const C=24,ci=Math.floor(x/C),cj=Math.floor(s/C);let h=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const i=ci+a,j=cj+b;if(hsh(i*5+1,j*3+2)>.62)continue;const r=4+5*hsh(i,j+90)**2,d=Math.hypot(x-(i+.2+.6*hsh(i+40,j))*C,s-(j+.2+.6*hsh(i,j+40))*C)/r;if(d<1.7)h+=d<1?-.40*r*(1-d*d)+.07*r*d*d:.07*r*(1-smooth(1,1.7,d));}return h; }
function deepHeight(x,s){ const q=deepCanyon(s),dx=x-q.c,sd=dx<0?0:1,a=Math.abs(dx)-q.w,b=s-deepFront(x),e=Math.min(a,b);if(e<-6)return pit(x,s)*(1-smooth(-10,-6,e));const t=a<b?s:x+3000,H=deepTall(t,sd);let h=.42*Math.max(0,Math.min(e+5,11))*smooth(-6,0,e);
  for(let k=0;k<5;k++){const E0=deepStep(k+1,t,sd)-(k<2?3.5:1);h+=H*smooth(E0,E0+4.5,e)+.10*clamp(e-E0-4,0,8);}return h+clamp(e-70,0,60)*.10+(e>0?1.6*(fbm2(x*.09,s*.09)-.5)*Math.min(1,e/6):0); }
function wallShape(e,s,sd){ const u=e+6+9*(vn(s*.013+sd*40,3)-.5)+4*(vn(s*.045+sd*7,8)-.5),t=.62+.08*vn(s*.02+sd*17,5),foot=v=>t*(v-6*(1-Math.exp(-v/6)));
  const u1=(43+8*vn(s*.007+sd*5,2))/t+6+8*(vn(s*.05+sd*31,1)-.5)+(hsh(Math.floor(s/13),sd+3)>.62?3.5:0),L1=13+5*vn(s*.012+sd*3,6),b=4+4*vn(s*.02+sd*11,9),L2=12+4*vn(s*.012+sd*13,4),u2=u1+3+b+6*(vn(s*.06+sd*23,7)-.5)+(hsh(Math.floor(s/17),sd+9)>.6?3:0);
  if(u<=0)return {h:0,e1:0,e2:0,z1:0,z2:0};
  const h1=foot(u1),a=u-u1,c=u-u2;let h=foot(Math.min(u,u1));if(a>0)h+=L1*smooth(0,3,a)+.42*Math.max(0,Math.min(u,u2)-u1-3);if(c>0)h+=L2*smooth(0,3,c)+Math.min(Math.max(0,c-3)*.10,16);
  return {h,e1:u1-u+e,e2:u2-u+e,z1:h1+L1,z2:h1+L1+.42*Math.max(0,u2-u1-3)+L2}; }
function bigHeight(x,s){ if(DEEP.on)return deepHeight(x,s);const q=canyonAt(s);if(!(q.D>0))return 0;const dx=x-q.c,e=Math.abs(dx)-q.w;if(e<-14)return 0;const w=wallShape(e,s,dx<0?0:1);
  return w.h?(w.h+Math.min(1,w.h/9)*(3.4*(fbm2(x*.05,s*.05)-.5)+1.7*(fbm2(x*.16+3,s*.16)-.5)))*q.D:0; }
// ---- loose rock: every block is a real shape from the kit (peregrine/rock/kit.py).  One list serves the picture (engine.js draws it) and the rules: each block's own
// shape, turned and sized as it stands, is read into a fine map of heights (0.25 to 0.42 m), and trkH() takes the higher of ground and block.  What is drawn is what you hit. ----
const ROCKS={list:[],near:new Map(),wall:new Map(),stand:new Map(),s0:null};                                        // wall: the shapes of the rock that only dresses the walls (o.wall).  It throws shadows and closes off the sky, and nothing ever hits it
const groundAt=(x,s)=>stripAt(TRK.Hr,x,s);
// yaw in degrees; the block leans part of the way with the slope it lies on, plus tilt [x,y].  col: is it big enough to hit?
function setBlock(kit,x,s,size,yaw,o){ o=o||{};const g=groundAt(x,s),r=size*.3,gx=(groundAt(x+r,s)-groundAt(x-r,s))/(2*r),gy=(groundAt(x,s+r)-groundAt(x,s-r))/(2*r),f=o.lean==null?.28:o.lean,sl=Math.hypot(gx,gy),cap=sl>.8?.8/sl:1,t=o.tilt||[0,0];
  let ux=-gx*f*cap+t[0],uy=-gy*f*cap+t[1],uz=1;let n=Math.hypot(ux,uy,uz);ux/=n;uy/=n;uz/=n;const a=yaw*Math.PI/180;let X=[Math.cos(a),Math.sin(a),0];const d=X[0]*ux+X[1]*uy;X=[X[0]-d*ux,X[1]-d*uy,-d*uz];n=Math.hypot(...X);X=X.map(v=>v/n);
  const Y=[uy*X[2]-uz*X[1],uz*X[0]-ux*X[2],ux*X[1]-uy*X[0]];
  if(o.set){ const F=E.mesh['kit_'+kit],L=F.lods[1],V=F.V,q=F.r/32767*size;let m=1e9;for(let i=0;i<L[1];i++){const k=F.mid[i]*8,a=V[k]*q,b=V[k+1]*q,c=V[k+2]*q;if(c<o.set.low)continue;m=Math.min(m,o.set.e(x+X[0]*a+Y[0]*b+ux*c,s+X[1]*a+Y[1]*b+uy*c));}
    x+=o.set.nx*(o.set.to-m);s+=o.set.ns*(o.set.to-m); }                                                                        // pushed back until its foremost corner stands just where it should
  let z0=o.z==null?g-size*(o.sink==null?.05:o.sink):o.z;const F=E.mesh['kit_'+kit];if(!F.foot){F.foot=[];for(let i=0;i<F.V.length;i+=8)if(F.V[i+2]*F.r<-.27*32767)F.foot.push([F.V[i]*F.r/32767,F.V[i+1]*F.r/32767,F.V[i+2]*F.r/32767]);}
  if(!o.lift)for(const f of F.foot)z0=Math.min(z0,groundAt(x+size*(X[0]*f[0]+Y[0]*f[1]+ux*f[2]),s+size*(X[1]*f[0]+Y[1]*f[1]+uy*f[2]))-size*(X[2]*f[0]+Y[2]*f[1]+uz*f[2])-.1);      // never hanging over a drop: its foot is always in the ground
  const b={kit:'kit_'+kit,x,s,z0,z:0,rel:0,size,m:[...X,...Y,ux,uy,uz].map(v=>v*size),seed:hsh((x*7)|0,(s*3)|0)*20,tone:.93+.16*hsh((s*5)|0,(x*3)|0),k:o.k||null,wall:!!o.wall,Z:null};
  ROCKS.list.push(b);if(o.wall)mapBlock(b,ROCKS.wall,1);else if(size>1.25)mapBlock(b,ROCKS.near);return b; }
function mapBlock(b,to,cell){ const M=E.mesh[b.kit],m=b.m,V=M.V,lod=M.lods[0],I=M.I,q=M.r/32767,n=V.length/8,P=new Float32Array(n*3);let x0=1e9,x1=-1e9,s0=1e9,s1=-1e9;
  for(let i=0;i<n;i++){const x=V[i*8]*q,y=V[i*8+1]*q,z=V[i*8+2]*q,X=m[0]*x+m[3]*y+m[6]*z+b.x,Y=m[1]*x+m[4]*y+m[7]*z+b.s;P[i*3]=X;P[i*3+1]=Y;P[i*3+2]=m[2]*x+m[5]*y+m[8]*z+b.z0;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<s0)s0=Y;if(Y>s1)s1=Y;}
  const d=cell||(DEEP.on&&b.z0-.3*b.size>80?1:clamp(b.size/36,.25,DEEP.on?.6:.42)),w=Math.ceil((x1-x0)/d)+3,l=Math.ceil((s1-s0)/d)+3,low=b.z0-60,Z=new Float32Array(w*l).fill(low);x0-=d;s0-=d;let top=low;
  for(let k=0;k<lod[1];k+=3){ const a=I[k]*3,c=I[k+1]*3,e=I[k+2]*3,ax=(P[a]-x0)/d,ay=(P[a+1]-s0)/d,bx=(P[c]-x0)/d,by=(P[c+1]-s0)/d,cx=(P[e]-x0)/d,cy=(P[e+1]-s0)/d,D=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(D<1e-6)continue;            // faces that look down add nothing
    for(let j=Math.max(0,Math.ceil(Math.min(ay,by,cy)));j<=Math.max(ay,by,cy)&&j<l;j++)for(let i=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));i<=Math.max(ax,bx,cx)&&i<w;i++){
      const u=((i-ax)*(cy-ay)-(cx-ax)*(j-ay))/D,v=((bx-ax)*(j-ay)-(i-ax)*(by-ay))/D;if(u<-1e-4||v<-1e-4||u+v>1.0001)continue;const z=P[a+2]+u*(P[c+2]-P[a+2])+v*(P[e+2]-P[a+2]);if(z>Z[j*w+i]){Z[j*w+i]=z;if(z>top)top=z;} } }
  if(DEEP.on)for(let i=0;i<lod[1];i++){const a=I[i]*3,j=Math.round((P[a+1]-s0)/d)*w+Math.round((P[a]-x0)/d);if(P[a+2]>Z[j])Z[j]=P[a+2];}                                                    // a sharp corner between two points of a coarser map is not lost
  const q2=b.wall?{of:b}:b;Object.assign(q2,{Z,w,l,d,x0,s0,x1:x0+(w-1)*d,s1:s0+(l-1)*d,top});for(let j=Math.floor(q2.s0/16);j<=Math.floor(q2.s1/16);j++){let a=to.get(j);if(!a)to.set(j,a=[]);a.push(q2);} }
function unmap(b){ for(const M of [ROCKS.near,ROCKS.stand])for(const a of M.values()){const i=a.indexOf(b);if(i>=0)a.splice(i,1);} }
// top of the highest block over this spot, in strip heights (rel: the low hills under each block's middle, which the block does not follow), or -99
function blockTop(x,s,flat,of){ const a=(of||ROCKS.near).get(Math.floor(s/16));if(!a)return -99;let h=-99,r=null;
  for(const b of a){ if(x<=b.x0||x>=b.x1||s<=b.s0||s>=b.s1||b.top+4<h)continue;const u=(x-b.x0)/b.d,v=(s-b.s0)/b.d,i=u|0,j=v|0,fu=u-i,fv=v-j,k=j*b.w+i,Z=b.Z;let z=(Z[k]*(1-fu)+Z[k+1]*fu)*(1-fv)+(Z[k+b.w]*(1-fu)+Z[k+b.w+1]*fu)*fv;
    if(b.size&&DEEP.on){const lo=b.z0-.5*b.size;if(Z[k]<lo||Z[k+1]<lo||Z[k+b.w]<lo||Z[k+b.w+1]<lo){z=Z[k+(fu>.5?1:0)+(fv>.5?b.w:0)];if(z<lo)continue;}}                                                                   // at a block's rim: the nearest point, on it or off it, so that a cliff stays a cliff
    if(!flat){if(r===null)r=relief(x,s);z+=(b.of||b).rel-r;}if(z>h)h=z; }
  return h; }
function settleRocks(){ ROCKS.s0=G.s0;for(const b of ROCKS.list){b.rel=relief(b.x,b.s);b.z=b.z0+b.rel;}E.setRocks(ROCKS.list); }     // the low hills under the strip shift with the start of the run
function groupUp(k){ const P=k[10],cx=k[7];for(const [kit,dx,ds,size,yaw,lift] of P){ const gate=kit==='l'||kit==='r',sd=(kit==='l'?-1:1)*(Math.cos(yaw*.01745)>0?1:-1),x=cx+(gate?sd*GAP:dx),s=k[0]+ds,g=groundAt(x,s);
    setBlock(kit,x,s,size,yaw,{k,lean:gate?0:.28,z:g-size*.04+(lift||0),lift,tilt:gate?[0,0]:[.05*(hsh(s|0,size|0)-.5),.05*(hsh(size|0,s|0)-.5)]}); }
  const mine=ROCKS.list.filter(b=>b.k===k);k[2]=Math.max(...mine.map(b=>Math.max(b.x1-cx,cx-b.x0,b.s1-k[0],k[0]-b.s0)))-1;k[3]=Math.max(...mine.map(b=>b.top))-groundAt(cx,k[0]); }
// The walls' great rock: massive lengths of lava bed broken off along both ledges, and giants that slid part of the way down.  It is there for the picture: nothing hits it (o.wall), it stands only on the
// walls, never on the floor, and it has a dice of its own, so every block you can hit stays where it was.
function dressWalls(gate){ let a=4711;const r=()=>{a=Math.imul(a^a>>>15,a|1)+0x6D2B79F5|0;let t=Math.imul(a^a>>>7,61|a);return((t^t>>>14)>>>0)/4294967296;},pick=q=>q[(r()*q.length)|0],K=1;
  for(const sd of [0,1]){ const sg=sd?1:-1,turn=s=>{const p=canyonAt(s-9),q=canyonAt(s+9);return Math.atan2(18,(q.c+sg*q.w)-(p.c+sg*p.w))*57.3+(sd?0:180);};
    for(const lv of [1,2]){ let s=1010+37*sd+19*lv;while(s<5950){ const q=canyonAt(s),size=(23+17*r()*r()+5*r())*K,W=wallShape(40,s,sd),L=lv===1?W.e1:W.e2,top=(lv===1?W.z1:W.z2)*q.D,miss=r();
        if(q.D>.35&&miss>.10){ const x=q.c+sg*(q.w+L+size*.27-(2+2.5*r())*K);if(Math.abs(x)<250)setBlock(pick('ggh'),x,s,size,turn(s)+(r()-.5)*22,{wall:true,lean:0,lift:1,z:top-size*.5+(miss<.3?-5:1+4.5*r())*K*q.D,tilt:[(r()-.5)*.16,(r()-.5)*.16]}); }       // a few have dropped below their neighbours
        s+=size*(1.12+.42*r()); } }
    for(let s=1090+9*sd;s<5900;s+=(13+26*r())){ const q=canyonAt(s);if(q.D<.45)continue;const W=wallShape(40,s,sd),size=(11+27*Math.pow(r(),1.8)),e0=size*.62+9,e1=W.e1-size*.25,e=e0+(e1-e0)*r();if(e1<e0)continue;
      const x=q.c+sg*(q.w+e);if(Math.abs(x)<250&&!gate(x,s,size))setBlock(pick('iijac'),x,s,size,r()*360,{wall:true,lean:.55,sink:.08+.14*r(),tilt:[(r()-.5)*.4,(r()-.5)*.4]}); }                                                          // on the slopes, the biggest about three ship-lengths across
  } }
const LITTER={380:19.652,545:23.031,720:29.501,1500:25.711,1760:20.169,2262:24.402,2400:13.609,2900:23.862,3080:26.453,3600:20.587,3690:29.192,4060:31.975,4260:24.315,4560:25.230,5010:23.806,5330:21.514,1080:24.768,2640:25.051};      // how far out each group's splinters lie, written down so that a new shape in the kit does not shift them
// The deep canyon's rock.  Its walls ARE these pieces: five rows of great blocks one above the other, tumbled giants below, long broken beds above, every one of them solid (it goes into the same map as the
// blocks on the floor).  Each is pushed back until its foremost corner stands at the row's line, so none reaches out over the floor.  They lean back, never out, so no air under them counts as rock.
// Nothing hangs in the air: where a great block reaches out over a drop, the ground itself is raised to its foot, so there is rock to see and to hit under it
function deepPlinths(){ const w=TRK.w,l=TRK.l,m=TRK.mpt;for(const b of ROCKS.list){ if(!b.Z||b.size<9)continue;const foot=b.z0-.27*b.size,low=b.z0-.5*b.size,on=(x,s)=>x>b.x0&&x<b.x1&&s>b.s0&&s<b.s1&&b.Z[Math.round((s-b.s0)/b.d)*b.w+Math.round((x-b.x0)/b.d)]>low;
    for(let j=Math.max(0,Math.floor(b.s0/m));j<Math.min(l,b.s1/m);j++)for(let i=Math.max(0,Math.floor(b.x0/m+w/2));i<Math.min(w,b.x1/m+w/2);i++){ const k=j*w+i,x=(i+.5-w/2)*m,s=(j+.5)*m;if(TRK.Hr[k]<foot&&on(x,s))TRK.Hr[k]=foot; } } }
function deepRocks(){ let a=60606;const r=()=>{a=Math.imul(a^a>>>15,a|1)+0x6D2B79F5|0;let t=Math.imul(a^a>>>7,61|a);return((t^t>>>14)>>>0)/4294967296;},pick=q=>q[(r()*q.length)|0],hi=k=>E.mesh['kit_'+k].bbox[1][2];
  const gate=(x,s,z)=>GATES.some(g=>Math.abs(s-g.s)<62&&Math.abs(x-g.x)<10+z),row=[['i','a','d','g','j','a','c'],['a','g','i','d','h','e'],['g','h','a','i','g'],['g','h','g','a'],['g','h','g','f']];
  for(const k of STACKS){ k[7]=canyonAt(k[0]).c+k[1];groupUp(k);const n=16;for(let i=0;i<n;i++){const an=r()*6.283,d=(k[2]+1)*(.8+.5*r()),z=.6+1.9*r()*r()*r(),x=k[7]+d*Math.cos(an),s=k[0]+d*Math.sin(an);if(!gate(x,s,z))setBlock(pick('abe'),x,s,z,r()*360);} }
  for(let i=0;i<46;i++){ const s=60+r()*790,x=(r()*2-1)*150,z=1.2+6*r()*r()*r();if(!gate(x,s,z))setBlock(pick('abde'),x,s,z,r()*360); }
  // one great block.  t: how far along its row (metres along the level, or across it on the front cliff); f: on the front?
  const one=(k,t,sd,f,tall,kit,back)=>{ const sg=sd?1:-1,q=f?null:canyonAt(t),H=deepTall(f?t+3000:t,sd),size=Math.min(tall/hi(kit),'gh'.includes(kit)||kit==='f'?54:99),line=deepStep(k,f?t+3000:t,sd)+back,long='ghfj'.includes(kit);let x0=t;
    let turn=180;if(!f){const p=canyonAt(t-9),n=canyonAt(t+9);turn=Math.atan2(18,(n.c+sg*n.w)-(p.c+sg*p.w))*57.3+(sd?0:180);}
    if(f)x0=sg*Math.max(sg*x0,33+12*k+size*(long?.86:.62));
    const yaw=turn+(long?(r()-.5)*24:90*((r()*4)|0)+(r()-.5)*36),b=.015+.075*r(),nx=f?0:sg,ns=f?1:0,tl=(r()-.5)*(long?.03:.12);                                              // b: how far it leans back into the wall
    const zz=(k?H*k+.9*k:0)-size*(.02+.10*r()),ft=zz-.27*size;                                                                                                                                            // ft: how far its foot would be off the floor; a little, and it is let down onto it
    return setBlock(kit,f?x0:q.c+sg*(q.w+line),f?deepFront(x0)+line:t,size,yaw,{lean:0,lift:1,z:zz-(ft>0&&ft<8?ft+.6:0),tilt:[nx*b+(f?tl:0),ns*b+(f?0:tl)],set:{nx,ns,to:line,low:tall*(k?.45:.12),e:f?(x,s)=>s-deepFront(x):(x,s)=>{const c=canyonAt(s);return sg*(x-c.c)-c.w;}}});};
  for(const sd of [0,1]){
    for(let k=0;k<5;k++){ let s=DEEP.front+8+11*k+9*sd;while(s<8180){ const H=deepTall(s,sd),tall=H*(k<3?.85+.75*r()*r():.95+.35*r()),kit=pick(row[k]),b=one(k,s,sd,false,tall,kit,(k?3:1.5)*r()-(k&&r()<.2?4:0));s+=b.size*('gh'.includes(kit)?1.22:.90)*(.84+.30*r()); }                     // the rows
      for(let x=34+13*k*r();x<430;){ const H=deepTall(x+3000,sd),kit=pick(row[k]),b=one(k,sd?x:-x,sd,true,H*(.95+.9*r()*r()),kit,3*r());x=Math.abs(b.x)+b.size*('gh'.includes(kit)?1.22:.90)*(.84+.30*r()); } }                                                                    // the front cliff
    for(let s=960+60*sd;s<8080;s+=85+95*r())one(0,s,sd,false,44+20*r(),pick('iaaj'),1+2*r());                                                                                                                  // giants, two rows high
    for(let s=950;s<8170;s+=9+10*r()){ const k=1+((r()*3)|0),q=canyonAt(s),sg=sd?1:-1,z=7+9*r();setBlock(pick('aabde'),q.c+sg*(q.w+deepStep(k,s,sd)+1+3*r()),s,z,r()*360,{lean:0,sink:.12}); }               // smaller ones caught on the shelves
    for(let s=925;s<8170;s+=2.6){ const q=canyonAt(s),sg=sd?1:-1,put=(e,z)=>{const x=q.c+sg*(q.w+e),y=s+2*r();if(!gate(x,y,z))setBlock(pick('aabde'),x,y,z,r()*360);};                                    // rubble along the foot
      if(r()<.8)put(-6+9*r(),.6+1.6*r()*r());if(r()<.30)put(-1.5+3*r(),2.2+4.5*r()*r());if(q.w>36&&r()<.035)put(-7-8*r(),2.5+4*r());if(r()<.05)put(-q.w*r(),.7+.7*r()); } }
  // round 5: what goes by fast.  Loose stones thick along both sides of the floor, and over the plain; none within 21 m of the middle, where people fly
  for(let s=925;s<8170;s+=2)for(const sg of [-1,1]){ const q=canyonAt(s),x=q.c+sg*Math.max(21,q.w-3-Math.max(0,q.w-24)*r()*r()),y=s+2*r(),z=.8+2.3*r()*r()*r();if(r()<.72&&!gate(x,y,z))setBlock(pick('aabde'),x,y,z,r()*360); }
  for(let s=30;s<905;s+=1.7){ const x=(r()<.5?-1:1)*(21+95*r()*r()),z=.8+3.2*r()*r()*r()*r();setBlock(pick('abde'),x,s+2*r(),z,r()*360); }
  ROCKS.list.sort((p,q)=>p.s-q.s);deepPlinths(); }
function strewRocks(){ ROCKS.list.length=0;ROCKS.near.clear();ROCKS.wall.clear();ROCKS.stand.clear();if(DEEP.on)return deepRocks();let a=20261;const r=()=>{a=Math.imul(a^a>>>15,a|1)+0x6D2B79F5|0;let t=Math.imul(a^a>>>7,61|a);return((t^t>>>14)>>>0)/4294967296;},pick=q=>q[(r()*q.length)|0];
  const gate=(x,s,z)=>GATES.some(g=>Math.abs(s-g.s)<70&&Math.abs(x-g.x)<9+z);
  for(const k of STACKS){ k[7]=canyonAt(k[0]).c+k[1];groupUp(k);const n=GATES.some(g=>g.s===k[0])?14:26;
    for(let i=0;i<n;i++){ const an=r()*6.283,d=LITTER[k[0]]*(.75+.75*r()*r()+.1),z=.7+2.6*r()*r()*r(),x=k[7]+d*Math.cos(an),s=k[0]+d*Math.sin(an);if(!gate(x,s,z))setBlock(pick('abe'),x,s,z,r()*360); } }                                   // what broke off as it landed
  for(let i=0;i<46;i++){ const s=60+r()*1000,x=(r()*2-1)*150,z=1.2+6*r()*r()*r();if(!gate(x,s,z))setBlock(pick('abde'),x,s,z,r()*360); }                                                            // the open plain
  for(const [S0,S1] of [[930,5000],[5000,6000]]){                                                             // the added end of the level is strewn after the rest, so the first 5000 m keep every stone
  for(let s=S0;s<S1;s+=4)for(const sd of [0,1]){ const q=canyonAt(s);if(q.D<.12)continue;const sg=sd?1:-1,W=wallShape(40,s,sd),X=e=>q.c+sg*(q.w+e),dn=smooth(0,.6,q.D),put=(e,z,kit,o)=>{const x=X(e),y=s+4*r();if(Math.abs(x)<250&&!gate(x,y,z))setBlock(kit,x,y,z,r()*360,o);};
    if(r()<.95*dn)put(-15+22*r(),.6+1.5*r()*r(),pick('abe'));                                                                                                                                           // small rubble along the foot
    if(r()<.55*dn){const z=2.2+11*r()*r()*r();put(-12+W.e1*.9*Math.sqrt(r()),z,pick('aabcdee'));}                                                                                                     // blocks lying on the slope and at its foot
    if(r()<.06*dn)put(-6+30*r(),9+8*r(),pick('aabcde'));                                                                                                                                                // the big ones came furthest
    if(r()<.30*dn)put(W.e1-3-20*r()*r(),2+6*r()*r(),pick('abde'));                                                                                                                                      // thicker just under the ledges they came from
    if(r()<.035*dn)put(-q.w*(.25+.7*r()),1.6+4.2*r()*r(),pick('abde')); }                                                                                                                              // a few rolled right out on the floor
  for(const sd of [0,1])for(const lv of [1,2]){ let s=Math.max(1000,S0)+sd*5;while(s<S1-10){ const q=canyonAt(s),size=12+11*r()*r()+2*r();if(q.D>.35&&r()<.84){ const W=wallShape(40,s,sd),e=lv===1?W.e1:W.e2,top=(lv===1?W.z1:W.z2)*q.D,sg=sd?1:-1,x=q.c+sg*(q.w+e+size*.16+2*r()),kit=pick('ffabbd'),T={f:.55,a:.58,b:.34,d:.62}[kit];
        const c1=canyonAt(s-6),c2=canyonAt(s+6),along=Math.atan2(12,(c2.c+sg*c2.w)-(c1.c+sg*c1.w))*57.3;                                                                                              // the broken ends of the beds: the kit's outcrop laid along the ledge
        if(Math.abs(x)<248)setBlock(kit,x,s,size,along+(sd?0:180)+(r()-.5)*26,{lean:0,z:top-size*T+(3.2*r()-.6)*q.D,tilt:[(r()-.5)*.08,(r()-.5)*.08]}); }
      s+=size*(.66+.62*r()*r()); } } }
  dressWalls(gate);ROCKS.list.sort((p,q)=>p.s-q.s); }
// Seen from above the ship flies at one height, and there a split block is a 9.5 m crack with one half across the middle (TOPDOWN.md, TO1 and TO2).  For that version alone each of the two gives way to
// one tall rock on the middle line, which the guns bring down.  Made after everything else is strewn, so that every other stone lies where it does in the chase game.
// [shape, size in metres, metres ahead of the ship from which bolts wear it down (k[11])].  The first comes apart in front of you; the second lies beyond bends that leave the guns less time on it.
const TOPWEAR=1.5;                                      // what a bolt is worth on a rock that stands in the way, seen from above: eleven bring one down, so a parked ship's one gun is enough
const TOPSTAND={500:['r',31,520],1080:['r',31,450],2640:['l',31,760]};
function topRocks(){ for(const k of STACKS){ const T=TOPSTAND[k[0]];if(!T)continue;for(const b of ROCKS.list)if(b.k===k)unmap(b);ROCKS.list=ROCKS.list.filter(b=>b.k!==k);
    const [kit,size,from]=T,cx=canyonAt(k[0]).c,x=cx-(kit==='r'?.32:-.325)*size,b=setBlock(kit,x,k[0],size,0,{k,lean:0,z:groundAt(x,k[0])-size*.04,tilt:[0,0]});mapBlock(b,ROCKS.stand);        // the shape's own middle lies a third of its size from its origin
    k[7]=cx;k[2]=Math.max(b.x1-cx,cx-b.x0,b.s1-k[0],k[0]-b.s0)-1;k[3]=b.top-groundAt(cx,k[0]);k[11]=from; }
  ROCKS.list.sort((p,q)=>p.s-q.s); }
function heightAt(x,s,rv){ if(G.big)return bigHeight(x,s);const q=canyonAt(s);let h=0;                          // rv: the version that is drawn, where a standing block is only a low heap for its picture to stand on
  if(q.D>0){ const dx=x-q.c,e=Math.abs(dx)-q.w,sd=dx<0?0:1;
    if(e>-4){ const n=fbm2(x*.045,s*.045),n2=fbm2(x*.011+7,s*.011),top=30+8*n2;
      // The wall, after Hadley Rille: rubble lying at its angle of rest against the foot, then layers of lava about ten metres thick,
      // each a broken riser and a ledge, each standing a little proud of or back from the one below, with pieces missing.
      // No columns and no flutes: the real flows are barely jointed.  The sunward wall is less steep so light still reaches the floor.
      const ta=Math.min((e+4)*.62,9)*(.72+.56*fbm2(x*.11,s*.11));
      const rw=sd?2.4:3.0,lw=sd?2.8:5.0,P=rw+lw,L=10;let rise=0,rem=e-1.5;
      for(let k=0;k<4;k++){ const r0=rem-3.2*(vn(s*.045+k*5.7,k*3.1+sd*9)-.5)-(hsh(Math.floor(s/7.5)+k*13,k+sd*7)>.7?2.6:0);
        if(r0<=0)break;if(r0<rw){rise+=L*smooth(0,rw,r0);break;}rise+=L;if(r0<P){rise+=1.2*(r0-rw)/lw;break;}rise+=1.2;rem-=P; }
      const cl=rise>0?Math.min(3.5+rise,top):0;
      h=(Math.max(ta,cl)+Math.min(Math.max(0,e-24)*(.28+.25*n2),95))*(.88+.24*n)*q.D; }
    if(e>-12&&e<13)h+=fallen(x,s)*q.D; }
  // The rocks standing in your lane are the biggest of those blocks: house-sized and angular.  The strip holds a plain shape for each: what you hit,
  // what stops a bolt and what casts the shadow.  That shape is never drawn: the picture of the boulder stands at its near face (blockDims, draw()),
  // on a low heap of rubble that is drawn.
  for(const k of STACKS){ const ds=s-k[0];if(ds>16||ds<-20)continue;const cx=k[7]===undefined?(k[7]=canyonAt(k[0]).c+k[1]):k[7],ddx=x-cx;if(ddx>16||ddx<-16)continue;
    const B=blockDims(k),dh=Math.hypot(ddx,ds+.85*B.b+3);                                                                                // where the picture's foot is
    if(k[5]){ if(dh<k[2]*1.6)h=Math.max(h,3.6*(1-smooth(0,k[2]*1.6,dh))*(.5+vn(x*.7,s*.7)));continue; }                               // shot to pieces: a heap you can fly over
    if(rv){ if(dh<B.w*.62)h=Math.max(h,2.2*(1-smooth(B.w*.2,B.w*.62,dh))*(.45+vn(x*.7,s*.7)));continue; }
    const sk=k[0]|0,th=.6*(hsh(sk,1)-.5),ct=Math.cos(th),sn=Math.sin(th),u=(ddx*ct+ds*sn)/B.a,v=(-ddx*sn+ds*ct)/B.b,d=Math.max(Math.abs(u),Math.abs(v),(Math.abs(u)+Math.abs(v))*.64);
    if(d<1.1)h=Math.max(h,B.hm*(1+.12*u*(hsh(sk,7)*2-1))*(1-smooth(.84,1.1,d))); }
  return h; }
const SKY8=[0,1,2,3,4,5,6,7].map(a=>[Math.cos(a*.7854),Math.sin(a*.7854)]);
// For every cell: is it in the sun, and how much open sky does it see?  In the big canyon the ground (Hr) and the loose rock on it (H) throw their shadows separately:
// the engine draws the rock's own shadow sharply near you, and uses this coarse one only far off.
function shadeRect(i0,i1,j0,j1){ const w=TRK.w,l=TRK.l,m=TRK.mpt,big=G.big,H=TRK.H,Hr=TRK.Hr,C=big?Hr:H,az=SUN.az*Math.PI/180,sx=Math.sin(az),sy=Math.cos(az),tn=Math.tan(SUN.el*Math.PI/180);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){ const c=j*w+i,h0=C[c];let e=-9,er=-9;                                              // walk toward the sun: does rock stand in the way?
    for(let t=2.2;t<(DEEP.on?260:125);t+=2.2){ const ii=Math.round(i+sx*t/m),jj=Math.round(j+sy*t/m);if(ii<0||ii>=w||jj<0||jj>=l)break;const n=jj*w+ii,z=h0+t*tn;if(H[n]-z>er){er=H[n]-z;if(C[n]-z>e)e=C[n]-z;} if(e>1.6)break; }      // e: how far the ground's own shadow line stands above this cell, so its edge can be soft instead of stepping from cell to cell
    const lit=big?1-smooth(-.5,1.5,e):e>.5?0:1,rock=er>.5?0:1;
    let up=0;for(let a=0;a<8;a++){ const dx=SKY8[a][0],dy=SKY8[a][1];let k=0;                                              // and how much open sky does it see?  Eight ways round, out to 62 m
      for(let r=1;r<32;r+=r<3?1:r<7?2:r<15?8:16){const ii=i+Math.round(dx*r),jj=j+Math.round(dy*r);if(ii<0||ii>=w||jj<0||jj>=l)break;const q=((big?H:Hr)[jj*w+ii]-Hr[c])/(r*m);if(q>k)k=q;}
      up+=1/(1+k*k); }
    TRK.sky[c*2]=up*31.875;TRK.sky[c*2+1]=big&&!rock?0:255;TRK.lit[c]=lit*255;TRK.lit2[c]=rock?lit*255:0; } }
function packRect(i0,i1,j0,j1){ const w=TRK.w,l=TRK.l,m=TRK.mpt,H=TRK.Hr,sh=TRK.lit,d=TRK.data;                    // what is drawn: heights and slopes of the drawn version, shadows cast by the real one
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){ const k=j*w+i,il=i>0?i-1:i,ir=i<w-1?i+1:i,jd=j>0?j-1:j,ju=j<l-1?j+1:j;
    d[k*4]=H[k];d[k*4+1]=(H[j*w+ir]-H[j*w+il])/((ir-il)*m);d[k*4+2]=(H[ju*w+i]-H[jd*w+i])/((ju-jd)*m);
    d[k*4+3]=(sh[k]*4+sh[j*w+il]+sh[j*w+ir]+sh[jd*w+i]+sh[ju*w+i])/2040; } }
function stampRocks(a0,a1,b0,b1){ const w=TRK.w,m=TRK.mpt,x0=-w*m/2;for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++)TRK.H[j*w+i]=Math.max(TRK.Hr[j*w+i],blockTop(x0+(i+.5)*m,(j+.5)*m,true),blockTop(x0+(i+.5)*m,(j+.5)*m,true,ROCKS.wall)); }      // the blocks in the coarse strip, for far shadows and for the sky each cell sees
function buildTrack(){ const w=TRK.w,l=TRK.l,m=TRK.mpt,x0=-w*m/2;TRK.H=new Float32Array(w*l);TRK.lit=new Uint8Array(w*l);TRK.lit2=new Uint8Array(w*l);TRK.sky=new Uint8Array(w*l*2);TRK.data=new Float32Array(w*l*4);
  UNDO.length=0;PATCH.length=0;for(const k of STACKS){k[4]=16;k[5]=0;k[6]=0;k[8]=-9;}                                                                             // every block whole again: 16 hits each, a slab off at every fourth
  for(let j=0;j<l;j++)for(let i=0;i<w;i++)TRK.H[j*w+i]=heightAt(x0+(i+.5)*m,(j+.5)*m);
  TRK.Hr=TRK.H.slice();if(G.big){strewRocks();if(G.topWorld)topRocks();stampRocks(0,w-1,0,l-1);settleRocks();shadeRect(0,w-1,0,l-1);packRect(0,w-1,0,l-1);TRK.dirty=false;return;}E.setRocks(null);const cl=(v,a,b)=>v<a?a:v>b?b:v;
  for(const k of STACKS){ if(k[7]===undefined)continue;const a0=cl(Math.floor((k[7]-17-x0)/m),0,w-1),a1=cl(Math.ceil((k[7]+17-x0)/m),0,w-1),b0=cl(Math.floor((k[0]-21)/m),0,l-1),b1=cl(Math.ceil((k[0]+17)/m),0,l-1);
    for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++)TRK.Hr[j*w+i]=heightAt(x0+(i+.5)*m,(j+.5)*m,true); }
  shadeRect(0,w-1,0,l-1);packRect(0,w-1,0,l-1);TRK.dirty=false; }
// Rock can be shot.  A block takes 16 hits.  Every fourth knocks a slab off the top; the last brings it down as rubble.  Each time its heights,
// its cast shadow and the picture are redone for that patch of the strip.
// a slab off: the group settles a tenth lower.  Brought down: its blocks go, and smaller ones lie where they stood
function dropGroup(k){ const mine=ROCKS.list.filter(b=>b.k===k),h=(k[11]?.03:.1)*k[3];if(ROCKS.s0!==G.s0)settleRocks();
  if(k[5]){ for(const b of mine)unmap(b);const n0=ROCKS.list.length-mine.length;ROCKS.list=ROCKS.list.filter(b=>b.k!==k);for(let i=0;i<9;i++){const a=i*2.4,d=k[2]*.6*Math.sqrt(i/9);setBlock('abdeb'[i%5],k[7]+d*Math.cos(a),k[0]+d*Math.sin(a),4.5+3*hsh(i,k[0]|0),i*77,{sink:.12});}for(const b of ROCKS.list.slice(n0)){b.rel=relief(b.x,b.s);b.z=b.z0+b.rel;}ROCKS.list.sort((p,q)=>p.s-q.s); }
  else for(const b of mine){ b.z0-=h;b.z-=h;b.top-=h;for(let i=0;i<b.Z.length;i++)b.Z[i]-=h; }E.setRocks(ROCKS.list); }          // the same shape, a little lower: no need to read it in again
function patchStack(k){ if(G.topWorld)keepStack(k);else TRK.dirty=true;if(G.big)dropGroup(k);const r=G.big?k[2]+13:16;patchBox(k[7]-r,k[7]+r,k[0]-(G.big?r:21),k[0]+r); }
function patchBox(xa,xb,sa,sb){ const w=TRK.w,l=TRK.l,m=TRK.mpt,x0=-w*m/2,cl=(v,a,b)=>v<a?a:v>b?b:v;
  const a0=cl(Math.floor((xa-x0)/m)-1,0,w-1),a1=cl(Math.ceil((xb-x0)/m)+1,0,w-1),b0=cl(Math.floor(sa/m)-1,0,l-1),b1=cl(Math.ceil(sb/m)+1,0,l-1);
  if(G.big)stampRocks(a0,a1,b0,b1);else for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++){TRK.H[j*w+i]=heightAt(x0+(i+.5)*m,(j+.5)*m);TRK.Hr[j*w+i]=heightAt(x0+(i+.5)*m,(j+.5)*m,true);}
  const i0=cl(a0-2,0,w-1),i1=cl(a1+(G.big?38:34),0,w-1),j0=cl(b0-2,0,l-1),j1=cl(b1+(G.big?54:46),0,l-1);PATCH.push(patchSteps(i0,i1,j0,j1)); }
// What you hit is changed at once, above.  The light on it (13 to 33 ms in one go, 29 December) is worked out a little each frame, about a quarter of a second in all.
const PATCH=[],PATCH_CELLS=300;
function patchWork(){ if(PATCH.length&&PATCH[0].next().done)PATCH.shift(); }
function* patchSteps(i0,i1,j0,j1){ const w=TRK.w,l=TRK.l,rows=Math.max(1,Math.floor(PATCH_CELLS/(i1-i0+1)));
  for(let j=j0;j<=j1;j+=rows){shadeRect(i0,i1,j,Math.min(j1,j+rows-1));yield;}
  const a=Math.max(0,i0-1),b=Math.min(w-1,i1+1),d=Math.min(l-1,j1+1);for(let j=Math.max(0,j0-1);j<=d;j+=rows*8){packRect(a,b,j,Math.min(d,j+rows*8-1));yield;}
  yield* patchUp(i0,i1,j0,j1); }
// that patch handed to the engine again, at its three finest sizes
function* patchUp(i0,i1,j0,j1){ const w=TRK.w,l=TRK.l;
  for(let lv=0;lv<3;lv++){ const f=1<<lv,p0=(i0-1>0?i0-1:0)>>lv,p1=Math.min((i1+1)>>lv,(w>>lv)-1),q0=(j0-1>0?j0-1:0)>>lv,q1=Math.min((j1+1)>>lv,(l>>lv)-1),pw=p1-p0+1,pl=q1-q0+1,o=new Float32Array(pw*pl*4);
    for(let q=q0;q<=q1;q++)for(let p=p0;p<=p1;p++){ const t=((q-q0)*pw+(p-p0))*4;for(let c=0;c<4;c++){let a=0;for(let v=0;v<f;v++)for(let u=0;u<f;u++)a+=TRK.data[((q*f+v)*w+p*f+u)*4+c];o[t+c]=a/(f*f);} }
    E.patchTrack(lv,p0,q0,pw,pl,o);yield; } }
// From above, what a shot rock is about to change is first kept as it was, so that a new start puts it back in a few milliseconds: making the whole strip again takes 3 s on a slow machine.
const UNDO=[];
function keepStack(k){ if(UNDO.some(u=>u.k===k))return;const w=TRK.w,m=TRK.mpt,r=k[2]+13,b0=Math.max(0,Math.floor((k[0]-r)/m)-4),b1=Math.min(TRK.l-1,Math.ceil((k[0]+r)/m)+58);
  UNDO.push({k,b0,b1,rows:[['H',1],['Hr',1],['lit',1],['lit2',1],['sky',2],['data',4]].map(([n,c])=>[n,TRK[n].slice(b0*w*c,(b1+1)*w*c),b0*w*c]),list:ROCKS.list.slice(),
    maps:[ROCKS.near,ROCKS.stand].map(M=>[...M].map(([j,a])=>[j,a.slice()])),blocks:ROCKS.list.filter(b=>b.k===k).map(b=>[b,b.z0,b.z,b.top,b.Z.slice()])}); }
function unbreak(){ PATCH.length=0;for(const k of STACKS){k[4]=16;k[5]=0;k[6]=0;k[8]=-9;}if(!UNDO.length)return;let u;
  while((u=UNDO.pop())){ for(const [n,a,at] of u.rows)TRK[n].set(a,at);ROCKS.list=u.list;[ROCKS.near,ROCKS.stand].forEach((M,i)=>{M.clear();for(const [j,a] of u.maps[i])M.set(j,a);});
    for(const [b,z0,z,top,Z] of u.blocks){b.z0=z0;b.z=z;b.top=top;b.Z.set(Z);}for(const _ of patchUp(0,TRK.w-1,u.b0,u.b1)); }
  ROCKS.s0=null;E.setRocks(ROCKS.list); }
// A piece of rock in flight.  vx, vy, vz are its speed over the ground (the ground itself goes by at SCROLL).
function chunk(x,y,z,vx,vy,vz,size){ if(G.ch.length>=44)return;if(G.top){z=Math.min(z,topZ(y)-6);vz=Math.min(vz,1);}      /* from above, what breaks off falls away under the ship */G.ch.push({x,y,z,vx,vy,vz,size,k:'abc'[(rnd()*3)|0],rot:R(0,360),spin:R(-150,150)*(size>3?.45:1),tb:R(0,6.28),tw:R(1.2,3.2),t:0,bn:0,rest:false,hp:size>2.2?2:0,fl:0}); }
function shatter(c,i){ G.ch.splice(i,1);flash(c.x,c.y,c.z,c.size*1.2,14,.25,1,.75,.72,.68,1.1);
  if(c.size>1.3)for(let n=0;n<3;n++)chunk(c.x+R(-1,1),c.y+R(-1,1),c.z+R(-.5,.5),c.vx+R(-9,9),c.vy+R(-8,14),c.vz+R(-2,5),c.size*R(.42,.58));
  for(let n=0;n<8;n++)spark(c.x,c.y,c.z,R(-14,14),R(-20,10),R(-4,12),R(.6,1.3),.5,.62,.6,.57,1.2); }
function slabOff(k){ const B=blockDims(k),top=B.h/(1-.07*k[6])*(1-.07*(k[6]-1)),cx=k[7],y=k[0]-TS()-.85*B.b,sd=rnd()<.5?-1:1,zb=G.fly?relief(cx,k[0]):0;patchStack(k);
  chunk(cx+sd*R(1,3),y+R(-1,2),zb+top-R(1,3),sd*R(4,10),R(18,40),R(-1.5,3.5),R(3.6,5.2));                                                    // the slab itself, sliding off one side
  for(let n=0;n<5;n++)chunk(cx+R(-4,4),y+R(-3,2),zb+top-R(0,5),R(-11,11),R(0,46),R(-2,7),R(.9,2.1));
  flash(cx,y-2,zb+top,6,18,.5,1,.72,.7,.66,.9);for(let n=0;n<16;n++)spark(cx+R(-4,4),y+R(-4,2),zb+top-R(0,6),R(-14,14),R(-12,22),R(-2,12),R(1.0,2.2),.8,.62,.6,.57,1.1);
  G.score+=100;pop(cx,y,zb+top+3,'+100',false);G.shake=Math.max(G.shake,.18);Snd.boom(false);
  tell('rubble','Shoot a block and it loses a slab at a time. On the Moon the pieces fall slowly and bounce far: one-sixth of Earth gravity.'); }
function breakStack(k){ const B=blockDims(k),cx=k[7],top=B.h,zb=G.fly?relief(cx,k[0]):0,A_=zb+A;k[5]=1;patchStack(k);
  const y=k[0]-TS()-.85*B.b;boom(cx,y,A_-2,2.4);flash(cx,y,A_-3,7,16,.8,1,.7,.68,.64,.9);flash(cx+3,y+2,A_-5,5,12,1.1,1,.6,.58,.55,.7);for(let n=0;n<26;n++)spark(cx+R(-4,4),y+R(-4,4),zb+R(2,top),R(-16,16),R(-10,26),R(2,22),R(1.2,2.6),.9,.62,.6,.57,1.1);
  for(let n=0;n<3;n++)chunk(cx+R(-3,3),y+R(-2,2),zb+R(3,top*.8),R(-13,13),R(16,42),R(0,6),R(3.2,4.8));                                          // what is left of it goes every way, and the big pieces come down slowly
  for(let n=0;n<9;n++)chunk(cx+R(-4,4),y+R(-3,3),zb+R(1,top),R(-16,16),R(-4,48),R(-1,9),R(.9,2.2));
  G.score+=500;pop(cx,y,A_+4,'+500',false);G.shake=Math.max(G.shake,.3);Snd.boom(false);if(++G.rocks%2===1&&!G.top)G.pk.push({x:clamp(cx,-12,12),y,z:A_,t:0,k:nextCap()}); }
function rockHit(x,y,dmg,z){ if(z==null)z=A; const sv=TS()+y;flash(x,y,z,3,16,.16,1,.8,.9,1,1.3);for(let n=0;n<3;n++)spark(x,y-1,z,R(-9,9),R(-26,-6),R(2,12),R(.5,1.1),.5,.7,.68,.64,1.2);
  for(const k of STACKS){ if(k[5]||k[7]===undefined||Math.abs(sv-k[0])>(G.big?k[2]+3:11))continue;if(Math.abs(x-k[7])>(G.big?k[2]+3:10))continue;if(k[11]&&y-G.hero.y>k[11])return;if(G.big)dmg*=k[11]?TOPWEAR:GATES.some(g=>g.s===k[0])?.1:.3;if(k[11]||G.t-(k[8]||-9)>.3)k[4]-=dmg;               // a moment between slabs, whatever the guns, so it comes apart piece by piece
    if(rnd()<.5)chunk(x+R(-1,1),y-1,z+R(-1,2),R(-9,9),R(-26,-5),R(1,7),R(.5,1.0));                                                         // chips come back off the face toward you
    rockWear(k);return; } }
// The next slab, or the end of it.  A rock that is shot from above (k[11]) counts every bolt, also in the moment between two slabs, and sheds what it owes when that moment is over.
function rockWear(k){ if(k[11]&&G.t-(k[8]||-9)<=.3)return;if(k[4]<=0)breakStack(k);else{ const st=4-Math.ceil(k[4]/4);if(st>(k[6]||0)){k[6]=st;k[8]=G.t;slabOff(k);} } }
function litAt(x,s){ const L=G.big?TRK.lit2:TRK.lit;if(!L)return 1;const w=TRK.w,l=TRK.l,m=TRK.mpt,i=clamp(Math.round(x/m+w/2-.5),0,w-1),j=clamp(Math.round(s/m-.5),0,l-1);return L[j*w+i]/255; }   // is this spot of the strip in the sun?
// The engine lays low hills from its ground pictures under the strip (three sizes: 530 m, 2.3 km and 10.1 km).  The same sum here, so what you hit is what you see.
const REL={g:[null,null],l:[]};
const turnRelief=()=>{const su=SUN.az*Math.PI/180;REL.u=[-Math.sin(su),-Math.cos(su)];RIDE.s0=ROCKS.s0=null;};                    // the plain's pictures have their shadows painted in, so they lie the way the Sun does
async function loadRelief(meta){ const T=[530,2300,10100],am=[1,.12,.03];
  for(let q=0;q<3;q++){const m=meta[q===1?1:0];REL.l.push({T:T[q],a:T[q]*am[q]*(m.hmax-m.hmin),b:T[q]*am[q]*m.hmin,g:q===1?1:0,o:q+2});}
  turnRelief();
  for(let q=0;q<2;q++)try{ const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src='assets/tile'+'AB'[q]+'_b.jpg';});
    const n=im.width,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,n,n).data,o=new Uint8Array(n*n);for(let i=0;i<n*n;i++)o[i]=d[i*4+1];REL.g[q]=o;REL.n=n; }catch(e){} }
function relief(x,s){ if(!REL.g[0]||!REL.g[1])return 0;const gx=40+x,gy=s+(G.s0||0)+57,u0=gx*REL.u[0]+gy*REL.u[1],v0=-gx*REL.u[1]+gy*REL.u[0],n=REL.n;let h=0;
  for(const L of REL.l){ let u=u0/L.T+.37*L.o,v=v0/L.T+.61*L.o;u=(u-Math.floor(u))*n-.5;v=(v-Math.floor(v))*n-.5;const i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,i0=(i+n)%n,i1=(i+1)%n,j0=(j+n)%n,j1=(j+1)%n,g=REL.g[L.g];
    h+=((g[j0*n+i0]*(1-fu)+g[j0*n+i1]*fu)*(1-fv)+(g[j1*n+i0]*(1-fu)+g[j1*n+i1]*fu)*fv)/255*L.a+L.b; }
  return h; }
const floorH=(x,s)=>trkH(x,s)+relief(x,s),gH=(x,s)=>G.fly?floorH(x,s):trkH(x,s);
function stripAt(H,x,s){ if(!H)return 0;const w=TRK.w,l=TRK.l,m=TRK.mpt,u=clamp(x/m+w/2-.5,0,w-1.001),v=clamp(s/m-.5,0,l-1.001),i=u|0,j=v|0,fu=u-i,fv=v-j,k=j*w+i;
  return (H[k]*(1-fu)+H[k+1]*fu)*(1-fv)+(H[k+w]*(1-fu)+H[k+w+1]*fu)*fv; }
function trkH(x,s){ if(!G.big)return stripAt(TRK.H,x,s);if(ROCKS.s0!==G.s0)settleRocks();return Math.max(stripAt(TRK.Hr,x,s),blockTop(x,s)); }
// the clear part of the floor at s, for things that fly themselves
function laneAt(s){ const q=canyonAt(s);if(q.D<.25)return[-BX,BX];return[Math.max(-BX,q.c-q.w+3.5),Math.min(BX,q.c+q.w-3.5)]; }
// ------------------------------------------------------------------ the flip
// A dart that has just gone past you pulls up into half a loop behind you, rolls upright, dives back over your head and drops in ahead of you,
// tail-on.  Its sight line swings onto you and locks; then its tail guns fire three rounds back down that line.  (Half a loop and half a roll is an
// Immelmann turn.)  It can only steer so fast while it lines up, so a ship that keeps moving is missed, and then it is yours to shoot.
const FL1=.5,FL2=.8;
function flipMove(e,dt){ const h=G.hero;e.ft+=dt;
  if(e.st===1){ const u=clamp(e.ft/FL1,0,1),p=Math.PI*u*u*(3-2*u),sp=56+30*u;e.pit=p;                     // the half loop: over the ground it slows, climbs, and comes out going your way
    e.y+=(-sp*Math.cos(p)-SCROLL)*dt;e.z+=sp*Math.sin(p)*.62*dt;
    if(u>=1){e.st=2;e.ft=0;e.z1=e.z;e.y1=e.y;e.rollA=180;} }
  else if(e.st===2){ const u=clamp(e.ft/FL2,0,1),q=u*u*(3-2*u);e.pit=Math.PI;                              // the half roll, then the dive over your head to drop in ahead of you
    e.y=e.y1+(h.y+30-e.y1)*q;e.z=A+.8+(e.z1-A-.8)*(1-q);e.rollA=180*(1-clamp(e.ft/.3,0,1));
    if(!e.lock){ if(h.alive&&e.ft>.2)e.x0+=clamp(h.x-e.x0,-32*dt,32*dt);if(e.ft>.5){e.lock=1;Snd.lock();} }           // its sight line follows you, then locks: that is the moment to be somewhere else
    if(u>=1){e.st=3;e.ft=0;e.burst=0;} }
  else { e.y+=(h.y+30-e.y)*(1-Math.exp(-dt/.3));                                                           // three rounds straight back down the line it locked, then it is a target like any other
    if(e.burst<3&&e.ft>=.12+e.burst*.09){G.es.push({x:e.x,y:e.y-4,vx:0,vy:-66,l:0});flash(e.x,e.y-4.5,A+.8,2.6,0,.07,2,.4,1,.5,2.4);e.burst++;Snd.shot();}
    if(e.ft>.5){ e.kind='run';e.st=1;e.life=2.8;e.out='break';e.dir=e.x<0?-1:1;e.amp=3;e.om=1.4;e.ph=-e.om*e.t;e.hold=e.y;e.fire=R(1.2,1.8);e.lock=0; } } }

// ------------------------------------------------------------------ the skull
// Its attacks come in a fixed order, the same every time, so they can be learned.  Three phases, by damage taken:
//   1  the eye bar.  It flares, thin lines mark the lanes it will burn, then beams rake down those lanes.  Be in a clear lane.
//   2  the mouth.    The jaw drops, a charge builds and a ring marks where the shot will land.  Move off the ring.  The bar still fires.
//   3  both, faster, and the mouth fires three.
const LANE=[-8.4,0,8.4];
const BOSS=[[['rake','LR'],['rest',1.1],['rake','C'],['rest',1.1],['rake','LC'],['rest',.9],['rake','CR'],['rest',1.1]],
  [['mouth',1],['rest',.8],['bolts'],['rest',.9],['rake','LR'],['rest',.6],['mouth',1],['rest',.8],['rake','C'],['rest',.9]],
  [['rake','LC'],['mouth',1],['rest',.5],['bolts'],['rest',.5],['rake','CR'],['mouth',1],['rest',.5],['mouth',3],['rest',.8]]];
const skS=e=>e.size/42,skBar=(e,dx)=>[e.x+(dx||0)*skS(e),e.y-11,e.z+4.9*skS(e)],skMouth=e=>[e.x,e.y-12,e.z-6.7*skS(e)];
function segDist(px,py,pz,a,b){ const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],t=clamp(((px-a[0])*dx+(py-a[1])*dy+(pz-a[2])*dz)/(dx*dx+dy*dy+dz*dz),0,1);
  return Math.hypot(px-a[0]-dx*t,py-a[1]-dy*t,pz-a[2]-dz*t); }
// It rises from behind the far ground, comes on down the bowl, and roars.  Then the fight.
function bossMove(e,dt){
  if(e.st===0){ e.z+=(A+40-e.z)*(1-Math.exp(-dt/.7));if(e.t>2.1)e.st=1; }
  else if(e.st===1){ const k=1-Math.exp(-dt/.7);e.y+=(e.hold-e.y)*k;e.z+=(A+19-e.z)*k;
    if(e.y-e.hold<5){e.st=2;e.roar=1.4;G.shake=Math.max(G.shake,.55);Snd.roar();banner('GLASS SKULL');} }
  else { const lunge=e.act&&e.act.k==='mouth'?-15:0;e.y+=(e.hold+lunge+4*Math.sin(e.t*.6)-e.y)*(1-Math.exp(-dt/.45));e.z+=(A+19+2.2*Math.sin(e.t*.9)-e.z)*(1-Math.exp(-dt/.6)); }
  e.x0=e.st<2?0:7*Math.sin((e.t-4)*.45); }
function bossAct(e,dt){ const h=G.hero,ph=e.hp>e.max*.66?0:e.hp>e.max*.33?1:2,ease=(v,to,tc)=>v+(to-v)*(1-Math.exp(-dt/tc));
  let eyeT=0,jawT=0;e.bud=Math.min(8,(e.bud||0)+dt*(e.jaw>.5?52:26));
  if(e.st<2){e.jaw=0;return;}
  if(e.roar>0){ e.roar-=dt;eyeT=1;jawT=1;if(e.roar<=0)tell('bar','Its eye bar marks the lanes before it burns them: be in a clear one. Its jaw opens before it fires: hit it then for double damage.'); }
  else if(ph!==e.ph){ const first=e.ph<0;e.ph=ph;Music.bossPhase(ph);e.si=0;e.act=null;e.beams=null;e.mark=null;e.charge=0;                   // a third of its strength gone: it reels, and the next phase begins from the top
    if(!first){ e.stag=1.6;G.shake=Math.max(G.shake,.5);Snd.boom(true);flash(e.x,e.y-8,e.z,34,70,.6,3,1,.7,.6,1.8);
      for(let k=0;k<36;k++)spark(e.x+R(-12,12),e.y-8,e.z+R(-14,14),R(-40,40),R(-50,10),R(-10,40),R(.8,1.8),R(.4,.9),1,.9,.9,2.6,true);
      toast(ph===1?'The skull cracks. Now it opens its mouth.':'It is breaking up. Everything at once.',3); } }
  else if(e.stag>0){ e.stag-=dt;jawT=.5; }
  else if(h.alive){
    if(!e.act){ const q=BOSS[ph][e.si++%BOSS[ph].length];e.act={k:q[0],a:q[1],t:0,i:0};if(q[0]==='rake'){Snd.charge();} }
    const a=e.act,fast=ph===2;a.t+=dt;
    if(a.k==='rest'){ if(a.t>=a.a)e.act=null; }
    else if(a.k==='bolts'){ eyeT=.6;const n=fast?3:2;
      if(a.i<n&&a.t>=a.i*.45){eshot(e,-7,-6,1);eshot(e,0,0,1);eshot(e,7,6,1);Snd.shot();a.i++;}
      if(a.t>n*.45+.2)e.act=null; }
    else if(a.k==='rake'){ const T=fast?.65:.85,S_=fast?1.0:1.25;eyeT=1;                                                     // lanes marked, then burned from the far end toward you
      if(!e.beams)e.beams=a.a.split('').map(c=>({x:LANE['LCR'.indexOf(c)],bx:[-9,0,9]['LCR'.indexOf(c)],hot:false,g:null}));
      if(a.t>=T){ const u=(a.t-T)/S_,gy=150-235*u;
        for(const b of e.beams){ const s0=skBar(e,b.bx);if(!b.hot){b.hot=true;G.shake=Math.max(G.shake,.2);if(b===e.beams[0])Snd.beam();}
          b.g=[b.x,gy,.3];b.s=s0;
          if(G.inv<=0&&G.over<=0&&segDist(h.x,h.y,A,s0,b.g)<3.0)hurt();
          if(gy>-50){ for(let k=0;k<2;k++)spark(b.x+R(-1,1),gy,.6,R(-22,22),R(-10,40),R(8,34),R(.3,.7),.25,1,.6,.25,2.6);
            if(((G.t*60)|0)%2===0)flash(b.x+R(-.6,.6),gy,.5,5.5,0,1.5,1,1,.32,.05,1.1,true); } }                              // the floor glows where it was cut
        if(u>=1){e.beams=null;e.act=null;} } }
    else if(a.k==='mouth'){ const C=fast?.8:1.0;jawT=1;eyeT=.3;                                                               // jaw down, charge, a ring where it will land, fire
      if(a.i<a.a){ e.charge=clamp(a.t/C,0,1);
        if(!e.mark&&a.t>C*.55){e.mark={x:h.x,y:h.y};Snd.charge();}
        if(a.t>=C){ const m=skMouth(e),T=1.0;G.orb.push({x:m[0],y:m[1],z:m[2],vx:(e.mark.x-m[0])/T,vy:(e.mark.y-m[1])/T,vz:(A-m[2])/T,ring:fast});
          G.shake=Math.max(G.shake,.3);Snd.boom(false);e.mark=null;e.charge=0;a.i++;a.t=a.i<a.a?C*.35:0; } }
      else if(a.t>.5)e.act=null; } }
  e.eye=ease(e.eye,eyeT,.18);e.jaw=ease(e.jaw,jawT,.13); }
// ------------------------------------------------------------------ update
function update(dt){
  if(G.sk&&G.sk.on&&!G.sk.busy){skullFight(dt);return;}
  if(G.top){if(dt>0)updateTop(dt);return;}
  if(G.fly){if(dt>0)updateFly(dt);return;}
  patchWork();const h=G.hero;G.t+=dt;G.scroll+=SCROLL*dt;
  while(G.evI<G.ev.length&&G.ev[G.evI].t<=G.t)G.ev[G.evI++].f();
  if(h.alive&&!G.endT)cue(G.t>=57?'boss':G.t>=43.4?'fight':canyonAt(TS()).D>.5?'canyon':'open');
  // hero: ease toward the finger target, bank into the move
  if(h.alive){
    if(G.auto)bot(dt);
    const k=1-Math.exp(-dt/(G.fast?.036:.055)),ox=h.x,oy=h.y;h.x+=(h.tx-h.x)*k;h.y+=(h.ty-h.y)*k;
    h.vy+=((h.y-oy)/Math.max(dt,1e-4)-h.vy)*(1-Math.exp(-dt/.14));
    const vx=(h.x-ox)/Math.max(dt,1e-4);h.vx+=(vx-h.vx)*(1-Math.exp(-dt/.09));
    h.bank+=(clamp(h.vx*1.9,-36,36)-h.bank)*(1-Math.exp(-dt/.10));
    if(!h.pose){h.roll=h.bank*1.15;h.pitch=clamp(h.vy*.16,-5,5);h.yaw=clamp(h.vx*.28,-7,7);}                    // attitude of the solid ship, degrees (right wing down, nose up, nose right); set h.pose to steer it from elsewhere
    { const gs=TS()+h.y,hl=trkH(h.x-2.6,gs),hr=trkH(h.x+2.6,gs),hc=Math.max(trkH(h.x,gs),trkH(h.x,gs+2.5));
      if(hc>A-1.8)crash();                                                                        // rock dead ahead of the nose: the ship is lost and the level starts again
      else if(Math.max(hl,hr)>A-1.8){ const dir=hl>hr?1:-1;                                         // a wingtip on rock: it shoves you toward open ground and costs a shield cell
        h.x+=dir*26*dt;h.tx=clamp(h.x+dir*5,-BX,BX);if(E){const p=E.project(h.tx,h.ty,A);sxT=p[0];syT=p[1];}
        if(G.inv<=0&&G.over<=0){ hurt();flash(h.x-dir*3,h.y+1,A,5,30,.3,1,1,.85,.6,2);for(let k=0;k<10;k++)spark(h.x-dir*3,h.y,A,R(-10,10)+dir*14,R(-20,30),R(4,16),R(.5,1.1),.5,.8,.75,.7,1.5);G.shake=Math.max(G.shake,.3);tell('rock','Rock is solid. A wingtip on it costs shield. Fly into it nose-first and the ship is lost.'); } } }
    h.fire-=dt;
    if((G.firing||G.auto)&&h.fire<=0){ h.fire=G.rapid?.075:.12;const d=G.pow>=2?2:1,sh=(x_,y_,vx,d_)=>{G.sh.push({x:x_,y:y_,py:y_,y0:h.y,vx,d:d_});G.fired++;};
      for(let g=-1;g<=1;g+=2){const gx=h.x+g*2.62;sh(gx,h.y+3.3,0,d);flash(gx,h.y+3.6,A+.2,1.9+.4*d,0,.06,2,.45,.85,1,2.6);}
      if(G.pow>=3){sh(h.x,h.y+6.4,0,d);flash(h.x,h.y+6.6,A+.2,2.2,0,.06,2,.45,.85,1,2.4);}                 // power 3: a third gun in the nose
      if(G.pow>=4){sh(h.x-2.62,h.y+3.3,-58,1);sh(h.x+2.62,h.y+3.3,58,1);}                                  // power 4: two more, angled out
      Snd.shot(); }
  }
  G.inv=Math.max(0,G.inv-dt);G.shake=Math.max(0,G.shake-dt);
  if(G.comboT>0){G.comboT-=dt;if(G.comboT<=0)G.mult=1;}
  // our rounds
  for(let i=G.sh.length-1;i>=0;i--){ const s=G.sh[i];s.py=s.y;s.y+=420*dt;s.x+=s.vx*dt;let gone=s.y-s.y0>132;if(!gone&&trkH(s.x,TS()+s.y)>A-1){gone=true;rockHit(s.x,s.y,s.d||1);}
    if(!gone)for(let j=G.ch.length-1;j>=0;j--){ const c=G.ch[j];if(c.rest||c.size<1.6||c.y<s.py-2||c.y>s.y+2||Math.abs(c.x-s.x)>c.size*.5+.6||Math.abs(c.z-A)>c.size*.5+1.4)continue;     // a bolt meets rock in flight
      gone=true;c.fl=.06;flash(s.x,c.y-1,A,2.6,14,.14,1,.8,.9,1,1.2);if(--c.hp<0||c.size<2.4){shatter(c,j);G.score+=20;}else{c.vy+=7;c.vz+=1.5;c.spin+=R(-60,60);} break; }
    for(let j=0;j<G.en.length&&!gone;j++){ const e=G.en[j];if(e.hp<=0||e.y>134||(!e.heavy&&(e.z>A+7||e.kind==='flip'&&e.st>0&&e.st<3)))continue;   // out of reach while it is above you or turning
      if(e.y>s.py-e.r&&e.y<s.y+e.r&&Math.abs(e.x-s.x)<e.r){ gone=true;if(e.heavy){const d=e.st<2?0:e.jaw>.5?2:1;if(e.bud>=d&&d>0){e.bud-=d;e.hp-=d;e.flash=.03;}}else{e.hp-=s.d;e.flash=.07;}G.landed++;Snd.hit();
        for(let q=0;q<4;q++)spark(s.x,e.y-e.r*.6,A+R(-.5,1.5),R(-26,26),R(-50,-12),R(-6,24),R(.18,.4),.09,.6,.9,1,2.8);
        flash(s.x,e.y-e.r*.6,A+.5,3.6,2,.08,2,.5,.85,1,2.6); } }
    if(gone)G.sh.splice(i,1); }
  // the enemy
  for(let i=G.en.length-1;i>=0;i--){ const e=G.en[i];
    if(e.hp<=0){kill(e);G.en.splice(i,1);continue;}
    e.t+=dt;e.flash=Math.max(0,e.flash-dt);let vy=0,free=false;
    if(e.heavy)bossMove(e,dt);
    else if(e.kind==='flip'&&e.st>0){ free=true;flipMove(e,dt); }
    else if(e.kind==='run'){                                                   // same heading as you: its speed over the ground is yours plus vy, and never backwards
      if(e.st===0){ if(e.from==='behind')vy=clamp((e.hold-e.y)*1.15,12,48);
        else if(e.from==='drop'){ vy=-clamp((e.y-e.hold)*1.1,4,46);e.x0+=(e.xt-e.x0)*(1-Math.exp(-dt/.55));e.z+=(A+.8-e.z)*(1-Math.exp(-dt/.5));free=e.z>A+7; }
        else vy=-clamp((e.y-e.hold)*.8,10,50);
        if(Math.abs(e.y-e.hold)<5&&e.z<A+3)e.st=1; }
      else if(e.st===1){ vy=7*Math.sin(e.t*.9+e.ph);e.life-=dt;if(e.life<0){e.st=2;e.va=0;} }
      else if(e.out==='break'){ e.va+=dt;vy=10+16*e.va;e.x0+=e.dir*(6+52*e.va)*dt;e.z+=(4+34*e.va)*dt;free=true; }   // it banks away and climbs out over the wall
      else { e.va+=dt;vy=10+70*e.va; } }                                       // or lights its engines and leaves you behind
    else { vy=-(e.kind==='dive'?150:128)-(e.y>320?70:0);                          // head-on: closing at your speed plus its own
      if(e.kind==='dive'&&e.y<300)e.x0+=clamp(h.x-e.x0,-15*dt,15*dt);
      if(e.kind==='flip'){ if(e.y<h.y+110&&h.alive){ const sd=e.x0>=h.x?1:-1,q=laneAt(TS()+e.y),lo=q[0]+1,hi=q[1]-1;let w=h.x+sd*9.5;   // it jinks off your nose and goes by your wingtip,
          if(w>hi||w<lo){const w2=h.x-sd*9.5;w=w2>=lo&&w2<=hi?w2:clamp(w,lo,hi);} e.x0+=clamp(w-e.x0,-22*dt,22*dt); }
        if(e.y<h.y+64)e.z+=(A+7-e.z)*(1-Math.exp(-dt/.14));                                                         // lifting just above your height, so it goes past you and never through you
        if(e.y<h.y+16){e.st=1;e.ft=0;e.pit=0;e.x0=e.x;e.lock=0;free=true;} } }                             // past you: it pulls up
    e.y+=vy*dt;
    if(!e.heavy&&!free){ const q=laneAt(TS()+e.y+18),am=Math.min(e.amp,Math.max(0,(q[1]-q[0])/2-1));e.ampE=am;            // it reads the canyon ahead and eases over; it is never snapped sideways
      e.x0+=clamp(clamp(e.x0,q[0]+am+.5,q[1]-am-.5)-e.x0,-20*dt,20*dt); }
    e.px=e.x;e.x=e.x0+(e.heavy?e.amp:(free?0:(e.ampE==null?e.amp:e.ampE)))*Math.sin(e.om*e.t+e.ph);e.vx=(e.x-e.px)/Math.max(dt,1e-4);
    if(!e.heavy&&e.kind!=='flip'&&(e.kind==='pass'?e.y<270&&e.y>60:e.kind==='run'?e.st===1:e.y<128&&e.y>22)&&Math.abs(e.x)<17&&h.alive){ e.fire-=dt;
      if(e.fire<=0){eshot(e,0);e.fire=e.kind==='run'?R(1.5,2.4):R(2.4,4.2);} }
    if(e.heavy)bossAct(e,dt);
    if(h.alive&&(e.heavy||((G.inv<=0||G.over>0)&&!(e.kind==='run'&&e.st!==1)&&!(e.kind==='flip'&&e.st>0)&&e.z<A+6))){ const dx=e.x-h.x,dy=e.y-h.y,rr=e.r+2.2;if(dx*dx+dy*dy<rr*rr){ if(e.heavy)crash('You flew into the skull. The ship is lost.');else if(G.over>0){e.hp=0;G.score+=500;}else{hurt();e.hp=0;} } }
    if(e.y<-46||e.y>760||Math.abs(e.x)>64||e.z>A+70){G.en.splice(i,1);if(e.y<-46&&e.kind!=='run'&&G.comboT>0){G.mult=1;G.comboT=0;}} }
  // their rounds: green tracer, slow enough to read and dodge
  for(let i=G.es.length-1;i>=0;i--){ const s=G.es[i];s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(s.y<-26||s.y>330||Math.abs(s.x)>40){G.es.splice(i,1);continue;}
    if(h.alive){ const dx=s.x-h.x,dy=s.y-h.y,d2=dx*dx+dy*dy;
      if(G.barrier>0&&d2<34){G.es.splice(i,1);G.shFl=Math.max(G.shFl,.22);Snd.hit();flash(s.x,s.y,A+.3,3.4,5,.16,2,.75,.6,1,2.4);continue;}      // the barrier stops their fire
      if(G.inv<=0&&G.over<=0&&d2<2.9){G.es.splice(i,1);hurt();} } }
  // the skull's mouth shots: big, slow enough to see coming, and they burst where they land
  for(let i=G.orb.length-1;i>=0;i--){ const o=G.orb[i];o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;
    if(h.alive&&G.inv<=0&&G.over<=0&&Math.hypot(o.x-h.x,o.y-h.y,o.z-A)<4.8)hurt();
    if(o.z<=.8){ G.orb.splice(i,1);flash(o.x,o.y,1,14,46,.5,3,1,.5,.3,2.2);flash(o.x,o.y,1,10,20,.3,2,1,.8,.6,3);G.shake=Math.max(G.shake,.25);Snd.boom(false);
      G.hits.push({t:G.t,x:o.x,yw:o.y+G.scroll,r:3.2});for(let k=0;k<14;k++)spark(o.x,o.y,1,R(-30,30),R(-30,30),R(6,30),R(.5,1.1),.3,1,.5,.3,2.4);
      if(o.ring)for(let k=0;k<8;k++){const a=k*.785+.39;G.es.push({x:o.x,y:o.y,vx:34*Math.cos(a),vy:34*Math.sin(a)-14,l:0});} } }
  // capsules drift back toward you; fly through one to catch it
  for(let i=G.pk.length-1;i>=0;i--){ const p=G.pk[i];p.t+=dt;p.y-=26*dt;
    if(p.y<-30){G.pk.splice(i,1);continue;}
    const dx=p.x-h.x,dy=p.y-h.y,d2=dx*dx+dy*dy;
    if(h.alive&&d2<170){p.x-=dx*dt*2.2;p.y-=dy*dt*1.2;}                                                   // close enough, and it is drawn in
    if(h.alive&&d2<30){G.pk.splice(i,1);applyCap(p.k);} }
  // timed gear
  G.barrier=Math.max(0,G.barrier-dt);G.over=Math.max(0,G.over-dt);G.shFl=Math.max(0,G.shFl-dt);if(G.labT>0)G.labT-=dt;
  if(G.guard>0){ G.guard-=dt;                                                                              // three guards circle the ship and break what they touch
    for(let k_=0;k_<3;k_++){ const a=G.t*2.7+k_*2.094,gx=h.x+8*Math.cos(a),gy=h.y+7*Math.sin(a);
      for(const e of G.en){ const dx=e.x-gx,dy=e.y-gy,rr=e.r+1.6;if(dx*dx+dy*dy<rr*rr){e.hp-=(e.heavy?14:40)*dt;e.flash=.05;} }
      for(let i=G.es.length-1;i>=0;i--){ const s=G.es[i],dx=s.x-gx,dy=s.y-gy;if(dx*dx+dy*dy<5){G.es.splice(i,1);flash(gx,gy,A+.3,3,4,.14,2,1,.9,.7,2);} } } }
  effects(dt);
  if(G.t>1.5)tell('earth','That is Earth, 384,400 km away. From Mare Smythii it sits on the horizon, rising and sinking a little each month.');
  if(G.t>11&&G.fired)tell('laser','Real laser beams are invisible in space. With no air or dust, nothing scatters the light sideways to your eye.');
  if(G.t>31)tell('plume','With no air to hold it in, real rocket exhaust spreads into a wide, faint fan. Ours is drawn bright so you can see the thrust.');
  if(G.endT&&G.t>=G.endT){G.endT=0;finish(h.alive);}
}
// fragments: straight lines, then a slow lunar fall (1.62 m/s2)
function effects(dt){ const h=G.hero;
  // rock in flight: one-sixth gravity, so it turns slowly and comes down in long arcs, and it bounces on whatever the strip says is under it
  for(let i=G.ch.length-1;i>=0;i--){ const c=G.ch[i];c.t+=dt;c.fl=Math.max(0,c.fl-dt);
    if(c.rest)c.y-=SCROLL*G.spd*dt;
    else { c.vz-=1.62*dt;c.x+=c.vx*dt;c.y+=(c.vy-SCROLL*G.spd)*dt;c.z+=c.vz*dt;c.rot+=c.spin*dt;c.tb+=c.tw*dt;
      const sv=TS()+c.y,g=gH(c.x,sv)+c.size*.3;
      if(c.z<g){ const nx=(gH(c.x-1.5,sv)-gH(c.x+1.5,sv))/3,ny=(gH(c.x,sv-1.5)-gH(c.x,sv+1.5))/3,nl=Math.hypot(nx,ny,1),ux=nx/nl,uy=ny/nl,uz=1/nl,vn_=c.vx*ux+c.vy*uy+c.vz*uz;c.z=g;
        if(vn_<0){ c.vx=(c.vx-1.42*vn_*ux)*.7;c.vy=(c.vy-1.42*vn_*uy)*.7;c.vz-=1.42*vn_*uz;c.spin=c.spin*.6+R(-40,40);c.bn++;                    // it keeps well under half its speed off the ground
          if(vn_<-2){ for(let n=0;n<(c.size>2.5?7:3);n++)spark(c.x+R(-1,1),c.y+R(-1,1),g,R(-5,5),R(-5,5),R(1.5,6),R(.7,1.5),.35,.62,.6,.57,.9);        // dust thrown out in arcs: there is no air for it to hang in
            if(c.size>2.5)G.hits.push({t:G.t,x:c.x,yw:c.y+G.scroll,r:c.size*.3}); }
          if(c.bn>4||Math.hypot(c.vx,c.vy,c.vz)<1.6)c.rest=true; } } }
    if(c.y<-46||c.t>10||Math.abs(c.x)>70){G.ch.splice(i,1);continue;}
    if(!G.fly&&!c.rest&&c.size>=2.6&&h.alive&&G.inv<=0&&G.over<=0&&Math.abs(c.z-A)<c.size*.42+1&&Math.hypot(c.x-h.x,(c.y-h.y)*.8)<c.size*.42+2){               // a slab at your height is still rock
      hurt();shatter(c,i);G.shake=Math.max(G.shake,.3);tell('slab','A slab in flight is still rock. Shoot it to pieces or go round it.'); } }
  for(let i=G.sp.length-1;i>=0;i--){ const s=G.sp[i];s.t+=dt;if(s.t>s.life||s.z<(G.fly?relief(s.x,TS()+s.y):0)+.3){G.sp.splice(i,1);continue;}
    s.vz-=1.62*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt; }
  for(let i=G.fl.length-1;i>=0;i--){ const f=G.fl[i];f.t+=dt;if(f.t>f.life){G.fl.splice(i,1);continue;}if(f.world)f.y-=SCROLL*G.spd*dt; }
  for(let i=G.hits.length-1;i>=0;i--)if(G.hits[i].t<=G.t){hitGround(G.hits[i]);G.hits.splice(i,1);}
  for(let i=G.pops.length-1;i>=0;i--){G.pops[i].t+=dt;if(G.pops[i].t>1.1)G.pops.splice(i,1);}
  if(G.toastT>0)G.toastT-=dt;
  if(G.banT>0)G.banT-=dt;
}
function eshot(e,deg,ox,laser){ const h=G.hero,x0=e.x+(ox||0),dx=h.x-x0,dy=h.y-(e.y-e.r*.5),l=Math.hypot(dx,dy)||1,a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const ux=(dx*c-dy*s)/l,uy=(dx*s+dy*c)/l,sp=laser?74:e.heavy?50:44;G.es.push({x:x0,y:e.y-e.r*.5,vx:ux*sp,vy:uy*sp,l:laser?1:0}); }
// the autopilot used for the title backdrop and for filmed clips
function bot(dt){ const h=G.hero;let tx=h.tx,best=1e9;
  for(const e of G.en){ if(e.y<12||e.y>130||Math.abs(e.x)>15)continue;const d=e.y+Math.abs(e.x-h.x)*5;if(d<best){best=d;tx=e.x+e.vx*.25;} }
  let push=0;for(const s of G.es){ const ty=(h.y-s.y)/(s.vy||-1);if(ty<0||ty>.9)continue;const px=s.x+s.vx*ty-h.x;if(Math.abs(px)<3.6)push+=(px>0?-1:1)*(3.8-Math.abs(px))*6; }
  for(const e of G.en){ if(e.y<30&&e.y>-8&&Math.abs(e.x-h.x)<e.r+4)push+=(e.x>h.x?-1:1)*12; }
  for(const p of G.pk)if(p.y<42&&p.y>-6&&Math.abs(push)<4)tx=p.x;
  for(const e of G.en)if(e.kind==='flip'&&(e.st===2||e.st===3)&&Math.abs(e.x-h.x)<5)push+=(e.x>h.x?-1:1)*18;                    // one lining up on you: keep moving
  for(const c of G.ch)if(!c.rest&&c.size>=2.6&&c.y>h.y-4&&c.y<h.y+46&&Math.abs(c.z-A)<c.size*.5+3&&Math.abs(c.x-h.x)<c.size*.5+4.5)push+=(c.x>h.x?-1:1)*16;        // a slab coming down in its way
  const bs=G.boss;if(bs&&bs.beams){ let bx=null,bd=1e9;for(const x_ of LANE)if(!bs.beams.some(q=>q.x===x_)){const d=Math.abs(x_-h.x);if(d<bd){bd=d;bx=x_;}}if(bx!=null){tx=bx;push=0;} }   // the bar: go to a lane it has not marked
  if(bs&&bs.mark&&Math.abs(h.x-bs.mark.x)<8)push+=(h.x>=bs.mark.x?1:-1)*(h.x>9?-1:h.x<-9?-1:1)*20;                            // the mouth: get off the ring
  for(const o of G.orb){ const t_=(o.z-A)/Math.max(-o.vz,1),px=o.x+o.vx*t_-h.x,py=o.y+o.vy*t_-h.y;if(Math.abs(px)<7&&Math.abs(py)<9)push+=(px>0?-1:1)*18; }
  // It looks where it is going: it keeps to the open floor, never crosses in front of rock, and if rock is dead ahead it slides to the nearer open side.
  let want=tx+push;{ const q=laneAt(TS()+h.y+30),lo0=q[0]+1.5,hi0=q[1]-1.5;
    const blocked=x=>{for(let y=6;y<=78;y+=8)if(Math.max(trkH(x-3.6,TS()+h.y+y),trkH(x+3.6,TS()+h.y+y),trkH(x,TS()+h.y+y))>A-3.5)return true;return false;};
    let c=clamp(h.tx,lo0,hi0);if(blocked(c)){ for(let o=1;o<=24;o++){ if(c-o>=lo0&&!blocked(c-o)){c-=o;break;} if(c+o<=hi0&&!blocked(c+o)){c+=o;break;} } }
    let lo=c,hi=c;while(lo-1>=lo0&&!blocked(lo-1))lo--;while(hi+1<=hi0&&!blocked(hi+1))hi++;
    want=clamp(want,lo,hi); }
  h.tx=clamp(h.tx+clamp(want-h.tx,-40*dt,40*dt),-BX,BX);h.ty=6+4*Math.sin(G.t*.7); }

// ------------------------------------------------------------------ the chase flight
// The ship holds its place ahead of the camera.  a is its height above the lie of the land (baseAt), z its height in the world.
// The thumb moves a target (tx, ta); the ship banks and noses toward it.  On its side (G.edge) nothing holds it up.
let LEVEL=DEEP.on?7800:5480;const XL=150,VX=42,ceilAt=s=>DEEP.on?DEEP.ceil:62+43*smooth(1000,1500,s);                                   // furthest from the middle of the strip, length of the level, fastest sideways m/s, ceiling (about 15 m above the rim)
// The height the ship keeps by itself.  The Moon's small lumps are several metres high and a few metres long; at 72 m/s, riding each one threw the craft up and down at 35 m/s
// (the wobble of 29 December).  So it rides a line averaged over about 150 m of ground, worked out once for the level, and the cushion in flyMove keeps it off the ridges.
const RIDE={s0:null,h:null,m:2,o:-400};
function rideLine(){ const n=(LEVEL+1300)/RIDE.m|0;let a=new Float32Array(n);for(let i=0;i<n;i++){const s=RIDE.o+i*RIDE.m;a[i]=(relief(-7,s)+relief(0,s)+relief(7,s))/3;}
  for(let k=0;k<3;k++){ const o=new Float32Array(n),r=22,P=new Float64Array(n+1);for(let i=0;i<n;i++)P[i+1]=P[i]+a[i];for(let i=0;i<n;i++){const u=Math.max(0,i-r),v=Math.min(n,i+r+1);o[i]=(P[v]-P[u])/(v-u);}a=o; }
  RIDE.h=a;RIDE.s0=G.s0; }
function baseAt(s){ if(RIDE.s0!==G.s0||!RIDE.h)rideLine();const u=clamp((s-RIDE.o)/RIDE.m,0,RIDE.h.length-1.001),i=u|0;return RIDE.h[i]+(RIDE.h[i+1]-RIDE.h[i])*(u-i); }
// Flying low is the normal case: the ship starts CRUISE metres above that line, about 5 m of air under the belly, and may stay there.
const CRUISE=5;
const lowAt=(x,s)=>Math.min(-1,relief(x,s)-baseAt(s)-3);                                            // the lowest the thumb can ask for: a little under the ground that is really there
// ---- Round 5: the thumb moves an aim mark, and the ship follows it.  The mark T lies on a plane AT.far metres ahead; the thumb moves it pixel for pixel.  The ship's place and the mark are one pair of numbers seen twice:
// the ship goes AT.kx of the mark's way aside from the line the camera looks along, and AT.kz of its way up from cruising height (as much as keeps the mark clear above the ship at every height), and points its nose at it.  (One pixel is .37 m out there.  The plane lies among the scouts, which hold 68 to 140 m ahead.)  rest: at cruising height the mark rests this much higher than the ship, clear above it on the screen.
// Everything is measured from the middle of the canyon, which carries ship and mark along through its bends: a thumb held still flies along the canyon.
const AT={far:105,near:45,kx:.488,kz:.377,rest:4.5,rim:26,edge:30,vx:300,up:150},ruled=()=>!!(G.fly&&VIEWS[G.view]&&VIEWS[G.view].n);
const lookTan=s=>Math.tan(clamp(Math.atan2(canyonAt(s+75).c-canyonAt(s-VIEWS[G.view].d).c,75+VIEWS[G.view].d),-.349,.349));                                                          // the way flyCam5 looks
// Where the mark is belongs to the picture, not to the canyon: aimPx says how many pixels it stands from its resting place, and the camera's turns, tilts and climbs do not move it.  T is then the spot on the plane that the camera sees there.  So a finger held still keeps the ring still while
// the canyon turns under it, and a pixel of thumb is a pixel of ring in every view.  AT.rim is the room the ring needs to every side, in pixels of a 390-wide screen (radius, ticks, line), and never under 24: the mark stops there, and so does the thumb (aimLim, aimTop).
// A camera older than an eighth of a second is not asked (tests that step the game without one): then T is worked out as for a camera at rest
const rimPx=()=>Math.max(24,AT.rim*W/390);
// where a point is in the picture, by the camera as it stands now, drawn or not
function camPt(x,y,z){ const D=.0174533,f=H/2/Math.tan(CAM.fov*D/2),cw=Math.cos(CAM.yaw*D),sw=Math.sin(CAM.yaw*D),cp=Math.cos(CAM.pitch*D),sp=Math.sin(CAM.pitch*D),cr=Math.cos(CAM.roll*D),sr=Math.sin(CAM.roll*D),p=x-CAM.x,q=y-CAM.y,c=z-CAM.h,a=p*cw-q*sw,b=p*sw+q*cw,F=b*cp+c*sp,u=c*cp-b*sp;
  return {X:W/2+f*(a*cr+u*sr)/F,Y:H/2-f*(u*cr-a*sr)/F,F,f,cw,sw,cp,sp,cr,sr,q}; }
// how far the middle of the canyon beside the ship lies off the camera's straight line: the camera steps aside by it, so that a bend does not carry the ship across the picture
const bow=s=>{const d=VIEWS[G.view].d,c=canyonAt(s-d).c;return canyonAt(s).c-c-d*lookTan(s);};
function aimPx(tx,ta){ const v=VIEWS[G.view],g=aimGain(),m=rimPx(),y0=H/2-H/2/Math.tan(v.fov*.0087266)*Math.tan(Math.atan2(AT.rest-v.up,AT.far+v.d)-v.pitch*.0174533);return [clamp(W/2+(tx-canyonAt(TS()).c)/g[0],m,W-m),clamp(y0-(ta-CRUISE)/g[1],m,H-m),y0]; }
function aimT(tx,ta){ const h=G.hero,s=TS(),v=VIEWS[G.view];if(tx==null){tx=h.tx;ta=h.ta;}
  if(vw!==v||Math.abs(G.t-vwT)>.125)return {x:canyonAt(s-v.d).c+bow(s)+(AT.far+v.d)*lookTan(s)+(tx-canyonAt(s).c)/AT.kx,y:AT.far,z:baseAt(s)+(h.ride||0)+CRUISE+AT.rest+(ta-CRUISE)/AT.kz};
  const [X,Y]=aimPx(tx,ta),{f,cp,sp,cr,sr}=camPt(0,0,0),lk=lookTan(s),cw=1/Math.hypot(1,lk),sw=lk*cw,cx=CAM.x+(v.bx==null?0:canyonAt(s-v.d).c+bow(s)-v.bx),a=(X-W/2)/f,u=(H/2-Y)/f,ar=a*cr-u*sr,ur=a*sr+u*cr,fw=cp-ur*sp,t=(AT.far-CAM.y)/Math.max(.05,fw*cw-ar*sw);return {x:cx+(ar*cw+fw*sw)*t,y:AT.far,z:CAM.h+(sp+ur*cp)*t}; }                    // the camera's turn and place are those of this moment, not of the last picture, so uneven frames do not shake the nose
function aimGain(){ const v=VIEWS[G.view],m=2*Math.tan(v.fov*.0087266)/H*(AT.far+v.d)*Math.cos(v.pitch*.01745);return [m*AT.kx/(1-v.out*AT.kx),m*AT.kz/(1-v.rise*AT.kz)*(1-.0037*Math.abs(v.pitch))*.97]; }       // metres of ship to a pixel of thumb, with what the camera's own following takes back
const aimLim=s=>{const q=canyonAt(s),p=(W/2-Math.max(rimPx(),AT.edge*W/390))*aimGain()[0];return q.D>.5?Math.min(p,q.w-9):p;};                                                                               // as far aside as the picture and the walls allow: the wingtips stay 2.4 m off the edge of the floor
const aimTop=()=>CRUISE+(aimPx(G.hero.tx,CRUISE)[2]-rimPx())*aimGain()[1];                                                                 // how high the ship may be asked to go before the ring meets the top of the picture
function flyDrag(dx,dz){ const h=G.hero;if(ruled()){const c=canyonAt(TS()).c,m=aimLim(TS());h.thumb=1;h.tx=c+clamp(h.tx-c+dx,-m,m);h.ta=clamp(h.ta+dz,lowAt(h.x,TS()),Math.min(ceilAt(TS()),aimTop()));return;}h.tx=clamp(clamp(h.tx+dx,h.x-55,h.x+55),-XL,XL);h.ta=clamp(clamp(h.ta+dz,h.a-30,h.a+30),lowAt(h.x,TS()),ceilAt(TS())); }
// How far the ship goes for the thumb: metres to a pixel (of a 390-wide screen).  Slow drags are as fine as they ever were, to thread a gap; a fast one goes further, so that one stroke of the thumb crosses the canyon.
const THUMB={fine:.16,far:.27,from:260,to:800};                                                      // pixels a second at which it begins to reach further, and where it stops
function thumbMove(dt){ const h=G.hero,v=Math.hypot(h.pxX||0,h.pxY||0)/dt;h.pxV=(h.pxV||0)+(v-(h.pxV||0))*near1(dt,.03);
  if(ruled()){if(h.pxX||h.pxY){const g=aimGain(),u=W/390;flyDrag(h.pxX*u*g[0],h.pxY*u*g[1]);h.pxX=h.pxY=0;}else if(h.thumb)flyDrag(0,0);return;}
  if(h.pxX||h.pxY){const g=THUMB.fine+(THUMB.far-THUMB.fine)*smooth(THUMB.from,THUMB.to,h.pxV);flyDrag(h.pxX*g,h.pxY*g*.9);h.pxX=h.pxY=0;} }
function shipPose(){ const h=G.hero,m=SHIP;m.x=h.x;m.y=h.y;m.z=h.z;m.roll=h.roll;m.pitch=h.pitch+TRIM;m.yaw=h.yaw+TRIM*Math.sin(h.roll*.01745);return m; }     // one attitude for the picture, the guns and what touches rock
// Points on the craft, from its mesh (metres: right, ahead, up).  Parts: N nose, B body, E engines and tail, L and R wings.
const PTS=(()=>{const o=[['N',0,7,0],['N',.7,6.6,0],['N',-.7,6.6,0],['N',1.1,5,0],['N',-1.1,5,0],['B',0,3,-.42],['B',0,2.74,.95],['B',0,-1.9,-.5],['B',1.45,-1.9,-.59],['B',-1.45,-1.9,-.59],['B',1.6,-3,.87],['B',-1.6,-3,.87],
    ['E',0,-5.3,.15],['E',2,-4.8,.6],['E',-2,-4.8,.6],['E',2,-4.8,-.4],['E',-2,-4.8,-.4]];
  for(const [n,s] of [['L',-1],['R',1]])for(const p of [[2.85,3.2,.1],[3.0,-3.4,-.1],[3.97,1.1,.05],[4.0,-3.4,.05],[5.2,-.45,.1],[5.4,-3.8,.1],[6.05,-1.4,.11],[6.58,-2.3,.11],[6.58,-4.25,.11],[6.58,-3.3,.11]])o.push([n,s*p[0],p[1],p[2]]);
  return o;})();
function hullPoints(){ shipPose();const o=[];for(const p of PTS){ if(G.parts[p[0]]===2&&Math.abs(p[1])>3.5&&p[0]!=='E')continue;const w=E.meshAt(SHIP,p[1],p[2],p[3]);o.push([p[0],w[0],w[1],w[2],Math.abs(p[1])]);}return o; }
const onSlope=(x,s)=>{const q=canyonAt(s);return Math.abs(x-q.c)>q.w+(DEEP.on?-3:4)&&q.D>.3;};
function rockName(x,s){ const H=trkH(x,s);for(const k of STACKS)if(!k[5]&&k[7]!==undefined&&Math.abs(s-k[0])<k[2]+4&&Math.abs(x-k[7])<k[2]+4&&H>5)return 'a giant block';if(G.big&&H>1&&blockTop(x,s)>=H-.01)return onSlope(x,s)?'a boulder on the canyon wall':'a fallen block';
  const q=canyonAt(s),e=Math.abs(x-q.c)-q.w;return q.D>.15&&e>-8&&H>1.5?(H<17*q.D&&e<16?'the rubble slope':'the canyon wall'):H>1.6?'a fallen block':'the ground'; }
const PART={L:'LEFT WING',R:'RIGHT WING',H:'HULL',E:'ENGINES'},STATE=['REPAIRED','DAMAGED','LOST'];
function setPart(k,st,why){ G.parts[k]=st;G.partT[k]=G.t;G.dmg={head:PART[k]+' '+STATE[st],why,st,t:0};if(st){Snd.hurt();G.shake=Math.max(G.shake,.4);$('hurt').style.opacity=.8;G.red=.26;G.mult=1;} }
function mend(){ const P=G.parts,k=P.L>=P.R&&P.L?'L':P.R?'R':P.E?'E':null;if(k){setPart(k,0,'the capsule fixed it');return PART[k].toLowerCase()+' as good as new';}
  if(G.hull<G.hullMax){G.hull++;setPart('H',G.hull<G.hullMax?1:0,'hull '+G.hull+' of '+G.hullMax);if(P.H)G.dmg.head='HULL PATCHED';}return 'hull '+G.hull+' of '+G.hullMax; }
function grit(p,n,side){ const h=G.hero;if(G.t-h.spk<.03&&n<12)return;h.spk=G.t;flash(p[1],p[2],p[3],2.4,9,.16,2,1,.75,.4,2.2);                               // sparks off the metal, chips off the rock
  for(let i=0;i<n;i++){spark(p[1],p[2],p[3],R(-14,14)-side*R(2,16),R(-60,-8),R(-6,18),R(.3,.8),.12,1,R(.5,.85),.3,R(2,4));if(i%2)spark(p[1],p[2],p[3],R(-10,10)-side*6,R(-60,-20),R(0,12),R(.6,1.4),.35,.62,.6,.57,1);}
  if(n>=12)for(let i=0;i<3;i++)chunk(p[1]-side,p[2],p[3],R(-8,8)-side*6,R(10,50),R(0,6),R(.3,.8)); }
function hullHit(why,p,side){ const h=G.hero;if(h.invH>0)return;h.invH=.9;grit(p,14,side);if(G.over>0)return;G.hull--;Music.muffle(G.hull<=1);setPart('H',G.hull>0?1:2,why);
  if(G.hull<=0)crash('Hull gone: '+why+'.'); }
function engHit(why,p){ const h=G.hero;if(h.invE>0)return;h.invE=.9;grit(p,14,0);if(G.over>0)return;if(G.parts.E>=2){hullHit(why,p,0);return;}setPart('E',G.parts.E+1,why); }
function wingHit(k,why,deep,p){ const h=G.hero,sd=k==='L'?-1:1,iv='inv'+k;if(h[iv]>0){grit(p,3,sd);return;}
  h[iv]=.5;h.yk=sd*13;h.rk=sd*9;h.stun=.28;grit(p,deep?30:16,sd);if(G.over>0)return;                          // the struck side drags: the nose swings toward it
  if(G.parts[k]===2){hullHit(why,p,sd);return;}
  setPart(k,deep?2:G.parts[k]+1,why);if(G.parts[k]===2){const w=E.meshAt(SHIP,sd*4.6,-1.5,0);boom(w[0],w[1],w[2],.3);Snd.boom(false);for(let i=0;i<3;i++)chunk(w[0],w[1],w[2],sd*R(4,12),R(20,50),R(0,7),R(.6,1.2));} }
// The ship against the ground it is really over.  s: metres along the strip under the ship.
const LEAD=4.5;                                                         // metres (0.06 s) ahead that a wing feels rock coming, so it is shoved clear over four frames and never drawn inside
function contacts(s){ const h=G.hero,P=hullPoints();let nz=P[0][3],actual=false,lead=false,side=0,sx=0;
  for(const p of P){ const wing=p[0]==='L'||p[0]==='R',f=floorH(p[1],s+p[2]);let d=f-p[3],at=p[2];
    if(d>0)actual=true;else if(wing&&p[4]>3.5&&(d=floorH(p[1],s+p[2]+LEAD)-p[3])>0){lead=true;at+=LEAD;}else continue;
    const ss=s+at,gx=(floorH(p[1]+1.5,ss)-floorH(p[1]-1.5,ss))/3,gy=(floorH(p[1],ss+1.5)-floorH(p[1],ss-1.5))/3,g=Math.hypot(gx,gy),vn=(gx*clamp(h.vx,-VX,VX)+gy*SCROLL-h.va)/Math.hypot(gx,gy,1),nm=rockName(p[1],ss);      // vn: speed straight into the rock face, m/s
    if(wing&&g<1&&Math.abs(h.roll)<20){ hullHit('the belly scraped '+nm,p,0);h.va=Math.max(h.va,5);h.ta=h.sa=Math.max(h.ta,h.a+2.5);if(!h.alive)return; }      // wings level and low: it comes down on its belly
    else if(wing){ const sd=p[0]==='L'?-1:1;side+=sd;wingHit(p[0],(nm==='the ground'?'dug into ':'clipped ')+nm,p[4]<4.1&&vn>34&&Math.abs(h.roll)<60,p);if(!h.alive)return; }
    else { const top=Math.max(f,floorH(p[1],ss+2),floorH(p[1],ss+4));sx-=Math.sign(gx);
      if(p[0]!=='E'&&top>nz+.8&&vn>34){crash('You flew head-on into '+nm+'.');return;}
      if(g>1&&nm!=='the ground'){ if(p[0]==='E')engHit('the tail struck '+nm,p);else hullHit('scraped along '+nm,p,Math.sign(gx)); }
      else { hullHit('the belly scraped '+nm,p,0);h.va=Math.max(h.va,5);h.ta=h.sa=Math.max(h.ta,h.a+2.5); }
      if(!h.alive)return; } }
  if(!actual&&!lead)return;
  // find the smallest move that frees every point: away from the struck side first, then up, then both
  const Q=P.concat(hullPoints()),aw=side?-Math.sign(side):Math.sign(sx)||1;                      // the pose has just been kicked: clear both attitudes
  const free=(dx,dz)=>{for(const p of Q){ if(floorH(p[1]+dx,s+p[2])>p[3]+dz-.12)return false;if(p[4]>3.5&&floorH(p[1]+dx,s+p[2]+LEAD)>p[3]+dz-.12)return false; }return true;};
  let mx=0,mz=0,ok=false;
  for(let m=.1;m<=7.5&&!ok;m+=.2)for(const c of [[aw,0],[0,.55],[aw*.8,.45],[-aw*.7,0]]){ if(c[0]===0&&m*c[1]>3.6)continue;if(free(c[0]*m,c[1]*m)){mx=c[0]*m;mz=c[1]*m;ok=true;break;} }
  if(!ok){ if(actual)crash(G.parts.L&&G.parts.R&&GATES.some(g=>Math.abs(s-g.s)<g.len)?'Both wings hit. Roll onto your side to fit a narrow gap, or go round or over.':'The wing dug in and there was no way out.');return; }
  const k=actual?1:.3;h.x+=mx*k;h.a+=mz*k;h.z+=mz*k;
  if(mx){h.vx=Math.sign(mx)*Math.max(6,Math.abs(h.vx)*.3);h.tx=h.sx=h.x+Math.sign(mx)*3.5;}
  if(mz){h.va=Math.max(h.va,2.5);h.ta=h.sa=Math.max(h.ta,h.a+.8);} }
// Steady hands.  The ship does not follow the thumb itself but a smoothed copy of it: SLACK metres of play swallow a thumb's tremor whole (about 2 pixels), and what is left is eased.
// Every filter below is exact for any step, so the flight is the same at 30, 60 and 120 frames a second.
// The ship then follows like a heavy thing on a spring that never overshoots, and the spring stiffens when it has far to go: STIFF.rest rad/s while the thumb rests or creeps, STIFF.go once it is some metres away.
// It stays stiff for a moment after, so the last metres of a quick move are quick too.  So a tremor moves nothing and a move that is meant arrives in under half a second.
const STIFF={rest:6,go:17.5,from:.8,to:4,hold:.3,vx:100,up:75,down:-75},stiff=(q,e,dt)=>Math.max(q*Math.exp(-dt/STIFF.hold),smooth(STIFF.from,STIFF.to,Math.abs(e)));
const SLACK=.34,near1=(dt,tc)=>1-Math.exp(-dt/tc),play=(v,to,r)=>to>v+r?to-r:to<v-r?to+r:v;
// The ground under the ship's whole width at s: the lumps, and stones small enough to skim over.  Blocks and walls are left out: those you steer round.
const stone=(x,s)=>{const g=trkH(x,s);return relief(x,s)+(g<4?g:0);},lumps=(x,s)=>Math.max(stone(x,s),stone(x-3,s),stone(x+3,s),stone(x-6.2,s)-.5,stone(x+6.2,s)-.5);
// The crest line: what the ship clears by itself when it is low.  A ball RIDGE.r metres in radius rolled over the lumps ahead and behind, so the ship starts to rise a second and a half before a lump and
// is let down as slowly after it: at 72 m/s that is never more than 2.6 m/s2, too soft to see.  Each lump is looked up once and kept.
const FASTER=SCROLL/72,RIDGE={r:2000*FASTER**2,step:6,n:Math.round(20*FASTER),clear:3.5,lead:.36},LUMP=new Map();
function lumpAt(x,j){ const u=x/4,i=Math.floor(u),f=u-i,g=i=>{const k=(i+100)*8192+j+400;let v=LUMP.get(k);if(v===undefined){if(LUMP.size>9000)LUMP.clear();LUMP.set(k,v=lumps(i*4,j*RIDGE.step));}return v;};return g(i)*(1-f)+g(i+1)*f; }
function crest(x,s){ const c=Math.round(s/RIDGE.step);let m=-99;for(let j=c-RIDGE.n;j<=c+RIDGE.n;j++){const d=s-j*RIDGE.step;m=Math.max(m,lumpAt(x,j)-d*d/(2*RIDGE.r));}return m; }
function flyMove(dt,s){ const h=G.hero,P=G.parts,q=smooth(50,80,Math.abs(h.roll)),ctl=h.stun>0?.4:1;               // q: how much of the lift has gone sideways
  const ru=ruled();if(ru){const c=canyonAt(s).c,d=c-(h.cx==null?c:h.cx);h.cx=c;if(Math.abs(d)<2){h.x+=d;h.tx+=d;if(h.px!==undefined){h.px+=d;h.sx+=d;h.lx+=d;}}}                                      // carried along with the bends
  h.stun-=dt;h.invL-=dt;h.invR-=dt;h.invH-=dt;h.invE-=dt;h.tx=clamp(h.tx,-XL,XL);h.ta=clamp(h.ta,lowAt(h.x,s),ceilAt(s));
  if(h.px===undefined||Math.abs(h.x-h.px)>.5||Math.abs(h.a-h.pa)>.5){h.sx=h.lx=h.tx;h.sa=h.la=h.ta;h.vd=h.vx;h.ax=0;}                                    // put somewhere else (a test, a new run): nothing to smooth from
  const sa0=h.sa;h.lx=play(h.lx,h.tx,SLACK);h.la=play(h.la,h.ta,SLACK);h.qx=stiff(h.qx,h.lx-h.x,dt);h.sx+=(h.lx-h.sx)*near1(dt,.045-.037*h.qx);h.sa+=(h.la-h.sa)*near1(dt,.045-.037*h.qa);
  const rest=ru?15:STIFF.rest,wx=(rest+(STIFF.go-rest)*h.qx)*ctl;
  h.dn=(h.dn||0)*Math.exp(-dt/.6)+Math.max(0,sa0-h.sa);                                                      // metres the thumb has asked to go down in about the last half second: a dive that is meant
  const vm=(G.fast?1.25:1)*(ru?AT.vx:STIFF.vx)*(1-.4*q),vd=clamp((h.sx-h.x)*wx*(.5+.09*h.qx),-vm,vm),v0=h.vx;h.vx+=(vd-h.vx)*near1(dt,.5/wx);
  // low down it rides the crest line, and higher the more it banks, because a wing hangs down; a second finger down low makes it hop first, to have room for a wing under it.  A dive that is meant goes through
  h.dr=(h.dr||0)+((sa0-h.sa)/dt-(h.dr||0))*near1(dt,.15);const far=s+SCROLL*RIDGE.lead,top=crest(h.x+clamp(h.vx,-VX,VX)*.3,far)-baseAt(far),cz=top+(G.edge?9.1:RIDGE.clear+3.2*Math.min(1,Math.abs(h.vd)/VX)),u0=h.sa-cz,low=(1-smooth(-.6,.6,h.sa-top))*(1-smooth(CRUISE-2,CRUISE-.8,h.sa));
  const wasUp=ru?h.sa+h.dn>CRUISE+4||h.a>CRUISE+5.5&&h.air>9:h.air>9,high=wasUp||h.dl>0;h.md=high?low*smooth(2.2,5,h.dn):0;h.dl=Math.max((h.dl||0)-dt,h.dn>(high?3.6:9)||(h.dive&&h.dr>.3)?(wasUp?.9:.12):0);h.dive=low>.5&&h.dl>0;                  // (round 5: it began well up if the thumb did, half a second ago)  meant: the thumb asks quickly for a height among the tops of the lumps and below cruising, and it lasts as long as the thumb keeps going down, and .9 s more if it began well up; a stab of the thumb at cruising height is caught.  Dropping to cruising height is no dive
  const soft=G.edge?1-q:h.dive?0:(1-h.md)*(1-q),want=h.sa+(.5*(Math.sqrt(u0*u0+.5)-u0))*soft;if(ru)h.ride=(h.ride||0)+((G.edge?0:want-h.sa)-(h.ride||0))*near1(dt,.12);
  // the cushion, for what the crest line did not see coming: the lift pushes back when a lump would pass closer than about 2 m
  let up=-99;const zb=baseAt(s),z0=zb+h.a;for(let d=0;d<=63*FASTER;d+=9){const g=lumps(h.x+h.vx*d/SCROLL,s+d)+2.5-baseAt(s+d)-h.a;up=Math.max(up,g/(g>0?.28+d/SCROLL:Math.max(.1,d/SCROLL-.4)));}      // a lump well below does not slow a descent: that can be stopped in a third of a second
  h.cu=(h.cu||0)+(clamp(up,-75,16)-(h.cu||0))*near1(dt,.10);
  h.qa=stiff(h.qa,(want-h.a)*1.5,dt);const wz=rest+(STIFF.go-rest)*h.qa;
  let az=clamp((want-h.a)*wz*(.5+.09*h.qa),ru?-AT.up:STIFF.down,[ru?AT.up:STIFF.up,26,13][P.E]);
  const j0=Math.floor(s/6),x1=h.x+h.vx*.12,ahead=n=>{let m=-99;for(let j=0;j<=n;j++)m=Math.max(m,lumpAt(h.x,j0+j),lumpAt(x1,j0+j));return m;},under=ahead(Math.round(2*FASTER)),air=zb+h.a-under;h.air=h.air===undefined||Math.abs(air-h.air)>20?air:h.air+(air-h.air)*near1(dt,.06);
  az=Math.max(az,-(h.dive?4:2.5)-2.1*Math.max(0,zb+h.a-ahead(Math.round(5*FASTER))-.6-(G.edge?0:5.5*Math.abs(Math.sin(h.roll*.01745)))));                                                               // the nearer the ground the slower it can sink, so there is always time to pull up
if(h.cu>az)az+=(h.cu-az)*soft;
  h.va+=(az-h.va)*near1(dt,.5/wz)*(1-q)-1.62*q*dt;if(G.edge&&h.va<-5)h.va+=(-5-h.va)*near1(dt,.12);
  // on its side it sinks, but only down to the crest line: there the lower wingtip has the room that the belly has in level flight, and the ship rides the lumps from there
  if(G.edge)h.ed=1;else if(Math.abs(h.roll)<50)h.ed=0;const fl=top+RIDGE.clear+5.6*Math.abs(Math.sin(h.roll*.01745)),hold=h.ed?q*(h.a<fl+3?1:0):0;
  if(hold){const v=clamp((fl-h.a)*wz*(.5+.09*h.qa),STIFF.down,STIFF.up);if(h.va<v)h.va+=(v-h.va)*near1(dt,.5/wz)*hold;}
  if(q>.5){ if(h.va>0&&!(hold&&h.a<fl))h.va*=Math.exp(-dt/.2);h.ta=Math.min(h.ta,h.a);h.la=Math.min(h.la,h.a);h.sa=Math.min(h.sa,h.a); }
  h.x+=h.vx*dt;h.a+=h.va*dt;h.z=baseAt(s)+h.a;h.px=h.x;h.pa=h.a;
  // attitude: on edge while a second finger is down, otherwise banked by the ship's own smoothed motion, never by the thumb: 60 degrees at the hardest, and nothing for a drift of a metre a second
  h.vd+=(clamp(vd,-VX,VX)-h.vd)*near1(dt,ru?.10:.05);h.ax+=(clamp((h.vx-v0)/dt,-300,300)-h.ax)*near1(dt,ru?.10:.05);
  const bk=(1.05*h.vd+.15*h.ax)/VX,hang=Math.asin(clamp((h.air-(G.edge?1.5:2.3))/6.6,.2,1))*57.2958,r1=G.edge?90*G.edge:62*Math.tanh(bk-.04*Math.tanh(bk/.04)),rt=G.edge&&Math.abs(h.roll)>60?r1:clamp(r1,-hang,hang),w=9.7+4*h.qx,st=h.rr>0?P.R:P.L,lim=[380,130,80][st],off=h.roll-rt,j=h.rr+w*off,r0=h.rr;
  h.rr=clamp((h.rr-w*j*dt)*Math.exp(-w*dt),-lim,lim);h.roll+=((h.rr+r0)*.5+h.rk*9)*dt;h.rk*=Math.exp(-dt/.12);                                                      // a spring that never overshoots, solved exactly
  if(ru){const T=aimT(h.sx,h.sa);h.pitch+=(clamp(Math.atan2(T.z-h.z,AT.far)*57.2958,-9,24)*(1-.7*q)-h.pitch)*near1(dt,.07);h.yaw+=(clamp(Math.atan2(T.x-h.x,AT.far)*57.2958,-30,30)+h.yk-h.yaw)*near1(dt,.06);h.yk*=Math.exp(-dt/.3);}
  else{h.pitch+=(clamp(h.va*.9*h.va*h.va/(h.va*h.va+64),-20,20)*(1-.7*q)-h.pitch)*near1(dt,.14);h.yaw+=(clamp(h.vx*.4,-15,15)+h.yk-h.yaw)*near1(dt,.10);h.yk*=Math.exp(-dt/.3);}
  h.bank=clamp(h.roll,-60,60);h.vy=0;h.y=0; }
// What the eye needs to know about the ground: the gap under the belly, and whether the ship will touch it within about a second as it is going now
const BELLY=.6;
function groundSense(dt,s){ const h=G.hero,gap=h.z-BELLY-floorH(h.x,s);h.gap=gap;h.gs=h.gs===undefined||Math.abs(gap-h.gs)>25?gap:h.gs+(gap-h.gs)*near1(dt,.12);
  const u=4,gr=h.gr||(h.gr=[0,0]);gr[0]+=(clamp((relief(h.x+u,s)-relief(h.x-u,s))/(2*u)*.7,-.35,.35)-gr[0])*near1(dt,.22);gr[1]+=(clamp((relief(h.x,s+u)-relief(h.x,s-u))/(2*u)*.7,-.35,.35)-gr[1])*near1(dt,.22);         // the lie of the ground, eased, for the mark
  let hit=9;const meant=h.dive||h.md>.4||Math.abs(h.roll)>50;if(meant&&h.va<-.5)for(let t=.1;t<=1.1;t+=.1){const f=lumps(h.x+h.vx*t,s+SCROLL*t);if(h.z-baseAt(s)+baseAt(s+SCROLL*t)+h.va*t-BELLY<f){hit=t;break;}}
  h.hit=hit;h.pull=hit<=1?.45:Math.max(0,(h.pull||0)-dt);if(h.pull>0&&!h.pulled&&h.alive){h.pulled=true;Snd.warn();}if(!h.pull)h.pulled=false;
  dust(dt,s); }
// At cruising height the three jets drag it out behind in a trail; close to the ground it goes out all round, and thick.
// Dust, as landers raise it: no air, so no clouds.  The exhaust drives it out along the ground in a thin fast sheet that leaves at 1 to 3 degrees and is left behind.  Its own dice, so it never changes a seeded run.
let duN=0;const dice=k=>hsh(duN*7+k,91);
function dust(dt,s){ const h=G.hero,D=G.du,low=E.quality&&E.quality.level==='low'?.5:1,wide=1-smooth(1.5,4,h.gap),k=h.alive?(.42*smooth(0,1,(9.5-h.gap)/4)+.58*smooth(0,1,(5-h.gap)/3.5))*(1-.6*smooth(50,80,Math.abs(h.roll)))*(trkH(h.x,s)>1.5?.3:1):0;h.dust=k;
  for(let i=D.length-1;i>=0;i--){ const d=D[i];d.t+=dt;if(d.t>d.life){D[i]=D[D.length-1];D.pop();continue;}d.x+=d.vx*dt;d.s+=d.vs*dt;d.h+=d.up*dt; }
  h.duA=(h.duA||0)+dt*k*190*(1+CARRY/72)*low;while(h.duA>=1){ h.duA--;duN++;if(D.length>=300)continue;const tr=!ruled()&&dice(9)>=wide,a=tr?-1.5708+(dice(1)-.5)*.5:dice(1)*6.2832,sd=dice(10)<.5?-1.9:1.9,v=(24+34*dice(2))*(.45+.55*k),r=1+2.2*dice(3),u=dice(6)*dt;                  // u: spread over the frame, so slow frames leave no gaps
    D.push({tr,x:h.x+(tr?sd+(dice(3)-.5)*1.4:Math.cos(a)*r)-h.vx*u,s:s-1.5+Math.sin(a)*r-SCROLL*u,vx:Math.cos(a)*v,vs:Math.sin(a)*v+SCROLL*.22,h:.15,up:v*(.017+.035*dice(4)),t:u,life:.55+.75*dice(5),st:dice(7)<.45,k:k*(.6+.4*dice(8))}); } }
function drawGround(){ const h=G.hero,s=TS();
  // each grain sheet is one thin straight ray lying on the ground, along the way it flies: no puffs, because nothing holds dust up where there is no air
  for(const d of G.du){ const y=d.s-s;if(y<CAM.y+3)continue;const f=d.t/d.life,z=floorH(d.x,d.s)+d.h,al=d.k*Math.min(1,d.t*14)*(1-f)*(.30+.70*litAt(d.x,d.s)),near=smooth(3,14,y-CAM.y),l=(d.st?.05:.11)*(.6+.8*f)*(1+CARRY/72);
    if(d.tr)E.rib(d.x-d.vx*.10,y-5-9*f,z+.05,d.x,y,z+.1,(d.st?.16:.42)+.5*f,0,1.05,.98,.88,(d.st?.46:.34)*al*near);
    else{const c=ruled()?.62:1;E.rib(d.x-d.vx*l,y-(d.vs-SCROLL*G.spd)*l*.5,z,d.x,y,z+.05,((d.st?.12:.30)+.25*f)*(c<1?.6:1),0,1.02*c,.96*c,.86*c,(d.st?.44:.26)*al*near*(c<1?.6:1));} }
  // streaks: grains lying in the sun, low over the ground to both sides, seen as lines because of the speed.  Longer the faster it goes; none in front of the ship, strongest toward the picture's edges
  if(VIEWS[G.view]&&VIEWS[G.view].n&&!RV.draw){ const v=SCROLL*G.spd,len=.11*v*clamp(v/72-.6,0,1.2),low=E.quality&&E.quality.level==='low'?2:1,st=5*low,S0=s+CAM.y;if(len>1)for(let j=Math.ceil((S0+5)/st);j*st<S0+95;j++){const S=j*st+3*hsh(j,5),y=S-s,sd=hsh(j,17)<.5?-1:1,u=y-CAM.y,x=CAM.x+Math.sin(CAM.yaw*.01745)*u+sd*(6+.34*u+16*hsh(j,29));if(Math.abs(x-h.x)<11)continue;const z=floorH(x,S)+.25+1.6*hsh(j,43)**2;
    E.rib(x,y-len,z,x,y,z,.035+.0014*u,0,.66,.64,.60,.34*smooth(5,16,u)*(1-smooth(60,95,u))*(.25+.75*litAt(x,S))); } } }
// The mark straight below the ship: four arcs lying on the ground that close in and go from cool to amber to red.  Drawn with the instruments, so dust and glare cannot wash its colour out.
function groundMark(x,k){ const h=G.hero;if(!h.alive||h.gs===undefined||h.gs>19)return;const s=TS(),g=Math.max(0,h.gs),R0=2.3+2.7*smooth(2,15,g),c=gapCol(g).map(v=>Math.round(255*Math.pow(v,.6))).join(),[gx,gy]=h.gr||[0,0],zc=h.z-BELLY-h.gs+.2,sy=E.project(h.x,0,h.z-BELLY)[1]+2*k,lw=(g<1.3?3.4:g<2.5?2.8:1.8)*k;                                   // a flat ring laid on the slope under the ship; it never crosses the ship itself
  const P=(a,r)=>{const u=Math.cos(a)*r,v=Math.sin(a)*r-.6;return E.project(h.x+u,v,zc+gx*u+gy*(v+.6));};
  x.save();x.beginPath();x.rect(0,sy,W,H-sy);x.clip();x.globalAlpha=(1-smooth(12,19,g))*(1-.5*smooth(2.4,3.4,g));x.shadowColor='transparent';x.lineCap='round';x.lineJoin='round';x.beginPath();
  for(let q=0;q<4;q++){ const a0=(q+.17)*1.5708;for(let i=0;i<=6;i++){const p=P(a0+i*.11*1.5708,R0);if(p[2]<3){x.restore();return;}i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);}}const m=P(0,0);x.moveTo(m[0]-1*k,m[1]);x.lineTo(m[0]+1*k,m[1]);
  x.strokeStyle='rgba(0,0,0,.38)';x.lineWidth=lw+1.6*k;x.stroke();x.strokeStyle=h.pull>0&&((G.t*7)|0)%2===0?'#fff':'rgb('+c+')';x.lineWidth=lw;x.stroke();x.restore(); }
const gapCol=g=>{const a=smooth(1.0,1.6,g),b=smooth(2.2,2.8,g),r=[1,.05,.03],m=[1,.50,.02],c=[.22,.70,1];return [0,1,2].map(i=>r[i]+(m[i]-r[i])*a+(c[i]-m[i])*b);};
function updateFly(dt){ const h=G.hero;G.t+=dt;if(!h.alive)G.spd*=Math.exp(-dt*5);G.scroll+=SCROLL*G.spd*dt;const s=TS();                         // after a crash the camera coasts to a stop, short of the rock
  if(h.alive){ thumbMove(dt);if(G.auto)botFly(dt);
    const n=Math.max(1,Math.ceil(SCROLL*dt/.6));for(let i=1;i<=n&&h.alive;i++){const si=s-SCROLL*dt*(1-i/n);flyMove(dt/n,si);contacts(si);}               // steps of 0.6 m at most
    if(h.alive){ shipPose();groundSense(dt,s);flyGuns(dt);flyRocks();vents(dt);
      cue(s>GATES[1].s-290&&s<LEVEL-200?'fight':canyonAt(s).D>.4?'canyon':'open');
      for(const g of GATES){ const d=g.s-g.len/2-s;
        if(!g.said&&d<290*SCROLL/72){g.said=1;G.hint={g,t:0};Snd.warn();}
        if(g.said&&!g.done&&s>g.s){g.done=1;if(Math.abs(h.x-g.x)<6&&h.a<g.h-5&&Math.abs(h.roll)>55){G.score+=1000;pop(h.x,h.y,h.z+5,'THREADED +1000',true);Snd.pick();}} } } }
  G.shake=Math.max(0,G.shake-dt);G.shFl=Math.max(0,G.shFl-dt);G.over=Math.max(0,G.over-dt);if(G.labT>0)G.labT-=dt;if(G.dmg&&(G.dmg.t+=dt)>3.2)G.dmg=null;if(G.hint)G.hint.t+=dt;
  if(G.hint&&s>G.hint.g.s+G.hint.g.len/2)G.hint=null;
  patchWork();flyFoes(dt);flyBolts(dt);
  for(let i=G.pk.length-1;i>=0;i--){ const p=G.pk[i];p.t+=dt;p.y-=30*dt;if(p.y<-30){G.pk.splice(i,1);continue;}
    const dx=h.x-p.x,dy=h.y-p.y,dz=h.z-p.z,d=Math.hypot(dx,dy,dz);if(h.alive&&d<16){p.x+=dx*dt*3;p.z+=dz*dt*3;}if(h.alive&&d<6){G.pk.splice(i,1);applyCap(p.k);} }
  effects(dt);notes(dt,s);
  if(G.t>.3&&G.t<2)tell('earth','That is Earth, 384,400 km away. From Mare Smythii it sits on the horizon.',true);
  if(G.t>22)tell('edge','On the Moon only thrust holds you up. On your side it cannot, so you sink: slowly, at one-sixth of Earth gravity.',true);
  if(h.alive&&!G.endT&&s>LEVEL){G.endT=G.t+.6;Music.stop(2.5);}
  if(G.endT&&G.t>=G.endT){G.endT=0;finish(h.alive);} }
// each wing carries its own gun; the bolts go where the nose points
function heading(){ const h=G.hero,y=h.yaw*.01745,p=h.pitch*.01745;return [Math.sin(y)*Math.cos(p),Math.cos(y)*Math.cos(p),Math.sin(p)]; }
// The targeting computer.  It watches a zone ahead of the nose, AIM degrees wide.  The scout nearest the middle of it is taken: the brackets close (AIM.get seconds), a tone sounds, and from then on each gun is laid on where that scout will be
// when the bolt arrives.  Bolts fly dead straight; only the guns turn.  The lock outlives the zone by AIM.hold seconds and then passes on.  With nothing locked the guns point where the nose points, and there is no help at all.
const AIM={edge:.15,nose:.5,wide:38,az:SCROLL===72?12:6,lo:SCROLL===72?-8:-5.5,hi:SCROLL===72?16:5.5,near:14,far:450,get:.2,slow:.35,hold:.5,rock:250};                       // nose: how much of the nose's swing the zone follows.  wide: but never more than this many metres to a side, so that far off you must still line up.  Degrees to each side, below and above.  near, far: metres.  get, slow: seconds to lock in the middle, and what is added at the edge.  hold: seconds.  rock: metres
const aimLine=()=>{const h=G.hero,T=aimT();return [Math.atan2(T.x-h.x,AT.far)*57.2958,Math.atan2(T.z-h.z,Math.hypot(T.x-h.x,AT.far))*57.2958];};
const inPic=(dx,y,dz)=>{const h=G.hero;if(ruled()){const l=aimLine();return [Math.atan2(dx,y)*57.2958-l[0],Math.atan2(dz,Math.hypot(dx,y))*57.2958-l[1]];}return [Math.atan2(dx,y)*57.2958-h.yaw*AIM.nose,Math.atan2(dz,Math.hypot(dx,y))*57.2958-h.pitch*AIM.nose];};      // degrees right of the nose and above it
const lockRing=(a,b)=>Math.hypot(a/AIM.az,(b-(AIM.hi+AIM.lo)/2)/((AIM.hi-AIM.lo)/2));                                   // 0 in the middle of the zone, 1 at its edge: an oval
function inSight(e){ if(e.losT>G.t-.07&&e.losT<=G.t)return e.los;const h=G.hero,s=TS(),dy=e.s-s,n=Math.ceil(Math.abs(dy)/11);e.losT=G.t;e.los=true;for(let i=1;i<n;i++){const u=i/n;if(floorH(h.x+(e.x-h.x)*u,s+dy*u)>h.z+(e.z-h.z)*u){e.los=false;break;}}return e.los; }      // rock in between hides it
function aimLock(dt){ const h=G.hero,s=TS();if(!G.lk||G.lk.t>G.t)G.lk={e:null,c:0,out:0,on:false,rock:null,rt:0};const L=G.lk;L.t=G.t;if(!FOE3.help){L.e=L.rock=null;L.on=false;return;}
  const fits=e=>{const dx=e.x-h.x,y=e.s-s,dz=e.z-h.z;if(e.hp<=0||y<AIM.near||Math.hypot(dx,y,dz)>AIM.far)return 9;const [a,b]=inPic(dx,y,dz);const q=Math.max(lockRing(a,b),Math.abs(a)*.01745*y/AIM.wide);return q<=1&&inSight(e)?q:9;};
  if(L.e){ const in_=fits(L.e)<9;L.out=in_?0:L.out+dt;if(L.e.hp<=0||!G.fo.includes(L.e)||L.e.s-s<AIM.near||!L.on&&!in_||L.out>AIM.hold){L.e=null;L.on=false;} }
  if(!L.e){ let w=9;for(const e of G.fo){const q=fits(e);if(q<w){w=q;L.e=e;}}L.c=L.out=0; }
  if(L.e&&!L.on&&(L.c+=dt/(ruled()?.15+AIM.edge*Math.min(1,fits(L.e))**2:AIM.get+AIM.slow*Math.min(1,fits(L.e))**2))>=1){L.on=true;L.c=0;Snd.track();}else if(L.on)L.c+=dt;
  // guns on lock: with no scout held, the nearest standing block that the ship itself is going to meet
  if(L.on||G.guns!=='lock'){L.rock=null;L.rt=0;return;}if((L.rt-=dt)>0&&L.rock)return;L.rt=.1;const was=L.rock;L.rock=null;let bd=AIM.rock;
  for(const k of STACKS){ const r=k[2]+2;if(k[5]||k[7]===undefined||k[0]<s+4||k[0]-r-s>bd||Math.abs(k[7]-h.x)>r+30)continue;                                       // its real shape, felt along the ship's own path and as wide as the ship
    for(let y=Math.max(8,k[0]-r-s);y<Math.min(bd,k[0]+r-s);y+=3){ const q=y/SCROLL,X=h.x+h.vx*Math.min(q,.6),Z=h.z+h.va*Math.min(q,.5)+baseAt(s+y)-baseAt(s);let m=-99,mx=X;for(const o of [0,-3.5,3.5,-7,7]){if(Math.abs(X+o-k[7])>r)continue;const f=floorH(X+o,s+y);if(f>m+.5){m=f;mx=X+o;}}
      if(m>Z-3){bd=y;L.rock={k,x:mx,s:s+y+1,z:Math.min(h.z,m-2)};break;} } }
  if(L.rock&&!was)Snd.track(); }
// where the guns are laid: the spot, seen from the ship as it flies, that the target will have reached when a bolt from here does.  The scout's own pull counts for the first four tenths of a second
function aimSpot(){ const L=G.lk,h=G.hero;if(!L)return null;if(L.rock&&!L.on)return [L.rock.x,L.rock.s-TS(),L.rock.z];if(!L.on)return null;const e=L.e,y=e.s-TS();let T=y/420,P;
  for(let i=0;i<4;i++){const a=.5*Math.min(T,.4)*Math.min(T,.4);P=[e.x+e.v[0]*T+e.a[0]*a,y+(e.v[1]+(e.abs?0:CARRY)-SCROLL*G.spd)*T+e.a[1]*a,e.z+e.v[2]*T+e.a[2]*a];T=Math.hypot(P[0]-h.x,P[1]-3,P[2]-h.z)/420;}return P; }
function flyGuns(dt){ aimLock(dt);const h=G.hero,f0=heading(),spot=aimSpot(),far=!spot&&ruled()?(T=>[T.x,T.y,T.z])(aimT()):null,d=G.pow>=2?2:1,fire=(lx,ly,a)=>{const w=E.meshAt(SHIP,lx,ly,0),c=Math.cos(a||0),n=Math.sin(a||0),f=spot||far?v3.unit(v3.sub(spot||far,w)):f0;G.sh.push({x:w[0],y:w[1],z:w[2],x0:w[0],y0:w[1],z0:w[2],ux:f[0]*c+f[1]*n,uy:f[1]*c-f[0]*n,uz:f[2],d,r:0,far:spot?AIM.far+20:far?330:230});G.fired++;flash(w[0],w[1]+.3,w[2],1.5+.4*d,0,.05,2,.45,.85,1,2.2);};
  h.fireL-=dt;h.fireR-=dt;h.fire-=dt;if(!G.firing&&!G.auto||G.guns==='lock'&&!spot)return;const T=G.rapid?.075:.12;let any=false;
  for(const [k,sd] of [['L',-1],['R',1]])if(G.parts[k]<2&&h['fire'+k]<=0){h['fire'+k]=T*(G.parts[k]?2:1);fire(sd*2.75,3.4);if(G.pow>=4)fire(sd*2.75,3.4,sd*.12);any=true;}      // a damaged wing's gun: half rate. A lost wing's: silent
  if(G.pow>=3&&h.fire<=0){h.fire=T;fire(0,7);any=true;}
  if(any)Snd.shot(); }
// A hit is always seen and heard: sparks off the metal, a flash of its brackets, a tick.  A near miss is a cold streak beside it and a tick mark on the side it went by.
function foeHit(e,b){ e.hp-=b.d*FOE3.bolt;e.flash=e.tail?.13:.07;if(e.tail){const k=rnd()<.5?-1:1;e.rr+=k*9;if(e.ov!=null)e.ov+=k*7;}e.hitT=G.t;G.landed++;Snd.tick(e.hp/(e.hp0||FOE3.hp));flash(b.x,b.y,b.z,3.6,5,.11,2,1,.8,.5,2.9);for(let q=0;q<4;q++)spark(b.x,b.y,b.z,R(-24,24),e.v[1]-SCROLL+R(-34,14),R(-8,24),R(.25,.6),.14,1,.75,.4,2.8);
  if(!e.hurt&&e.hp<=(e.hp0||FOE3.hp)*.5){e.hurt=1;flash(e.x,e.s-TS(),e.z,7,12,.25,1,1,.5,.18,.9);} }
function foeMiss(e,b){ if(G.t-(e.missT||-9)<.12)return;e.missT=G.t;e.missA=Math.atan2(b.at[2]-e.z,b.at[0]-e.x);const p=b.at;for(let q=0;q<2;q++)spark(p[0],p[1],p[2],b.ux*60+R(-5,5),b.uy*60,b.uz*60+R(-5,5),.16,.16,.45,.85,1,2.4);flash(p[0],p[1],p[2],1.6,3,.1,1,.4,.8,1,.9); }
function flyBolts(dt){ const s0=TS();for(let i=G.sh.length-1;i>=0;i--){ const b=G.sh[i];let left=420*dt,gone=false;
    while(left>0&&!gone){ const m=Math.min(left,1.5);left-=m;b.x+=b.ux*m;b.y+=b.uy*m;b.z+=b.uz*m;b.r+=m;if(b.dz!==undefined)b.z=topZ(b.y)+b.dz;             // seen from above a bolt keeps to the surface the ship flies on
      for(let j=G.fo.length-1;j>=0&&!gone;j--){ const e=G.fo[j];if(e.hp<=0)continue;const dx=b.x-e.x,dy=b.y-e.s+s0,dz=b.z-e.z,q=Math.hypot(dx,dy,dz);
        if(q<FOE3.r*(b.far===330?.55:1)){gone=true;foeHit(e,b);}
        else if(q<16&&(b.e!==e||q<b.q)){b.e=e;b.q=q;b.at=[b.x,b.y,b.z];}else if(b.e===e&&q>b.q+1){foeMiss(e,b);b.e=1;} }                                     // going away again: it missed, by b.q metres
      if(gone)break;if(G.top&&topStrike(b)){gone=true;break;}if(b.r>b.far)gone=true;else if(floorH(b.x,s0+b.y)>b.z){ gone=true;if(trkH(b.x,s0+b.y)>1.5){rockHit(b.x,b.y,b.d,b.z);if(STACKS.some(k=>Math.abs(s0+b.y-k[0])<k[2]+3&&Math.abs(b.x-k[7])<k[2]+3)){G.landed++;Snd.hit();}}else{flash(b.x,b.y,b.z+.3,1.5,6,.14,1,.7,.85,1,.9);spark(b.x,b.y,b.z+.4,R(-5,5),R(-40,-10),R(3,9),R(.5,1),.35,.62,.6,.57,1);} }
      else for(let j=G.ch.length-1;j>=0;j--){ const c=G.ch[j];if(c.rest||c.size<1.2||Math.hypot(c.x-b.x,c.y-b.y,c.z-b.z)>c.size*.5+1)continue;gone=true;c.fl=.06;G.landed++;if(--c.hp<0||c.size<2.4){shatter(c,j);G.score+=20;}else{c.vy+=7;c.vz+=1.5;}break; } }
    if(gone)G.sh.splice(i,1); } }
function flyRocks(){ const h=G.hero;let P=null;for(let j=G.ch.length-1;j>=0;j--){ const c=G.ch[j];if(c.rest||c.size<1.3||c.t<.12||Math.hypot(c.x-h.x,c.y-h.y,c.z-h.z)>9+c.size)continue;P=P||hullPoints();
    const p=P.find(p=>Math.hypot(p[1]-c.x,p[2]-c.y,p[3]-c.z)<c.size*.45);if(!p)continue;const big=c.size>3.4;shatter(c,j);
    if(p[0]==='L'||p[0]==='R')wingHit(p[0],'hit by flying rock',big,p);else if(p[0]==='E')engHit('hit by flying rock',p);else hullHit('hit by flying rock',p,0);if(!h.alive)return; } }
// a broken wing spits sparks and vents gas, so you see it on the craft too
function vents(dt){ const h=G.hero;h.vent-=dt;if(h.vent>0)return;h.vent=.03;
  for(const [k,sd] of [['L',-1],['R',1]]){ const st=G.parts[k];if(!st)continue;const w=st===2?E.meshAt(SHIP,sd*3.6,-1.6,0):E.meshAt(SHIP,sd*5.4,-2.6,.15);
    for(let i=0;i<st;i++)spark(w[0],w[1],w[2],sd*R(0,5)+R(-3,3),R(-34,-14),R(-2,5),R(.25,.6),.10,1,R(.45,.8),.25,R(1.6,3.4));
    if(rnd()<.5)flash(w[0],w[1],w[2],R(1,2.4)*st,1,.07,1,1,.5,.18,R(.5,1.6));
    spark(w[0],w[1],w[2],sd*R(1,4),R(-46,-26),R(-1,2),.35,.5,.55,.62,.7,.28); }
  if(G.parts.E&&rnd()<.4){const w=E.meshAt(SHIP,1.46,-5,.1);spark(w[0],w[1],w[2],R(-6,6),R(-40,-10),R(-3,8),.5,.1,1,.6,.25,3);} }
// The autopilot in the deep canyon: it holds a line beside the middle of the floor and bends with it, the nearest line to the one it is on that is clear for 170 m
function deepPilot(s,dt){ const h=G.hero,lvl=baseAt(s)+10;G.edge=0;h.ta=22+7*Math.sin(G.t*.7);const q=canyonAt(s+31),bad=o=>{for(let y=0;y<=170;y+=6){const c=canyonAt(s+y);if(c.D>.05&&Math.abs(o)>c.w-9)return true;for(const d of [-11,-5.5,0,5.5,11])if(floorH(c.c+o+d,s+y)>lvl)return true;}return false;};
  const o0=s<30?0:h.ln||0,want=clamp(o0+16*Math.cos(G.t*.8)*dt,-26,26);let o=want;if(bad(want)){o=null;for(let k=.75;k<60&&o===null;k+=.75){if(!bad(want-k))o=want-k;else if(!bad(want+k))o=want+k;}if(o===null)o=0;}
  h.ln=o0+clamp(o-o0,-30*dt,30*dt);h.tx=clamp(q.c+h.ln,h.x-24,h.x+24); }
// the autopilot for tests and film: open lane at its height, on its side through the gates
function botFly(dt){ const h=G.hero,s=TS();let g=null;for(const q of GATES)if(s>q.s-(DEEP.on?150*SCROLL/72:300)&&s<q.s+q.len/2+7)g=q;
  if(DEEP.on&&!g)return deepPilot(s,dt);
  if(g){ h.tx+=clamp(clamp(g.x-h.tx,-45*dt,45*dt),-9,9);if(!G.edge)h.ta=22;G.edge=s>g.s-g.len/2-70*SCROLL/72?g.side:0;return; }
  G.edge=0;h.ta=24+7*Math.sin(G.t*.7);const tg=h.alive&&!G.fo.some(e=>e.warn)&&G.fo.find(e=>e.st==='jink'&&(G.hunt==null||G.hunt===e.slot));if(tg)h.ta=clamp(tg.z-baseAt(s)-h.va*.0157*(tg.s-s)*.6,12,60);const lvl=baseAt(s)+10,bad=x=>{for(let y=0;y<=210;y+=6)for(const o of [-12,-6,0,6,12])if(floorH(x+o,s+y)>lvl)return true;return false;};
  const w=G.fo.find(e=>e.warn),bk=w&&!G.steady?(w.bk||(w.bk=(q=>{const a=bad(h.x-30),b=bad(h.x+30);return a!==b?(a?1:-1):h.x>q?-1:1;})(canyonAt(s+40).c))):0,c=clamp(h.tx+(bk?bk*44*dt:tg?clamp(tg.x+tg.v[0]*.25-h.vx*.007*(tg.s-s)-h.tx,-30*dt,30*dt):16*Math.cos(G.t*.8)*dt),-XL,XL);let best=c;if(bad(c)){best=null;for(let o=.5;o<70&&best===null;o+=.75){if(c-o>-XL&&!bad(c-o))best=c-o;else if(c+o<XL&&!bad(c+o))best=c+o;}if(best===null)best=canyonAt(s+70).c;}
  h.tx+=clamp(best-h.tx,-26*dt,26*dt); }
// ------------------------------------------------------------------ enemy flights of the chase view
// Scouts are solid craft that really fly.  x across, s along the strip, z up; v is the velocity over the ground, u the way the craft's back points.
// The brain (foeBrain) only asks for a pull and a speed.  The craft must first roll its back toward the pull, at a limited rate, and only then does the
// path bend; the nose follows the path.  So bank, belly and inversion come from the flying and nothing is posed.
// Bank is what 1 g of lift would need: tan(bank) = sideways pull / (9.8 + upward pull).  Moves and sizes: ../reference/air-combat.md
const FOE3={vmin:100,vmax:120,vdive:138,g6:59,roll:4.2,rollA:26,r:5.4,hp:10,bolt:.6,vgun:70,side:40,close:165,gap:170,high:68,jinkUp:20,short:735,front:430,weave:5.8,lag:.35,gun:300,help:1,mesh:'scout',col:[1,.50,.10]};             // m/s, m/s, 6 g in m/s2, 240 degrees/s, rad/s2, hit sphere m, hit points, what one bolt takes off, how old the picture is that it aims at (s), round speed m/s
// The timetable.  s: metres along where a flight appears; by: past here it is not sent at all.  It also waits until the flight before has broken off, so two never attack together.
//   buzz  two, head-on: guns, then up and out over the rim before you can turn    low  two, down the canyon close to the floor, crossing over each other
//   drop  three from above the rim: a split-S onto you                            pass three head-on, an Immelmann behind you, then gun runs one at a time
//   rear  two that come over the rim behind you and dive: gun runs again
// 'pass' and 'rear' need room to break, so they are kept to the long stretches after the second gap.  Each gap has a quiet beat before it.
const ENC_TODAY=[{s:200,by:260,kind:'buzz'},{s:1150,by:1300,kind:'low'},{s:1530,by:1620,kind:'drop'},{s:2690,by:2800,kind:'pass'},{s:4390,by:4760,kind:'rear'}];
// The deep canyon's own timetable, fitted to DEEP.runs: buzz over the plain before the mouth; low between the first gap and the first squeeze; drop in the second wide stretch; pass meets you after the second gap and makes its
// gun runs in the wide stretch after the next squeeze; rear has the last stretch to itself.  Its walls are twice as high, so what goes over the rim goes higher (RIM), and the half loops are tighter, so that they are back sooner.
const ENC_DEEP=SCROLL===72?[{s:200,by:260,kind:'buzz'},{s:1100,by:1200,kind:'low'},{s:1400,by:1560,kind:'drop'},{s:2665,by:2760,kind:'pass'},{s:4450,by:4800,kind:'rear'}]:[
  // Round 5.  tail: n scouts that come from behind, pull ahead and hold there to be shot at (tailStep); head: two that pass head-on, announced.  Only in wide stretches, and none in the 3 s before a gap
  {s:40,by:300,kind:'tail',n:4},{s:640,by:700,kind:'tail',n:3},{s:1215,by:1400,kind:'tail',n:3},{s:1650,by:1900,kind:'tail',n:4},{s:2060,by:2120,kind:'tail',n:3},{s:2775,by:2900,kind:'tail',n:4},{s:3215,by:3500,kind:'tail',n:4},
  {s:3720,by:3740,kind:'tail',n:3},{s:4000,by:4300,kind:'head',n:2},{s:4400,by:4520,kind:'tail',n:4},{s:4740,by:5150,kind:'tail',n:3},{s:5375,by:5650,kind:'tail',n:4},{s:6055,by:6195,kind:'tail',n:3},{s:6450,by:6700,kind:'tail',n:4},{s:6800,by:7000,kind:'head',n:2},{s:7080,by:7110,kind:'tail',n:3}],ENC=[];
const setEnc=()=>{ENC.length=0;ENC.push(...(DEEP.on?ENC_DEEP:ENC_TODAY));},RIM=()=>DEEP.on?180:112;              // RIM: metres over the floor at which nothing stands beside a scout any more
const FLIGHTS={buzz:[1,2],low:[1,2],drop:[0,1,2],pass:[0,1,2],rear:[1,2]},DONE={leave:1,away:1,up:1,brk:1};                                        // the places in the formation each kind fills; the moves in which a scout is only going home
const v3={dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len:a=>Math.hypot(a[0],a[1],a[2]),
  unit:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}};
function foeFlight(kind,n){ if(kind==='tail'||kind==='head')return tailFlight(kind,n||(kind==='tail'?4:2));const s=TS(),SL=FLIGHTS[kind];G.enc=(G.enc||0)+1;
  const q0=canyonAt(s+300),ln=G.hero.x>q0.c?-1:1;                                       // they come down the side of the canyon you are not on: turn toward them
  SL.forEach((i,j)=>{ const e={kind,slot:i,ln,fl:G.enc,side:i===1?-1:1,st:kind==='drop'?'wait':kind==='rear'?'dive':'in',t:0,T:0,hp:FOE3.hp,flash:0,rr:0,a:[0,0,0],shots:0,gun:0,sun:1,X:null,plan:0,vt:100,ph:i*2.1},put=(ds,x,z,v)=>{e.s=s+ds;const q=canyonAt(e.s+(kind==='drop'?130:0));e.x=q.c+x;e.z=relief(q.c,e.s)+z;e.v=[0,v,0];e.vt=Math.abs(v);};
    if(kind==='pass')put(555+j*88,ln*38,60+i*3,-110);
    else if(kind==='buzz')put(640+j*(FOE3.gap+30),ln*38,60+j*4,-110);
    else if(kind==='low')put((DEEP.on?620:760)+j*(DEEP.on?130:FOE3.gap),ln*34,20+j*5,-108);
    else if(kind==='rear')put(-215-j*62,[0,-22,22][i],(DEEP.on?192:150)+j*12,118);
    else put(i===2?FOE3.short:(DEEP.on?605:640)+j*(DEEP.on?85:FOE3.gap*.8),[0,-20,20][i],290+j*4,i===2?-85:85);
    e.dir=kind==='drop'&&i===2?1:-1;                                                       // dir: which way along the canyon a split-S brings it out.  The third of the drop comes the other way, misjudges it, and comes out ahead of you
    e.u=[0,0,1];G.fo.push(e); });
  caption({pass:'ahead',buzz:'first',low:'low',drop:'high',rear:'six'}[kind]); }
const CAPT={tail:['BANDITS BEHIND','They will pull out ahead of you: put the ring on them',[1,.62,.25]],first:['BANDITS AHEAD','Two scouts, head-on',[1,.62,.25]],low:['BANDITS LOW','Two, weaving down the canyon at you',[1,.62,.25]],six:['BANDITS BEHIND','Over the rim and diving: watch the red marks',[1,.36,.28]],ahead:['BANDITS AHEAD','Head-on, coming fast',[1,.62,.25]],behind:['BEHIND YOU: BREAK','Swing hard to one side before they fire',[1,.36,.28]],shot:['IT OVERSHOT','It is in front of you now: shoot',[.47,1,.67]],short:['ONE CAME OUT SHORT','It is in front of you: shoot',[.47,1,.67]],high:['BANDITS HIGH','They roll over and pull down at you',[1,.62,.25]],turn:['THEY ARE TURNING','One pulls up ahead of you, two behind: Immelmanns',[1,.62,.25]]};
// ---- Round 5's scouts.  A tail chase: they come up from behind and from both sides, pass over the ship, and settle 68 to 140 m ahead inside the canyon, each at its own height and on its own side, weaving; there they hold for HOLD seconds,
// at the ship's own speed, and then break away with a move they know: a steep climb out over the rim, or half a loop (an Immelmann) back over your head.  A head-on pass: two that come down the canyon at you, announced, and pull up over you.
// Their place is worked out in the canyon's own terms (d: metres ahead of the ship, across from the middle of the floor, height over the ground), and they are flown to it by pulls they could really make; the bank follows from the pull, as with the others.
const PACK={spin:.95,from:-45,gap:24,near:68,far:140,in:3,g:59,hold:[5,6],z:[16,27,36,45],hp:1.1,lead:3.4,w:2.6,shot:3,warn:.4,fly:1.9};      // m behind where the first appears, between them; where they settle; s to get there; s they stay; heights; strength (a bolt takes .6: 2 bolts, 6 bolts); rad/s; s between shots, of warning, of a bolt's flight at least.  g: the hardest pull across, m/s2
function tailFlight(kind,n){ const s=TS(),sg=rnd()<.5?-1:1;G.enc=(G.enc||0)+1;const zs=PACK.z.slice(),o=[];while(zs.length)o.push(zs.splice((rnd()*zs.length)|0,1)[0]);
  for(let i=0;i<n;i++){ const sd=(i%2?-1:1)*sg,e={kind,slot:i,fl:G.enc,side:sd,ln:sd,st:kind,t:0,T:0,tail:1,abs:1,big:kind==='tail'&&i===0,flash:0,rr:0,a:[0,0,0],shots:0,gun:0,sun:1,X:null,plan:0,vt:SCROLL,ph:i*2.1+rnd()*6,u:[0,0,1],hold:R(...PACK.hold)};
    e.hp=e.hp0=e.big?PACK.lead:PACK.hp;e.zz=kind==='tail'?o[i]:20+12*i;e.d0=kind==='tail'?PACK.from-PACK.gap*i:760+70*i;e.d1=PACK.near+(PACK.far-PACK.near)*(n>1?(i+.5*rnd())/(n-.5):.4);e.oo=kind==='tail'?sd*(5+7*(i>>1)+4*rnd()):sd*11;e.wv=5+7*rnd();e.wt=1.3+.5*rnd();
    const P=tailAt(e,s);e.x=P[0];e.s=P[1];e.z=P[2];e.v=[(canyonAt(P[1]+10).c-canyonAt(P[1]).c)*(kind==='head'?-10.5:SCROLL/10),kind==='head'?SCROLL-230:SCROLL,0];G.fo.push(e); }
  if(kind==='head')G.cap={k:'ahead',t:0,dur:2.2,first:true};else if(!G.told.c_tail){G.told.c_tail=1;G.cap={k:'tail',t:0,dur:2.6,first:true};} }
// where a scout wants to be when the ship is at s.  at: where along the canyon it really is, for the walls and the ground beside it
function tailAt(e,s,at){ const h=G.hero,head=e.kind==='head',u=smooth(0,PACK.in+.25*e.slot,e.T),d=head?e.d0-(230)*e.T:e.d0+(e.d1-e.d0)*u+u*7*Math.sin(e.T*.9+e.ph),S0=s+d,S=at==null?S0:at,q=canyonAt(S),lim=[0,60,120,180,240].reduce((m,y)=>{const c=canyonAt(S+(head?-y:y));return c.D>.05?Math.min(m,Math.max(6,c.w-14)):m;},34);
  const near=S<s&&!head?1:1-smooth(head?90:22,head?300:56,Math.abs(S-s)),off=clamp(head?e.oo:e.oo+u*e.wv*Math.sin(e.T*e.wt+e.ph)+(1-u)*e.side*16,-lim,lim),g=baseAt(S);let z=g+e.zz+(head?0:u*5*Math.sin(e.T*1.1+e.ph*2)+(1-u)*14);z=Math.max(z,near*(h.z+33)+(1-near)*g);
  const x=q.c+off,k=Math.floor(S/4);if(e.rk!==k){e.rk=k;let m=-99;const dir=head?-1:1;for(let y=-48;y<=200;y+=8){const c=canyonAt(S+y*dir).c,dn=y>34?(y-34)*.26:y<-8?(-8-y)*.26:0;for(const o of [-9,0,9])m=Math.max(m,floorH(c+off+o,S+y*dir)-dn);}e.rz=e.rz==null?m:e.rz+clamp(m-e.rz,-2,2.4);}      // rock on its way: over it, along a slope it can fly
  return [x,S0,Math.min(Math.max(z,e.rz+17),g+100)]; }
function tailStep(e,dt){ e.t+=dt;e.T+=dt;e.flash=Math.max(0,e.flash-dt);const s=TS(),V=SCROLL*G.spd,P=tailAt(e,s,e.s),T0=e.T;e.T=T0+.05;const Q=tailAt(e,s+V*.05,e.s+e.v[1]*.05);e.T=T0;const p=[e.x,e.s,e.z],a=[0,0,0];
  for(let i=0;i<3;i++){const w=i===1?PACK.w:4.2;a[i]=w*w*(P[i]-p[i])+2*w*((Q[i]-P[i])/.05-e.v[i]);}a[2]=clamp(a[2],-80,90);a[1]=clamp(a[1],-190,190);
  // across, it is flown from the middle of the canyon, which carries it along through the bends as it does the ship
  {const c0=canyonAt(e.s).c,k=4.2;if(e.of==null){e.of=e.x-c0;e.ov=0;}const o1=P[0]-c0,o2=Q[0]-canyonAt(e.s+e.v[1]*.05).c;a[0]=clamp(k*k*(o1-e.of)+2*k*((o2-o1)/.05-e.ov),-PACK.g,PACK.g);e.ov+=a[0]*dt;e.of+=e.ov*dt;}
  for(let i=1;i<3;i++)e.v[i]+=a[i]*dt;e.s+=e.v[1]*dt;e.z+=e.v[2]*dt;e.x=canyonAt(e.s).c+e.of;e.v[0]=e.ov+(canyonAt(e.s+6).c-canyonAt(e.s-6).c)/12*e.v[1];const fl=floorH(e.x,e.s)+5;if(e.z<fl){e.z=fl;e.v[2]=Math.max(e.v[2],6);}
  e.a=[a[0],0,a[2]].map(v=>v*.6);const f=v3.unit(e.v);const bend=clamp((canyonAt(e.s+12).c-2*canyonAt(e.s).c+canyonAt(e.s-12).c)/144*e.v[1]**2,-70,70);let ud=[a[0]+bend,0,Math.max(10,24+.3*a[2])];ud=v3.sub(ud,v3.mul(f,v3.dot(ud,f)));ud=v3.unit(ud);const phi=Math.atan2(v3.dot(f,v3.cross(e.u,ud)),v3.dot(e.u,ud)),want=clamp(phi*8,-FOE3.roll,FOE3.roll);e.rr+=clamp(want-e.rr,-FOE3.rollA*dt,FOE3.rollA*dt);
  const cs=Math.cos(e.rr*dt),n=Math.sin(e.rr*dt),r=v3.cross(f,e.u);e.u=v3.unit(v3.add(v3.mul(e.u,cs),v3.mul(r,n)));e.u=v3.unit(v3.sub(e.u,v3.mul(f,v3.dot(e.u,f))));
  const d=e.s-s;if(e.kind==='head'){if(d<95&&foeUp(e)||d<30){e.st='brk';e.t=0;e.how=0;e.vt=110;e.v[0]=e.ov;}}
  else if(e.T>PACK.in+.25*e.slot+e.hold&&e.v[2]>-10&&!GATES.some(g=>e.s>g.s-230&&e.s<g.s+30)||!G.hero.alive){e.st='brk';e.t=0;e.how=e.slot%2;e.vt=e.how?115:130;e.v[0]=e.ov;}
  if(e.hot!=null&&(e.hot-=dt)<=0){e.hot=null;tailRound(e);} }
const foeUp=()=>true;
// breaking away.  how 0: a hard pull and out over the rim; 1: half a loop, which brings it back over your head on its back
function tailBreak(e){ const up=v3.len(e.v)*.9;if(e.z>relief(e.x,e.s)+RIM()+70||e.s-TS()<-150||e.t>7)e.gone=1;e.up3=null;                    // first a whole roll about its nose, so that top, side and belly are all seen; then the pull
  const g=FOE3.g6,dn=e.kind==='tail'?1:-1,q=canyonAt(e.s),t=.35,q2=canyonAt(e.s+e.v[1]*t),lim=Math.max(4,Math.min(q.w,q2.w,canyonAt(e.s+e.v[1]).w)-16);if(e.off==null)e.off=e.x-q.c;
  const spin=e.t<PACK.spin&&e.kind==='tail',w=e.side*6.2832*e.t/PACK.spin,a=spin?[0,0,16]:(e.how?e.v[1]>-60:e.v[2]<up)?foeLoop(e,g,e.x,dn):[0,0,0];if(spin)e.up3=[Math.sin(w),0,Math.cos(w)];a[0]=clamp((clamp(e.off,-lim,lim)-(e.x-q.c)-e.v[0]*t)*14,-70,70);return a; }                                              // between the walls until it is over them
// Their fire.  One bolt at a time, a flash and a tone PACK.warn seconds before it leaves, sent to the place in the canyon where the ship is at that moment, and at least PACK.fly seconds on its way, so whoever moves is missed
function tailRound(e){ const h=G.hero,s=TS(),m=foeAt(e,0,5.3,.1),d=m[1]-s;if(d<45||!h.alive)return;const T=Math.max(PACK.fly,d/135),S=s+SCROLL*T,A=[canyonAt(S).c+h.x-canyonAt(s).c,S,baseAt(S)+h.a];
  G.fs.push({p:m,v:v3.mul(v3.sub(A,m),1/T),t:0,o:m.slice(),slow:1});G.shots5=(G.shots5||[]).filter(t=>G.t-t<2&&t<=G.t);G.shots5.push(G.t);flash(m[0],m[1]-s,m[2],3.4,3,.1,2,.5,1,.45,4);Snd.hit(); }
function tailFire(dt){ const s=TS();if(!(G.next5<=G.t+9))G.next5=G.t+2.2;if(!G.hero.alive||G.t<G.next5)return;G.shots5=(G.shots5||[]).filter(t=>G.t-t<2&&t<=G.t);const C=G.fo.filter(e=>e.tail&&e.st!=='brk'&&e.hot==null&&e.hp>0&&e.s-s>(e.kind==='head'?330:55)&&e.s-s<430&&(e.kind==='head'?!e.shots:e.T>PACK.in+.5)&&inSight(e));
  if(!C.length||G.shots5.length+G.fo.filter(e=>e.hot!=null).length>=2)return;const e=C[(rnd()*C.length)|0];e.hot=PACK.warn;e.shots++;G.next5=G.t+PACK.shot*(.85+.5*rnd());const m=foeAt(e,0,5.6,.1);flash(m[0],m[1]-s,m[2],2,9,PACK.warn,2,1,.45,.15,3);Snd.aimed(); }
function caption(k,dur){ if(k!=='behind'&&G.told['c_'+k]||k!=='behind'&&k!=='six'&&!quiet(TS()))return;const first=!G.told['c_'+k];G.told['c_'+k]=1;G.cap={k,t:0,dur:dur||(first?2.6:1.5),first}; }
// The nearest clear lane to the one it wants, from where it is to 235 m on.  dir: which way it flies along the canyon.
function foeLane(e,want,z1,dir){ const m=e.v[0]/Math.max(30,Math.abs(e.v[1])),L0=45,xs=e.x+m*L0;                                                                            // m: the way it is already sliding, which it cannot undo until it has rolled, about 45 m on
  const bad=X=>{ for(let d=6;d<=(DEEP.on&&e.st==='jink'?170:235);d+=8){ const q=d-L0,k=Math.exp(-q/42),x=q<0?e.x+m*d:X+(xs-X)*(1+q/42)*k+m*q*k,z=z1<e.z?e.z+(z1-e.z)*Math.min(1,d/80):e.z;for(const o of DEEP.on?[-9.5,-5,0,5,9.5]:[-12,-6,0,6,12])if(floorH(x+o,e.s+dir*d)>z-8)return true; }return false; };
  if(!bad(want))return want;const c=e.X==null?xs:e.X;                                                                                                       // blocked: the nearest clear lane to the one it is on, so it does not change its mind in front of a rock
  for(let o=0;o<=42;o+=3){ if(!bad(c+o))return c+o;if(o&&!bad(c-o))return c-o; }return null; }
function lagged(sec){ const H=G.hist,t=G.t-sec;for(let i=H.length-1;i>=0;i--)if(H[i][0]<=t)return H[i].slice();return H[0]&&H[0].slice()||[0,G.hero.x,G.hero.z]; }
function foeSteer(e,P,tau){ const d=v3.unit(v3.sub(P,[e.x,e.s,e.z]));return v3.mul(v3.sub(v3.mul(d,v3.len(e.v)),e.v),1/tau); }                    // the pull that brings its nose onto P within about tau seconds
function foeGo(e,want,z1,dir,tau){ e.plan-=1;if(e.plan<=0){e.plan=8;const X=foeLane(e,want,z1,dir);e.up=X===null?1:0;if(X!==null)e.X=X;else if(DEEP.on&&e.z>relief(e.x,e.s)+42){e.up=0;e.X=canyonAt(e.s+dir*70).c;}}                  // no lane at this height: it climbs
  const X=e.X==null?want:e.X;let zf=-99;for(let d=0;d<=110;d+=10)zf=Math.max(zf,floorH(X+(e.x-X)*(1+d/42)*Math.exp(-d/42),e.s+dir*d));
  const a=foeSteer(e,[X,e.s+dir*58,e.z+(Math.max(z1,zf+12)+(e.up?45:0)-e.z)*.62],tau||.36);if(e.st!=='dive'&&e.st!=='gun')a[2]=Math.max(a[2],e.z>z1+10&&zf+18<e.z?-26:-6.5);
  if(e.up){a[0]*=.25;a[2]=Math.max(a[2],52);}
  else{ let top=-99;const m=e.v[0]/Math.max(30,Math.abs(e.v[1]));for(let d=8;d<=105;d+=8)for(const o of [-8,0,8])top=Math.max(top,floorH(e.x+m*d+o,e.s+dir*d));if(top>e.z-7&&top<e.z+20){a[0]*=.5;a[2]=Math.max(a[2],50);} }                   // about to clip the top of something it can clear: up and over
  return a; }                                       // low and level it pushes over gently instead of rolling on its back; well above where it wants to be, it does roll and pull down
function foeRound(e,spread){ const p=lagged(FOE3.lag),s=TS(),V=e.st==='in'?250:FOE3.gun,m=foeAt(e,e.shots++%2?.62:-.62,5.3,.16),h=G.hero,q=lagged(FOE3.lag+.1),lx=e.st==='in'?0:clamp((p[1]-q[1])/Math.max(.02,p[0]-q[0]),-7,7),q2=lagged(.1),vz=clamp((h.z-q2[2])/Math.max(.02,G.t-q2[0]),-25,25);let T=.5,A;              // it aims where you were a moment ago, moved on at your steady speed down the canyon. It allows for a gentle drift (7 m/s), never for a break (42)
  for(let i=0;i<4;i++){A=[(e.ax==null?p[1]:e.ax)+lx*(T+FOE3.lag)+R(-1,1)*spread,s+SCROLL*G.spd*T,h.z+vz*T*.9+R(-1,1)*spread*.6];T=v3.len(v3.sub(A,m))/V;}
  const d=v3.unit(v3.sub(A,m));G.fs.push({p:m,v:v3.mul(d,V),t:0,o:m.slice()});flash(m[0],m[1]-s,m[2],2.6,2,.06,2,.6,1,.5,3);Snd.hit(); }
// Half loops, up or down, are flown in the upright plane along the canyon: the pull is square to the path in that plane, with a little sideways lean to come out over the floor
function foeLoop(e,g,x,dn){ const f=v3.unit(e.v);return v3.add(v3.mul(v3.unit(v3.cross([dn>0?1:-1,0,0],f)),g),[clamp((x-e.x)*.5-e.v[0]*1.3,-14,14),0,0]); }
function foeUpClear(e){ for(let d=8;d<=150;d+=8)for(const o of [-11,0,11])if(floorH(e.x+o+e.v[0]*d/120,e.s-d)>e.z+Math.max(0,d-50)**2/340-8)return false;return true; }                          // is there rock where the pull-up would go? then it waits until it is past
function foePose(e){ const f=v3.unit(e.v),r=v3.cross(f,e.u),sy=Math.hypot(f[0],f[1])||1e-6,sw=f[0]/sy,cw=f[1]/sy;
  return {mesh:FOE3.mesh,x:e.x,y:e.s-TS(),z:e.z,pitch:Math.atan2(f[2],sy)*57.2958+(e.tail?(e.st==='brk'?11*Math.max(0,1-e.t):e.kind==='tail'?11:0):0),yaw:Math.atan2(f[0],f[1])*57.2958,roll:Math.atan2(-(r[0]*-sw*f[2]+r[1]*-cw*f[2]+r[2]*sy),r[0]*cw-r[1]*sw)*57.2958}; }
function foeAt(e,x,y,z){ const o=foePose(e),q=E.meshAt(o,x,y,z);return [q[0],q[1]+TS(),q[2]]; }                                                        // a point on the craft, over the ground
// Is there a clean side to break to?  In the deep canyon a gun run waits for one: 22 m aside of you, clear for as long as the run lasts.  A warning with nowhere to go would only be a punishment
function breakRoom(h,s){ const c0=canyonAt(s).c;return [-1,1].some(g=>{for(let y=30;y<=135;y+=10.5)for(const o of [12,19,26,31])if(floorH(h.x+canyonAt(s+y).c-c0+g*o*Math.min(1,y/60),s+y)>h.z-2.5)return false;return true;}); }
const SWG=()=>DEEP.on?8:12;                                                              // how fast its guns swing after you, m/s across: between walls 80 m apart a break ends after 25 m, so there they are slower
// What it wants to do now: returns the pull it asks for (m/s2), and may set e.vt (speed) and up (where its back should point, when that is not up to the pull)
function foeBrain(e,dt){ const h=G.hero,s=TS(),d=s-e.s,live=h.alive,to=st=>{e.st=st;e.t=0;if(st!=='leave'&&st!=='jink')e.X=null;e.plan=0;};e.up3=null;                                      // d: how far behind the player it is
  if(e.st==='wait'){ if(e.t>.55+e.slot*.28)to('roll');return [0,0,0]; }
  if(e.st==='roll'){ e.vt=85;e.up3=[0,0,-1];if(e.u[2]<-.985){to('pull');e.R=(e.z-(h.z+7+e.slot*3))/2;}return [0,0,0]; }                                              // split-S, entered slow (85 m/s) so that it stays tight: onto its back first
  if(e.st==='pull'){ if(e.v[1]*e.dir>0&&e.v[2]>-9){to(e.dir>0?'jink':'in');if(e.dir>0){e.sg=e.side;e.jt=.45;caption('short',2.2);}}return foeLoop(e,Math.min(FOE3.g6,v3.dot(e.v,e.v)/e.R),canyonAt(e.s-60).c+e.ln*(DEEP.on?Math.min([18,24,24][e.slot],Math.min(canyonAt(e.s-60).w,canyonAt(e.s-140).w)-17):[24,36,30][e.slot]),e.dir); }                                         // then the half loop down, sized to end at the player's height
  if(e.st==='in'&&e.kind==='low'){ e.vt=-d>500?108:FOE3.vgun+4;const g=relief(e.x,e.s),near=clamp((FOE3.close+d)/90,0,1),q=canyonAt(e.s-60),c=q.c+e.ln*(Math.min(FOE3.side,q.w-12)-4),w=c+e.side*8*Math.cos(e.T*1.7),wx=w+(h.x+(e.slot===1?-17:17)-w)*near;      // the two cross over each other, low, on their side of the canyon, then split to go by on either side
    if(live&&!e.shots&&-d<330&&-d>120){e.gun=3;e.rt=0;}
    if(-d<70)to('leave');
    const room=e.X==null||Math.abs(e.X-h.x)>=14||-d>240;return foeGo(e,wx,room?g+17+e.slot*3+(Math.max(h.z,g+17)-g-17)*near:h.z+16,-1,.3); }
  if(e.st==='up'){ if(d>190||e.z>relief(e.x,e.s)+240)e.gone=1;return e.v[2]<.86*v3.len(e.v)?foeLoop(e,FOE3.g6,e.x+e.side*60):[0,0,0]; }                                                              // straight up and out over the rim, showing you its back and then its engines
  if(e.st==='in'){ e.vt=-d>500?110:FOE3.vgun;const near=clamp((FOE3.close+d)/90,0,1),q=canyonAt(e.s-60),off=e.slot?(e.kind==='drop'?-16:16)*(e.slot===1?-1:1):3,zo=[3,1,4][e.slot]+(e.kind==='drop'?5:0),ln=q.c+e.ln*(Math.min(FOE3.side,q.w-12)-[0,0,8][e.slot]);     // they throttle back to shoot, as a pilot does who wants longer on the target; and hold their own side until they are close
    let wx=ln+(h.x+off-ln)*near,wz=h.z+zo+(clamp(relief(q.c,e.s)+FOE3.high,h.z,h.z+60)-h.z)*(1-near);
    if((e.slot||e.kind==='drop')&&e.kind!=='buzz'&&-d<270&&(e.X!=null&&Math.abs(e.X-h.x)<14||Math.abs(e.x+e.v[0]*.4-h.x)<14))wz=h.z+16;                                                                                      // no room beside the ship: over it
    if(live&&!e.shots&&-d<(e.kind==='drop'?215:340)&&-d>90){e.gun=4;e.rt=0;}
    if(e.kind==='pass'&&-d<(DEEP.on?[160,125,FOE3.front]:[92,55,FOE3.front])[e.slot]&&(d>70||foeUpClear(e))){to('loop');e.vt=e.slot===2||DEEP.on?80:100;if(e.slot===0)caption('turn');}
    if(e.kind==='buzz'&&-d<[0,125,105][e.slot]&&foeUpClear(e)){to('up');e.vt=FOE3.vmin;}
    if(e.kind==='drop'&&-d<[112,92,92][e.slot])to('leave');
    return foeGo(e,wx,wz,-1); }
  if(e.st==='leave'){ if(d>190)e.gone=1;return foeGo(e,Math.abs(e.x-h.x)<15&&d<0?h.x+(e.x<h.x?-17:17):e.x,e.z+60,-1); }
  if(e.st==='loop'){ if(e.v[1]>0&&e.v[2]<4)to('rollout');return foeLoop(e,FOE3.g6,e.z<relief(e.x,e.s)+95?e.x+e.v[0]*.5:canyonAt(e.s).c+(e.kind==='pass'&&e.slot===2?e.ln*30:0)); }                                                                           // Immelmann: a steady 6 g half loop; it comes off the pull on its back
  if(e.st==='rollout'){ const fr=e.s-s>40;e.vt=fr?95:FOE3.vdive;e.up3=[0,0,1];if(e.u[2]>.9)to(fr?'bait':'dive');return [0,0,0]; }                                                                 // the half roll that finishes it: right way up, heading reversed, about 340 m higher
  if(e.st==='bait'){ e.vt=e.s-s<130?FOE3.vmin:90;if(e.z<h.z+30){to('jink');e.sg=e.side;e.jt=.45;}const X=canyonAt(e.s+80).c+e.ln*30,dz=clamp(h.z+10-e.z,-72,40);return e.z>relief(e.x,e.s)+RIM()-2?foeSteer(e,[X,e.s+100,e.z+dz],.5):foeGo(e,X,e.z+dz,1); }      // turned round ahead of you, it comes down in front to draw you on while the others get behind
  const p=lagged(.25);if(DEEP.on&&d>0)p[1]=e.z>RIM()-2?canyonAt(e.s+80).c:p[1]+(canyonAt(e.s+60).c-canyonAt(s).c)*smooth(70,150,d);const off=e.side*(e.slot?13:-13);
  if(e.st==='dive'){ const tight=(DEEP.on?Math.min(canyonAt(s+35).w,canyonAt(s+70).w,canyonAt(s+100).w)<37:Math.min(canyonAt(s+50).w,canyonAt(s+100).w,canyonAt(s+150).w)<40),turn=G.fo.some(o=>o.warn)||G.t-(G.gunT||-9)<.75,wait=tight||turn;e.vt=e.z-h.z>.7*d&&d<230?74:wait&&d<230?(d<(DEEP.on?130:165)?74:FOE3.vmin):d>190?FOE3.vdive:FOE3.vmax;                                                             // no run where the walls leave you no room to break: it hangs back, at your speed, until you are through. And one at a time
    const zz=h.z+12+.36*Math.max(0,d-70);
    if(live&&e.t>.6&&d<180&&!wait&&e.z-h.z<(DEEP.on?.8:.85)*d&&(!DEEP.on||breakRoom(h,s))){to('gun');e.warn=1;Snd.lock();caption('behind');}
    const dz=clamp(zz-e.z,e.z-h.z>150?-115:-72,40);return d>300&&!DEEP.on||e.z>RIM()-2?foeSteer(e,[p[1],e.s+100,e.z+dz],.5):foeGo(e,p[1],e.z+dz,1); }
  if(e.st==='gun'){ const lx=lagged(FOE3.lag)[1];e.ax=e.ax==null?lx:e.ax+clamp(lx-e.ax,-SWG()*dt,SWG()*dt);                                                 // its guns swing after you at 12 m/s across, no faster: a drift is followed, a break (42 m/s) leaves them behind
    if(e.t>.7&&!e.fired){e.fired=1;G.gunT=G.t;e.gun=5;e.rt=0;e.shots=0;}if(e.t>1.15){e.warn=0;to('over');}
    const zz=h.z+12+.36*Math.max(0,d-70);return foeGo(e,p[1],Math.max(zz,e.z-40),1); }
  if(e.st==='over'){ e.vt=DEEP.on?138:128;if(-d>42){to('jink');caption('shot',2.2);e.sg=e.side;e.jt=.45;}                                                                                // too fast to stay behind: it goes by over your wing
    const close=Math.abs(e.x-h.x)<20&&d<75&&d>-34;return foeGo(e,h.x+off,h.z+(close?16:11)+.3*Math.max(0,d-20),1); }
  if(e.st==='jink'){ e.vt=FOE3.vmin;if((e.jt-=dt)<0){e.jt=R(.85,1.25);e.sg=-e.sg;}if(e.t>(e.kind==='drop'?DEEP.on?2.5:2.9:FOE3.weave)&&e.jt>.5)to('away');
    if(e.o0==null){const q=canyonAt(e.s),m=Math.max(8,Math.min(FOE3.side,q.w-14)),hx=h.x-q.c;let sd=e.x<h.x?-1:1;if(Math.abs(sd*m-hx)<24)sd=-sd;e.o0=sd*m;e.z0=clamp(h.z+FOE3.jinkUp,relief(e.x,e.s)+16,relief(e.x,e.s)+62);}
    return foeGo(e,canyonAt(e.s+55).c+e.o0+e.sg*8,e.z0+4*Math.sin(e.t*1.7),1,.3); }                         // hard weaves about a line of its own along one side of the canyon: it does not run from your nose, so you can bring the guns onto it, but you do have to turn
  if(e.st==='away'&&e.kind==='drop'){ if(e.z>relief(e.x,e.s)+RIM()-2)e.gone=1;return e.v[2]<.86*v3.len(e.v)?foeLoop(e,FOE3.g6,e.x,1):[0,0,0]; }                                        // no room before the gap: straight up and out
  if(e.st==='away'){ e.vt=FOE3.vmax;if(e.z>relief(e.x,e.s)+RIM()+103||-d>560)e.gone=1;const over=e.z>relief(e.x,e.s)+RIM();                                           // up over the rim, and off to one side once it is clear of it
    return over?foeSteer(e,[e.x+e.side*90,e.s+80,e.z+50],.6):foeGo(e,canyonAt(e.s+90).c,e.z+85,1,.45); }
  return [0,0,0]; }
function foeStep(e,dt){ if(e.tail&&e.st!=='brk'){tailStep(e,dt);return;}e.t+=dt;e.T+=dt;e.flash=Math.max(0,e.flash-dt);let f=v3.unit(e.v),a=e.st==='brk'?tailBreak(e):foeBrain(e,dt),al=v3.dot(a,f);a=v3.sub(a,v3.mul(f,al));let m=v3.len(a);if(m>FOE3.g6){a=v3.mul(a,FOE3.g6/m);m=FOE3.g6;}
  const turn=e.st==='brk'&&!e.up3||e.st==='loop'||e.st==='pull'||e.st==='up';let ud=turn?a:e.up3||v3.add(a,[0,0,9.8]);ud=v3.sub(ud,v3.mul(f,v3.dot(ud,f)));const ul=v3.len(ud);ud=ul>.5?v3.mul(ud,1/ul):e.u;
  let phi=Math.atan2(v3.dot(f,v3.cross(e.u,ud)),v3.dot(e.u,ud));if(Math.abs(phi)>2.95)phi=Math.abs(phi)*e.side;                                             // right on its back: it always rolls out its own way
  const rl=FOE3.roll*(e.st==='brk'?1.8:1),want=clamp(phi*8,-rl,rl);e.rr+=clamp(want-e.rr,-FOE3.rollA*2*dt,FOE3.rollA*2*dt);
  const c=Math.cos(e.rr*dt),n=Math.sin(e.rr*dt),r=v3.cross(f,e.u);e.u=v3.add(v3.mul(e.u,c),v3.mul(r,n));
  const k=clamp(v3.dot(e.u,ud),0,1);a=v3.mul(a,k);e.a=a;e.cmd=m;                                                                                         // it cannot pull sideways before it has rolled
  const sp=v3.len(e.v),th=clamp((e.vt-sp)*2,-25,25);e.v=v3.add(e.v,v3.mul(v3.add(a,v3.mul(f,th)),dt));
  const cc=e.st==='brk'&&e.z<RIM()+20?canyonAt(e.s).c:null;e.x+=e.v[0]*dt;e.s+=(e.v[1]+(e.abs?0:CARRY))*dt;if(cc!==null)e.x+=canyonAt(e.s).c-cc;e.z+=e.v[2]*dt;f=v3.unit(e.v);e.u=v3.unit(v3.sub(e.u,v3.mul(f,v3.dot(e.u,f))));
  if(e.gun>0&&G.hero.alive&&(e.rt-=dt)<=0){e.gun--;e.rt+=e.st==='in'?.09:.075;foeRound(e,(e.st==='in'?({buzz:12,low:12,drop:12,pass:10}[e.kind]):.6)+(G.t-(e.hitT||-9)<.6?9:0));} }                                                 // being hit spoils its aim
function flyHurt(why,p){ const h=G.hero;if(G.inv>0||G.over>0||!h.alive)return;G.hurtT=G.busyT=G.t;                                                                        // shield cells first, then the hull
  if(G.shield>0){ G.shield--;G.inv=.45;G.shFl=.5;G.shake=Math.max(G.shake,.2);Snd.shield(G.shield===0);if(G.shield===0){toast('SHIELD DOWN. The next hits reach the hull.',2.4);flash(h.x,h.y,h.z,16,26,.5,3,.4,.8,1,2.2);} }
  else{G.inv=.6;h.invH=0;hullHit(why,p,0);} }
function foeDown(e){ const y=e.s-TS();G.busyT=G.t;G.kills++;G.mult=Math.min(8,G.mult+1);G.comboT=2.2;G.chain=G.t-(G.lastK==null||G.lastK>G.t?-9:G.lastK)<1.5?(G.chain||1)+1:1;G.lastK=G.t;const pts=150*G.mult*(e.big?2:1)*(ruled()?Math.min(G.chain,6):1);G.score+=pts;pop(e.x,y,e.z+(ruled()?0:9),ruled()?(G.chain>1?'+'+G.chain:'')+'  '+pts:'SCOUT DOWN +'+pts,true);if(ruled())G.pops.at(-1).beside=G.chain;const z_=clamp(y/220,.45,1);boom(e.x,y,e.z,2.1*z_);flash(e.x,y,e.z,20*z_,70*z_,.45,3,1,.72,.35,1.5*z_);                       // close by it is smaller, so it does not hide the next one
  flash(e.x,y,e.z,10+y*.05,4,.16,1,1,.95,.8,3);for(let i=0;i<14;i++)spark(e.x,y,e.z,R(-45,45),e.v[1]*.5-SCROLL+R(-40,40),R(-20,45),R(.7,1.7),.3,1,R(.5,.8),.3,R(2,4));Snd.kill();G.shake=Math.max(G.shake,.24); }
function flyFoes(dt){ const h=G.hero,s=TS();G.inv=Math.max(0,G.inv-dt);
  if(!(G.hurtT<=G.t))G.hurtT=-9;if(h.alive&&G.shield<3&&G.t-G.hurtT>6){G.shield++;G.hurtT=G.t-3;G.shFl=.3;Snd.pick();tell('regen','Shield cells come back when nothing has hit you for a few seconds.');}   // level one is forgiving: a cell returns after six seconds without a hit, then one every three (rock damage is not shielded and does not come back)
 if(G.comboT>0&&(G.comboT-=dt)<=0)G.mult=1;if(G.cap&&(G.cap.t+=dt)>G.cap.dur)G.cap=null;
  G.hist.push([G.t,h.x,h.z]);if(G.hist.length>60)G.hist.shift();
  if(h.alive&&G.encI<ENC.length&&s>ENC[G.encI].s-(ENC[G.encI].kind==='tail'&&G.encI&&!G.fo.some(e=>!DONE[e.st])&&!DEEP.runs.some(r=>r[3]==='squeeze'&&s>r[0]-60&&s<r[1]+80)&&!GATES.some(g=>s>g.s-g.len/2-3.3*SCROLL&&s<g.s+130)?300:0)){                              // with nobody left to shoot at, the next flight comes up to 300 m sooner
   if(s>ENC[G.encI].by)G.encI++;else if(ENC[G.encI].n?G.fo.filter(e=>!DONE[e.st]).length<=4:G.fo.every(e=>DONE[e.st])){const w=ENC[G.encI++];foeFlight(w.kind,w.n);} }
  tailFire(dt);
  for(let i=G.fo.length-1;i>=0;i--){ const e=G.fo[i];foeStep(e,dt/2);foeStep(e,dt/2);if(e.hurt&&(e.ht=(e.ht||0)-dt)<=0){e.ht=.035;const w=foeAt(e,1,-4,.2);spark(w[0],w[1]-s,w[2],R(-7,7),e.v[1]*.55-SCROLL+R(-8,8),R(-3,9),R(.5,1.1),.24,1,.55,.2,2.6);if(rnd()<.4)flash(w[0],w[1]-s,w[2],2.4,7,.3,1,.9,.45,.2,.5);}
    if(h.alive&&e.hp>0&&Math.hypot(e.x-h.x,e.s-s,(e.z-h.z)*1.4)<8){e.hp=0;flyHurt('you flew into a scout',['H',h.x,3,h.z]);}
    if(e.hp<=0){foeDown(e);G.fo.splice(i,1);}else if(e.gone)G.fo.splice(i,1); }
  let P=null;for(let i=G.fs.length-1;i>=0;i--){ const b=G.fs[i];b.t+=dt;let gone=b.t>2.6||b.p[1]<s-280||b.p[1]>s+500;                                       // their rounds, tested against the ship's own points
    for(let k=0;k<3&&!gone;k++){ for(let j=0;j<3;j++)b.p[j]+=b.v[j]*dt/3;const y=b.p[1]-s+SCROLL*G.spd*dt*(2-k)/3;
      if(h.alive&&Math.abs(y)<12&&Math.abs(b.p[0]-h.x)<9&&Math.abs(b.p[2]-h.z)<9){P=P||hullPoints();const q=P.find(q=>Math.hypot(q[1]-b.p[0],q[2]-y,q[3]-b.p[2])<(b.slow?1.2:2.1));if(q){gone=true;G.took=(G.took||0)+1;flash(q[1],q[2],q[3],3,8,.16,2,.6,1,.5,3);flyHurt('hit by a scout\'s guns',q);}}
      if(!gone&&floorH(b.p[0],b.p[1])>b.p[2]){gone=true;flash(b.p[0],y,b.p[2]+.5,2,8,.18,1,.7,.9,.6,1.2);for(let n=0;n<3;n++)spark(b.p[0],y,b.p[2]+.5,R(-7,7),R(-50,-15),R(3,12),R(.5,1.1),.35,.62,.6,.57,1);} }
    if(gone)G.fs.splice(i,1); } }
const LAMPS=[[-5.9,.1,.1],[5.9,.1,.1],[-1.55,1.2,.35],[1.55,1.2,.35],[-1.1,3.9,-.2],[1.1,3.9,-.2]];
function drawFoes(sh,ns){ const s=TS(),c=FOE3.col;
  for(const e of G.fo){ const o=foePose(e);if(o.y<CAM.y-14&&!RV.on)continue;const D=Math.hypot(o.x-CAM.x,o.y-CAM.y,o.z-CAM.h),fl=(1+.12*Math.sin(G.t*43+e.ph*5))*(e.hurt&&Math.sin(G.t*61+e.ph)+Math.sin(G.t*37)>.2?.35:1);
    e.sun+=((o.z>90?1:.4+.6*litAt(o.x,e.s))-e.sun)*.12;const ail=e.hurt?(Math.sin(G.t*61+e.ph)+Math.sin(G.t*37)>.2?.25:1.15):1;Object.assign(o,{scale:(e.tail?1.2:1)*(e.big?1.3:1),gain:e.tail?(e.big?.46:.40):.27,tint:e.big?[1.3,.8,.42]:[1,.80,.85],sun:e.sun,glow:ail,glowCol:[1.5,.72,.2],add:e.flash>0?.55:.06});                    // add: a little light from the sunlit ground below, so the undersides are not black.  ail: once hurt, its engines stutter
    { const nx=E.meshAt(o,0,6.2,-.2),bx=E.meshAt(o,0,0,-.2),f=((bx[0]-nx[0])*(o.x-CAM.x)+(bx[1]-nx[1])*(o.y-CAM.y)+(bx[2]-nx[2])*(o.z-CAM.h))/6.2/D;if(f>.3&&(RV.on||nx[1]>CAM.y+3))E.glow(nx[0],nx[1],nx[2],1.1+D*.0105,1,0,1,1,.80,.52,(.35+Math.min(1.1,D*.0028))*smooth(.3,.8,f)); }                    // a landing lamp in the nose: with no air to dim it, it is what you see first of a craft coming at you
   S.meshes.push(o);
    for(const q of E.mesh.scout.engines){ const big=q[3]>.7?1:.62,L=(5.2*big)*fl*(e.tail?.8:1),a=E.meshAt(o,q[0],q[1]+.1,q[2]),b=E.meshAt(o,q[0],q[1]-L,q[2]),b2=E.meshAt(o,q[0],q[1]-L*1.8,q[2]);if(!RV.on&&Math.min(a[1],b2[1])<CAM.y+3)continue;                          // (with a rear view the engine sorts out which picture each light belongs to)
     
      E.rib(a[0],a[1],a[2],b2[0],b2[1],b2[2],1.3*big,1,c[0],c[1]*.7,c[2],.22*fl);E.rib(a[0],a[1],a[2],b[0],b[1],b[2],.5*big,1,1,.72,.36,.42*fl);
      E.glow(a[0],a[1],a[2],e.tail?1.0*big+D*.003:2.6*big+D*.012,1,0,1,c[0],c[1],c[2],(.14+Math.min(.75,D*.0024))*fl); }
    for(let i=0;i<6;i++){const q=E.meshAt(o,...LAMPS[i]);if(RV.on||q[1]>CAM.y+3)E.glow(q[0],q[1],q[2],(i<2?.8:.55)+D*.004,1,0,1,...(i===0?[1,.05,.03]:i===1?[.05,1,.25]:[1,.72,.30]),(i<2?.8:.35)*Math.min(1,.5+D*.006));}
    const g=floorH(o.x,e.s);if(ns<12&&o.y>-40&&o.y<400&&o.z-g<130){const d=shp[ns++];d.x=o.x;d.y=o.y;d.alt=Math.max(1,o.z-g);d.half=5;d.hero=false;d.aspect=1;sh.push(d);} }
  for(const b of G.fs){ const l=v3.len(b.v),L=Math.min(13,v3.len(v3.sub(b.p,b.o))),y=b.p[1]-s;let y0=y-b.v[1]/l*L;const wd=clamp(Math.hypot(b.p[0]-CAM.x,y0-CAM.y,b.p[2]-CAM.h)/50,.12,1);if(!RV.on&&Math.min(y,y0)<CAM.y+4)continue;
    E.rib(b.p[0]-b.v[0]/l*L,y0,b.p[2]-b.v[2]/l*L,b.p[0],y,b.p[2],(b.slow?1.1:.62)*wd,2,.15,1,.3,2.2);E.rib(b.p[0]-b.v[0]/l*L,y0,b.p[2]-b.v[2]/l*L,b.p[0],y,b.p[2],.2*wd,2,.7,1,.7,7);E.glow(b.p[0],y,b.p[2],(b.slow?6.5:2.4)*wd,1,0,1,.3,1,.4,(b.slow?1.9:1.3)*wd); } }
const LOCKC='120,255,170',FOEC='255,150,95';
function corners(x,px,py,r,l){ x.beginPath();for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){x.moveTo(px+a*r,py+b*(r-l));x.lineTo(px+a*r,py+b*r);x.lineTo(px+a*(r-l),py+b*r);}x.stroke(); }
// The mark on a scout in the picture.  Far off: a small diamond and the distance.  In range: thin corners.  Taken by the computer: green corners that close in on it, then stay, heavy, with its strength underneath.  A hit flashes them white; a near miss puts a blue tick on the side it went by.
function foeMark(x,k,font,ls,e,q,dist,said){ const L=G.lk,mine=L&&L.e===e,on=mine&&L.on,home=DONE[e.st],hit=G.t-(e.hitT==null?-9:e.hitT)<.08;if(q[2]<70&&!mine&&!hit)return;
  const r0=ruled()?clamp((e.big?4700:3700)/q[2],9,60)*k:clamp(7200/q[2],9,60)*k*.72,r=Math.max(r0,(mine?15:8)*k)*(mine&&!on?1+1.7*(1-clamp(L.c,0,1)):1),px=q[0],py=q[1];x.textAlign='center';
  const edge=(w,col)=>{x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=w+1.8*k;corners(x,px,py,r,r*.5);x.strokeStyle=col;x.lineWidth=w;corners(x,px,py,r,r*.5);};
  if(home&&e.tail&&!hit)return;
  if(!mine&&dist>AIM.far){ const d=6*k;x.beginPath();x.moveTo(px,py-d);x.lineTo(px+d,py);x.lineTo(px,py+d);x.lineTo(px-d,py);x.closePath();x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=3.2*k;x.stroke();x.strokeStyle='rgba('+FOEC+',1)';x.lineWidth=1.6*k;x.stroke(); }
  else if(ruled()?dist>210&&!mine:true)edge((mine?2.6:1.5)*k,hit?'#fff':mine?`rgba(${LOCKC},1)`:`rgba(${FOEC},${home||ruled()?.5:.9})`);
  if(on){ const w=Math.max(r*2,30*k),f=clamp(e.hp/(e.hp0||FOE3.hp),0,1),yy=py+r+5*k,bx=clamp(px,w/2+4*k,W-w/2-4*k);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(bx-w/2-1*k,yy-1*k,w+2*k,5*k);x.fillStyle=f<=.5?'rgba(255,190,70,1)':`rgba(${LOCKC},1)`;x.fillRect(bx-w/2,yy,w*f,3*k); }
  if(G.t-(e.missT==null?-9:e.missT)<.22){ const a=e.missA,R1=r*1.35+3*k;x.strokeStyle='rgba(140,220,255,1)';x.lineWidth=2.4*k;x.beginPath();x.arc(px,py,R1,-a-.32,-a+.32);x.stroke(); }
  if((!home&&dist>130&&!ruled())||on){ x.fillStyle='rgba(0,0,0,.55)';x.font=font(700,on?12:11);ls(.3);const s_=dist+' m',[tx,yy]=keepIn(x,s_,px,py+r+(on?21:15)*k,12*k,k);if(said.some(u=>Math.abs(u[0]-tx)<48*k&&Math.abs(u[1]-yy)<16*k))return;said.push([tx,yy]);            // two in line: the held one, or the nearer, says how far
    x.fillText(s_,tx+.8*k,yy+.8*k);x.fillStyle=mine?`rgba(${LOCKC},1)`:`rgba(${FOEC},1)`;x.fillText(s_,tx,yy); } }
// a red mark at the edge of the screen for every scout that is behind or out of the picture, thin corners round those in it
function hudFoes(x,k,font,ink,ls){ const used=[],said=[],held=G.lk&&G.lk.e,s=TS(),m=20*k,top=capY(k)-14*k,bot=H-86*k;x.shadowColor='transparent';
  for(const e of G.fo.slice().sort((a,b)=>(b===held)-(a===held)||Math.abs(a.s-s)-Math.abs(b.s-s))){ const y=e.s-s,q=E.project(e.x,y,e.z),fr=q[2]>4,on=fr&&q[0]>6*k&&q[0]<W-6*k&&q[1]>30*k&&q[1]<H-40*k,hot=e.warn&&((G.t*9)|0)%2===0,col=e.warn?(hot?'#fff':'rgba(255,60,45,1)'):'rgba(255,120,80,.95)',dist=Math.round(Math.hypot(e.x-G.hero.x,y,e.z-G.hero.z));
    if(on){ foeMark(x,k,font,ls,e,q,dist,said);continue; }if(e.tail&&DONE[e.st])continue;
    let px,py,an;if(!fr||y<CAM.y){ px=clamp(W/2+(e.x-G.hero.x)*3.2*k,m,W-m);py=bot;an=Math.PI/2; }                                                         // behind: along the bottom, left or right as it is of you
    else { const cx=W/2,cy=H/2,dx=q[0]-cx,dy=q[1]-cy,f=Math.min((W/2-m)/Math.max(1,Math.abs(dx)),(dy<0?cy-top:bot-cy)/Math.max(1,Math.abs(dy)));px=cx+dx*f;py=cy+dy*f;an=Math.atan2(dy,dx); }
    const z=(e.warn?15:10.5)*k;x.save();x.translate(px,py);x.rotate(an);x.fillStyle=col;x.beginPath();x.moveTo(z,0);x.lineTo(-z*.7,z*.85);x.lineTo(-z*.3,0);x.lineTo(-z*.7,-z*.85);x.closePath();x.fill();x.restore();
    if(used.some(u=>Math.hypot(u[0]-px,u[1]-py)<40*k))continue;used.push([px,py]);                              // two marks together: only the nearer one gives its distance
    x.fillStyle=col;x.textAlign='center';x.font=font(700,10.5);ls(.3);x.fillText(dist+' m',...keepIn(x,dist+' m',px,py-(an>1?16*k:-24*k),10.5*k,k)); }
  if(G.cap){ const c=CAPT[G.cap.k],by=capY(k)+(G.dmg||G.hint?54*k:0),cl='rgb('+c[2].map(v=>Math.round(v*255)).join()+')';x.globalAlpha=clamp(Math.min(G.cap.t*9,(G.cap.dur-G.cap.t)*4),0,1);x.textAlign='center';x.fillStyle='rgba(8,8,10,.66)';x.fillRect(W/2-150*k,by,300*k,46*k);x.fillStyle=cl;x.fillRect(W/2-150*k,by,300*k,2.5*k);
    x.font=font(800,16);ls(1.4);x.fillText(c[0],W/2,by+21*k);x.fillStyle=ink(.94);x.font=font(500,12);ls(.2);x.fillText(c[1],W/2,by+38*k);x.globalAlpha=1; } }
// The camera flies its own path: a heavy, never-overshooting follower of the ship, so it glides where the ship twitches.  It keeps out of the rock behind it and lets the ship sit low in the picture.
const glide=(o,k,to,w,dt)=>{const d=(o[k]||0)-to,vk='_'+k,j=(o[vk]||0)+w*d,e=Math.exp(-w*dt);o[k]=to+(d+j*dt)*e;o[vk]=((o[vk]||0)-w*j*dt)*e;};
// Three things it does with the canyon.  It turns toward where the middle of the floor will have gone in a second or two, and swings round behind the ship as it does.  When rock comes between it and the ship it
// closes in first, then steps aside, and only then rises.  And whatever it does, the whole ship stays on the screen: the last lines see to that.
const TURN={max:12,near:35,far:165,k:.95,slide:4,w:1.5},CLOSE={least:14,wide:10,w:8,back:1.7,hold:.35},SWING={tall:14,step:3,max:12,w:6,back:2,hold:.4},TAIL=3.6;            // degrees at most, metres ahead that the bend is read over, share of it taken, degrees for a full slide, rad/s.  Metres, degrees wider when close, rad/s in and out, s.  TAIL: the wingtips are this far behind the ship's middle
const halfSpan=()=>{const a=(G.hero.roll+CAM.roll)*.01745;return (G.parts.L===2&&G.parts.R===2?3.6:6.6)*Math.abs(Math.cos(a))+1.2*Math.abs(Math.sin(a))+.25;};
// The rule that keeps the ship whole.  Every point of its outline, as rolled, banked and yawed this frame, is measured in the camera's own axes.  From those comes how far aside the camera may stand for all of them to be
// inside the screen less the margin; the camera eases up to that and never passes it.  If there is hardly any room, the view opens until there is.  Up and down, the camera tips instead.
const KEEP={room:.45,top:.30,foot:.12,max:114};                                                      // metres of play the ship must always have, share of the height kept clear above and below it, widest view
function keepWhole(m){ const P=hullPoints(),D=.0174533,asp=W/H;let room=0;
  for(let n=0;n<3;n++){ const cw=Math.cos(CAM.yaw*D),sw=Math.sin(CAM.yaw*D),cr=Math.cos(CAM.roll*D),sr=Math.sin(CAM.roll*D);
    // up and down
    { const cp=Math.cos(CAM.pitch*D),sp=Math.sin(CAM.pitch*D),t=Math.tan(CAM.fov*D/2);let hi=-9,lo=9;for(const p of P){const x=p[1]-CAM.x,y=p[2]-CAM.y,z=p[3]-CAM.h,a=x*cw-y*sw,b=x*sw+y*cw,F=Math.max(3,b*cp+z*sp),e=((z*cp-b*sp)*cr-a*sr)/F;hi=Math.max(hi,e);lo=Math.min(lo,e);}
      const A1=t*(1-2*KEEP.top),A0=-t*(1-2*KEEP.foot);if(lo<A0)CAM.pitch+=(Math.atan(lo)-Math.atan(A0))/D;else if(hi>A1)CAM.pitch+=(Math.atan(hi)-Math.atan(A1))/D; }
    // from side to side: s is where a point is, across; F how far off.  All need  -K*F <= s - move <= K*F
    const cp=Math.cos(CAM.pitch*D),sp=Math.sin(CAM.pitch*D),Q=P.map(p=>{const x=p[1]-CAM.x,y=p[2]-CAM.y,z=p[3]-CAM.h,a=x*cw-y*sw,b=x*sw+y*cw;return [a*cr+(z*cp-b*sp)*sr,Math.max(3,b*cp+z*sp)];}),k=asp*(1-2*m);
    let K=Math.tan(CAM.fov*D/2)*k,lo=-1e9,hi=1e9;const ends=()=>{lo=-1e9;hi=1e9;for(const q of Q){lo=Math.max(lo,q[0]-K*q[1]);hi=Math.min(hi,q[0]+K*q[1]);}};ends();
    if(hi-lo<2*KEEP.room){ for(const q of Q)for(const r of Q)K=Math.max(K,(r[0]-q[0]+2*KEEP.room)/(q[1]+r[1]));CAM.fov=Math.min(KEEP.max,2*Math.atan(K/k)/D);ends(); }
    const mid=(lo+hi)/2,h=Math.max(0,(hi-lo)/2),kn=.4*h,o=Math.abs(mid),mv=n?clamp(0,lo,hi):o>kn?mid-Math.sign(mid)*(kn+(h-kn)*Math.tanh((o-kn)/Math.max(1e-6,h-kn))):0;room=h/cr;CAM.x+=mv/cr*cw;CAM.y-=mv/cr*sw; }
  return room; }
// Round 5's camera.  It runs along the middle of the canyon and goes only part of the way with the ship, aside and up, so that the ship is seen to fly about the frame.  It looks along the canyon's bend,
// which is known from the map, so nothing here is late and nothing drifts.  Through a narrow gap it follows the ship all the way.  It rises for rock that would touch it or hide the ship.
function flyCam5(v,sk){ const h=G.hero,dt=clamp(G.t-vwT,0,.1);vwT=G.t;const s=TS(),q=canyonAt(s),cb=canyonAt(s-v.d).c+bow(s),b0=baseAt(s)+(h.ride||0);                       // it goes all the way with what the ground makes the ship rise, so the ship keeps its place in the picture
  let th=0;for(const g of GATES)if(h.a<g.h&&Math.abs(h.x-g.x)<9)th=Math.max(th,smooth(-230,-90,s-g.s)*(1-smooth(v.d+16,v.d+90,s-g.s)));
  const kx=v.out+(1-v.out)*th,kz=v.rise+(1-v.rise)*th*.6,ox=(h.x-q.c)*kx,az=CRUISE+(h.a-(h.ride||0)-CRUISE)*kz;
  if(v.fresh||Math.abs(ox-v.ox)>28||Math.abs(az-v.oz)>28){v.fresh=0;v.ox=ox;v.oz=az;v._ox=v._oz=0;v.lift=0;v._lift=0;v.yw=null;}
  if(h.alive){glide(v,'ox',ox,14,dt);glide(v,'oz',az,12,dt);}
  const yw=Math.atan(lookTan(s))*57.2958,X=cb+v.ox,Y=-v.d,Z=b0+v.oz+v.up;let need=0;
  for(const t of [0,.12,.25,.4]){const S=s+SCROLL*G.spd*t,cx=canyonAt(S-v.d).c+bow(S)+v.ox;for(const o of [-1.5,1.5])need=Math.max(need,floorH(cx+o,S+Y)+2-Z);
    if(h.alive&&t<.3){const hx=h.x-q.c+canyonAt(S).c+h.vx*t,hz=h.z+h.va*t+.5;for(let u=.16;u<1;u+=.07){const x=hx+(cx-hx)*u,w=3.4*(1-u)+1.4*u,f=Math.max(floorH(x-w,S+Y*u),floorH(x+w,S+Y*u))+.5;need=Math.max(need,(f-hz-(Z-hz)*u)/u);}}}
  glide(v,'lift',clamp(need,0,34),need>v.lift?11:2.6,dt);v.lift=Math.max(0,v.lift);
  v.bx=cb;CAM.x=X;CAM.y=Y;CAM.h=Math.max(Z+v.lift,floorH(X-1.5,s+Y)+1.2,floorH(X+1.5,s+Y)+1.2);CAM.yaw=yw;CAM.fov=v.fov;E.ground.azHalf=v.az;E.ground.dNear=v.near;
  CAM.pitch=v.pitch-(CAM.h-Z)*.37+sk*.3*Math.sin(G.t*41);CAM.roll=-clamp(h.roll,-60,60)*.05*(h.alive?1:0)+sk*.35*Math.sin(G.t*33);if(h.alive)v.room=keepWhole(v.m); }
function flyCam(v,sk){ if(v.n){flyCam5(v,sk);return;}const h=G.hero,dt=clamp(G.t-vwT,0,.1);vwT=G.t;const s=TS();
  if(h.alive&&v.m&&Math.abs(h.z-v.z)>25){v.z=h.z;v._z=0;}                                              // put somewhere else (a test)
  if(h.alive){ glide(v,'x',h.x+h.vx*(v.m?.13:.10),v.m?11:9,dt);glide(v,'z',h.z+h.va*(v.m?.19:.08),8,dt); }                      // the new camera keeps up with a dive: hanging back above it made it look steeply downglide(v,'r',-clamp(h.roll,-60,60)*v.lean,3.6,dt);
  const gap=h.gs===undefined?20:h.gs,lowK=1-smooth(3,15,gap);glide(v,'lo',lowK,2.2,dt);glide(v,'sp',G.spd*(h.alive?Math.hypot(SCROLL,h.vx,h.va)/SCROLL:.6),2.5,dt);
  const bend=Math.atan((canyonAt(s+TURN.far).c-canyonAt(s+TURN.near).c)/(TURN.far-TURN.near))*57.2958*TURN.k,to=TURN.max*Math.tanh((bend+(h.alive?clamp(h.vx/VX,-1.2,1.2)*TURN.slide:0))/TURN.max);
  if(v.fresh){v.fresh=0;v.w=to;}glide(v,'w',to,TURN.w,dt);
  const upAt=d=>v.up*(1-v.low*v.lo)*(.25+.75*d/v.d);
  // Rock where the camera is about to be: most often the wall, when the ship flies along it.  The camera swings round behind the ship to the free side, just far enough, rather than climbing over; the ship stays in the middle of the picture.
  // overAt: how far it would have to rise in the next half second, swung round by a degrees
  const overAt=(a,d)=>{const y=(v.w+a)*.01745,X=v.x-d*Math.sin(y),Y=s-d*Math.cos(y),Z=v.z+upAt(d),go=h.tx-h.x;let m=0;for(let q=0;q<=.5;q+=.1){const mv=h.vx>0?Math.min(h.vx*q,Math.max(0,go)+2):Math.max(h.vx*q,Math.min(0,go)-2);for(const o of [-1.5,1.5]){const n=floorH(X+mv+o,Y+SCROLL*G.spd*q)+2-Z;if(q<.16||n<SWING.tall)m=Math.max(m,n);}}return m;};             // a wall too tall to rise over counts only when it is about to touch: further on, the ship itself has to turn away from it, and the camera goes with the ship
  if(v.m&&h.alive){ const was=v.swT||0,sd=was?Math.sign(was):h.x>canyonAt(s).c?1:-1,n0=overAt(0,v.d);let a=0,m=n0;
    if(n0>.3){v.swA=G.t;for(let k=SWING.step;k<=SWING.max&&m>.3;k+=SWING.step)for(const g of [sd,-sd]){const n=overAt(g*k,v.d);if(n<m-.5){m=n;a=g*k;}if(n<=.3)break;}if(was&&Math.sign(a)===Math.sign(was)&&Math.abs(a)<Math.abs(was))a=was;}
    else if(G.t-(v.swA||-9)<SWING.hold)a=was;
    v.swT=a;glide(v,'sw',a,a?SWING.w:SWING.back,dt); }
  const yw=v.m?clamp(v.w+v.sw,-16,16):v.w,sy=Math.sin(yw*.01745),cy=Math.cos(yw*.01745);
  // how far the camera would have to rise, d behind and o aside, to see the ship over the rock between them, now and a fifth of a second on
  const see=(d,o)=>{ let m=-9;for(const q of [0,.2]){ const S0=s+SCROLL*G.spd*q,X0=h.x+h.vx*q,Z0=h.z+h.va*q+.4,cx=v.x+h.vx*q-d*sy+o*cy,yy=-d*cy-o*sy,H=v.z+h.va*q+upAt(d);
      for(let t=8;t<d+3;t+=3){ const u=Math.min(1,t/d),X=X0+(cx-X0)*u,w=4*(1-u)+1.8*u,Z=Z0+(H-Z0)*u,f=Math.max(floorH(X-w,S0+yy*u),floorH(X+w,S0+yy*u));m=Math.max(m,(f+.4+1.4*u-Z)/u); } }return m; };
  const half=Math.tan((v.fov+CLOSE.wide)*.008727)*W/H,least=clamp(TAIL+halfSpan()/(half*(v.m?1-2*v.m:.92)),CLOSE.least,v.d),step=v.m?Math.max(0,v.room||0)*.7:2;let d=v.d,off=0,lift=0;
  if(h.alive&&see(d,0)>.3){ v.bl=G.t;while(d>least&&see(d,0)>.1)d=Math.max(least,d-3);
    if(d===least){ let need=see(d,0);if(need>.1){ const sd=v.side||(h.x>v.x?1:-1);for(const o of v.m?(step>.8?[step*sd,-step*sd]:[]):[2*sd,-2*sd,4*sd,-4*sd,6*sd,-6*sd]){const n=see(d,o);if(n<need-.3){need=n;off=o;}if(n<=.1)break;}v.side=Math.sign(off);lift=Math.max(0,need); } } }
  else if(G.t-(v.bl||-9)<CLOSE.hold){d=Math.min(d,v.dT||d);off=v.off;lift=v.lift;}else v.side=0;                                      // rock often comes in twos: wait a moment before letting go
  // a camera this close follows through the gap the ship has just used: it starts to rise half a second before rock that stands in its own way
  if(v.m&&h.alive)lift=Math.max(lift,overAt(v.sw,d));
  v.dT=d;glide(v,'cl',v.d-d,v.d-d>v.cl?CLOSE.w:CLOSE.back,dt);v.cl=clamp(v.cl,0,v.d-Math.min(v.d,CLOSE.least));glide(v,'off',off,off?6:2.5,dt);glide(v,'lift',clamp(lift,0,40),lift>v.lift?9:2.5,dt);v.lift=Math.max(0,v.lift);
  d=v.d-v.cl;let ox=v.x-d*sy+v.off*cy,oy=-d*cy-v.off*sy;
  let fov=v.fov+v.rush*(clamp((v.sp-1)*3,-1,.6)+(v.m?0:.7*v.lo))+CLOSE.wide*v.cl/(v.d-CLOSE.least);                               // speed is felt at the edges: wider when it really goes faster, when the ground is close, and when the camera is
  // the ship stays whole: first it may not drift further aside than there is room for, then the view opens if that is still not enough
  if(h.alive&&!v.m){ const span=halfSpan(),far=(h.x-ox)*sy-oy*cy-TAIL,room=Math.max(1,far*Math.tan(fov*.008727)*W/H*.93-span),lat=(h.x-ox)*cy+oy*sy,k=.6*room,over=Math.abs(lat)-k,l2=over>0?Math.sign(lat)*(k+(room-k)*Math.tanh(over/(room-k))):lat;
    ox+=(lat-l2)*cy;oy-=(lat-l2)*sy;fov=Math.max(fov,2*Math.atan((Math.abs(l2)+span)/(Math.max(6,far)*.93)*H/W)*57.2958); }
  CAM.x=ox;CAM.y=oy;CAM.h=v.z+upAt(d)+v.lift;const gr=Math.max(floorH(ox,s+oy),floorH(ox+4*sy,s+oy+4*cy),floorH(ox-1.5,s+oy),floorH(ox+1.5,s+oy))+1.2;if(CAM.h<gr){v.lift+=gr-CAM.h;CAM.h=gr;}
  const dn=Math.atan2(CAM.h-h.z,d)*57.2958+v.pitch;                                                                       // how far under the middle of the picture the ship sits: the camera only tips down when that passes 22 degrees
  const tip=2*Math.log(1+Math.exp((dn-(v.dn||22))/2));                       // and the close camera tips by 5 degrees at most: past that the ship rides lower on the screen, until keepWhole says stop
  CAM.fov=Math.min(fov,108);CAM.yaw=yw;E.ground.azHalf=v.az;E.ground.dNear=v.near||4;CAM.pitch=v.pitch-(v.m?5*Math.tanh(tip/5):tip)+sk*.3*Math.sin(G.t*41);CAM.roll=v.r+sk*.35*Math.sin(G.t*33);if(h.alive&&v.m)v.room=keepWhole(v.m); }
// The rear view: a small mirror under the damage picture, there only while a scout is behind.  It follows one of them, the one about to fire if there is one, and draws in on it when it is far off.  Left and right are as in a mirror.
const RV={on:false,show:0,e:null,az:0,el:0,fov:40,t:0,cam:{x:0,y:-9,h:0,yaw:180,pitch:0,roll:0,fov:40},far:600,res:1.5,w:206,h:102,top:108};
function rearView(){ if(G.top){RV.on=false;RV.show=0;S.mirror=null;return;}const h=G.hero,s=TS(),dt=clamp(G.t-RV.t,0,.1);if(G.t<RV.t)RV.show=0;RV.t=G.t;let near=null,nd=1e9,hot=null;
  if(G.fly&&vw&&h.alive&&G.mode==='play')for(const e of G.fo){ const y=e.s-s,D=Math.hypot(e.x-h.x,y,e.z-h.z);if(y>(e===RV.e?-10:-18)||D>RV.far)continue;if(e.warn)hot=e;if(e===RV.e)nd=-1,near=e;else if(D<nd){nd=D;near=e;} }
  const e=hot||near,was=RV.show;RV.show=clamp(RV.show+(e?dt/.25:-dt/.4),0,1);RV.on=RV.show>0||!!e;RV.e=e;S.mirror=null;if(!RV.on)return;
  for(const f of G.fo){ const q=f.trace||(f.trace=[]),l=q[q.length-1];if(!l||G.t-l[3]>.08)q.push([f.x,f.s,f.z,G.t]);while(q.length&&G.t-q[0][3]>2.6)q.shift(); }                  // where each has just been, for the thin line behind it
 
  const C=RV.cam;C.x=h.x;C.h=h.z+2.6;
  if(e){ const dx=e.x-C.x,dy=C.y-(e.s-s),dz=e.z-C.h,D=Math.hypot(dx,dy,dz),az=clamp(Math.atan2(dx,Math.max(4,dy))*57.2958,-55,55),el=clamp(Math.atan2(dz,Math.hypot(dx,dy))*57.2958,-15,70),f=clamp(4.4*2*Math.atan(5.5/D)*57.2958,11,56);
    if(!was){RV.az=az;RV.el=el;RV.fov=f;RV._az=RV._el=RV._fov=0;}glide(RV,'az',az,5,dt);glide(RV,'el',el,5,dt);glide(RV,'fov',f,3,dt); }
  C.yaw=180-RV.az;C.pitch=RV.el;C.fov=RV.fov;const k=W/390,w=RV.w*k;S.mirror={cam:C,x:W/2-w/2,y:RV.top*k,w,h:RV.h*k,res:RV.res,show:smooth(0,1,RV.show),hide:SHIP,gain:2.4,add:.02}; }
// where a label's middle and baseline go so that all of it is inside the picture and off the pause button (44 px, 14 from the corner); h: height of the letters
const keepIn=(x,t,px,py,h,k)=>{const w=x.measureText(t).width/2+6*k;px=clamp(px,w,W-w);py=clamp(py,h+6*k,H-8*k);return [px,px+w>W-62&&py-h<62?62+h:py];};
const capY=k=>(126+(RV.h+4)*(G.fly?smooth(0,1,RV.show):0))*k;                                       // the captions make room for it
function hudMirror(x,k,font,ls){ const m=S.mirror;if(!m)return;const e=RV.e,hot=e&&e.warn,col=hot?((G.t*9|0)%2?'#fff':'rgba(255,60,45,1)'):'rgba(255,255,255,.55)';x.globalAlpha=m.show;x.shadowColor='transparent';
  // the path of each over the last seconds, so that the loop can be read even when the craft is a few pixels
  { const c=m.cam,D=.0174533,y=c.yaw*D,p=c.pitch*D,sy=Math.sin(y),cy=Math.cos(y),sp=Math.sin(p),cp=Math.cos(p),f=m.h/2/Math.tan(c.fov*D/2),s=TS();x.save();x.beginPath();x.rect(m.x,m.y,m.w,m.h);x.clip();x.lineWidth=1.1*k;
    const at=(X,S0,Z)=>{const a=X-c.x,b=S0-s-c.y,d=Z-c.h,w=a*sy+b*cy,F=w*cp+d*sp;return F<4?null:[m.x+m.w/2-f*(a*cy-b*sy)/F,m.y+m.h/2-f*(d*cp-w*sp)/F];};
    for(const o of G.fo)if(o.trace)for(let i=1,a=null;i<=o.trace.length;i++){ const q=o.trace[i-1],n=o.trace[i],P=a||at(q[0],q[1],q[2]),N=n?at(n[0],n[1],n[2]):at(o.x,o.s,o.z);if(P&&N){x.strokeStyle='rgba(255,150,70,'+(.75*clamp(1-(G.t-q[3])/2.6,0,1)).toFixed(2)+')';x.beginPath();x.moveTo(P[0],P[1]);x.lineTo(N[0],N[1]);x.stroke();}a=N; }x.restore(); }
  x.lineWidth=1*k;x.strokeStyle=col;x.strokeRect(m.x,m.y,m.w,m.h);x.fillStyle=col;x.fillRect(m.x,m.y,m.w,2.5*k);x.textAlign='left';x.font=font(600,9.5);ls(1.6);x.fillText('BEHIND',m.x+8*k,m.y+15*k);
  if(e){x.textAlign='right';x.font=font(600,11);ls(.3);x.fillText(Math.round(Math.hypot(e.x-G.hero.x,e.s-TS(),e.z-G.hero.z))+' m',m.x+m.w-8*k,m.y+15*k);}x.globalAlpha=1; }
// A lost wing is gone from the model too, and from its shadow: the triangles outboard of the break are left out.
const wingCuts=()=>E.setCuts('ship',{L:x=>x<-3.5,R:x=>x>3.5,LR:x=>Math.abs(x)>3.5});
function drawFly(){ SHIP.hide=(G.parts.L===2?'L':'')+(G.parts.R===2?'R':'');
  const t=G.top;                                        // from above the pair lies close together on the picture: a little wider and much less bright, or the two glows join into one white block
  for(const b of G.sh){ const f=clamp((b.far-b.r)/40,0,1),L=Math.min(26,b.r),w=b.d>1?1.4:1,x=b.x-b.ux*L,y=b.y-b.uy*L,z=b.z-b.uz*L;E.rib(x,y,z,b.x,b.y,b.z,(t?.6:.42)*w,2,.10,.55,1,(t?.3:1.4)*f);E.rib(x,y,z,b.x,b.y,b.z,(t?.24:.11)*w,2,t?.85:.75,t?.97:.95,1,(t?.55:8)*f); } }

// ------------------------------------------------------------------ the version seen from above (game/TOPDOWN.md).  The plain page starts it; #chase starts the chase game
// The camera looks down the canyon from above and behind the home point: a spot over the canyon's middle, TOP.high m over the floor, that runs along at the level's speed.  The ship flies at that one height.
// The thumb owns the ship's place on the picture (G.tp, as shares of the picture's width and height); where that is in the world is cast through the camera every frame, never the other way round.
// down: degrees the camera looks down.  fov: top to bottom.  up, back: metres from the home point.  top, foot: the box the ship's centre stays in (share of the height; CSS px above the bottom at 390 wide).
// side: share of the width kept clear beside the ship.  gap: metres of air kept between hull and rock.  press: px of thumb travel into rock that are forgiven.  az, near: the ground's fan.  shot, reach: seconds between pairs, metres a bolt goes.
const TOP={down:35,fov:48,up:138,back:121,high:25,top:.38,foot:112,side:.04,gap:.3,press:5,az:36,near:6,shot:.132,reach:760},TOPV={top:1};
// where the home point sits, as a share of the picture's height down from the top (.775)
const TOPHOME=.5+.5*Math.tan(Math.atan2(TOP.up,TOP.back)-TOP.down*.0174533)/Math.tan(TOP.fov*.0087266);
const topZ=(y=0)=>baseAt(TS()+y)+TOP.high;             // the surface the ship flies on, y metres ahead of the home point: that far over the floor's smoothed line, wherever in the box it is
// The camera turns with the bends, eased (a spring that never overshoots), and never rolls or shakes.  dt 0: set where it is
function topCam(dt){ const s=TS(),c=G.tc,to=Math.atan((canyonAt(s+180).c-canyonAt(s-60).c)/240)/.0174533;if(!c.on){c.on=1;c.yaw=to;c._yaw=0;}else if(dt>0)glide(c,'yaw',to,2.5,dt);topAim(); }
function topAim(){ const s=TS(),y=G.tc.yaw*.0174533;CAM.x=canyonAt(s).c-TOP.back*Math.sin(y);CAM.y=-TOP.back*Math.cos(y);CAM.h=topZ()+TOP.up;CAM.yaw=G.tc.yaw;CAM.pitch=-TOP.down;CAM.roll=0;CAM.fov=TOP.fov;E.ground.azHalf=TOP.az;E.ground.dNear=TOP.near;if(G.sk)skullTip(); }
// the spot on the level plane at height z that is seen at X, Y of the picture (CSS px), by the camera as it stands, drawn or not
function topCast(X,Y,z){ const D=.0174533,f=H/2/Math.tan(CAM.fov*D/2),sy=Math.sin(CAM.yaw*D),cy=Math.cos(CAM.yaw*D),sp=Math.sin(CAM.pitch*D),cp=Math.cos(CAM.pitch*D),a=(X-W/2)/f,u=(H/2-Y)/f,fw=cp-u*sp,t=(z-CAM.h)/Math.min(-.02,sp+u*cp);return [CAM.x+t*(sy*fw+cy*a),CAM.y+t*(cy*fw-sy*a)]; }
// the same on the surface the ship flies on, which rises and falls gently with the ground: found in a few steps
function topRay(X,Y){ let q=topCast(X,Y,topZ());for(let i=0;i<3;i++)q=topCast(X,Y,topZ(q[1]));return q; }
// the ship's true outline about its own middle: [part, right, ahead, up].  Level, nose along the camera's way.  What the eye sees of a bank or a dip never moves it
function topHull(){ const h=G.hero,keep=[h.roll,h.pitch,h.x,h.y,h.z];h.x=h.y=h.z=0;h.roll=h.pitch=0;h.yaw=G.tc.yaw;const o=hullPoints().map(p=>[p[0],p[1],p[2],p[3]]);[h.roll,h.pitch,h.x,h.y,h.z]=keep;shipPose();return o; }
// is there air round every point of the ship with its middle at x, y (y: metres ahead of the home point)?
function topFree(O,x,y){ const s=TS()+y,z=topZ(y);for(const p of O)if(floorH(x+p[1],s+p[2])>z+p[3]-TOP.gap)return false;return true; }
// the top of a rock that stands in the way (not the walls, not the floor)
const standTop=(x,s)=>blockTop(x,s,false,ROCKS.stand)+relief(x,s);
// half the ship's width on the picture when its middle is at x, y
function topHalf(O,x,y){ const z=topZ(y),X=camPt(x,y,z).X;let m=0;for(const p of O)m=Math.max(m,Math.abs(camPt(x+p[1],y+p[2],z+p[3]).X-X));return m; }
// the limits of the box (TF3) for a ship seen at Y
function topBoxX(O,X,Y){ const q=topRay(X,Y),m=(TOP.side+.001)*W+topHalf(O,q[0],q[1]);return [m,W-m]; }
const topBoxY=()=>[TOP.top*H,H-TOP.foot*W/390];
// may rock put the ship there?  Whole, inside the sides of the picture, and not below the box
function topIn(O,x,y){ const X=camPt(x,y,topZ(y)),m=TOP.side*W+topHalf(O,x,y);return X.X>=m-.5&&X.X<=W-m+.5&&X.Y<=topBoxY()[1]+.5; }
// the nearest free spot: to the side first (sd: the side to try first), then back.  Inside the picture if that costs no more than a few metres; else simply the least push, and topMove eases the ship back in
function topAside(O,x,y,sd){ for(const [held,far] of [[true,4],[false,60]])for(let m=.25;m<=far;m+=.25)for(const [dx,dy] of [[sd,0],[-sd,0],[0,-1],[sd*.7,-.7],[-sd*.7,-.7],[0,1]])if(topFree(O,x+dx*m,y+dy*m)&&(!held||topIn(O,x+dx*m,y+dy*m)))return [x+dx*m,y+dy*m];return [x,y]; }
// what the rock under a point of the ship is called
const topName=(x,s,z)=>standTop(x,s)>z?'the standing rock':rockName(x,s);
// Rock that has come to the ship (TO3).  Only rock standing in the channel can take it nose-first: the walls, and the blocks fallen against them, never do (topWall below slides the ship aside in time).
// A standing rock under the nose or the body: lost.  Under a wing alone it holds the ship off by the least needed and costs that wing.  A wall costs nothing here.
function topRock(O,x,y){ if(topFree(O,x,y))return [x,y];const h=G.hero,s=TS()+y,z=topZ(y);let wing=null;
  for(const p of O){ const X=x+p[1],S=s+p[2],low=z+p[3]-TOP.gap;if(floorH(X,S)<=low||standTop(X,S)<=low)continue;h.x=x;h.y=y;h.z=z;if(p[0]==='N'||p[0]==='B'){crash('You flew nose-first into the standing rock.');return [x,y];}wing=wing||p; }
  if(wing){G.hard=1;const side=wing[1]<0?-1:1;topHurt(side,'clipped the standing rock',[wing[0],x+wing[1],y+wing[2],z+wing[3]]);return topAside(O,x,y,-side);}
  return topAside(O,x,y,x>canyonAt(s).c?-1:1); }
// The walls' edge, seen ahead.  For every WALL.cell metres along the level: the stretches where the ship's middle is clear of the walls (standing rock left out: that is flown round), measured from the
// canyon's middle there, because that is what a still ship holds to in a bend.  Worked out once, as it comes near.
const WALL={cell:2,ahead:80,slide:.22,step:1.5};                        // metres a cell; metres looked ahead; metres of sideways room given up for every metre still to go (27 m/s of slide at 125 m/s)
function wallRuns(O,i){ let r=G.wallC.get(i);if(r)return r;const s=i*WALL.cell,z=baseAt(s)+TOP.high,q=canyonAt(s),free=x=>{for(const p of O){const X=x+p[1],S=s+p[2],low=z+p[3]-TOP.gap;if(floorH(X,S)>low&&standTop(X,S)<=low)return false;}return true;},
    edge=(a,b)=>{for(let k=0;k<4;k++){const m=(a+b)/2;free(m)?a=m:b=m;}return a;},lo=q.c-q.w-14,hi=q.c+q.w+14;r=[];let from=null,prev=lo,was=false;
  for(let x=lo;x<=hi;x+=WALL.step){ const f=free(x);if(f&&!was)from=x===lo?lo:edge(x,prev);else if(!f&&was)r.push([from,edge(prev,x)]);was=f;prev=x; }if(was)r.push([from,prev]);for(const a of r){a[0]-=q.c;a[1]-=q.c;}G.wallC.set(i,r);return r; }
// How far left and right the middle may be, y metres ahead of the home point, for a ship at x: every jag within WALL.ahead closes the way in gently before it arrives.  [left, right, where along the level the left one is, the right one]
function topWall(O,x,y){ const s=TS()+y,i0=Math.floor(s/WALL.cell),n=WALL.ahead/WALL.cell,c=canyonAt(s).c;let L=-1e9,R_=1e9,sl=s,sr=s,a=x-c,b=x-c;
  for(let k=0;k<=n;k++){ const runs=wallRuns(O,i0+k),next=wallRuns(O,i0+k+1);let best=null,bv=-1e9;for(const r of runs){const v=Math.min(r[1],b)-Math.max(r[0],a);if(v>bv){bv=v;best=r;}}if(!best)continue;
    // between two cells the narrower counts
    let l=best[0],r=best[1];let n1=null,nv=0;for(const m of next){const v=Math.min(m[1],r)-Math.max(m[0],l);if(v>nv){nv=v;n1=m;}}if(n1){l=Math.max(l,n1[0]);r=Math.min(r,n1[1]);}
    const d=Math.max(0,(i0+k)*WALL.cell-s);if(l-WALL.slide*d>L){L=l-WALL.slide*d;sl=(i0+k)*WALL.cell;}if(r+WALL.slide*d<R_){R_=r+WALL.slide*d;sr=(i0+k)*WALL.cell;}a=l;b=r; }
  if(L>R_){const m=(L+R_)/2;L=R_=m;}return [c+L,c+R_,sl,sr]; }
// what the thumb has pushed into: the rock just past the edge that stopped it
function wallName(O,w,sd,y){ const x=sd<0?w[0]:w[1],s=sd<0?w[2]:w[3],z=baseAt(s)+TOP.high;let half=0;for(const p of O)half=Math.max(half,sd*p[1]);for(let e=.5;e<8;e+=.5)for(const d of [0,3,-3,6]){const X=x+sd*(half+e),S=s+d;if(floorH(X,S)>z-1)return rockName(X,S);}return 'the canyon wall'; }
// a wing pays for rock: one hull point, at most one a second.  side: -1 left, 1 right
function topHurt(side,why,p){ const h=G.hero,k=side<0?'L':'R';if(!h.alive||G.t-G.hurtT<1)return;G.hurtT=G.t;G.nHits++;G.hull--;Music.muffle(G.hull<=1);setPart(k,1,why);grit(p,18,side);
  if(G.hull<=0)crash('Hull gone: you '+why+'.'); }
// What moves the ship without the thumb: rock, a wall coming, and a picture of a new size (G.placed: it is put in the nearest free place and nothing is asked of the rock).
// The thumb's place is written only when one of them did move it, so a still ship does not creep (TF2).  G.room: how many px of the picture a wall may still move it this frame
// (12 at 390 wide): a longer way out of a wall is gone over several frames, so a still ship is never thrown.  Standing rock holds it off at once (TO3).
function topHold(O){ const h=G.hero,tp=G.tp;let [x,y]=topRay(tp.u*W,tp.v*H);const x0=x,y0=y;
  G.hard=0;if(G.placed){ G.placed=0;G.hard=1;if(!topFree(O,x,y))[x,y]=topAside(O,x,y,x>canyonAt(TS()+y).c?-1:1); }else [x,y]=topRock(O,x,y);
  if(h.alive){const w=topWall(O,x,y),to=clamp(x,w[0],w[1]);if(to!==x&&topFree(O,to,y))x=to;}                                  // a wall coming: slid aside, no harm
  if(x!==x0||y!==y0){ const at=camPt(x,y,topZ(y)),du=at.X-tp.u*W,dv=at.Y-tp.v*H,d=Math.hypot(du,dv),k=!G.hard&&d>G.room&&h.alive?G.room/d:1;G.room=Math.max(0,G.room-d*k);tp.u+=du*k/W;tp.v+=dv*k/H;if(k<1)[x,y]=topRay(tp.u*W,tp.v*H); }
  return [x,y]; }
// The walls ahead are worked out a few cells a frame, as far as the thumb could throw the ship, so that a flick finds them ready.
function topAhead(O){ const i0=Math.floor(TS()/WALL.cell);for(let i=i0-20,made=0;i<=i0+180&&made<3;i++)if(!G.wallC.has(i)){wallRuns(O,i);made++;} }
// One frame of the ship: what holds it first, then the thumb.  The thumb's way is walked in short steps; at rock or at the box it slides along, and what is left over is thrown away.
function topMove(dt,O){ const h=G.hero,tp=G.tp;let [x,y]=topHold(O);
  if(!h.alive){h.x=x;h.y=y;h.z=topZ(y);return;}
  const px=h.pxX||0,py=h.pxY||0;h.pxX=h.pxY=0;const at=camPt(x,y,topZ(y));let X=at.X,Y=at.Y,into=0,hit=null;
  // the box (TF3): the thumb cannot take the ship out of it; rock can, and then it is eased back in, 4 px a frame at 60
  const ease=Math.min(G.room,Math.min(4,240*dt)*W/390),in1=(v,d,a,b)=>clamp(v+d,v<a?Math.min(a,v+ease):a,v>b?Math.max(b,v-ease):b),by=topBoxY(),ty=in1(Y,py,by[0],by[1]),bx=topBoxX(O,X,ty),was=topBoxX(O,X,Y);
  // the ship grows on the picture as it comes down: a side limit that it was inside holds it on the row where the step ends, at once (only a ship that rock put outside is eased back); with the finger still it counts in the 12 px a frame that walls may move it
  // (its width changes with its place across, so the limit is taken again where the step ends: after a jump it was 3 px generous for a frame)
  const held=X>=was[0]-.6&&X<=was[1]+.6,end=held&&px?topBoxX(O,clamp(X+px,bx[0],bx[1]),ty):bx,tx=held?(px?clamp(X+px,end[0],end[1]):X+clamp(clamp(X,bx[0],bx[1])-X,-G.room,G.room)):in1(X,px,bx[0],bx[1]);
  const dX=tx-X,dY=ty-Y,n=Math.min(400,Math.ceil(Math.max(Math.abs(dX),Math.abs(dY))/3));
  // (the wall ahead slides a ship whose thumb is moving it up or down; a still one only topHold moves, and gently)
  if(Math.abs(dX)>1e-6||Math.abs(dY)>1e-6){ for(let i=0;i<n;i++){
      if(dY){ const b=Y+dY/n,q=topRay(X,b),w=topWall(O,x,q[1]),to=py?clamp(q[0],w[0],w[1]):q[0];if(topFree(O,to,q[1])){ if(to!==q[0])X=camPt(to,q[1],topZ(q[1])).X;Y=b;x=to; } }
      if(dX){ const a=X+dX/n,q=topRay(a,Y),w=topWall(O,x,q[1]);                                                     // held by the wall ahead, or by rock as it is
        if((dX<0?q[0]>=Math.min(x,w[0])-1e-6:q[0]<=Math.max(x,w[1])+1e-6)&&topFree(O,q[0],q[1])){X=a;x=q[0];}else if(dX*px>0){into+=Math.abs(dX/n);hit=hit||[w,q[1]];} } }
    [x,y]=topRay(X,Y);tp.u=X/W;tp.v=Y/H; }
  h.x=x;h.y=y;h.z=topZ(y);
  // sideways into rock: a brush of a few pixels is forgiven; more costs the wing on that side
  G.press=(G.press||0)*Math.exp(-dt/.25)+into;
  if(into&&G.press>TOP.press*W/390){ const sd=dX<0?-1:1,w=hit[0];G.press=0;const p=O.reduce((m,q)=>sd*q[1]>sd*m[1]?q:m,O[0]);
    topHurt(sd,'pushed it into '+wallName(O,w,sd,hit[1]),[p[0],x+p[1],y+p[2],topZ(y)+p[3]]);if(!h.alive)return; }
  h.a=TOP.high;h.yaw=G.tc.yaw;shipPose();if(!topFree(O,x,y))G.overlaps++; }
// For the eye (TF8): the ship banks into a sideways move, dips its nose a little as it goes up the picture, and its plumes stretch.  vx, up: its speed on the picture, px/s at 390 wide
function topLean(vx,up,dt){ const h=G.hero,k=1-Math.exp(-dt/.05);G.svx+=(vx-G.svx)*k;G.svy+=(up-G.svy)*k;const e=1-Math.exp(-dt/.06);
  h.roll+=(clamp(G.svx*.1,-30,30)-h.roll)*e;h.pitch+=(-8*clamp(G.svy/420,0,1)-h.pitch)*e;h.vy=24*clamp(G.svy/420,0,1); }
// ship back on its place in the picture without moving the thumb or asking the rock (the title, and the card at the end of a flight)
function topCoast(dt){ topCam(dt);const h=G.hero;if(h.alive){const q=topRay(G.tp.u*W,G.tp.v*H);h.x=q[0];h.y=q[1];h.z=topZ(q[1]);h.yaw=G.tc.yaw;h.roll=h.pitch=0;} }
// A picture of a new size: the ship is put in the new picture's box at once, by the rule RESUME used to use (the nearest free place), so that the paused picture shows it where it will be
function topPlace(){ const h=G.hero,O=topHull();topCam(0);G.placed=1;let [x,y]=topHold(O);const at=camPt(x,y,topZ(y)),by=topBoxY(),Y=clamp(at.Y,by[0],by[1]),bx=topBoxX(O,at.X,Y),X=clamp(at.X,bx[0],bx[1]);
  // (where rock stands at that spot the nearest free one that is still in the box is taken: up first, since the new box's foot is what the ship is usually below)
  if(X!==at.X||Y!==at.Y){ found:for(let r=0;r<=240;r+=3)for(const [dx,dy] of [[0,-1],[1,0],[-1,0],[.7,-.7],[-.7,-.7],[0,1]]){ const Yn=clamp(Y+dy*r,by[0],by[1]),b=topBoxX(O,X+dx*r,Yn),Xn=clamp(X+dx*r,b[0],b[1]),q=topRay(Xn,Yn);
      if(topFree(O,q[0],q[1])){[x,y]=q;G.tp.u=Xn/W;G.tp.v=Yn/H;break found;} } }
  h.x=x;h.y=y;h.z=topZ(y);shipPose(); }
// the guns fire by themselves: a pair of bolts from the wing guns, straight down the canyon
function topGuns(dt){ const h=G.hero;h.fire-=dt;if(h.fire>0)return;h.fire=Math.max(0,h.fire+(G.rapid?.075:TOP.shot));const a=G.tc.yaw*.0174533,ux=Math.sin(a),uy=Math.cos(a);
  for(const sd of [-1,1]){ const w=E.meshAt(SHIP,sd*2.75,3.4,0);G.sh.push({x:w[0],y:w[1],z:w[2],x0:w[0],y0:w[1],z0:w[2],ux,uy,uz:0,dz:w[2]-topZ(w[1]),d:1+(G.pow-1)*.5,r:0,far:TOP.reach});G.fired++;flash(w[0],w[1]+.3,w[2],1.9,0,.05,2,.45,.85,1,2.2); }
  Snd.shot(); }
// A thumb for tests and film.  It moves like a finger: by so much from where it was.  'still', 'weave' (all over the box, walls and all), or 'casual' (a new spot every second or so, a little late, not too fast,
// clear of the walls; a rock standing ahead it shoots at from the middle, and if that is not down in time it goes round)
function topThumb(dt){ const h=G.hero,b=G.tbot;if(!b||b.kind==='still')return;b.t+=dt;let fx,fy;
  if(b.kind==='weave'){ fx=.5+.42*Math.sin(b.t*2.1);fy=.70+.16*Math.sin(b.t*1.3); }
  else{ if((b.wait-=dt)<=0){const r=n=>hsh(b.seed+b.n*7,n);b.n++;b.wait=.5+.9*r(1);b.gx=.30+.40*r(2);b.gy=.52+.32*r(3);}
    const s=TS(),rk=STACKS.find(k=>k[11]&&!k[5]&&k[0]-s>-40&&k[0]-s<800),gx=rk?(rk[0]-s>150?.5:G.tp.u<.5?.2:.8):b.gx,k=1-Math.exp(-dt/.22);fx=b.fx+(gx-b.fx)*k;fy=b.fy+(b.gy-b.fy)*k; }
  h.pxX=(h.pxX||0)+(fx-b.fx)*W;h.pxY=(h.pxY||0)+(fy-b.fy)*H;b.fx=fx;b.fy=fy; }
function topReset(){ G.placed=0;G.tp={u:.5,v:TOPHOME};G.tc={yaw:0};G.overlaps=0;G.nHits=0;G.hurtT=-9;G.press=0;G.wallC=new Map();G.red=0;G.tf=[];G.tb=[];G.tm=[];G.tw=[];G.fls=[];G.ti=0;G.inv=0;G.chain=0;G.stat={downed:0,best:0,whole:0,caps:0};G.svx=G.svy=0;G.tbot=null;const h=G.hero;h.fire=0;h.y=0;h.roll=h.pitch=h.vy=0;topCam(0);const q=topRay(G.tp.u*W,G.tp.v*H);h.x=q[0];h.y=q[1];h.z=topZ(q[1]);h.a=TOP.high;h.yaw=G.tc.yaw; }
function updateTop(dt){ if(G.mode!=='play')return;const h=G.hero;G.t+=dt;
  // on a slow frame the level moves 6 m: the camera and what holds the ship go on in steps of about 1 m, and the thumb is applied once, at the end
  const adv=SCROLL*G.spd*dt,steps=Math.max(1,Math.ceil(adv/1.1)),O=h.alive?topHull():null;G.room=11.9*W/390;
  for(let i=1;i<=steps;i++){ G.scroll+=adv/steps;topCam(dt/steps);if(i<steps&&h.alive)topHold(O); }
  const s=TS();patchWork();for(const k of STACKS)if(k[11]&&!k[5]&&k[4]<16)rockWear(k);
  if(h.alive){ if(G.auto)topThumb(dt);const u=G.tp.u,v=G.tp.v;topMove(dt,O);if(h.alive){topAhead(O);topLean((G.tp.u-u)*390/dt,(v-G.tp.v)*H*390/W/dt,dt);topGuns(dt);vents(dt);}cue(s>LEVEL-200?'open':canyonAt(s).D>.4?'canyon':'open'); }
  topBattle(dt);
  if((G.sk||G.skJ)&&skullStep(dt))return;
  G.shake=Math.max(0,G.shake-dt);G.shFl=Math.max(0,G.shFl-dt);if(G.labT>0)G.labT-=dt;if(G.dmg&&(G.dmg.t+=dt)>3.2&&h.alive)G.dmg=null;
  if(G.red>0){G.red=Math.max(0,G.red-dt);$('hurt').style.opacity=Math.min(1,G.red/.16);}                              // gone in a quarter of a second
  flyBolts(dt);effects(dt);
  if(h.alive&&!G.endT&&s>LEVEL){G.endT=G.t+.6;Music.stop(2.5);}
  if(G.endT&&G.t>=G.endT){G.endT=0;finish(h.alive);} }
// what a test asks: where the ship is, the limits it has at this moment (box and rock), the camera, and the floor's edges beside it.  All in CSS px of the picture
function topState(){ if(!G.top||!G.tc)return null;const h=G.hero,keep={x:h.x,y:h.y,z:h.z},O=topHull();Object.assign(h,keep);h.yaw=G.tc.yaw;shipPose();
  const p=camPt(h.x,h.y,h.z),ok=(X,Y)=>{const q=topRay(X,Y),w=topWall(O,h.x,q[1]);return q[0]>=Math.min(h.x,w[0])-.02&&q[0]<=Math.max(h.x,w[1])+.02&&topFree(O,q[0],q[1]);},by=topBoxY(),bx=topBoxX(O,p.X,p.Y);
  const go=(dx,dy,lim)=>{let X=p.X,Y=p.Y;for(let i=0;i<2000;i++){const a=dx?X+dx:X,b=dy?Y+dy:Y;if(dx&&(dx>0?a>lim:a<lim))return Math.abs(lim-X)<1&&ok(lim,Y)?lim:X;if(dy&&(dy>0?b>lim:b<lim))return Math.abs(lim-Y)<1&&ok(X,lim)?lim:Y;if(!ok(a,b))break;X=a;Y=b;}return dx?X:Y;};
  const q=canyonAt(TS()+h.y),base=baseAt(TS()+h.y);
  return {x:p.X,y:p.Y,box:{x0:go(-.5,0,bx[0]),x1:go(.5,0,bx[1]),y0:go(0,-.5,by[0]),y1:go(0,.5,by[1])},cam:{x:CAM.x,y:CAM.y,h:CAM.h,yaw:CAM.yaw,pitch:CAM.pitch,roll:CAM.roll,fov:CAM.fov},floor:{l:camPt(q.c-q.w,h.y,base).X,r:camPt(q.c+q.w,h.y,base).X}}; }
// ------------------------------------------------------------------ from above: the battles (game/TOPDOWN.md, TB)
// Every craft lives over the ground: s metres along the level, x across it, h above the plane the ship flies on.  Its nose is the way it is moving over that ground, always (TB1).
// q: metres from the canyon's middle, which a flight holds to through the bends.  u: metres from the camera's line of sight, which is what stays put on the picture (bolts, capsules).
const ROLE={
  drone:{sc:1.15,hp:2,score:100,guns:false,gain:.36,tint:[.92,1.06,1.36],lamp:[1,.60,.12],eng:[1,.66,.25]},
  scout:{sc:1.36,hp:5.5,score:150,guns:true,gain:.21,tint:[1,.80,.86],lamp:[1,.56,.08],eng:[1,.50,.10]},
  leader:{sc:1.62,hp:9,score:300,guns:true,gain:.26,tint:[1.75,.34,.22],lamp:[1,.08,.05],eng:[1,.34,.06]},
  heavy:{sc:2.6,hp:88,score:2500,guns:true,gain:.12,tint:[.62,.52,.62],lamp:[1,.04,.03],eng:[1,.20,.05]}};
const CR={half:5.9,long:6.2,px:26,near:12};      // the scout's half span and half length in metres; a craft is never drawn narrower than px on a 390 picture; near: metres of height within which it can be flown into
const EB={speed:150,over:18,least:1.55,most:10,lane:26.6,first:.6,hit:1.5,wide:1.7,len:10};   // their bolts: least speed down the picture (m/s), how much faster than the craft that fires them, least seconds to the ship's row, most in the air,
                                                                                          // the clear lane every volley leaves (m), seconds in the picture before a craft may fire, hit radius, spread of aim (m), drawn length (m)
const laneX=y=>CAM.x+(y-CAM.y)*Math.tan(G.tc.yaw*.0174533);
// half the way a craft may stray from the middle at s without its wing in the wall
const qRoom=(s,sc)=>Math.max(3,canyonAt(s).w-CR.half*sc-3);
// where the places of a formation are, the leader first: [metres across, metres further up the canyon]
function places(form,n,gap){ const o=[];for(let i=0;i<n;i++){ const k=Math.ceil(i/2),sd=i%2?-1:1;
    if(form==='V')o.push([sd*k*(gap||13),k*44]);else if(form==='line')o.push([sd*k*(gap||22),0]);else if(form==='echelon')o.push([(i-(n-1)/2)*(gap||13),i*42]);else o.push([0,i*(gap||44)]); }return o; }
// a craft: put ahead of the picture (y metres ahead of the home point)
function craft(fl,role,move,y,q,o){ const R_=ROLE[role],s=TS()+y,e=Object.assign({fl,role,move,s,q,h:0,vx:0,vs:-10,vh:0,yaw:180,pitch:0,roll:0,t:0,seen:0,hp:R_.hp,max:R_.hp,sc:R_.sc,flash:0,fires:[],brk:0,side:q<0?-1:1,away:false,first:true},o||{});
  e.x=canyonAt(s).c+clamp(q,-qRoom(s,e.sc),qRoom(s,e.sc));e.y=y;G.tf.push(e);fl.left++;fl.all.push(e);return e; }
function newFlight(o){ const fl={id:G.fls.length+1,left:0,all:[],lost:false,cap:o.cap||null,n:0,name:o.move};G.fls.push(fl);return fl; }
// a mark on the edge: where across the picture (u, metres from the camera's line) something will come in, or (flights) where in the canyon (q)
const announce=(edge,at,dur,y)=>G.tm.push(Object.assign({edge,y:y==null?(edge==='top'?420:-25):y,t:G.t,dur:dur||1.1},at));
const markX=m=>m.u!==undefined?laneX(m.y)+m.u:canyonAt(TS()+m.y).c+m.q;
const shipU=()=>G.hero.x-laneX(G.hero.y);
const shipQ=()=>G.hero.x-canyonAt(TS()+G.hero.y).c;
// what the level script calls.  o: move, n, form, role (the leader's: lead), q (the middle of the flight), v (m/s over the ground toward the ship), fire (the distances ahead at which its guns speak), cap (the leader's capsule)
function flight(o){ if(o.move==='diver'){ const u=shipU();announce('top',{u},1.75);G.tw.push({t:G.t+1,f:()=>{const fl=newFlight(o);craft(fl,o.lead||'scout','diver',600,laneX(600)+u-canyonAt(TS()+600).c,{u,v:o.v||75,fires:(o.fire||[]).slice()});}});return; }
  if(o.move==='overtake'){ const su=shipU(),sd=su>6?-1:su<-6?1:(o.side||1),u=su+sd*18;announce('bottom',{u},1.15);      // it comes where the mark showed, wherever the ship has gone since
    G.tw.push({t:G.t+1,f:()=>{const fl=newFlight(o);craft(fl,o.lead||'scout','overtake',-62,laneX(-62)+u-canyonAt(TS()-62).c,{u,v:o.v||30,side:sd,vs:SCROLL+165,yaw:0,phase:0});}});return; }
  const fl=newFlight(o),P=places(o.form||'V',o.n,o.gap);
  P.forEach((p,i)=>{ const role=i===0&&o.lead?o.lead:o.role||'scout',y=610+p[1],q=(o.q||0)+p[0],side=p[0]<0?-1:p[0]>0?1:(o.q<0?-1:1);
    craft(fl,role,o.move,y,q,{v:o.v==null?(o.move==='ambush'?5:o.move==='snake'?46:50):o.v,q0:o.q||0,amp:o.amp||21,s0:TS()+610,vs:-(o.v||5),fires:ROLE[role].guns&&(!o.who||o.who.includes(i))?(o.fire||[]).slice():[],side,i,to:o.to}); }); }
// the heavy: two passes.  Down one side with a scout on each wing, then up from behind, a half loop and a volley on the way back
function heavyComes(o){ const fl=newFlight({move:'heavy',cap:o.cap}),sd=o.side||1;announce('top',{q:sd*17},1.15);
  G.tw.push({t:G.t+1,f:()=>{ const e=craft(fl,'heavy','heavy',600,sd*15,{v:o.v||45,pass:1,sd,fires:[470,360]});for(const k of [-1,1])craft(fl,'scout','pass',690,sd*4+k*24,{v:o.v||45,q0:sd*4,side:k,vs:-45,fires:[480],i:k}); }}); }
// an overtake's way: straight and fast up past the ship, half a loop (the plane of it laid low, so that the top of it stays in the picture), a half roll, and back down the canyon.
// A scout pulls its loop near (`near` m ahead, more as the ship is up its box), so that the flip is seen, and then charges.  The heavy pulls it far out, to fire on the way back: `reach` m ahead of the ship's row, but no
// farther than `top` m, where the top of the loop is still inside the picture; a short loop (`time`) that barely lifts (`flat`) and ends almost still over the ground (`v1`), so that the volley has TB6's 1.55 s to travel
const LOOP={near:210,time:1.25,v0:290,v1:20,low:.2,roll:.45,snap:.28,charge:55,big:{reach:360,top:411,time:.65,v1:2,flat:.12}};
// the dive of a charge: down to the ship's own height a little before it gets there
function dive(e,dt){ const left=(e.s-TS()-G.hero.y-20)/(SCROLL+LOOP.charge);return e.h*Math.exp(-dt/Math.max(.1,left)); }
// down again after the flip, the nose easing over: never at once
function sink(e,dt){ e.vd+=(-Math.min(15,e.h*1.2)-e.vd)*(1-Math.exp(-dt/.2));return Math.max(0,e.h+e.vd*dt); }
function fly(e,dt){ const y=e.s-TS(),h=G.hero;
  let q=e.x-canyonAt(e.s).c,vs=-e.v,h1=e.h;
  if(e.brk){ const th=Math.min(1.85,e.bt*2.5),k_=smooth(0,.4,e.bt),W_=e.w0+(e.v+25+55*Math.min(1,e.bt*1.5)-e.w0)*k_;e.bt+=dt;q+=e.side*W_*Math.sin(th)*dt;vs=-W_*Math.cos(th);h1=e.h+clamp((e.bt-.2)*300,0,130)*dt; }
  else if(e.to!==undefined){ q+=clamp(e.to-q,-16*dt,16*dt); }
  else if(e.move==='snake'){ const L=115,a=Math.min(e.amp,qRoom(e.s,e.sc));q=e.q0+a*Math.sin((e.s-e.s0)*6.2832/L); }
  else if(e.move==='overtake'&&e.phase===0){ vs=SCROLL+165;const big=e.role==='heavy';
    // TB9: on its way up from behind it costs the player nothing.  Where its lane would bring it within reach of the ship (the canyon squeezes the lane) it goes over, its shadow under it
    if(y<h.y+25){ const at=canyonAt(TS()+h.y).c,m=qRoom(TS()+h.y,e.sc),gx=at+clamp(laneX(h.y)+e.u-at,-m,m),reach=CR.half*e.sc*.55+9.6;if(Math.abs(gx-h.x)<reach||Math.abs(e.x-h.x)<reach)e.over=1; }else e.over=0;
    h1=e.h+((e.over?30:0)-e.h)*(1-Math.exp(-dt/.12));
    // at the foot of the loop a scout picks the lane it will charge down, the ship's, and a mark shows it until it has come
    if(y>(big?Math.min(LOOP.big.top,h.y+LOOP.big.reach):LOOP.near+clamp(h.y,0,80))){e.phase=1;e.lt=0;if(!big){e.charge=true;e.u=clamp(shipU(),-24,24);announce('top',{u:e.u,y,ram:true},LOOP.time+.7);}} }
  else if(e.phase===1){ const L=e.charge?LOOP:LOOP.big;e.lt+=dt;const u=clamp(e.lt/L.time,0,1),th=3.14159*u,V=LOOP.v0+(L.v1-LOOP.v0)*u;vs=V*Math.cos(th);h1=e.h+(e.charge?LOOP.low:LOOP.big.flat)*V*Math.sin(th)*dt;if(u>=1){e.phase=2;e.rt=0;e.vd=0;e.fires=e.charge?[]:[900];} }
  else if(e.phase===2){ e.rt+=dt;vs=e.charge?-LOOP.charge:-LOOP.big.v1;h1=e.charge?dive(e,dt):sink(e,dt);if(e.rt>=(e.charge?LOOP.snap:LOOP.roll))e.phase=3; }
  else if(e.phase===3){ vs=e.charge?-LOOP.charge:-LOOP.big.v1;h1=e.charge?dive(e,dt):sink(e,dt); }
  // a diver, and a craft on its way past, hold to their lane on the picture (the camera's own line), where the mark showed them: the canyon bends under them
  if(e.u!==undefined&&!e.brk&&(e.move==='diver'||e.move==='overtake'&&(e.phase===0||e.charge))){ const s1=e.s+vs*dt,m=qRoom(s1,e.sc);q+=(clamp(laneX(s1-TS())+e.u-canyonAt(s1).c,-m,m)-q)*(1-Math.exp(-dt/(e.phase===1?.4:.2))); }
  // the breaks: a pass turns away over the walls about 150 m short of the ship's row; so does the heavy after its flip (a charge goes on)
  if(!e.brk&&(e.move==='pass'&&y<h.y+150||e.move==='overtake'&&e.phase===3&&!e.charge&&y<h.y+105)){ e.brk=1;e.bt=0;e.w0=Math.hypot(e.vx,e.vs); }
  if(!e.brk&&e.phase===undefined){ const m=qRoom(e.s,e.sc);if(Math.abs(q)>m)q+=(Math.sign(q)*m-q)*Math.min(1,dt*3); }      // the canyon narrows: in it comes
  const s=e.s+vs*dt,x=canyonAt(s).c+q;
  if(e.brk&&e.h<80){ const at=topZ(s-TS()),ahead=e.side*(e.v+40),low=Math.max(...[0,.06,.12,.18,.25,.33,.42,.5,.6,.7,.8,.95,1.1].map(t=>floorH(x+ahead*t,s+vs*t)))+6-at;                  // over the rock, not through it: seen coming most of a second off, and climbed to without a snatch
    e.vd=(e.vd||0)+(clamp((Math.max(h1,low)-e.h)/.3,0,1.6*(e.v+25))-(e.vd||0))*(1-Math.exp(-dt/.24));h1=e.h+e.vd*dt; }
  const vx=(x-e.x)/dt,vh=(h1-e.h)/dt,was=e.yaw;e.x=x;e.s=s;e.h=h1;e.vx=vx;e.vs=vs;e.vh=vh;e.y=s-TS();
  if(e.phase===1||e.phase===2){                                                  // in the loop and the roll it lies along its path: the nose runs from level, up, to over on its back, and then it rolls upright
    const c1=canyonAt(s+1).c-canyonAt(s).c;e.yaw=Math.atan(c1)*57.2958;e.pitch=Math.atan2(vh,vs*Math.hypot(1,c1))*57.2958;
    // the heavy's short loop is nearly flat: its nose goes round with the loop's own angle, not with the flattened path, so that it turns over in sight and not in a snap
    if(e.phase===1&&!e.charge)e.pitch=180*clamp(e.lt/LOOP.big.time,0,1);
    e.roll=e.phase===2?180*smooth(0,e.charge?LOOP.snap:LOOP.roll,e.rt):0; }
  else{ e.yaw=Math.atan2(vx,vs)*57.2958;e.pitch=Math.atan2(vh,Math.hypot(vx,vs))*57.2958;
    let turn=((e.yaw-was+540)%360-180)/dt;if(e.first||e.phase===3&&!e.levelled){turn=0;e.roll=0;e.levelled=e.phase===3;}
    const bank=clamp(Math.atan(Math.hypot(vx,vs)*turn*.0174533/55)*57.2958,-68,68);e.roll+=(bank-e.roll)*(1-Math.exp(-dt/.1)); }
  e.first=false; }
// where a craft shows on the flat the ship flies on, and how much bigger than itself it looks there (it may be above it)
function shadowed(e){ const y=e.s-TS(),t=TOP.up/Math.max(20,TOP.up-e.h);return [CAM.x+(e.x-CAM.x)*t,CAM.y+(y-CAM.y)*t,t]; }
// the size it is drawn at: its own, but never narrower than CR.px on a picture 390 wide
function drawnSc(e){ const y=e.s-TS(),D=TOP.down*.0174533,depth=(y-CAM.y)*Math.cos(D)+(TOP.up-e.h)*Math.sin(D),px=844/2/Math.tan(TOP.fov*.0087266)/Math.max(40,depth);return Math.max(e.sc,CR.px/(2*CR.half*px)); }
// TB5: a bolt that passes within the craft's outline, widened by a third, counts
function topStrike(b){ for(const e of G.tf){ if(e.hp<=0||e.away||!e.seen)continue;
    // where the craft shows and how big: worked out once a step (craft move only between steps), not for every bolt every 1.5 m of its way
    let o=e.hit;if(!o||o.t!==G.t){ const [px,py,q]=shadowed(e),a=e.yaw*.0174533,k=drawnSc(e)*q*4/3;o=e.hit={t:G.t,px,py,c:Math.cos(a),s:Math.sin(a),w:CR.half*k,l:CR.long*k}; }
    const dx=b.x-o.px,dy=b.y-o.py;if(Math.abs(dx*o.c-dy*o.s)>o.w||Math.abs(dx*o.s+dy*o.c)>o.l)continue;
    e.hp-=b.d;e.flash=e.role==='heavy'?.045:.08;e.hitT=G.t;G.landed++;Snd.tick(Math.max(0,e.hp/e.max));flash(b.x,b.y,b.z,3.4,5,.11,2,1,.8,.5,2.6);for(let i=0;i<3;i++)spark(b.x,b.y,b.z,R(-22,22),R(-SCROLL,-40),R(-6,22),R(.2,.5),.13,1,.75,.4,2.8);
    if(e.hp<=0)topDown(e);return true; }return false; }
// TB5: a kill is an explosion whose pieces fall behind with the ground
function topBoom(x,y,z,s){ flash(x,y,z,8*s,9,.2,2,1,.84,.55,3.2,true);flash(x,y,z,13*s,18*s,.45,1,1,.46,.16,.45,true);flash(x,y,z,5*s,40*s,.5,3,.9,.76,.6,.55,true);
  for(let i=0;i<Math.round(26*s);i++){ const th=R(0,6.283),v=R(10,46)*Math.sqrt(s),hot=rnd();spark(x,y,z,Math.cos(th)*v,Math.sin(th)*v-SCROLL*R(.55,1),R(-10,16),R(.4,1.1),.13*s*R(.7,1.5),1,.55+.35*hot,.2+.5*hot,R(1.6,3.6),i%3===0); }
  for(let k=0;k<2;k++)G.hits.push({t:G.t+R(.3,.7),x:x+R(-5,5)*s,yw:y+G.scroll-SCROLL*R(0,.2),r:R(1,2)*s}); }
function topDown(e){ const y=e.s-TS(),z=topZ(y)+e.h,R_=ROLE[e.role];G.stat.downed++;G.kills++;G.score+=R_.score;pop(e.x,y,z+3,'+'+R_.score.toLocaleString('en-US'),false);
  topBoom(e.x,y,z,e.role==='heavy'?2.5:e.role==='leader'?1.25:e.role==='scout'?1.05:.85);Snd.kill();if(e.role==='heavy')Snd.boom(true);
  e.hp=0;const i=G.tf.indexOf(e);if(i>=0)G.tf.splice(i,1);leftFlight(e,false); }
// TB11: a whole flight downed pays a chain bonus and leaves its leader's capsule
function leftFlight(e,escaped){ const fl=e.fl;fl.left--;fl.n++;if(escaped)fl.lost=true;if(fl.left>0)return;
  if(fl.lost){G.chain=0;return;}
  G.chain=(G.chain||0)+1;G.stat.best=Math.max(G.stat.best,G.chain);G.stat.whole++;const y=e.s-TS(),bonus=250*fl.all.length*Math.min(5,G.chain);G.score+=bonus;pop(e.x,y,topZ(y)+9,'+'+bonus.toLocaleString('en-US'),false);
  if(fl.cap)capsule(fl.cap,e.x-laneX(y),Math.max(y,40)); }
function capsule(k,u,y){ if(k==='H'&&G.hull>=G.hullMax&&!G.parts.L&&!G.parts.R&&!G.parts.E&&!G.parts.H)k='S';G.pk.push({k,u:clamp(u,-19,19),y,x:laneX(y)+u,z:topZ(y),t:0}); }
function capsules(dt){ const h=G.hero;for(let i=G.pk.length-1;i>=0;i--){ const p=G.pk[i];p.t+=dt;p.y-=(p.y>160?95:42)*dt;p.x=laneX(p.y)+p.u;p.z=topZ(p.y);       // it falls behind: fast while far off, slowly through the ship's box
    if(h.alive&&Math.abs(p.x-h.x)<9.5&&Math.abs(p.y-h.y)<10){G.pk.splice(i,1);G.stat.caps++;applyCap(p.k);continue;}if(p.y<-60)G.pk.splice(i,1); } }
// REPAIR from above: a hit there takes a hull point and marks a part, so this gives back both
function topRepair(){ const P=G.parts,k=P.L?'L':P.R?'R':P.E?'E':P.H?'H':null;if(k)setPart(k,0,'the capsule fixed it');const was=G.hull;if(G.hull<G.hullMax)G.hull++;if(G.hull>=G.hullMax)P.L=P.R=P.E=P.H=0;G.dmg=null;
  if(was===G.hull&&!k){G.shield=Math.min(G.shieldMax,G.shield+1);return 'hull is whole: shield +1';}return 'hull '+G.hull+' of '+G.hullMax; }
// TB10: shield first, then the parts.  p: where on the ship it struck
function topStruck(what,p){ const h=G.hero;if(!h.alive||G.inv>0)return;G.nHits++;
  if(G.shield>0){ G.shield--;G.inv=.6;G.shFl=.55;Snd.shield(G.shield===0);G.dmg={head:G.shield?'SHIELD HIT':'SHIELD DOWN',why:G.shield?what+': '+G.shield+(G.shield===1?' cell left':' cells left'):what+': the next hit reaches the hull',st:0,t:1.2};return; }
  const dx=p[1]-h.x,dy=p[2]-h.y,k=Math.abs(dx)>2.6?(dx<0?'L':'R'):dy<-3?'E':'H';G.inv=.9;G.hull--;if(G.pow>1)G.pow--;Music.muffle(G.hull<=1);setPart(k,1,what);grit(p,14,k==='L'?-1:k==='R'?1:0);
  if(G.hull<=0)crash('Hull gone: '+what+'.'); }
// TB9: a charge that gets home: the craft is destroyed, the ship takes one hit (none while it still flashes from the last), and the HUD says so
function rammed(e,h){ const free=G.inv<=0;if(free){ topStruck('a charging scout',['H',(h.x+e.x)/2,(h.y+e.s-TS())/2,h.z]);const d=G.dmg;if(d){ if(!/^SHIELD/.test(d.head))d.why=d.head.toLowerCase();d.head='RAMMED'; } } topDown(e); }
// TB7: would these bolts, with those already in the air, still leave a lane two ships wide at the ship's row?
function laneLeft(list){ const h=G.hero,x=h.x,y=h.y,z=h.z,O=topHull();Object.assign(h,{x,y,z});shipPose();const w=topWall(O,x,y),
    pc=camPt(h.x,h.y,h.z),ex=camPt(h.x+1,h.y,h.z).X-pc.X,half=6.6,mid=laneX(h.y),lo=Math.max(w[0]-mid,h.x-mid+(TOP.side*W+half*ex-pc.X)/ex)-half,hi=Math.min(w[1]-mid,h.x-mid+(W-TOP.side*W-half*ex-pc.X)/ex)+half;
  const at=list.filter(b=>b.y>h.y-6).map(b=>b.u+b.vu*(b.y-h.y)/-b.vy).sort((a,c)=>a-c);let best=0,from=lo;for(const a of at){best=Math.max(best,Math.min(a-EB.hit,hi)-from);from=Math.max(from,a+EB.hit);}return Math.max(best,hi-from); }
// TB6: one bolt from each craft of the volley, aimed at where the ship is now
function shoot(es){ const h=G.hero;if(!h.alive||!es.length)return;let fired=false;
  for(const e of es){ if(G.tb.length>=EB.most)break;const a=Math.atan2(e.vx||0,e.vs),                 // out of the nose, the way it is flying (after a flip `yaw` still points up the canyon)
    k=drawnSc(e),x0=e.x+Math.sin(a)*7*k,y0=e.s-TS()+Math.cos(a)*7*k,speed=Math.max(EB.speed,SCROLL-e.vs+EB.over),d=y0-h.y;
    if(e.seen<EB.first||d<90||d/speed<EB.least)continue;const T=d/speed,u0=x0-laneX(y0),ut=h.x-laneX(h.y)+R(-EB.wide,EB.wide);
    const b={u:u0,y:y0,vu:(ut-u0)/T,vy:-speed,t:0,role:e.role,aim:[ut,h.y],x:x0};
    if(laneLeft([...G.tb,b])<EB.lane)continue;G.tb.push(b);fired=true;flash(x0,y0,topZ(y0)+e.h,3.2,6,.14,2,.4,1,.5,2.4); }
  if(fired)Snd.aimed(); }
function enemyBolts(dt){ const h=G.hero;let P=null;for(let i=G.tb.length-1;i>=0;i--){ const b=G.tb[i];b.t+=dt;let gone=false;
    for(let k=0;k<4&&!gone;k++){ b.y+=b.vy*dt/4;b.u+=b.vu*dt/4;b.x=laneX(b.y)+b.u;
      if(h.alive&&Math.abs(b.y-h.y)<12&&Math.abs(b.x-h.x)<9){P=P||hullPoints();const p=P.find(p=>Math.hypot(p[1]-b.x,p[2]-b.y)<EB.hit);if(p){gone=true;flash(p[1],p[2],p[3],3,8,.16,2,.5,1,.55,3);topStruck(b.role==='heavy'?'the heavy\u2019s guns':'enemy fire',p);} } }
    if(gone||b.y<-60||b.t>6)G.tb.splice(i,1); } }
// one step of the battle
function topBattle(dt){ const h=G.hero,s=TS();G.inv=Math.max(0,G.inv-dt);
  if(!G.peace)while(G.ti<LEVEL_ONE.length&&G.t>=LEVEL_ONE[G.ti][0])LEVEL_ONE[G.ti++][1]();
  for(let i=G.tw.length-1;i>=0;i--)if(G.t>=G.tw[i].t){const w=G.tw.splice(i,1)[0];w.f();}
  for(let i=G.tm.length-1;i>=0;i--)if(G.t-G.tm[i].t>G.tm[i].dur)G.tm.splice(i,1);
  const volley=[];
  for(let i=G.tf.length-1;i>=0;i--){ const e=G.tf[i];if(e.away){ if(G.t>=e.back)e.back2(); continue; }
    e.t+=dt;e.flash=Math.max(0,e.flash-dt);fly(e,dt);const y=e.y,p=camPt(e.x,y,topZ(y)+e.h),on=p.X>0&&p.X<W&&p.Y>0&&p.Y<H&&e.h<TOP.up-20;if(on)e.seen+=dt;
    // (the later volleys are timed from the ship's row and come a little sooner: counted from the home point, one fired at a ship high in its box would be inside TB6's 1.55 s and be held)
    if(e.fires.length&&y-(e.shots?Math.max(0,h.y):0)<e.fires[0]+(e.shots?20:0)){e.fires.shift();e.shots=(e.shots||0)+1;if(on&&!e.brk)volley.push(e);}
    if(e.hurt!==1&&e.hp<=e.max*.5&&e.role==='heavy')e.hurt=1;if(e.hurt===1&&rnd()<dt*30)spark(e.x+R(-6,6),y+R(-4,4),topZ(y)+e.h+2,R(-8,8),R(-SCROLL,-60),R(0,12),R(.4,.9),.4,1,.5,.2,2.2);
    // flown into
    if(h.alive&&Math.abs(e.h)<CR.near&&!(e.move==='overtake'&&e.phase<2)){ const k=e.sc*.55;if(Math.abs(e.x-h.x)<CR.half*k+4.6&&Math.abs(y-h.y)<CR.long*k+4.6){ if(e.charge){rammed(e,h);continue;} if(G.inv<=0){topStruck(e.role==='heavy'?'you flew into the heavy':'you flew into a '+(e.role==='drone'?'drone':'scout'),['H',(h.x+e.x)/2,(h.y+y)/2,h.z]);if(e.role!=='heavy'){topDown(e);continue;}} } }
    // gone: over a wall, or past the ship
    if(e.seen&&(!on&&(p.Y>H+50||p.X<-50||p.X>W+50||e.h>=TOP.up-20)||y<-90)||e.t>12){ if(e.move==='heavy'){heavyAgain(e);continue;} G.tf.splice(i,1);leftFlight(e,true); } }
  shoot(volley);enemyBolts(dt);capsules(dt); }
// where the heavy comes up from behind: beside the ship, on the side where the canyon leaves it more room past the ship's row (it is too wide to be squeezed back onto the ship)
function heavyLane(sc){ const me=shipU(),at=u=>Math.min(...[-45,-20,0,25].map(y=>{const s=TS()+y,c=canyonAt(s).c,m=qRoom(s,sc);return Math.abs(clamp(laneX(y)+u-c,-m,m)+c-laneX(y)-me);}));
  const a=clamp(me+23,-30,30),b=clamp(me-23,-30,30);return at(a)>=at(b)?a:b; }
// the heavy's second and last pass (it comes as move 'heavy' once; after this one it leaves like any craft): out of the picture, then up from behind, announced a second before it is there
function heavyAgain(e){ e.away=true;e.pass=2;e.back=G.t+1.1;const u=heavyLane(e.sc);announce('bottom',{u},1.15);
  e.back2=()=>{ const y=-66,s=TS()+y;Object.assign(e,{away:false,t:0,seen:0,brk:0,first:true,roll:0,pitch:0,h:0,s,y,x:laneX(y)+u,u,side:u<0?-1:1,move:'overtake',phase:0,v:30,vs:SCROLL+165,yaw:0,over:0,shots:0,fires:[],levelled:false}); }; }

// ------------------------------------------------------------------ the level (TB12).  [seconds, what comes].  The numbers here and in ROLE, EB and LOOP are what tuning changes
const C_=(t,o)=>[t,()=>flight(o),o.move==='diver'||o.move==='overtake'?1:o.n];
// metres between places: close enough that the whole flight is within reach of the ship's guns, which can go some 27 m either side of the middle
// Where a craft first shows, at the far top of the picture, it is drawn no narrower than CR.px (some 19 m there) and depth is foreshortened to a quarter: so neighbours abreast stand 22 m apart (a line of three, to stay in the
// guns' reach), and ranks in a V, an echelon or a file stand 42 m or more behind one another, so that no two ever look joined
const GAP_={V:10,line:22,echelon:11,ambush:11};
const drones=(t,form,n,q,cap,o)=>C_(t,Object.assign({move:'ambush',form,n,q,gap:GAP_[form],role:'drone',cap},o));
const passes=(t,form,n,q,cap,o)=>C_(t,Object.assign({move:'pass',form,n,q,gap:GAP_[form],lead:'leader',fire:[460,340],who:[0],cap},o));              // who: the places that fire
const snake=(t,cap)=>C_(t,{move:'snake',form:'astern',n:5,q:0,fire:[440,330],who:[0,2],cap}),diver=t=>C_(t,{move:'diver',lead:'scout',fire:[470,360]}),overtake=t=>C_(t,{move:'overtake',lead:'leader'});
// half of a pincer: two astern from one wall, angling in toward the middle as they come
const pincer=(t,sd,cap)=>C_(t,{move:'pass',form:'astern',n:2,q:sd*40,to:sd*6,lead:'leader',fire:[440,330],who:[0],cap});
const LEVEL_ONE=[
  // 4 to 12 s, the opener: drones hovering, which do not fire
  drones(4.0,'V',5,6,'P'),drones(6.4,'V',4,-7,'S'),drones(8.7,'V',5,5,'R'),
  // 12 to 24 s, the build: passes that fire, a snake, the first diver
  passes(11.2,'V',3,-14,'P',{who:[0,1]}),passes(12.6,'echelon',3,14,'R',{who:[0,1]}),snake(14.2,'P'),passes(15.8,'V',3,15,'R',{who:[0,2]}),passes(17.2,'line',3,-8,'H'),passes(18.6,'V',3,-2,'P',{who:[0,1,2]}),diver(19.6),passes(20.6,'V',3,14,'S'),
  // 24 to 34 s: the heavy (announced a second before it is there)
  [22.9,()=>heavyComes({cap:'P'}),3],
  // 34 to 36 s: a rest.  36 to 50 s, combinations: a firing line, a pass over it, a snake, the first flip, a pincer from the two walls, a snake and a diver in the narrow part, the second flip, a last wave
  C_(36.0,{move:'ambush',form:'line',n:3,q:0,gap:GAP_.line,fire:[430],cap:'R'}),passes(37.4,'V',3,-3,'S'),snake(38.7,'P'),overtake(40.2),
  pincer(41.6,-1,null),pincer(41.6,1,'S'),snake(42.9,'R'),diver(44.5),overtake(45.8),
  // (the breather's REPAIR, here in the list because the list is read in order of time: it is at the ship's home row at about 55 s, and the skull is called once it is taken or gone)
  [46.4,()=>capsule('H',0,600),0],passes(46.9,'line',3,0,'P'),passes(48.2,'V',3,7,'S')];
  // 50 to 55 s: a breather
const LEVEL_COUNT=LEVEL_ONE.reduce((n,e)=>n+e[2],0);
// TH3: the one banner of this version, at the very top between the score and the pause button, above where the fight is, and clear enough to see through.
// What broke comes first, then a call, then what a capsule gave: never two at once
function topNote(x,k,font,ink,ls){ const d=G.dmg,c=G.lab;let n=null;
  if(d)n={head:d.head,why:d.why,col:PCOL[d.st][0],al:clamp(Math.min(d.t*8,G.hero.alive?(3.2-d.t)*2:1),0,1)};
  else if(G.sk&&!G.sk.on&&G.skCall>0)n={head:'GLASS SKULL INBOUND',why:'',col:'rgb(255,92,72)',al:G.skCall};
  else if(G.banT>0&&G.ban)n={head:G.ban,why:'',col:ink(.96),al:clamp(Math.min(G.banT,1.8-G.banT)*3,0,1)};
  else if(G.labT>0&&c)n={head:c[0],why:c[1],col:'rgb('+c[2].map(v=>Math.round(v*255)).join()+')',al:clamp(G.labT*3,0,1)};
  if(!n)return;
  // the pause button is 44 px wide and 14 px in from the right, whatever the picture's size
  x.font=font(600,21);ls(.5);const l=18*k+Math.max(60*k,x.measureText(G.score.toLocaleString('en-US')).width)+10*k,r=W-66,cx=(l+r)/2,bw=Math.min(300*k,r-l),
    by=H*.012,bh=Math.min(46*k,H*.088-by),m=bh/46;
  const line=(t,w,px,y,col,sp)=>{ls(sp);do{x.font=font(w,px*m/k);}while(x.measureText(t).width>bw-10&&(px-=.5)>7);x.fillStyle=col;x.fillText(t,cx,by+y*m); };
  x.globalAlpha=n.al;x.shadowColor='transparent';x.fillStyle='rgba(8,8,10,.42)';x.fillRect(cx-bw/2,by,bw,bh);x.fillStyle=n.col;x.fillRect(cx-bw/2,by,bw,2.5*m);
  x.shadowColor='rgba(0,0,0,.85)';x.textAlign='center';line(n.head,800,16,n.why?21:30,n.col,1.4);if(n.why)line(n.why,500,12,38,ink(.96),.2);x.globalAlpha=1;x.shadowColor='rgba(0,0,0,.6)'; }
// The instruments of this version.  Between 20% and 86% of the way down only the aim line is drawn here (and the small numbers of a score): notices go above, the instruments below.
function hudTop(x,k,font,ink,ls){ const h=G.hero,s=TS(),bot=H-22*k;
  // the aim line: on the ground ahead, under the bolts' way, as far as they would get
  if(h.alive){ const a=G.tc.yaw*.0174533,ux=Math.sin(a),uy=Math.cos(a),nose=camPt(h.x+ux*7,h.y+uy*7,h.z).Y-12*k;let on=false;x.shadowColor='transparent';x.beginPath();
    for(let d=8;d<=TOP.reach;d+=d<150?5:20){ const px=h.x+ux*d,py=h.y+uy*d,g=floorH(px,s+py);if(g>topZ(py))break;const q=camPt(px,py,g+.2);if(q.Y>nose)continue;on?x.lineTo(q.X,q.Y):x.moveTo(q.X,q.Y);on=true; }
    if(on){x.strokeStyle='rgba(70,165,255,.55)';x.lineWidth=1.5*k;x.setLineDash([11*k,8*k]);x.stroke();x.setLineDash([]);} x.shadowColor='rgba(0,0,0,.6)'; }
  topNote(x,k,font,ink,ls);
  // dark plates, so that the rows and the hull picture read over pale ground
  x.shadowColor='transparent';x.fillStyle='rgba(8,10,16,.42)';x.fillRect(10*k,bot-63*k,118*k,64*k);x.beginPath();x.arc(W-40*k,H-60*k,27*k,0,6.2832);x.fill();x.shadowColor='rgba(0,0,0,.6)';
  x.textAlign='left';x.fillStyle=ink(.80);x.font=font(600,9.5);ls(1.6);x.fillText('SHIELD',18*k,bot-16*k);
  for(let i=0;i<G.shieldMax;i++){ x.fillStyle=i<G.shield?'rgba(110,200,255,.98)':ink(.20);x.fillRect(18*k+i*17*k,bot-10*k,13*k,6*k); }
  x.fillStyle=ink(.80);x.fillText('POWER',18*k,bot-32*k);for(let i=0;i<4;i++){ x.fillStyle=i<G.pow?'rgba(255,205,70,.98)':ink(.22);x.fillRect(64*k+i*9*k,bot-39*k,6*k,7*k); }
  x.fillStyle=ink(.80);x.fillText('HULL',18*k,bot-48*k);for(let i=0;i<G.hullMax;i++){ x.fillStyle=i<G.hull?(G.hull<=1?'rgba(255,110,90,.98)':G.hull<G.hullMax?'rgba(255,190,70,.98)':ink(.94)):ink(.22);x.fillRect(64*k+i*14*k,bot-56*k,11*k,8*k); }
  // the hull picture, low on the right
  { const cx=W-40*k,cy=H-60*k,u=3.4*k;x.shadowColor='transparent';
    for(const key of ['H','E','L','R']){ const st=G.parts[key],since=G.t-G.partT[key],on=since<2&&((since*7)|0)%2===0;x.beginPath();PIC[key].forEach((p,i)=>{const a=cx+p[0]*u,b=cy-p[1]*u;i?x.lineTo(a,b):x.moveTo(a,b);});x.closePath();
      x.fillStyle=on?'rgba(255,255,255,.95)':PCOL[st][1];x.fill();x.lineWidth=(st?1.8:1.1)*k;x.setLineDash(st===2?[3*k,3*k]:[]);x.strokeStyle=on?'#fff':PCOL[st][0];x.stroke();x.setLineDash([]); }
    x.shadowColor='rgba(0,0,0,.6)'; }
  x.textAlign='center';x.fillStyle=ink(.92);x.font=font(600,10);ls(2.2);x.fillText('MARE SMYTHII',W/2,bot-16*k);
  const pw=86*k,px=W/2-pw/2,py=bot-7*k;x.fillStyle=ink(.32);x.fillRect(px,py,pw,1);x.fillStyle=ink(.95);x.fillRect(px,py-.5*k,pw*clamp(s/LEVEL,0,1),2*k);
  x.textAlign='right';x.fillStyle=ink(.6);x.font=font(600,9.5);ls(1.6);x.fillText('SPD',W-76*k,bot-4*k);x.fillStyle=ink(.95);x.font=font(600,13);ls(.4);x.fillText(Math.round(SCROLL*G.spd)+' m/s',W-18*k,bot-4*k);
  x.shadowColor='transparent';topOver(x,k,font,ink,ls); }
// what the battle puts over the picture: the marks that announce, the capsules' letters, and their bolts, which are drawn over everything (TB6)
function topOver(x,k,font,ink,ls){ const h=G.hero,s=TS();
  if(G.chain>1){ x.textAlign='left';x.fillStyle='rgba(255,214,120,.98)';x.font=font(700,12);ls(1.2);x.fillText('CHAIN \u00d7'+G.chain,18*k,30*k+44*k); }
  for(const m of G.tm){ const top=m.edge==='top',q=camPt(markX(m),m.y,topZ(m.y)),X=clamp(q.X,22*k,W-22*k),Y=top?H*(m.ram?.11:.185):H*.875,d=top?1:-1,on=((G.t-m.t)*6|0)%2===0;
    x.shadowColor='transparent';x.beginPath();x.moveTo(X-14*k,Y-8*k*d);x.lineTo(X,Y+9*k*d);x.lineTo(X+14*k,Y-8*k*d);x.lineTo(X,Y-2*k*d);x.closePath();x.lineJoin='round';x.lineWidth=4*k;x.strokeStyle='rgba(0,0,0,.6)';x.stroke();x.fillStyle=on?'rgba(255,70,50,.98)':'rgba(255,170,60,.98)';x.fill(); }
  for(const p of G.pk){ const q=camPt(p.x,p.y,p.z),c=CAPS[p.k][2],col='rgb('+c.map(v=>Math.round(v*255)).join()+')',r=11*k;x.shadowColor='transparent';x.beginPath();x.arc(q.X,q.Y,r,0,6.2832);x.fillStyle='rgba(8,10,14,.74)';x.fill();x.lineWidth=2*k;x.strokeStyle=col;x.stroke();x.fillStyle=col;x.textAlign='center';x.font=font(800,13);ls(0);x.fillText(p.k==='H'?'+':p.k,q.X,q.Y+4.6*k); }
  // their bolts: a white core in bright green with a dark edge, from tail to head along the way they are going
  x.shadowColor='transparent';x.lineCap='round';for(const b of G.tb){ const sp=Math.hypot(b.vu,b.vy),ty=b.y-b.vy/sp*EB.len,tu=b.u-b.vu/sp*EB.len,a=camPt(laneX(b.y)+b.u,b.y,topZ(b.y)),c=camPt(laneX(ty)+tu,ty,topZ(ty)),w=clamp(a.F/178,.6,1.15);
    for(const [wd,col] of [[10,'rgba(0,40,8,.55)'],[6.4,'rgb(60,255,90)'],[2.4,'rgb(225,255,225)']]){x.lineWidth=wd*w*k;x.strokeStyle=col;x.beginPath();x.moveTo(c.X,c.Y);x.lineTo(a.X,a.Y);x.stroke();}
    x.beginPath();x.arc(a.X,a.Y,4.4*w*k,0,6.2832);x.fillStyle='rgb(150,255,160)';x.fill(); }
  x.lineCap='butt'; }
// the words and rows of the title and the pause panel for the version that is flown (TH4).  The chase game's own words are the page's
const TOPWORDS={'#title .sub':'Fly up a canyon on the Moon, seen from above and behind. Drag anywhere: the ship moves as your thumb does. The guns fire by themselves. Shoot down their scouts, dodge the green bolts, and keep off the walls.',
  '#title .fine':'On a keyboard: arrows or WASD to fly, P to pause.',
  '#paused .sub':'Drag anywhere: the ship moves as your thumb does. The guns fire by themselves. Push into rock and a wing pays for it. Fly nose-first into rock and the ship is lost.'},PAGEWORDS={};
function dress(top){ for(const q in TOPWORDS){const e=document.querySelector(q);if(!e)continue;if(!(q in PAGEWORDS))PAGEWORDS[q]=e.textContent;const t=top?TOPWORDS[q]:PAGEWORDS[q];if(e.textContent!==t)e.textContent=t;}wrap.classList.toggle('top',!!top); }

// ------------------------------------------------------------------ draw
const S={cam:CAM,sun:SUN,earth:EARTH,exposure:2.5,scrollX:40,scrollY:0,shadowTex:'hero_shadow.png',baseY:-57,sprites:[],shadows:[],scars:[],meshes:[]};
// ==== render settings, read by engine.js every frame ====
S.quality='auto';                                          // 'low', 'medium', 'high', or 'auto': start high, step down if frames keep coming late.  #q=low in the address overrides it
S.atmos=null;                                              // no air on the Moon.  Elsewhere {color:[r,g,b], density: per metre, height: metres}
S.blur=SCROLL===72?1:.23;Object.defineProperty(S,'time',{get:()=>G.t});    // motion blur strength, and the game clock it is timed by
// ==== end of render settings ====
const SHIP={mesh:'ship',x:0,y:0,z:0,roll:0,pitch:0,yaw:0,scale:1,gain:.5,tint:[.55,.95,1.75],sun:1,glow:1},TRIM=9;                                  // the solid ship of the chase views; it flies a little nose-up (and, on its side, a little into the turn), which shows its back or belly to the camera
const pool=[];for(let i=0;i<72;i++)pool.push({tex:'',x:0,y:0,z:0,size:1,roll:0,gain:1,alpha:1,add:0});
const shp=[];for(let i=0;i<12;i++)shp.push({x:0,y:0,alt:A,half:3,hero:false,aspect:1});
const scp=[];for(let i=0;i<8;i++)scp.push({x:0,y:0,r:1,k:1});
function foeTex(e){ const el=Math.atan2(CAM.h-e.z,e.y-CAM.y)*57.2958;return e.type+(el<10?'_e6.png':el<19?'_e14.png':el<29?'_e24.png':'_e34.png'); }   // the frame rendered nearest the angle we see it from
let vw=null,vwT=0;
function aimCam(sk){ const v=VIEWS[G.view],h=G.hero;
  if(G.top&&G.tc){vw=TOPV;topAim();return;}                                                           // from above: the camera was set by the game's step, and never shakes
  if(!v){ if(vw){vw=null;CAM.x=CAM.yaw=0;CAM.y=-57;CAM.h=A+41;CAM.fov=55;E.ground.azHalf=25;E.ground.dNear=4;} CAM.pitch=-19.2+sk*Math.sin(G.t*71);CAM.roll=sk*.8*Math.sin(G.t*53);return; }
  if(vw!==v||G.t<vwT){vw=v;for(const k in v)if(k[0]==='_')v[k]=0;v.z=h.z;v.off=v.lift=v.side=v.lo=v.cl=v.w=v.sw=v.swT=0;v.swA=-9;v.bl=-9;v.fresh=1;CAM.yaw=0;v.sp=G.t<.5?.7:1;vwT=G.t;v.x=G.fly?h.x:h.x*.9;v.y=h.y;v.r=0;}
  if(G.fly){flyCam(v,sk);return;}
  const dt=Math.min(G.t-vwT,.1);vwT=G.t;v.x+=(h.x*.9-v.x)*(1-Math.exp(-dt*5));v.y+=(h.y-v.y)*(1-Math.exp(-dt*3));v.r+=(-h.bank*.16-v.r)*(1-Math.exp(-dt*5));   // it trails the ship a little, and leans with it
  CAM.x=v.x;CAM.y=v.y-v.d;CAM.h=A+v.up;CAM.fov=v.fov;E.ground.azHalf=v.az;CAM.pitch=v.pitch+sk*.6*Math.sin(G.t*71);CAM.roll=v.r+sk*.8*Math.sin(G.t*53); }
// a point pulled m metres toward the camera: [x, y, z, how much smaller a thing there must be drawn to look as it did].  For glows that the ground would cut off
function topNear(x,y,z,m){ const d=Math.hypot(x-CAM.x,y-CAM.y,z-CAM.h),k=Math.max(.5,1-m/d);return [CAM.x+(x-CAM.x)*k,CAM.y+(y-CAM.y)*k,CAM.h+(z-CAM.h)*k,k]; }
// the craft of this version: the chase game's scout in four parts to play, each carrying lights so that it reads in the shadow of a wall
function topDraw(sh,ns){ const t=G.t;for(const e of G.tf){ if(e.away)continue;const y=e.s-TS();if(y>720||y<-90)continue;const R_=ROLE[e.role],k=drawnSc(e),z=topZ(y)+e.h,fl=1+.12*Math.sin(t*43+e.t*9);
    e.sun=e.sun==null?1:e.sun+((e.h>40?1:.45+.55*litAt(e.x,e.s))-e.sun)*.12;
    const o={mesh:'scout',x:e.x,y,z,pitch:e.pitch,yaw:e.yaw,roll:e.roll,scale:k,gain:R_.gain,tint:R_.tint,sun:e.sun,glow:1.2,glowCol:[R_.eng[0]*1.5,R_.eng[1]*1.4,R_.eng[2]],add:e.flash>0?(e.role==='heavy'?.22:.6):e.role==='heavy'?.05:.09};S.meshes.push(o);
    for(const q of E.mesh.scout.engines){ const big=q[3]>.7?1:.62,L=5.6*big*fl,a=E.meshAt(o,q[0],q[1]+.1,q[2]),b=E.meshAt(o,q[0],q[1]-L,q[2]),b2=E.meshAt(o,q[0],q[1]-L*1.7,q[2]),c=R_.eng;
      E.rib(a[0],a[1],a[2],b2[0],b2[1],b2[2],1.3*big*k,1,c[0],c[1]*.7,c[2],.34*fl);E.rib(a[0],a[1],a[2],b[0],b[1],b[2],.55*big*k,1,1,.74,.40,.7*fl);E.glow(a[0],a[1],a[2],2.0*big*k,1,0,1,c[0],c[1],c[2],.38*fl); }
    // the lamps: one on each wingtip and one on the back, steady enough to find it by and blinking enough to catch the eye
    const c=R_.lamp,blink=.75+.45*(Math.sin(t*9+e.fl.id*2)>.3?1:0);for(const [lx,ly,lz,w] of [[-5.6,.1,.2,1.1],[5.6,.1,.2,1.1],[0,2.2,1.3,1.3]]){const q=E.meshAt(o,lx,ly,lz);E.glow(q[0],q[1],q[2],w*k,1,0,1,c[0],c[1],c[2],1.1*blink);}
    if(e.role==='heavy'){for(const lx of [-3,3]){const q=E.meshAt(o,lx,-1,1);E.glow(q[0],q[1],q[2],2.2*k,1,0,1,1,.05,.03,1.8*blink);}}
    if(ns<12&&y>-40&&y<420){const d=shp[ns++];d.x=e.x;d.y=y;d.alt=Math.max(1,z-floorH(e.x,e.s));d.half=CR.half*k*.9;d.hero=false;d.aspect=1;sh.push(d);} }
  return ns; }
function draw(){ G.draws=(G.draws||0)+1;
  const h=G.hero;if(G.big&&ROCKS.s0!==G.s0)settleRocks();S.scrollY=G.scroll;S.trackOff=-(G.s0||0);
  const sk=G.shake>0?G.shake*G.shake*6:0;aimCam(sk);rearView();
  E.begin(RV.on?{behind:-16,cut:CAM.y+3}:null);let n=0,ns=0;const sp=S.sprites,sh=S.shadows;sp.length=0;sh.length=0;S.meshes.length=0;
  if(h.alive){ const blink=!G.fly&&G.inv>0&&((G.t*12)|0)%2?.45:1,hb=-h.bank*.9;                                   // one generated picture; the shader banks it, so there are no frames to step between
    let s=pool[n++];s.squash=1;s.tex='hero.png';s.x=h.x;s.y=h.y;s.z=h.z;s.size=15.38;s.roll=0;s.bank=hb;s.bankK=.8;s.gain=.95;s.alpha=blink;s.add=0;if(!vw)sp.push(s);
    else{ n--;const m=SHIP;m.x=h.x;m.y=h.y;m.z=h.z;m.roll=h.roll;m.pitch=h.pitch+TRIM;m.yaw=h.yaw+TRIM*1.5*Math.sin(h.roll*.01745);if(G.fly)shipPose();m.gain=.5*blink;m.glow=blink;                     // chase views: a real solid model
      const lt=.4+.6*litAt(h.x,TS()+h.y);m.sun+=(lt-m.sun)*.12;S.meshes.push(m); }
    const d=shp[ns++];d.x=h.x;d.y=h.y+.6;d.alt=A;if(G.fly)d.alt=Math.max(.6,h.z-floorH(h.x+.58*(h.z-relief(h.x,TS())),TS()));d.half=8;d.hero=true;d.widen=1;if(vw){const a=h.roll*.01745;d.widen=1/Math.max(.14,Math.abs(Math.cos(a)-.99*Math.sin(a)));}sh.push(d);   // rolled, the ship throws a narrower or wider shadow (sun low on the left)
    // three engines in a row: a white-blue core inside a wider blue plume, with a flare at each nozzle.
    // The plumes stretch when you push forward and shorten when you fall back.
    const thr=(G.fly&&G.parts.E?(rnd()<.3?.4:.8):1)*clamp(1+h.vy/34,.55,1.7),fl=1+.13*Math.sin(G.t*47)+.08*Math.sin(G.t*113+1);
    // The nozzles are where the picture shows them (1.37 m apart, 3.65 m down the card), and they follow the bank.
    const cb=Math.cos(hb*.01745),sb=Math.sin(hb*.01745);
    if(vw)for(const q of E.mesh.ship.engines){ const c=q[0]?1:1.2,L=(q[0]?3.4:4.2)*thr*fl,a=E.meshAt(SHIP,q[0],q[1]+.05,q[2]),b=E.meshAt(SHIP,q[0],q[1]-L,q[2]),b2=E.meshAt(SHIP,q[0],q[1]-L*1.7,q[2]),g=E.meshAt(SHIP,q[0],q[1]-.35,q[2]);      // plumes leave the real nozzles, along the ship's own axis
      E.rib(a[0],a[1],a[2],b2[0],b2[1],b2[2],1.0*c,1,.16,.40,1,.30*fl);E.rib(a[0],a[1],a[2],b[0],b[1],b[2],.42*c,1,.55,.82,1,.60*fl);
      E.glow(g[0],g[1],g[2],3.6,1,0,1,.15,.42,1,.11*fl);E.glow(g[0],g[1],g[2],1.5,1,0,1,.5,.8,1,.16*fl); }
    else for(let k=-1;k<=1;k++){const u=-3.65+k*1.37*sb*.8,ex=h.x+k*1.37*cb,ey=h.y+u*.329-.4,ez=h.z+u*.944,L=(k?6.0:7.4)*thr*fl,sw=h.vx*.03,ek=1;
      E.rib(ex,ey,ez,ex-sw*1.5,ey-L*1.55,ez-.55,k?.9:1.05,1,.20,.42,1,1.05*fl*ek);
      E.rib(ex,ey,ez,ex-sw,ey-L,ez-.4,k?.30:.36,1,.72,.90,1,3.6*fl*ek);
      E.glow(ex,ey-.1,ez,2.5*Math.sqrt(thr),1,0,2,.55,.80,1,1.25*fl*ek);E.glow(ex,ey-.3,ez,4.4,1,0,1,.25,.5,1,.55*fl*ek);}
  }
  for(let i=0;i<G.en.length&&n<pool.length-1;i++){ const e=G.en[i],F=FOE[e.type],c=F.col;let s=pool[n++];s.bank=0;s.squash=1;
    if(e.heavy){ const sc=skS(e),jf=clamp(e.jaw,0,.999)*2,j0=Math.floor(jf),fr=jf-j0,pul=.72+.28*Math.sin(G.t*5.2),ey=e.eye||0,rage=e.ph===2,
        sway=2.2*Math.sin(e.t*.8)+(e.stag>0?6*e.stag*Math.sin(G.t*38):0),add=e.flash>0?.012:0;   // the skull: three jaw frames, cross-faded
      s.tex='skull_j'+j0+'.png';s.x=e.x;s.y=e.y;s.z=e.z;s.size=e.size;s.roll=sway;s.gain=F.gain;s.alpha=1;s.add=add;sp.push(s);
      if(fr>.03){s=pool[n++];s.bank=0;s.squash=1;s.tex='skull_j'+(j0+1)+'.png';s.x=e.x;s.y=e.y;s.z=e.z;s.size=e.size;s.roll=sway;s.gain=F.gain;s.alpha=fr;s.add=add;sp.push(s);}
      const B=skBar(e),Mo=skMouth(e);
      E.glow(B[0],B[1],B[2],30*sc*(1+.3*ey),.16,sway,1,c[0],c[1],c[2],.8*pul+2.2*ey);                         // the eye bar breathes, and flares before it fires
      if(ey>.05){E.glow(B[0],B[1],B[2],44*sc,.3,sway,1,1,.10,.05,.2*ey);E.glow(B[0]-9*sc,B[1],B[2],4*sc,1,G.t*160,2,1,.7,.6,2.2*ey);E.glow(B[0]+9*sc,B[1],B[2],4*sc,1,-G.t*160,2,1,.7,.6,2.2*ey);}
      if(rage)E.glow(e.x,e.y-6,e.z,40*sc,1,0,1,1,.08,.03,.12+.06*Math.sin(G.t*7));                              // breaking up: it burns inside
      if(e.jaw>.05||e.charge>0){ const q=Math.max(e.charge||0,e.jaw*.35);                                     // the charge behind the teeth
        E.glow(Mo[0],Mo[1],Mo[2],(6+8*q)*sc,.85,0,1,1,.32,.06,1.3+2.2*q);E.glow(Mo[0],Mo[1],Mo[2],(2+4.5*q)*sc,1,G.t*130,2,1,.9,.8,1.5+4.5*q); }
      if(e.beams)for(const b of e.beams){ const s0=b.s||skBar(e,b.bx);
        if(!b.hot){ const fl=.6+.4*Math.sin(G.t*34);                                                           // the warning: the lane it will burn
          for(let k=0;k<6;k++){ const yy=64-k*17;E.rib(s0[0],s0[1],s0[2],b.x,yy,1.4,.26,2,1,.22,.16,1.5*fl);E.glow(b.x,yy,1.8,5,1,0,1,1,.14,.05,3.6*fl); } }   // a fan of sight lines down the lane, a lamp where each meets the floor (a flat mark would sink into the craters)
        else { let gx=b.g[0],gy=b.g[1],gz=b.g[2];if(gy<-46){const t=(s0[1]+46)/(s0[1]-gy);gx=s0[0]+(gx-s0[0])*t;gz=s0[2]+(gz-s0[2])*t;gy=-46;}   // never drawn behind the camera
          E.rib(s0[0],s0[1],s0[2],gx,gy,gz,3.2,2,1,.05,.02,2.8);E.rib(s0[0],s0[1],s0[2],gx,gy,gz,.8,2,1,.7,.55,6.5);
          if(b.g[1]>-46){E.glow(gx,gy,.7,12*(1+.3*Math.sin(G.t*90)),1,G.t*210,2,1,.55,.25,4.5);E.glow(gx,gy,.7,22,1,0,1,1,.16,.05,1.3);} } }
      if(e.mark){ const fl=.6+.4*Math.sin(G.t*30);E.glow(e.mark.x,e.mark.y,.6,15,1,0,3,1,.12,.05,2.6*fl);E.glow(e.mark.x,e.mark.y,.6,4,1,0,1,1,.2,.1,1.2*fl); }   // where the mouth shot will land
      if(ns<12&&e.y<420&&e.z>A){const d=shp[ns++];d.x=e.x;d.y=e.y;d.alt=e.z-15;d.half=12*sc;d.hero=false;d.aspect=1;sh.push(d);}
      continue; }
    if(e.kind==='flip'&&(e.st===1||e.st===2)){ const el=.436,d=e.pit-el,belly=e.st===1?d>0:e.rollA>90;         // the flip, from the two pictures we have: nose-on shrinks away as it pitches up, then its underside opens out, then it rolls upright
      s.tex=e.st===1&&d<=0?foeTex(e):e.type+'_rear.png';s.x=e.x;s.y=e.y;s.z=e.z;s.size=e.size;s.roll=0;s.bankK=.8;
      s.squash=e.st===1?clamp(Math.abs(Math.sin(d))/Math.sin(el),.05,1.7):1;s.bank=e.st===1?(d>0?180:0):e.rollA;s.gain=F.gain*(belly?.62:1);s.alpha=1;s.add=0;sp.push(s);
      if(ns<12){const q=shp[ns++];q.x=e.x;q.y=e.y;q.alt=Math.max(1,e.z-1.2-trkH(e.x,TS()+e.y));q.half=e.size*.27;q.hero=false;q.aspect=1;sh.push(q);}
      if(e.st===2){ for(const g of F.rear)E.glow(e.x+g[0],e.y+g[1]*.33,e.z+g[1]*.94,2.6,1,0,2,c[0]*.6+.4,c[1]*.6+.4,c[2]*.6+.4,1.4);
        if(e.ft>.3){ const fl=e.lock?1:.4+.2*Math.sin(G.t*40);E.rib(e.x,e.y-4,e.z,e.x,-40,A+.3,e.lock?.55:.3,2,1,.12,.08,(e.lock?4.5:1.1)*fl); } }      // its sight line: dim while it follows you, bright once it locks
      continue; }
    const rear=e.kind==='run'||e.kind==='flip'&&e.st===3,bk=clamp(-e.vx*2.3,-42,42);
    if(e.kind==='flip'&&e.st===3&&e.burst<3)E.rib(e.x,e.y-4,A+.8,e.x,-40,A+.3,.55,2,1,.12,.08,4.5);
    s.tex=rear?e.type+'_rear.png':foeTex(e);s.x=e.x;s.y=e.y;s.z=e.z;s.size=e.size;s.roll=clamp(-e.vx*.3,-6,6);s.bank=bk;s.bankK=.8;s.gain=F.gain;s.alpha=clamp(e.t*2.2,0,1);s.add=e.flash>0?.38:0;sp.push(s);
    if(ns<12&&e.y<420&&e.y>-30){const d=shp[ns++];d.x=e.x;d.y=e.y;d.alt=Math.max(1,e.z-1.2-trkH(e.x,TS()+e.y));d.half=e.size*.27;d.hero=false;d.aspect=1;sh.push(d);}
    if(rear){ const cb=Math.cos(bk*.01745),sb=Math.sin(bk*.01745),fl=1+.12*Math.sin(G.t*41+e.ph*7);                 // seen from the tail: its nozzles face you, and their plumes trail toward you
      for(const g of F.rear){ const u=g[1]+g[0]*sb*.8,ex=e.x+g[0]*cb,ey=e.y+u*.329-.4,ez=e.z+u*.944;
        E.rib(ex,ey,ez,ex,ey-4.6*fl,ez-.35,.62,1,c[0],c[1],c[2],1.5*fl);E.glow(ex,ey-.1,ez,2.3,1,0,2,c[0]*.6+.4,c[1]*.6+.4,c[2]*.6+.4,1.1*fl); } }
    else { for(const g of F.eng){ const ex=e.x+g[0],ey=e.y+g[1],ez=e.z+(g[2]==null?.1:g[2]);                              // nose toward you: engines burn behind it, seen past the airframe
        if(g[3]!==0)E.rib(ex,ey,ez,ex,ey+3.4,ez,.75,1,c[0],c[1],c[2],.9);E.glow(ex,ey,ez,2.6,1,0,1,c[0],c[1],c[2],.8); }
      if(e.y>150)E.glow(e.x,e.y-F.eye,e.z+.7,.9+e.y*.004,1,0,1,c[0],c[1],c[2],1.0);                                         // its lamp shows as a point of light long before the craft does
      if(e.y<170){ const tz=e.z+(F.tip[2]||0);E.glow(e.x+F.tip[0],e.y+F.tip[1],tz,.8,1,0,1,1,.04,.02,1.5);E.glow(e.x-F.tip[0],e.y+F.tip[1],tz,.8,1,0,1,.04,1,.22,1.5); } } }   // wingtip lights: red on its left, green on its right
  if(!G.big)for(const k of STACKS){ if(k[5]||k[7]===undefined||n>=pool.length)continue;const y=k[0]-TS();if(y<-44||y>330)continue;                       // the standing blocks: each picture stands just in front of its plain shape in the strip
    const B=blockDims(k),s=pool[n++];s.tex='block_'+k[9]+'.png';s.size=B.h/B.P.fill;s.x=k[7];s.y=y-.85*B.b;s.z=B.h*.5-.6+(G.fly?relief(k[7],k[0]):0);s.roll=((k[0]|0)%2?1:-1)*1.5*(k[6]||0);s.bank=0;s.bankK=.8;s.squash=1;s.gain=.38*(.3+.7*litAt(k[7],k[0]));s.alpha=1;s.add=G.t-(k[8]||-9)<.07?.2:0;sp.push(s); }
  for(const c of G.ch){ if(n>=pool.length)break;if(c.y>250)continue;const s=pool[n++];s.tex='rock_'+c.k+'.png';s.x=c.x;s.y=c.y;s.z=c.z;s.size=c.size*1.25;s.roll=c.rot;s.bank=0;s.bankK=.8;     // rock in flight: it turns, and its outline changes as it tumbles
    s.squash=c.rest?.8:.78+.22*Math.cos(c.tb);s.gain=.38*(c.z>16?1:.3+.7*litAt(c.x,TS()+c.y));s.alpha=1;s.add=c.fl>0?.25:0;sp.push(s);
    if(c.size>2.5&&ns<12){const d=shp[ns++];d.x=c.x;d.y=c.y;d.alt=Math.max(.5,c.z-gH(c.x,TS()+c.y));d.half=c.size*.5;d.hero=false;d.aspect=1;sh.push(d);} }
  if(G.top)ns=topDraw(sh,ns);
  if(G.fly){drawGround();drawFly();drawFoes(sh,ns);}
  else for(const s of G.sh){const f=clamp((132-(s.y-s.y0))/24,0,1),t0=Math.max(s.y-30,s.y0+3.4),tx=s.x-s.vx*(s.y-t0)/420,w=s.d>1?1.5:1;      // laser bolts: white-hot core in a cyan sheath, heavier at higher power
    E.rib(tx,t0,A+.2,s.x,s.y,A+.22,.50*w,2,.10,.55,1,1.6*f);E.rib(tx,t0,A+.2,s.x,s.y,A+.22,.12*w,2,.75,.95,1,9.0*f);}
  if(h.alive){ const fl=G.shFl*2.6;
    if(G.fly?G.shFl>0:G.shield>0||G.shFl>0)E.glow(h.x,h.y+.6,h.z+.3,21,.86,0,5,.30,.72,1,((G.shield>0?.055+.012*G.shield:0)+fl)*(vw?.4:1));                // the shield: faint at rest, bright where it has just been struck
    if(G.barrier>0)E.glow(h.x,h.y+.6,h.z+.3,27,.86,0,5,.70,.52,1,(G.barrier<2?.22*(.5+.5*Math.sin(G.t*18)):.24)+fl);         // the barrier flickers as it runs out
    if(G.over>0){const q=G.over<1.5?.5+.5*Math.sin(G.t*22):1;E.glow(h.x,h.y,h.z+.3,24,1,0,1,1,.80,.35,.10*q);E.glow(h.x,h.y,h.z+.3,13.5+.5*Math.sin(G.t*9),1,0,3,1,.80,.36,.5*q);}
    if(G.guard>0)for(let k_=0;k_<3;k_++){ const a=G.t*2.7+k_*2.094,gx=h.x+8*Math.cos(a),gy=h.y+7*Math.sin(a),q=G.guard<3?.5+.5*Math.sin(G.t*16):1;
      E.glow(gx,gy,h.z+.3,2.0,1,G.t*140,2,1,.88,.66,1.5*q);E.glow(gx,gy,h.z+.3,3.2,1,0,3,1,.8,.5,.5*q);E.rib(gx+2.6*Math.sin(a),gy-2.3*Math.cos(a),h.z+.3,gx,gy,h.z+.3,.5,0,1,.8,.5,1.6*q); } }
  for(const s of G.es){ const l=Math.hypot(s.vx,s.vy)||1;
    if(s.l){E.rib(s.x-s.vx/l*15,s.y-s.vy/l*15,A+.4,s.x,s.y,A+.3,.55,2,1,.05,.03,2.2);E.rib(s.x-s.vx/l*15,s.y-s.vy/l*15,A+.4,s.x,s.y,A+.3,.14,2,1,.55,.45,8);E.glow(s.x,s.y,A+.3,2.2,1,0,1,1,.1,.06,1.4);}   // the skull's visor fires red laser bolts
    else{E.rib(s.x-s.vx/l*6.5,s.y-s.vy/l*6.5,A+.4,s.x,s.y,A+.3,.24,0,.35,1,.45,5.0);E.glow(s.x,s.y,A+.3,2.0,1,0,1,.3,1,.4,1.3);} }
  for(const o of G.orb){ const fl=1+.2*Math.sin(G.t*80);E.glow(o.x,o.y,o.z,10*fl,1,G.t*170,2,1,.85,.7,5.5);E.glow(o.x,o.y,o.z,20,1,0,1,1,.2,.06,1.7);
    E.rib(o.x-o.vx*.16,o.y-o.vy*.16,o.z-o.vz*.16,o.x,o.y,o.z,2.6,0,1,.3,.1,2.6);E.glow(o.x,o.y,.6,8+o.z*.5,1,0,1,1,.2,.05,.45); }
  for(const p of G.sp){ const k=1-p.t/p.life;
    if(p.glint)E.glow(p.x,p.y,p.z,p.w*(.6+.8*Math.abs(Math.sin(p.t*23+p.x))),1,0,1,p.r,p.g,p.b,p.gain*k);
    else E.rib(p.x-p.vx*.04,p.y-p.vy*.04,p.z-p.vz*.04,p.x,p.y,p.z,p.w,0,p.r,p.g,p.b,p.gain*k); }
  for(const f of G.fl){ const k=f.t/f.life,n=G.top?topNear(f.x,f.y,f.z,(f.size+f.grow*k)*.8):null;E.glow(n?n[0]:f.x,n?n[1]:f.y,n?n[2]:f.z,(f.size+f.grow*k)*(n?n[3]:1),f.kind===4?.7:1,f.kind===2?f.roll:0,f.kind,f.r,f.g,f.b,f.gain*(f.kind===3?(1-k):(1-k)*(1-k))); }
  for(const p of G.pk){ const q=.75+.25*Math.sin(p.t*7),c=CAPS[p.k][2];E.glow(p.x,p.y,p.z,5.2,1,0,3,c[0],c[1],c[2],1.5*q);E.glow(p.x,p.y,p.z,2.0,1,p.t*60,2,c[0],c[1],c[2],2.4*q);E.glow(p.x,p.y,p.z,7,1,0,1,c[0],c[1],c[2],.35); }
  const sc=S.scars;sc.length=0;for(let i=0;i<G.sc.length;i++){const a=G.sc[i],o=scp[i];o.x=a.x;o.y=a.yw-G.scroll;o.r=a.r;o.k=a.k;if(o.y>-80)sc.push(o);}
  E.frame(S);skullHud();
}

// ------------------------------------------------------------------ HUD (canvas; thin instrument lines, real numbers)
function drawHud(){
  $('pause').style.visibility=G.mode==='play'&&G.hero.alive?'':'hidden';                             // not while the ship breaks up, nor with the card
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
  if(!ruled()&&!G.top&&G.t>1.2&&G.t<8.5&&!(G.fly&&G.fo.some(e=>e.s>TS()))){ const a=clamp(Math.min(G.t-1.2,8.5-G.t)*1.4,0,1),p=E.dirToScreen(EARTH.az,EARTH.el),r=23*k;
    x.globalAlpha=a;x.strokeStyle=ink(.7);x.lineWidth=1;x.beginPath();x.arc(p[0],p[1],r,0,7);x.stroke();
    x.beginPath();x.moveTo(p[0]-r,p[1]-2*k);x.lineTo(p[0]-r-14*k,p[1]-9*k);x.lineTo(p[0]-r-24*k,p[1]-9*k);x.stroke();
    x.textAlign='right';x.fillStyle=ink(.95);x.font=font(600,10.5);ls(1.8);x.fillText('EARTH',p[0]-r-28*k,p[1]-5.5*k);
    x.fillStyle=ink(.66);x.font=font(500,9.5);ls(.6);x.fillText('384,400 km away',p[0]-r-28*k,p[1]+8*k);x.globalAlpha=1; }
  // the skull's strength
  if(G.boss){ const bw=150*k,bx=W/2-bw/2,by=104*k,f=clamp(G.boss.hp/G.boss.max,0,1);
    x.textAlign='center';x.fillStyle=ink(.9);x.font=font(600,9.5);ls(2);x.fillText('GLASS SKULL',W/2,by-7*k);
    x.fillStyle=ink(.25);x.fillRect(bx,by,bw,3*k);x.fillStyle='rgba(255,70,60,.98)';x.fillRect(bx,by,bw*f,3*k);
    x.fillStyle='rgba(0,0,0,.85)';x.fillRect(bx+bw/3-1,by-1,2,3*k+2);x.fillRect(bx+bw*2/3-1,by-1,2,3*k+2); }                      // three phases
  // score pops rise from where the craft was
  { const put=[],band=Math.max(66,(G.fly&&RV.show>.02?RV.top+RV.h+6:110)*k);                              // below the score, the picture of the hull and the mirror; two at once stand one under the other
  for(const p of G.pops){ const q=E.project(p.x,p.y,p.z);if(q[2]<=0)continue;const a=clamp(1.2-p.t,0,1);
    x.globalAlpha=a;x.textAlign='center';x.fillStyle=p.big?'rgba(255,214,120,1)':ink(.98);x.font=font(700,p.beside>1?26:p.beside?13.5:p.big?20:13.5);ls(.5);{const h_=(p.beside>1?26:p.beside?13.5:p.big?20:13.5)*k,rg=G.hero.ring||[W/2,H/2],bs=p.beside?(p.sd||(p.sd=q[0]<rg[0]?-1:1))*(46*k+x.measureText(p.text).width/2):0;let [a_,b_]=keepIn(x,p.text,p.beside?q[0]+bs:q[0],Math.max(band+h_,q[1]-p.t*34*k),h_,k);if(p.beside&&Math.hypot(a_-rg[0],(b_-rg[1])*2)<70*k)b_-=44*k;if(G.top){const c_=camPt(G.hero.x,G.hero.y,G.hero.z);if(Math.abs(a_-c_.X)<62*k&&Math.abs(b_-c_.Y)<56*k)b_=c_.Y-58*k;}const w_=x.measureText(p.text).width;for(const u of put)if(Math.abs(u[1]-b_)<h_+2*k&&Math.abs(u[0]-a_)<(u[2]+w_)/2)b_=u[1]+h_+4*k;put.push([a_,b_,w_]);x.fillText(p.text,a_,b_);}x.globalAlpha=1; } }
  if(G.banT>0&&G.ban&&!G.top){ const a=clamp(Math.min(G.banT,1.8-G.banT)*3,0,1);x.globalAlpha=a;x.textAlign='center';x.fillStyle=ink(.96);x.font=font(700,26);ls(7);x.fillText(G.ban,W/2+3.5*k,H*.36);
    x.fillRect(W/2-34*k,H*.36+10*k,68*k,1.5*k);x.globalAlpha=1; }
  if(G.top){hudTop(x,k,font,ink,ls);return;}
  if(G.fly){hudFly(x,k,font,ink,ls);return;}
  const bot=H-22*k;
  x.textAlign='left';x.fillStyle=ink(.62);x.font=font(600,9.5);ls(1.6);x.fillText('HULL',18*k,bot-16*k);
  for(let i=0;i<G.hullMax;i++){ x.fillStyle=i<G.hull?(G.hull<=1?'rgba(255,110,90,.98)':ink(.94)):ink(.22);x.fillRect(18*k+i*17*k,bot-10*k,13*k,6*k); }
  x.fillStyle=ink(.62);x.fillText('SHIELD',18*k,bot-40*k);
  for(let i=0;i<G.shieldMax;i++){ x.fillStyle=i<G.shield?'rgba(110,200,255,.98)':ink(.20);x.fillRect(18*k+i*17*k,bot-34*k,13*k,6*k); }
  // what the ship is carrying: gun power, and anything on a timer
  { let yy=bot-64*k;x.fillStyle=ink(.62);x.font=font(600,9.5);ls(1.6);x.fillText('POWER',18*k,yy);
    for(let i=0;i<4;i++){ x.fillStyle=i<G.pow?'rgba(255,205,70,.98)':ink(.22);x.fillRect(64*k+i*9*k,yy-7*k,6*k,7*k); }
    let xx=106*k;if(G.rapid){x.fillStyle='rgba(255,140,215,.98)';x.fillText('RAPID',xx,yy);xx+=44*k;}if(G.fast){x.fillStyle='rgba(110,215,255,.98)';x.fillText('FAST',xx,yy);}
    const tm=[['BARRIER',G.barrier,12,'rgba(185,150,255,.98)'],['ESCORT',G.guard,30,'rgba(245,220,185,.98)'],['OVERDRIVE',G.over,8,'rgba(255,255,230,.98)']];
    for(const t of tm)if(t[1]>0){ yy-=15*k;x.fillStyle=t[3];x.fillText(t[0],18*k,yy);x.fillStyle=ink(.22);x.fillRect(92*k,yy-6*k,60*k,4*k);x.fillStyle=t[3];x.fillRect(92*k,yy-6*k,60*k*clamp(t[1]/t[2],0,1),4*k); } }
  // each capsule wears its letter, so you know what you are reaching for
  for(const p of G.pk){ const q=E.project(p.x,p.y,p.z+1.2);if(q[2]<=0)continue;const c=CAPS[p.k][2],col='rgb('+Math.round(c[0]*255)+','+Math.round(c[1]*255)+','+Math.round(c[2]*255)+')',r=clamp(900/(p.y+70),7,13)*k;
    x.beginPath();x.arc(q[0],q[1],r,0,6.283);x.fillStyle='rgba(8,10,14,.72)';x.fill();x.lineWidth=1.6*k;x.strokeStyle=col;x.stroke();
    x.fillStyle=col;x.textAlign='center';x.font=font(800,r*1.25/k);ls(0);x.fillText(p.k==='O'?'★':p.k==='X'?'✸':p.k==='N'?'◆':p.k,q[0],q[1]+r*.44);x.textAlign='left'; }
  if(G.labT>0&&G.lab){ const a=clamp(Math.min(G.labT,.5)*4,0,1)*clamp((2.6-G.labT)*8,0,1),c=G.lab[2],col='rgb('+Math.round(c[0]*255)+','+Math.round(c[1]*255)+','+Math.round(c[2]*255)+')',by=H*.25;
    x.globalAlpha=a;x.fillStyle='rgba(6,8,12,.62)';x.fillRect(W/2-128*k,by,256*k,46*k);x.fillStyle=col;x.fillRect(W/2-128*k,by,256*k,2.5*k);
    x.textAlign='center';x.font=font(800,17);ls(3);x.fillText(G.lab[0],W/2+1.5*k,by+21*k);x.fillStyle=ink(.92);x.font=font(500,11);ls(.3);x.fillText(G.lab[1],W/2,by+37*k);x.globalAlpha=1;x.textAlign='left'; }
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

// The two aim marks, always there: a ring at T, and small brackets half way there on the line from the nose to it, so the line of fire can be seen.  While the computer takes a target the ring slides onto the place where the bolts will meet it, and turns green
function aimMarks(x,k){ const h=G.hero,L=G.lk,T=aimT(),sp=L&&(L.on||L.rock)?aimSpot():null,to=sp||(L&&L.e?[L.e.x,L.e.s-TS(),L.e.z]:null),want=sp?1:L&&L.e?.35*clamp(L.c,0,1):0,dt=clamp(G.t-(h.rt||0),0,.1);h.rt=G.t;h.rk5=(h.rk5||0)+(want-(h.rk5||0))*near1(dt,.05);
  const p=E.project(T.x,T.y,T.z),b=to&&E.project(...to),f=h.rk5,X0=b&&b[2]>4?p[0]+(b[0]-p[0])*f:p[0],Y0=b&&b[2]>4?p[1]+(b[1]-p[1])*f:p[1],rm=rimPx(),X=clamp(X0,rm,W-rm),Y=clamp(Y0,rm,H-rm),R=W*.045,on=!!sp,A_=on&&b&&b[2]>4?[X,Y]:p;h.ring=[X,Y];
  const u=AT.near/AT.far,n=E.project(h.x+(T.x-h.x)*u,AT.near,h.z+(T.z-h.z)*u),r=W*.028,col=on?`rgba(${LOCKC},1)`:'rgba(160,225,255,.95)';x.shadowColor='transparent';x.lineCap='butt';
  const go=()=>{x.beginPath();x.arc(X,Y,R,0,6.2832);x.moveTo(X-1.4*k,Y);x.lineTo(X+1.4*k,Y);for(const [a,c] of [[1,0],[0,1],[-1,0],[0,-1]]){x.moveTo(X+a*R,Y+c*R);x.lineTo(X+a*(R+5*k),Y+c*(R+5*k));}x.stroke();};
  x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=(on?4:3.2)*k;go();x.strokeStyle=col;x.lineWidth=(on?2.2:1.4)*k;go();
  if(on){x.globalAlpha=.55;x.setLineDash([3*k,4*k]);x.lineWidth=1.2*k;const dx=X-p[0],dy=Y-p[1],d=Math.hypot(dx,dy);if(d>R+6*k){x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(X-dx/d*R,Y-dy/d*R);x.stroke();}x.setLineDash([]);x.globalAlpha=1;}
  if(n[2]>4){x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=2.8*k;corners(x,n[0],n[1],r,r*.6);x.strokeStyle=col;x.globalAlpha=.85;x.lineWidth=1.3*k;corners(x,n[0],n[1],r,r*.6);x.globalAlpha=1;}
  if(L&&L.rock&&on){x.fillStyle=col;x.textAlign='center';x.font=`700 ${11*k}px Inter,system-ui,sans-serif`;const t='ROCK  '+Math.round(Math.max(0,L.rock.s-TS()))+' m';x.fillText(t,...keepIn(x,t,X,Y+R+16*k,11*k,k));} }

// ------------------------------------------------------------------ HUD of the chase flight
// The damage picture: the ship from above in four parts. Sound: pale fill. Damaged: amber. Lost: an empty red dashed outline.
const PIC={H:[[0,7],[.9,5.4],[1.3,3.4],[2.4,1.6],[2.4,-3.6],[-2.4,-3.6],[-2.4,1.6],[-1.3,3.4],[-.9,5.4]],R:[[2.9,3.2],[3.5,1.3],[5.2,-.3],[6.6,-2.2],[6.6,-4.3],[5.2,-3.6],[2.9,-3.4]],E:[[-2.3,-4.1],[2.3,-4.1],[2,-5.8],[.9,-5.3],[0,-6.1],[-.9,-5.3],[-2,-5.8]]};
PIC.L=PIC.R.map(p=>[-p[0],p[1]]);
const PCOL=[['rgba(176,226,255,.92)','rgba(120,200,255,.30)'],['rgba(255,190,70,1)','rgba(255,170,40,.62)'],['rgba(255,86,70,1)','rgba(255,60,50,.10)']];
function hudFly(x,k,font,ink,ls){ const h=G.hero,s=TS(),col=st=>PCOL[st];groundMark(x,k);
  const cx=W/2,cy=60*k,u=5.6*k;
  for(const key of ['H','E','L','R']){ const st=G.parts[key],since=G.t-G.partT[key],on=since<2&&((since*7)|0)%2===0;x.beginPath();PIC[key].forEach((p,i)=>{const a=cx+p[0]*u,b=cy-p[1]*u;i?x.lineTo(a,b):x.moveTo(a,b);});x.closePath();
    x.fillStyle=on?'rgba(255,255,255,.95)':col(st)[1];x.fill();x.lineWidth=(st?1.8:1.2)*k;x.setLineDash(st===2?[3*k,3*k]:[]);x.strokeStyle=on?'#fff':col(st)[0];x.stroke();x.setLineDash([]); }
  for(let i=0;i<G.hullMax;i++){x.fillStyle=i<G.hull?(G.hull<=1?'rgba(255,110,90,.98)':G.hull<G.hullMax?'rgba(255,190,70,.98)':ink(.94)):ink(.22);x.fillRect(cx-31*k+i*16*k,cy+40*k,13*k,4*k);}                         // hull cells, under the picture
  // what broke, and what broke it
  if(G.dmg){ const d=G.dmg,a=clamp(Math.min(d.t*8,(3.2-d.t)*2),0,1),by=capY(k);x.globalAlpha=a;x.shadowColor='transparent';x.fillStyle='rgba(8,8,10,.72)';x.fillRect(W/2-150*k,by,300*k,46*k);x.fillStyle=col(d.st)[0];x.fillRect(W/2-150*k,by,300*k,2.5*k);
    x.textAlign='center';x.font=font(800,16);ls(1.4);x.fillText(d.head,W/2,by+21*k);x.fillStyle=ink(.94);x.font=font(500,12);ls(.2);x.fillText(d.why,W/2,by+38*k);x.globalAlpha=1; }
  // the narrow gap: how far, what to do, and where it is
  if(G.hint){ const g=G.hint.g,d=Math.max(0,g.s-g.len/2-s),zz=relief(g.x,g.s)+clamp(h.a,10,g.h-14),p=E.project(g.x,d+2,zz),b0=E.project(g.x-4.7,d+2,zz),b1=E.project(g.x+4.7,d+2,zz),roll=g.side>0?'RIGHT':'LEFT',by=capY(k)+(G.dmg?54*k:0),on=Math.abs(h.roll)>60;
    x.textAlign='center';x.fillStyle='rgba(8,8,10,.6)';x.fillRect(W/2-150*k,by,300*k,46*k);x.fillStyle=on?'rgba(120,255,170,1)':'rgba(255,214,120,1)';x.fillRect(W/2-150*k,by,300*k,2.5*k);x.font=font(800,16);ls(1.4);x.fillText(on?'ON YOUR SIDE: HOLD IT':'NARROW GAP  '+Math.round(d)+' m',W/2,by+21*k);
    x.fillStyle=ink(.94);x.font=font(500,12);ls(.2);x.fillText(on?'You sink while you are on edge':'Hold a second finger on the '+roll+', or go round',W/2,by+38*k);
    if(p[2]>0&&d>6){ const hh=clamp(9*(b1[0]-b0[0])/9.2,10*k,150*k),l=5*k+hh*.12;x.strokeStyle=on?'rgba(120,255,170,.9)':'rgba(255,214,120,.95)';x.lineWidth=2*k;for(const [q,sd] of [[b0,1],[b1,-1]]){x.beginPath();x.moveTo(q[0]+sd*l,p[1]-hh);x.lineTo(q[0],p[1]-hh);x.lineTo(q[0],p[1]+hh*.8);x.lineTo(q[0]+sd*l,p[1]+hh*.8);x.stroke();} } }
  hudMirror(x,k,font,ls);hudFoes(x,k,font,ink,ls);
  if(h.alive&&ruled())aimMarks(x,k);
  // gun mark: where the bolts are going (the older views)
  else if(h.alive){ const f=heading(),L=G.lk,lk=L&&(L.on||L.rock),p=E.project(h.x+f[0]*130,h.y+f[1]*130,h.z+f[2]*130),s0=TS();x.shadowColor='transparent';
    // the edge of the zone, faint, while there is something in front to be brought into it
    if(L&&!L.on&&FOE3.help&&G.fo.some(e=>!DONE[e.st]&&e.s-s0>AIM.near&&e.s-s0<AIM.far+90)){ const wy=h.yaw*AIM.nose,wp=h.pitch*AIM.nose,mid=(AIM.hi+AIM.lo)/2,hh=(AIM.hi-AIM.lo)/2;x.strokeStyle=`rgba(${LOCKC},.42)`;x.lineWidth=1.5*k;
      for(let c=0;c<4;c++){x.beginPath();for(let i=0;i<=6;i++){const a=(c+.5)*1.5708+(i-3)*.1,az=(wy+AIM.az*Math.cos(a))*.01745,el=(wp+mid+hh*Math.sin(a))*.01745,q=E.project(h.x+Math.sin(az)*Math.cos(el)*180,Math.cos(az)*Math.cos(el)*180,h.z+Math.sin(el)*180);if(q[2]>0)i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);}x.stroke();} }
    if(p[2]>0){ const col=lk?`rgba(${LOCKC},1)`:'rgba(160,225,255,.8)',R1=(lk?8:6)*k;
      if(L&&L.on){ const e=L.e,q=E.project(e.x,e.s-s0,e.z),dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy),a=R1+5*k,b=d-Math.max(15*k,clamp(7200/q[2],9,60)*k*.72)*1.25;if(q[2]>0&&b>a+4*k){x.strokeStyle=`rgba(${LOCKC},.55)`;x.lineWidth=1.3*k;x.setLineDash([4*k,4*k]);x.beginPath();x.moveTo(p[0]+dx/d*a,p[1]+dy/d*a);x.lineTo(p[0]+dx/d*b,p[1]+dy/d*b);x.stroke();x.setLineDash([]);} }
      if(L&&L.rock){ const K=L.rock,b=E.project(K.x,K.s-s0,K.z);if(b[2]>4){const r=clamp(6500/b[2],16,64)*k;x.strokeStyle=`rgba(${LOCKC},.95)`;x.lineWidth=2.2*k;corners(x,b[0],b[1],r,r*.35);x.fillStyle=`rgba(${LOCKC},1)`;x.textAlign='center';x.font=font(700,11);ls(.6);{const t_='ROCK  '+Math.round(Math.max(0,K.s-s0))+' m';x.fillText(t_,...keepIn(x,t_,b[0],b[1]+r+14*k,11*k,k));}} }
      x.strokeStyle='rgba(0,0,0,.4)';for(const w of [1.8,0]){x.lineWidth=((lk?2.4:1.4)+w)*k;x.beginPath();x.arc(p[0],p[1],R1,0,7);x.moveTo(p[0]-R1-5*k,p[1]);x.lineTo(p[0]-R1,p[1]);x.moveTo(p[0]+R1,p[1]);x.lineTo(p[0]+R1+5*k,p[1]);x.stroke();x.strokeStyle=col;} } }
  for(const p of G.pk){ const q=E.project(p.x,p.y,p.z);if(q[2]<=0)continue;const c=CAPS[p.k][2],cl='rgb('+c.map(v=>Math.round(v*255)).join()+')',r=clamp(700/(p.y+50),7,14)*k;x.beginPath();x.arc(q[0],q[1],r,0,6.283);x.fillStyle='rgba(8,10,14,.72)';x.fill();x.lineWidth=1.6*k;x.strokeStyle=cl;x.stroke();x.fillStyle=cl;x.textAlign='center';x.font=font(800,r*1.25/k);ls(0);x.fillText(p.k==='N'?'◆':p.k,q[0],q[1]+r*.44); }
  if(G.labT>0&&G.lab&&!G.dmg&&!G.hint){ const c=G.lab[2],by=capY(k);x.fillStyle='rgba(6,8,12,.62)';x.fillRect(W/2-128*k,by,256*k,46*k);x.fillStyle='rgb('+c.map(v=>Math.round(v*255)).join()+')';x.textAlign='center';x.font=font(800,16);ls(2);x.fillText(G.lab[0],W/2,by+21*k);x.fillStyle=ink(.92);x.font=font(500,11.5);ls(.3);x.fillText(G.lab[1],W/2,by+38*k); }
  const bot=H-22*k;x.textAlign='left';x.fillStyle=ink(.62);x.font=font(600,9.5);ls(1.6);x.fillText('SHIELD',18*k,bot-16*k);
  for(let i=0;i<G.shieldMax;i++){ x.fillStyle=i<G.shield?'rgba(110,200,255,.98)':ink(.20);x.fillRect(18*k+i*17*k,bot-10*k,13*k,6*k); }
  x.fillStyle=ink(.62);x.fillText('POWER',18*k,bot-34*k);for(let i=0;i<4;i++){ x.fillStyle=i<G.pow?'rgba(255,205,70,.98)':ink(.22);x.fillRect(64*k+i*9*k,bot-41*k,6*k,7*k); }
  x.textAlign='center';x.fillStyle=ink(.92);x.font=font(600,10);ls(2.2);x.fillText('MARE SMYTHII',W/2,bot-16*k);
  const pw=86*k,px=W/2-pw/2,py=bot-7*k;x.fillStyle=ink(.32);x.fillRect(px,py,pw,1);x.fillStyle=ink(.95);x.fillRect(px,py-.5*k,pw*clamp(s/LEVEL,0,1),2*k);for(const g of GATES){x.fillStyle='rgba(255,214,120,.95)';x.fillRect(px+pw*g.s/LEVEL-1,py-3*k,2,6*k);}
  x.textAlign='right';[['SPD',Math.round(SCROLL*G.spd)+' m/s']].forEach(r=>{ const yy=bot-4*k;x.fillStyle=ink(.6);x.font=font(600,9.5);ls(1.6);x.fillText(r[0],W-76*k,yy);x.fillStyle=ink(.95);x.font=font(600,13);ls(.4);x.fillText(r[1],W-18*k,yy); });
  // height over the ground as a short bar: red to 1.3 m, amber to 2.5 (cruising is at about 5), and the number beside the pointer
  if(h.alive&&h.gs!==undefined){ const g=Math.max(0,h.gs),bh=118*k,bx=W-24*k,b0=bot-34*k,Y=m=>b0-bh*Math.pow(clamp(m/30,0,1),.7),c=gapCol(g),cl='rgb('+c.map(v=>Math.round(120+135*v)).join()+')',y=Y(g),on=h.pull>0&&((G.t*7)|0)%2===0;
    x.shadowColor='transparent';x.fillStyle='rgba(8,8,10,.5)';x.fillRect(bx-2*k,b0-bh-2*k,12*k,bh+4*k);
    for(const [a,b,f] of [[0,1.3,g<1.3?(on?'#fff':'rgba(255,60,45,1)'):'rgba(255,60,45,.75)'],[1.3,2.5,'rgba(255,170,50,.6)'],[2.5,30,'rgba(120,200,255,.32)']]){x.fillStyle=f;x.fillRect(bx,Y(b)+.7*k,8*k,Y(a)-Y(b)-1.4*k);}
    x.fillStyle='#fff';x.fillRect(bx-3*k,y-1.2*k,14*k,2.4*k);x.beginPath();x.moveTo(bx-3*k,y);x.lineTo(bx-10*k,y-5*k);x.lineTo(bx-10*k,y+5*k);x.fill();x.shadowColor='rgba(0,0,0,.6)';
    x.textAlign='right';x.fillStyle=g<2.5?cl:ink(.95);x.font=font(700,g<2.5?17:14);ls(0);x.fillText(g<9.95?g.toFixed(1):Math.round(g),bx-14*k,y+5.5*k); }
  if(h.alive&&h.pull>0){ const on=((G.t*7)|0)%2===0,yy=H*.375;x.shadowColor='transparent';x.textAlign='center';x.fillStyle=on?'rgba(255,45,30,.94)':'rgba(20,6,6,.72)';x.fillRect(W/2-78*k,yy-25*k,156*k,35*k);x.fillStyle=on?'#fff':'rgba(255,90,70,1)';x.font=font(800,23);ls(2.6);x.fillText('PULL UP',W/2+1*k,yy);x.shadowColor='rgba(0,0,0,.6)'; }
  if(G.toastT>0&&G.toast&&!G.dmg&&!G.hint&&!G.cap){ x.globalAlpha=clamp(Math.min(G.toastT,1)*1.5,0,1);x.textAlign='center';x.font=font(600,11.5);ls(.3);
    const lines=[];let cur='';for(const w of G.toast.split(' ')){ const t=cur?cur+' '+w:w;if(x.measureText(t).width>W-70*k&&cur){lines.push(cur);cur=w;}else cur=t; }lines.push(cur);
    x.shadowColor='transparent';x.fillStyle='rgba(0,0,0,.55)';x.fillRect(24*k,capY(k),W-48*k,(lines.length*16+14)*k);x.fillStyle=ink(.96);lines.forEach((l,i)=>x.fillText(l,W/2,capY(k)+(19+i*16)*k));x.globalAlpha=1; }
  x.shadowColor='transparent'; }

// ------------------------------------------------------------------ flow
// ------------------------------------------------------------------ the skull at the end of the level (TB12 item 8): the call, the tip of the camera, the cut, and the 28 Dec skull fight, wrapped
// Level seconds: at, the call; latest, the banner comes by then whatever is still in the picture.  Seconds: lead (banner before the tip), tip, white (its rise, the end of the tip), back (its fall, in the fight).
// clock: the second of the old game's clock at which the fight starts.  land: metres of the old game's ground made before that place (skullLand).  hp: the skull's strength, what tuning changes
// (1500 from the three scripted thumbs over six seeds, tests/top_skull_test.mjs section M, so that the fight is not longer than the level before it; the old game on its own keeps its 810).  view: the old game's camera, as aimCam sets it.
const SKULL={at:53,lead:.5,tip:1.5,white:.4,back:.5,latest:59.5,clock:58.8,land:760,hp:1500,view:{back:57,up:41,down:19.2,fov:55}};
// G.sk: null but from the call to the next start.  ph 'wait', 'in', 'tip', then 'fight' (on: true, from the cut, through the card after it).  G.skJ: a flight has just begun (its first step looks whether the address jumped past the call)
G.sk=null;G.skJ=0;LEVEL_ONE.push([SKULL.at,skullCall,0]);
const skW=document.createElement('div');skW.id='skullWhite';skW.style.cssText='position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none';wrap.insertBefore(skW,hudC);    // over the scene, under the instruments
queueMicrotask(()=>addEventListener('resize',skullSized));                                     // added once the game's own listener is, so that layout() has run by then
function skullCall(){ if(!G.sk&&G.hero.alive)G.sk={ph:'wait',t:0,f:0,on:false,busy:0,hand:0,boss:null,broken:false,at:0,size:null}; }
function skullClear(){ G.tf.length=G.tb.length=G.tm.length=G.tw.length=G.pk.length=0; }
function skullWhite(){ const k=G.sk;skW.style.opacity=!k||k.lost?0:k.on?clamp(1-k.f/SKULL.back,0,1):k.ph==='tip'?clamp((k.t-SKULL.tip+SKULL.white)/SKULL.white,0,1):0; }
// one step of the canyon between the call and the cut.  True: the cut was made, and the rest of the canyon's step must not run
function skullStep(dt){ const k=G.sk,h=G.hero;G.skJ=0;
  if(!k){ if(!G.peace&&h.alive&&G.ti>=LEVEL_ONE.length&&G.t>=SKULL.at&&G.t<=SKULL.latest)skullCall();return false; }      // the first step of a flight whose address starts it after the call (#at=57): called now
  if(k.on||k.lost)return false;
  if(!h.alive){if(k.ph==='tip')k.lost=1;else G.sk=null;skullWhite();return false;}          // lost in the tip: the camera stays where it has got to, and the lost panel comes as ever
  if(k.ph==='wait'){ if(G.t<SKULL.latest&&(G.tf.length||G.tb.length||G.tm.length||G.tw.length||G.pk.length))return false;k.ph='in';k.t=0;Snd.warn();return false; }
  k.t+=dt;
  if(k.ph==='in'){ if(k.t<SKULL.lead-1e-6)return false;k.ph='tip';k.t-=SKULL.lead; }
  skullClear();if(k.t>=SKULL.tip-1e-6){skullCut();return true;}
  topAim();const q=topRay(G.tp.u*W,G.tp.v*H);h.x=q[0];h.y=q[1];h.z=topZ(q[1]);skullWhite();return false; }      // the ship stays on its place of the picture as the camera tips (parked at a side it is eased inward as it grows: the box's own rule, TF3)
// the camera tips from the view from above to the old game's, about the home point (called at the end of topAim)
function skullTip(){ const k=G.sk;if(k.on||k.ph!=='tip')return;const e=smooth(0,1,k.t/SKULL.tip),mix=(a,b)=>a+(b-a)*e,V=SKULL.view,back=mix(TOP.back,V.back),y=G.tc.yaw*.0174533;
  CAM.x=canyonAt(TS()).c-back*Math.sin(y);CAM.y=-back*Math.cos(y);CAM.h=topZ()+mix(TOP.up,V.up);CAM.pitch=-mix(TOP.down,V.down);CAM.fov=mix(TOP.fov,V.fov); }
// at full white: the old game's world is built, what is carried over is put back, and the ship stays on its place in the picture
function skullCut(){ const k=G.sk,h=G.hero,X=G.tp.u*W,Y=G.tp.v*H,was=G.t,parts=Object.assign({},G.parts),partT=Object.assign({},G.partT),
    kept=['score','hull','shield','pow','rapid','fast','kills','fired','landed','nHits'].map(n=>[n,G[n]]);
  skullClear();G.fls.length=0;G.top=false;G.fly=false;if(!VIEWS[location.hash.slice(1)])G.view=null;skullLand();
  reset();for(const [n,v] of kept)G[n]=v;
  G.t=SKULL.clock;G.scroll=G.s0+G.t*SCROLL;while(G.evI<G.ev.length&&G.ev[G.evI].t<=G.t)G.evI++;
  for(const n of ['earth','laser','plume','air','rock','slab','nav','flip','skull'])G.told[n]=1;                    // no old help text; the note on the eye bar and the jaw stays
  for(const n in parts){G.parts[n]=parts[n];G.partT[n]=partT[n]+G.t-was;}
  Music.muffle(G.hull<=1);G.red=0;$('hurt').style.opacity=0;
  k.on=true;k.ph='fight';k.at=was;k.f=0;k.size=[W,H];skullWhite();
  // the old game's camera, set whole: aimCam, with no view asked for, sets it only after a view was on, so on a second flight it stayed where the tip left it, over the middle of the canyon
  // of that second (58 m aside at 55 s), and the fight was flown off its own picture
  CAM.x=CAM.yaw=CAM.roll=0;CAM.y=-SKULL.view.back;CAM.h=A+SKULL.view.up;CAM.fov=SKULL.view.fov;E.ground.azHalf=25;E.ground.dNear=4;
  draw();                                                                                  // the engine takes the old view's camera, by which the thumb and the ship are placed
  sxT=X;syT=Y;toTarget();h.x=h.tx;h.y=h.ty; }
// The old game's ground for the fight.  Making a whole strip again takes 2 to 3 s (buildTrack; 1.8 s where this was built), a long hold at white, and as long again at the next start.
// So only the stretch the fight can see is made, in place (heights, shadows and the packed picture, as buildTrack makes them for the old game's world), and the canyon's own rows
// are kept, to be put back in a few milliseconds at the next start: what UNDO does for a shot rock.  The first row made is SKULL.land metres before the place where the fight begins,
// further than a wall's shadow reaches, so nothing of the canyon shows.  If buildTrack changes what it makes, this must follow it.
function skullLand(){ const k=G.sk,w=TRK.w,l=TRK.l,m=TRK.mpt,x0=-w*m/2,j0=clamp(Math.floor((SKULL.clock*SCROLL-SKULL.land)/m),0,l-1),cl=(v,a,b)=>v<a?a:v>b?b:v;
  if(G.topWorld)unbreak();                                                                   // the canyon as it was made: shot rock stands again
  k.land={dirty:TRK.dirty,stacks:STACKS.slice(),rows:[['H',1],['Hr',1],['lit',1],['lit2',1],['sky',2],['data',4]].map(([n,c])=>[n,TRK[n].slice(j0*w*c),j0*w*c])};
  setWorld(false,false);for(let j=j0;j<l;j++)for(let i=0;i<w;i++)TRK.H[j*w+i]=heightAt(x0+(i+.5)*m,(j+.5)*m);
  TRK.Hr.set(TRK.H.subarray(j0*w),j0*w);E.setRocks(null);
  for(const q of STACKS){ if(q[7]===undefined)continue;const a0=cl(Math.floor((q[7]-17-x0)/m),0,w-1),a1=cl(Math.ceil((q[7]+17-x0)/m),0,w-1),b0=cl(Math.floor((q[0]-21)/m),j0,l-1),b1=cl(Math.ceil((q[0]+17)/m),0,l-1);
    for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++)TRK.Hr[j*w+i]=heightAt(x0+(i+.5)*m,(j+.5)*m,true); }
  shadeRect(0,w-1,j0,l-1);packRect(0,w-1,j0,l-1);UNDO.length=0;PATCH.length=0;TRK.dirty=false;E.setTrack(TRK); }
// ...and the canyon put back, with its own blocks (the rocks that stand in it know them by name), first thing at the next start
function skullHome(k){ const L=k.land;if(!L)return;k.land=null;setWorld(true,true);STACKS.length=0;for(const q of L.stacks)STACKS.push(q);
  for(const [n,a,at] of L.rows)TRK[n].set(a,at);UNDO.length=0;PATCH.length=0;TRK.dirty=L.dirty;if(E)E.setTrack(TRK);ROCKS.s0=null; }
// the fight: the old game's own step, with the guns firing by themselves, the tally, and the two ways it ends
function skullFight(dt){ const k=G.sk,h=G.hero;if(G.mode!=='play'||!(dt>0))return;
  if(G.endT&&G.t+dt>=G.endT){G.endT=0;skullEnd(h.alive);return;}                          // before the old step would end it its own way
  if(Math.abs(W-k.size[0])>1||Math.abs(H-k.size[1])>1)skullPlace();                       // a new size that came while the picture was lost: the thumb's place is taken again now
  k.f+=dt;skullWhite();G.firing=true;h.pxX=h.pxY=0;
  const auto=G.auto,hull=G.hull,was=G.hull+G.shield,alive=h.alive;if(k.hand)G.auto=false;       // a test thumb has the fight: the old autopilot lets go
  k.busy=1;update(dt);k.busy=0;G.auto=auto;
  if(G.boss&&!k.boss){k.boss=G.boss;G.boss.hp=G.boss.max=SKULL.hp;}
  if(G.hull+G.shield<was){ G.nHits++;if(G.hull<hull){G.parts.H=G.hull>0?Math.max(G.parts.H,1):2;G.partT.H=G.t;} }
  if(k.boss&&!G.boss&&h.alive)k.broken=true;
  if(alive&&!h.alive)G.why=/^You flew into/.test(G.toast||'')?G.toast:'The skull’s fire got through the hull.'; }
// the card and the lost panel of the version seen from above, with the same counts
function skullEnd(won){ G.top=G.fly=true;finish(won);G.top=G.fly=false;
  if(won&&G.sk.broken){const d=document.createElement('div'),b=document.createElement('b');d.className='tb';d.textContent='GLASS SKULL';b.textContent='BROKEN';d.appendChild(b);$('endStat').appendChild(d);} }
// first thing at any start: what the cut changed is put back
function skullOut(){ const k=G.sk;G.skJ=1;if(!k)return;if(k.on){G.top=G.fly=true;skullHome(k);}G.sk=null;skullWhite(); }
// a new size of the picture in the fight: the thumb's place is taken again from the ship, and the game pauses
function skullSized(){ const k=G.sk;if(!k||!k.on||lost||Math.abs(W-k.size[0])<=1&&Math.abs(H-k.size[1])<=1)return;skullPlace();if(G.mode==='play'&&G.hero.alive&&!G.paused)pause(true); }
function skullPlace(){ const k=G.sk;k.size=[W,H];if(G.mode!=='play'||!G.hero.alive)return;draw();const q=E.project(G.hero.tx,G.hero.ty,A);sxT=q[0];syT=q[1]; }
// the instruments: the game's own up to the cut; the banner over them at the very top, between the score and the pause button (TH3)
function skullHud(){ const k=G.sk;G.skCall=0;if(!k){drawHud();return;}
  skullWhite();if(k.on){skullFightHud();return;}
  if(k.ph!=='wait'&&!k.lost&&G.mode==='play')G.skCall=1-skW.style.opacity;drawHud(); }      // the call is one of the banners at the top (topNote)
// in the fight: score, the skull's bar, score pops, the banner at the top (topNote) and notices, and the instruments of the view from above (as hudTop draws them)
function skullFightHud(){ $('pause').style.visibility=G.mode==='play'&&G.hero.alive?'':'hidden';
  const x=hx,k=W/390,bot=H-22*k,play=G.mode==='play';x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,W,H);
  const font=(w,s)=>`${w} ${Math.round(s*k*10)/10}px Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`,ink=a=>`rgba(255,255,255,${a})`;
  const ls=v=>{try{x.letterSpacing=(v*k)+'px';}catch(e){}};
  x.textBaseline='alphabetic';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=6;x.shadowOffsetY=1;
  x.textAlign='left';x.fillStyle=ink(.62);x.font=font(600,9.5);ls(1.6);x.fillText('SCORE',18*k,30*k);
  x.fillStyle=ink(.96);x.font=font(600,21);ls(.5);x.fillText(G.score.toLocaleString('en-US'),18*k,54*k);
  if(G.boss){ const bw=150*k,bx=W/2-bw/2,by=104*k,f=clamp(G.boss.hp/G.boss.max,0,1);
    x.textAlign='center';x.fillStyle=ink(.9);x.font=font(600,9.5);ls(2);x.fillText('GLASS SKULL',W/2,by-7*k);
    x.fillStyle=ink(.25);x.fillRect(bx,by,bw,3*k);x.fillStyle='rgba(255,70,60,.98)';x.fillRect(bx,by,bw*f,3*k);
    x.fillStyle='rgba(0,0,0,.85)';x.fillRect(bx+bw/3-1,by-1,2,3*k+2);x.fillRect(bx+bw*2/3-1,by-1,2,3*k+2); }
  if(play)for(const p of G.pops){ const q=E.project(p.x,p.y,p.z);if(q[2]<=0)continue;const sz=p.big?20:13.5;x.globalAlpha=clamp(1.2-p.t,0,1);x.textAlign='center';x.fillStyle=p.big?'rgba(255,214,120,1)':ink(.98);x.font=font(700,sz);ls(.5);
    const [a,b]=keepIn(x,p.text,q[0],Math.max(130*k,q[1]-p.t*34*k),sz*k,k);x.fillText(p.text,a,b);x.globalAlpha=1; }
  if(play)topNote(x,k,font,ink,ls);                  // damage, the old banner, a capsule: the one banner at the top, as before the cut
  if(play&&G.toastT>0&&G.toast){ x.globalAlpha=clamp(Math.min(G.toastT,1)*1.5,0,1);x.textAlign='center';x.font=font(600,11.5);ls(.3);
    const lines=[];let cur='';for(const w of G.toast.split(' ')){ const t=cur?cur+' '+w:w;if(x.measureText(t).width>W-70*k&&cur){lines.push(cur);cur=w;}else cur=t; }lines.push(cur);
    const lh=16*k,by=124*k;x.shadowColor='transparent';x.fillStyle='rgba(0,0,0,.55)';x.fillRect(24*k,by,W-48*k,lines.length*lh+14*k);x.fillStyle=ink(.96);lines.forEach((l,i)=>x.fillText(l,W/2,by+19*k+i*lh));x.globalAlpha=1; }
  x.shadowColor='transparent';x.fillStyle='rgba(8,10,16,.42)';x.fillRect(10*k,bot-63*k,118*k,64*k);x.beginPath();x.arc(W-40*k,H-60*k,27*k,0,6.2832);x.fill();x.shadowColor='rgba(0,0,0,.6)';
  x.textAlign='left';x.fillStyle=ink(.80);x.font=font(600,9.5);ls(1.6);x.fillText('SHIELD',18*k,bot-16*k);
  for(let i=0;i<G.shieldMax;i++){ x.fillStyle=i<G.shield?'rgba(110,200,255,.98)':ink(.20);x.fillRect(18*k+i*17*k,bot-10*k,13*k,6*k); }
  x.fillStyle=ink(.80);x.fillText('POWER',18*k,bot-32*k);for(let i=0;i<4;i++){ x.fillStyle=i<G.pow?'rgba(255,205,70,.98)':ink(.22);x.fillRect(64*k+i*9*k,bot-39*k,6*k,7*k); }
  x.fillStyle=ink(.80);x.fillText('HULL',18*k,bot-48*k);for(let i=0;i<G.hullMax;i++){ x.fillStyle=i<G.hull?(G.hull<=1?'rgba(255,110,90,.98)':G.hull<G.hullMax?'rgba(255,190,70,.98)':ink(.94)):ink(.22);x.fillRect(64*k+i*14*k,bot-56*k,11*k,8*k); }
  { const cx=W-40*k,cy=H-60*k,u=3.4*k;x.shadowColor='transparent';
    for(const key of ['H','E','L','R']){ const st=G.parts[key],since=G.t-G.partT[key],on=since<2&&((since*7)|0)%2===0;x.beginPath();PIC[key].forEach((p,i)=>{const a=cx+p[0]*u,b=cy-p[1]*u;i?x.lineTo(a,b):x.moveTo(a,b);});x.closePath();
      x.fillStyle=on?'rgba(255,255,255,.95)':PCOL[st][1];x.fill();x.lineWidth=(st?1.8:1.1)*k;x.setLineDash(st===2?[3*k,3*k]:[]);x.strokeStyle=on?'#fff':PCOL[st][0];x.stroke();x.setLineDash([]); }
    x.shadowColor='rgba(0,0,0,.6)'; }
  x.textAlign='center';x.fillStyle=ink(.92);x.font=font(600,10);ls(2.2);x.fillText('MARE SMYTHII',W/2,bot-16*k);
  const pw=86*k,px=W/2-pw/2,py=bot-7*k;x.fillStyle=ink(.95);x.fillRect(px,py-.5*k,pw,2*k);
  x.textAlign='right';x.fillStyle=ink(.6);x.font=font(600,9.5);ls(1.6);x.fillText('SPD',W-76*k,bot-4*k);x.fillStyle=ink(.95);x.font=font(600,13);ls(.4);x.fillText(Math.round(SCROLL*G.spd)+' m/s',W-18*k,bot-4*k);
  x.shadowColor='transparent'; }
// ---- what a test asks, and its thumb in the fight
function skullInfo(){ const k=G.sk,on=!!(k&&k.on),b=on?G.boss:null;return {reached:on,broken:!!(k&&k.broken),t:on?k.f:0,at:on?k.at:0,ph:k?k.ph:null,hp:b?b.hp:0,max:b?b.max:0}; }
// metres and seconds; ppm: picture px per metre beside the ship, across and along.  lanes: x, where the beam crosses the ship's height (lane: where it cuts the floor), T, seconds until the burn is at the ship's row
function skullSee(){ const k=G.sk,h=G.hero,on=!!(k&&k.on),e=on?G.boss:null,o={on,t:on?k.f:0,W,H,ship:{x:h.x,y:h.y},ppm:{x:0,y:0},skull:null,lanes:[],mark:null,orbs:[],bolts:[],hull:G.hull,shield:G.shield};if(!on)return o;
  const p=E.project(h.x,h.y,A);o.ppm={x:E.project(h.x+1,h.y,A)[0]-p[0],y:p[1]-E.project(h.x,h.y+1,A)[1]};
  if(e){ o.skull={x:e.x,y:e.y,hp:e.hp,max:e.max,st:e.st,ph:e.ph,jaw:e.jaw,roar:e.roar,stag:e.stag};const fast=e.ph===2,a=e.act;                                  // the numbers of bossAct
    if(a&&a.k==='rake'&&e.beams)for(const b of e.beams){const s0=skBar(e,b.bx),f=(s0[2]-A)/(s0[2]-.3),gy=s0[1]+(h.y-s0[1])/f;o.lanes.push({x:s0[0]+(b.x-s0[0])*f,lane:b.x,hot:b.hot,T:(fast?.65:.85)+(fast?1:1.25)*(150-gy)/235-a.t});}
    if(a&&a.k==='mouth'&&e.mark)o.mark={x:e.mark.x,y:e.mark.y,T:(fast?.8:1)-a.t+1}; }
  o.orbs=G.orb.map(q=>({x:q.x,y:q.y,z:q.z,vx:q.vx,vy:q.vy,vz:q.vz}));o.bolts=G.es.map(q=>({x:q.x,y:q.y,vx:q.vx,vy:q.vy}));return o; }
// a thumb's move in picture px: what a finger's move does in the fight
function skullDrag(dx,dy){ const k=G.sk;if(!k||!k.on||G.mode!=='play')return;
  if(!k.hand){k.hand=1;const q=E.project(G.hero.tx,G.hero.ty,A);sxT=q[0];syT=q[1];}         // taking over from the autopilot, which moves the ship without telling the thumb's place
  sxT+=dx;syT+=dy;toTarget(); }
window.__skull={K:SKULL,info:skullInfo,see:skullSee,drag:skullDrag};
function show(id,on){$(id).classList.toggle('on',!!on);}
function start(mode){ skullOut();G.top=mode?mode==='top':G.top;G.fly=mode==='fly'||mode==='top'?true:mode==='raised'?false:G.fly;if(G.top)G.view=null;else if(G.fly){const q=/view=(R4|LEVEL|HIGH|[ABC])/.exec(location.hash),n=q?q[1]:G.look||'LEVEL';G.view=n==='LEVEL'?'chase':'chase'+n;}else if(mode==='raised'&&!VIEWS[location.hash.slice(1)])G.view=null;
  Music.unlock();Music.pause(false);Music.muffle(false);Music.stop(.1);musicCue='';reset();if(G.top){topReset();topJump();}dress(G.top);G.mode='play';G.auto=false;G.paused=false;hands();$('hurt').style.opacity=0;show('title',0);show('end',0);show('paused',0);$('pause').style.display='flex';$('pause').style.visibility=''; }
// #at=24 in the address starts the level 24 s in, a way to one battle without flying to it: what the script sent before then is left out, and standing rock just there is taken as already down
function topJump(){ const m=/[#&]at=(\d+)/.exec(location.hash);if(!m||/gpucheck/.test(location.hash))return;        // (with #gpucheck, at= is the list of moments to scan)
  const t=Math.min(+m[1],LEVEL/SCROLL-2);G.t=t;G.scroll=G.s0+t*SCROLL;while(G.ti<LEVEL_ONE.length&&LEVEL_ONE[G.ti][0]<t)G.ti++;
  for(const k of STACKS)if(k[11]&&!k[5]&&k[0]>t*SCROLL-60&&k[0]<t*SCROLL+450){k[5]=1;patchStack(k);}G.tc.on=0;topCam(0); }
function finish(won){ G.mode='end';G.auto=false;Music.stop(2.5);$('pause').style.display='none';
  if(G.score>G.best){G.best=G.score;try{localStorage.setItem('peregrine.best',String(G.best));}catch(e){}}
  $('endKick').textContent=won?'MARE SMYTHII':'PEREGRINE DOWN';$('endTitle').textContent=won?'CLEARED':'HULL LOST';
  $('endScore').textContent=G.score.toLocaleString('en-US');$('endBest').textContent=G.best.toLocaleString('en-US');
  $('endAcc').textContent=(G.fired?Math.round(100*G.landed/G.fired):0)+'%';
  { const E_=$('endStat'),a=$('endAcc').parentNode;a.style.display=G.top?'none':'';for(const e of E_.querySelectorAll('.tb'))e.remove();
    if(G.top){ for(const [k,v] of [['DOWNED',G.stat.downed+' of '+LEVEL_COUNT],['HITS TAKEN',G.nHits],['BEST CHAIN',G.stat.best]]){const d=document.createElement('div'),b=document.createElement('b');d.className='tb';d.textContent=k;b.textContent=v;d.appendChild(b);E_.appendChild(d);} G.tf.length=G.tb.length=G.tm.length=G.tw.length=G.pk.length=0; } }
  $('endNote').textContent=won?'This is one test level. Tell me what felt right and what felt off.':'Green rounds are theirs. Keep moving: they aim at where you are.';
  if(G.fly){ if(!won){$('endKick').textContent='MARE SMYTHII';$('endTitle').textContent='SHIP LOST';}$('endNote').textContent=won?'This is one test flight. Tell me what felt right and what felt off.':G.why||'The hull gave out.'; }
  show('end',1);cardAt=performance.now(); }
let cardAt=0;
function pause(on){ if(G.mode!=='play')return;G.paused=on;show('paused',on);Music.pause(on);if(!on){Snd.resume();last=0;} }

// input: the ship moves by exactly what the finger moves, from wherever it touches
// fing: the fingers on the picture, the one that has been down longest first.  That one steers; two or more roll the ship; any at all arm the guns.  Each keeps its own last place, so nothing jumps when another takes over.  They stay through a pause and a new start
const fing=[];let side=1,sxT=0,syT=0;
function hands(){ const n=fing.length;G.firing=n>0;G.edge=G.fly&&!G.top&&n>1?G.edge||side:0;if(!G.fly&&n){const q=E.project(G.hero.tx,G.hero.ty,A);sxT=q[0];syT=q[1];} }
// The ship may go anywhere the finger can: edge to edge, from just above the gauges up to well ahead of the camera.
function toTarget(){ const k=W/390;sxT=clamp(sxT,W*.07,W*.93);syT=clamp(syT,E.project(0,BY1,A)[1],H-112*k);
  const p=E.unproject(sxT,syT,A);if(!p)return;G.hero.tx=p[0];G.hero.ty=clamp(p[1],BY0,BY1);
  const q=E.project(G.hero.tx,G.hero.ty,A);sxT=q[0];syT=q[1]; }
const lift=id=>{const i=fing.findIndex(f=>f.id===id);if(i>=0){fing.splice(i,1);hands();}};
cv.addEventListener('pointerdown',e=>{ if(G.mode!=='play'||G.paused)return;e.preventDefault();lift(e.pointerId);fing.push({id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch'});
  if(fing.length===2){const r=wrap.getBoundingClientRect();side=e.clientX-r.left<r.width/2?-1:1;G.edge=0;}      // a second finger: onto the side, toward its half of the screen
  hands();Snd.resume();if(!Snd.muted)Music.pause(false);try{cv.setPointerCapture(e.pointerId);}catch(_){} });
cv.addEventListener('pointermove',e=>{ const f=fing.find(f=>f.id===e.pointerId);if(!f)return;e.preventDefault();const dx=e.clientX-f.x,dy=e.clientY-f.y;f.x=e.clientX;f.y=e.clientY;if(f!==fing[0]||G.mode!=='play'||G.paused)return;      // a finger that moves while the game is paused moves nothing, then or later
  if(G.top){G.hero.pxX=(G.hero.pxX||0)+dx;G.hero.pxY=(G.hero.pxY||0)+dy;return;}                       // from above: the ship moves by exactly what the finger moves, pixel for pixel
  if(G.fly){const g=390/W;G.hero.pxX=(G.hero.pxX||0)+dx*g;G.hero.pxY=(G.hero.pxY||0)-dy*g;return;}const gn=G.sk?1:G.fast?1.3:1.12;sxT+=dx*gn;syT+=dy*gn;toTarget(); });
addEventListener('pointerup',e=>lift(e.pointerId));addEventListener('pointercancel',e=>lift(e.pointerId));
// a phone can lose the end of a touch (a call, the app switched away): when a new touch is the only one on the glass, any other finger still counted has gone
addEventListener('touchstart',e=>{ if(e.touches.length===1)for(const f of fing.filter((f,i)=>f.touch&&(e.target!==cv||i<fing.length-1)))lift(f.id); },{passive:true});
// a browser gives a click only to a finger that is alone on the glass; with another one down (the thumb that steers) a button answers the lift itself, and preventDefault keeps a second click from following
// And a button answers only a tap that began on it: a thumb lifted over a panel that has just come up presses nothing.  The card at the end of a flight takes no tap in its first 0.4 s
let many=false,press=null;const early=b=>$('end').contains(b)&&performance.now()-cardAt<400;
addEventListener('pointerdown',e=>{press=e.target.closest&&e.target.closest('button');},true);
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&e.isTrusted&&e.detail>0&&(b!==press||early(b))){e.preventDefault();e.stopPropagation();}},true);
addEventListener('touchstart',e=>{if(e.touches.length>1)many=true;},{passive:true});addEventListener('touchcancel',e=>{if(!e.touches.length)many=false;});
addEventListener('touchend',e=>{ if(many)for(const t of e.changedTouches){const b=t.target.closest&&t.target.closest('button'),o=document.elementFromPoint(t.clientX,t.clientY);if(b&&!b.disabled&&o&&b.contains(o)){if(e.cancelable)e.preventDefault();if(!early(b))b.click();}}if(!e.touches.length)many=false; },{passive:false});
const keys={};
addEventListener('keydown',e=>{ keys[e.code]=1;if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat&&(G.paused||G.hero.alive))pause(!G.paused);if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault(); });
addEventListener('keyup',e=>{keys[e.code]=0;});
function keyMove(dt){ const dx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),dy=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);
  if(G.top){if(dx||dy){G.hero.pxX=(G.hero.pxX||0)+dx*240*dt*W/390;G.hero.pxY=(G.hero.pxY||0)-dy*240*dt*W/390;}return;}
  if(G.fly){ if(dx||dy)flyDrag(dx*52*dt,dy*36*dt);const e=(keys.KeyE?1:0)-(keys.KeyQ?1:0);if(fing.length<2)G.edge=e;if(!fing.length)G.firing=!!keys.Space;return; }
  if(dx||dy){ const q=E.project(G.hero.tx+dx*(G.fast?40:30)*dt,G.hero.ty+dy*(G.fast?44:34)*dt,A);sxT=q[0];syT=q[1];toTarget(); }
  if(!fing.length)G.firing=!!keys.Space; }
// The main button starts the version seen from above.  #chase or #dev in the address: the chase game.  #raised: the old view (toolkit/touch_test.mjs).  #gpucheck starts the chase game unless #top is there too.
const startKind=q=>q==='#raised'?'raised':/[#&](chase|dev)(&|$)/.test(q)||/gpucheck/.test(q)&&!/[#&]top(&|$)/.test(q)?'fly':'top';
$('start').addEventListener('click',()=>{Snd.init();Snd.resume();start(startKind(location.hash));});
$('raised').addEventListener('click',()=>{Snd.init();Snd.resume();start('raised');});
$('again').addEventListener('click',()=>{Snd.init();Snd.resume();start();});
// a test shortcut: start just before the skull arrives, armed about as you would be by then
function toBoss(){ Snd.init();Snd.resume();start('raised');const t=56.4;G.t=t;G.scroll=G.s0+t*SCROLL;while(G.evI<G.ev.length&&G.ev[G.evI].t<=t)G.evI++;G.pow=3;G.rapid=true; }
$('toBoss').addEventListener('click',toBoss);$('toBoss2').addEventListener('click',toBoss);
$('pause').addEventListener('click',()=>{if(G.hero.alive)pause(true);});                                                       // while the ship breaks up the button is hidden (drawHud) and does nothing; a hidden page still pauses
$('resume').addEventListener('click',()=>pause(false));
$('restart').addEventListener('click',()=>{Snd.resume();start();});
$('sound').addEventListener('click',()=>{Snd.mute(!Snd.muted);Music.mute(Snd.muted);$('sound').textContent='SOUND: '+(Snd.muted?'OFF':'ON');});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause(true);Snd.hold();}});
addEventListener('contextmenu',e=>e.preventDefault());

// Sizes.  How many pixels the scene gets is the pacer's choice (Flight.pacer in engine.js); the HUD is drawn finer, because its letters are thin.
function layout(){ const vw=innerWidth,vh=innerHeight,d=window.devicePixelRatio||1;H=vh;W=Math.round(Math.min(vw,vh*.62));wrap.style.width=W+'px';
  DPR=Math.min(d,window.__hudMax||(P?P.st.hud:3));const w=Math.round(W*DPR),h=Math.round(H*DPR);if(hudC.width!==w||hudC.height!==h){hudC.width=w;hudC.height=h;}
  // blurred shadows behind the HUD's letters cost 3 to 5 ms a frame on an Apple M2, as much as the whole scene, so they are sharp
  if(!hx.sharp){hx.sharp=true;Object.defineProperty(hx,'shadowBlur',{configurable:true,get:()=>0,set(){}});}
  if(P)scale=P.scale(W,H,d);if(E)E.resize(W,H,scale);
  asked=[vw,vh];sized(); }
// A phone turned in flight (from above): the ship's place is a share of the picture, so it now lands somewhere else.  Stop, and on the next step put it in the nearest free place.
// The size is compared here, inside layout(), with the one the flight was last drawn at: whoever lays the picture out first (the resize event, the pacer changing quality, a restored
// graphics chip) the change is seen, and the loop lays it out itself if no event has come.  asked: the window's size at the last layout
let turned=false,flown=null,asked=null;
function sized(){ if(flown&&Math.abs(W-flown[0])<=1&&Math.abs(H-flown[1])<=1)return;const first=!flown;flown=[W,H];
  if(!first&&G.top&&G.mode==='play'&&G.hero.alive){topPlace();if(!G.paused)pause(true);} }
addEventListener('resize',()=>{layout();turned=true;});                                                                                            // a new size wipes the picture: while paused it is drawn once more

let last=0,P=null,lost=0;
function loop(ts){ requestAnimationFrame(loop);if(!E||lost)return;
  if(asked&&(asked[0]!==innerWidth||asked[1]!==innerHeight)){layout();turned=true;}
  if(G.paused){last=0;if(turned){turned=false;draw();requestAnimationFrame(()=>requestAnimationFrame(draw));}return;}turned=false;        // (drawn again two frames on: WebKit can leave the first picture of a new size off the screen)
 
  const raw=last?ts-last:1000/60;last=ts;const dt=P.step(raw,G.mode);
  // the pacer's new quality lays the picture out, and that may be what stops the flight
  if(G.paused){last=0;draw();return;}
  if(G.mode==='play'){keyMove(dt);update(dt);}
  else if(G.mode==='title'||G.mode==='end'){if(!(G.top&&G.mode==='title'&&TS()>LEVEL-300))G.scroll+=SCROLL*dt;G.t+=dt;if(G.top)topCoast(dt);for(let i=G.fl.length-1;i>=0;i--){const f=G.fl[i];f.t+=dt;if(f.t>f.life)G.fl.splice(i,1);}for(let i=G.sp.length-1;i>=0;i--){const s=G.sp[i];s.t+=dt;if(s.t>s.life)G.sp.splice(i,1);}}
  const o=+$('hurt').style.opacity||0;if(o>0&&!(G.top&&G.mode==='play'))$('hurt').style.opacity=Math.max(0,o-dt*2.2);
  if(P.asks&&G.mode==='title'){ if(G.top)P.time(draw);else{const f=G.fly,v=G.view;G.fly=true;G.view='chase';P.time(draw);G.fly=f;G.view=v;} }            // the flight scene, timed; the title's own picture is drawn over it before anything reaches the screen.  Seen from above the title shows that scene itself
  draw();
  if(window.__rec)window.__rec.frame(raw,dt);
}

async function boot(saved){ setEnc();if(DEEP.on)setCanyon('deep');const above=startKind(location.hash)==='top';dress(above);
  try{G.best=+(localStorage.getItem('peregrine.best')||0)||0;}catch(e){}
  if(saved&&saved.best>G.best)G.best=saved.best;
  try{window.claude&&window.claude.hot&&window.claude.hot.snapshot(()=>({best:G.best}));}catch(e){}
  // everything that lives on the graphics chip.  Run at the start, and again if the chip was taken away (a phone does that to a page in the background)
  const engine=async bar=>{
    E=Flight.create(cv,{preserve:location.hash==='#film',gx:176,gy:600});layout();
    const meta=await (await fetch('assets/meta.json')).json();
    const sprites=['hero.png','hero_shadow.png','skull_j0.png','skull_j1.png','skull_j2.png','rock_a.png','rock_b.png','rock_c.png','block_a.png','block_b.png'];
    for(const t of ['dart','scout','diver']){for(const el of [6,14,24,34])sprites.push(t+'_e'+el+'.png');sprites.push(t+'_rear.png');}
    await E.load({assets:'assets/',tiles:['tileA','tileB'],tileExt:'jpg',meta,sprites,meshes:['ship','scout',...'abcdefghijlr'].map(k=>k.length>1?k:'kit_'+k),ground:{gain:.205,dNear:4},progress:p=>{if(bar)$('bar').firstElementChild.style.width=Math.round(p*100)+'%';}});return meta; };
  P=Flight.pacer({gl:()=>E.gl,fixed:location.hash==='#film'?'high':(/q=(low|medium|high)/.exec(location.hash)||[])[1],apply:s=>{S.quality=s.level;layout();}});S.quality=P.st.level;window.__pace=P;
  cv.addEventListener('webglcontextlost',e=>{ e.preventDefault();const me=lost=Date.now();if(G.mode==='play'&&!G.paused)pause(true);                      // hold the flight; without preventDefault the picture never comes back
    const giveUp=()=>{if(lost!==me)return;if(document.hidden){setTimeout(giveUp,4000);return;}const b=$('resume');b.textContent='RELOAD';b.onclick=()=>location.reload();};setTimeout(giveUp,6000); });
  cv.addEventListener('webglcontextrestored',async()=>{ if(!window.__ready){location.reload();return;}const me=lost;                                 // lost before the level was built: simply start over
    try{ await engine(false);wingCuts();E.setTrack(TRK);if(G.big){ROCKS.s0=null;settleRocks();}else E.setRocks(null);if(lost===me){lost=0;last=0;P.restart();window.__restored=(window.__restored||0)+1;$('resume').textContent='RESUME';$('resume').onclick=null;} }
    catch(err){} });                                                                                       // lost again while loading: the next restore starts over
  let meta;try{meta=await engine(true);}catch(err){ $('start').textContent='CANNOT START';document.querySelector('#title .sub').textContent=String(err&&err.message||err);return; }
  await loadRelief(meta);wingCuts();
  G.top=above;setWorld(true,above);buildTrack();E.setTrack(TRK);                                   // the world of the version START will fly, so that the title times its scene
  G.s0=G.scroll;G.fly=true;reset();if(above)topReset();else G.fly=false;G.mode='title';$('bar').style.visibility='hidden';$('start').disabled=false;$('toBoss').disabled=false;$('raised').disabled=false;$('start').textContent='TAP TO LAUNCH';
  {const q=location.hash.slice(1);if(VIEWS[q])G.view=q;}
  window.__draw=draw;window.__aimCam=()=>{aimCam(0);return CAM;};window.__layout=layout;window.__ready=true;requestAnimationFrame(loop);
}
// filmed clips (toolkit/film.mjs): a seeded run flown by the autopilot, stepped frame by frame
window.__simInit=()=>{fing.length=0;seedRng(11);Snd.mute(true);Music.mute(true);start('raised');G.auto=true;G.paused=true;return 1;};
window.__fly=(sec,auto,seed)=>{fing.length=0;seedRng(seed||11);start('fly');G.auto=auto!==false;G.paused=true;if(sec)window.__simSkip(sec);return G.t;};              // the chase flight, for tests and film: seconds to skip, on its autopilot
window.__simFrame=async(o)=>{ if(W!==o.w||H!==o.h){W=o.w;H=o.h;DPR=1;wrap.style.width=W+'px';wrap.style.height=H+'px';hudC.width=W;hudC.height=H;scale=o.scale||1;E.resize(W,H,scale);}
  const n=o.sub||2;for(let i=0;i<n;i++)update(o.dt/n);draw();E.gl.finish();
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(cv,0,0,W,H);if(!o.nohud)x.drawImage(hudC,0,0,W,H);return c.toDataURL('image/jpeg',.9); };
// the version seen from above, flown without a finger: thumb 'still', 'weave' or 'casual'.  Leaves it paused, like __fly
window.__flyTop=(sec,thumb,seed)=>{fing.length=0;seedRng(seed||11);start('top');G.auto=true;G.tbot={kind:thumb||'casual',seed:(seed||11)|0,n:0,t:0,wait:0,fx:.5,fy:TOPHOME,gx:.5,gy:TOPHOME};G.paused=true;if(sec)window.__simSkip(sec);
  return {finished:G.mode==='end'&&G.hero.alive,t:G.t,hull:G.hull,hits:G.nHits,lost:!G.hero.alive,overlaps:G.overlaps,shots:G.fired,skull:skullInfo()};};
window.__top=topState;window.__peace=v=>{G.peace=!!v;};
window.__cam=(x,y,h)=>{const q=camPt(x,y,topZ(y)+(h||0));return [q.X,q.Y];};                        // where on the picture (CSS px) a spot shows, h metres over the plane the ship flies on
window.__send=o=>{G.ti=LEVEL_ONE.length;if(o.move==='heavy')heavyComes(o);else flight(o);};      // one flight or the heavy by hand, in place of the level's script
// what a test's thumb may look at: metres from the camera's line of sight (u) and ahead of the home point (y), and how many picture px a metre is beside the ship
window.__topSee=()=>{const h=G.hero,s=TS(),p=camPt(h.x,h.y,topZ(h.y)),a=camPt(h.x+1,h.y,topZ(h.y)),b=camPt(h.x,h.y+1,topZ(h.y+1)),u=(x,y)=>x-laneX(y),c=canyonAt(s+h.y),rk=STACKS.find(k=>k[11]&&!k[5]&&k[0]-s>h.y-12&&k[0]-s<h.y+600);
  return {t:G.t,over:G.mode!=='play'||!h.alive,ship:{u:u(h.x,h.y),y:h.y,q:h.x-c.c},ppm:{x:a.X-p.X,y:p.Y-b.Y},px:p.X,W,H,mid:c.c-laneX(h.y),room:c.w,
    foes:G.tf.filter(e=>!e.away&&e.seen>0).map(e=>{const [x,y,t]=shadowed(e);return {id:e.fl.id+':'+e.fl.all.indexOf(e),u:u(x,y),y,vu:e.vx-(canyonAt(e.s).c-canyonAt(e.s-1).c)*SCROLL,vy:e.vs-SCROLL,h:e.h,role:e.role,hp:e.hp,half:CR.half*drawnSc(e)*t,brk:!!e.brk,move:e.move,ram:!!e.charge};}),
    bolts:G.tb.map(b=>({u:b.u,y:b.y,vu:b.vu,vy:b.vy})),caps:G.pk.map(p=>({u:p.u,y:p.y,k:p.k})),marks:G.tm.map(m=>({edge:m.edge,u:u(markX(m),m.y),ram:!!m.ram})),rock:rk?{y:rk[0]-s,u:u(rk[7],rk[0]-s),half:rk[2]}:null}; };
// how a flight went, for the thumb table
window.__tally=()=>({mode:G.mode,alive:G.hero.alive,t:G.t,downed:G.stat.downed,total:LEVEL_COUNT,hits:G.nHits,hull:G.hull,shield:G.shield,best:G.stat.best,whole:G.stat.whole,caps:G.stat.caps,score:G.score,why:G.why,skull:skullInfo()});
window.__simSkip=(sec,dt=1/60)=>{for(let t=0;t<sec;t+=dt)update(dt);return G.t;};
// which canyon: 'deep', or anything else for the one in the build.  The next __fly() builds it
const setCanyon=n=>{DEEP.on=n==='deep';LEVEL=DEEP.on?7800:5480;Object.assign(SUN,DEEP.on?DEEP.sun:SUN0);S.fill=DEEP.on?DEEP.fill:1;CQ.clear();TRK.dirty=true;TRK.H=null;if(REL.u)turnRelief();for(const g of GATES)g.x=bigCanyon(g.s).c+g.off;const b=G.big;G.big=null;setWorld(b,G.topWorld);setEnc();return DEEP.on?'deep':'today';};
window.__canyon=setCanyon;
window.__game=G;window.__scene=S;Object.defineProperty(window,"__engine",{get:()=>E});window.__foes={PACK,fire:tailFire,flight:foeFlight,pose:foePose,at:foeAt,ENC,FOE3,AIM};window.__spawn=spawn;window.__speed=SCROLL;window.__look=n=>{G.look=n;if(G.fly&&G.view&&/^chase(HIGH)?$/.test(G.view)&&!/view=/.test(location.hash)){G.view=n==='HIGH'?'chaseHIGH':'chase';if(G.mode==='play'&&G.paused)turned=true;}};window.__aim={T:aimT,gain:aimGain,lim:aimLim,top:aimTop,AT,look:lookTan,on:ruled,ring:()=>G.hero.ring,px:()=>{const T=aimT(),p=camPt(T.x,T.y,T.z);return [p.X,p.Y,p.F];}};window.__terrain={pit,baseAt,standTop,rockHit,STACKS,TS,trkH,canyonAt,relief,litAt,TRK,floorH,GATES,setWorld,ROCKS,blockTop,groundAt,DEEP,ceilAt};window.__rear=RV;window.__ship={pose:shipPose,points:hullPoints,SHIP,at:(x,y,z)=>E.meshAt(SHIP,x,y,z)};
if(window.claude&&window.claude.hot&&window.claude.hot.ready)window.claude.hot.ready(d=>boot(d||{}));else boot((window.claude&&window.claude.hot&&window.claude.hot.data)||{});
})();
