// The skull at the end of the level (briefs/skull.md; ../game/TOPDOWN.md TB12 item 8): the call, the banner, the tip of the camera, the cut through white,
// the 28 Dec skull fight joined in, and both ways it ends.  Real touches and taps where a thumb is the point; the page's own hooks for the long stretches.
// usage: node peregrine/tests/top_skull_test.mjs
//   PAGE=<index.html> tests another copy.  ONLY=A,C runs some sections.  Exit code 1 on any FAIL.
//   Sections: A the cut, B what is carried over, C the thumb in the fight, D pause, E restarts, F the ship lost, G the skull broken,
//             H a new size, a lost touch, a second finger, a hidden page, a lost picture, I the other games and the level without a skull, W the ground under the fight,
//             M the measure (three scripted thumbs, six seeds; HP=<n> tries another strength, SEEDS=1,2, WHO=casual,skilled),
//             S the stills and the clip sheet (only with OUT=<dir>; 390x844 at scale 2).
// The picture is drawn small (#q=low&mp=.06) so that frames come quickly; places are CSS pixels, so they do not depend on it.
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
const URL0=/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE,SMALL='#q=low&mp=.06',AT53=SMALL+'&at=53',AT=SMALL+'&at=52',ONLY=process.env.ONLY?process.env.ONLY.split(','):null,OUT=process.env.OUT||'';
const SIZES=[[393,852],[375,667]],MOMENTS=['wait','in','tip','white','back','p0','p1','p2'],NAME={wait:'the wait for the call (a capsule still in the picture)',in:'the banner',tip:'the tip',white:'the white as it rises',back:'the white as it falls, in the fight',p0:'phase 1',p1:'phase 2',p2:'phase 3'};
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:900000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const errs=[];let ok=true;const say=(n,pass,x)=>{console.log((pass?'PASS ':'FAIL ')+n+' '+JSON.stringify(x===undefined?null:x));if(!pass)ok=false;};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),near=(a,c,tol)=>Math.abs(a-c)<=tol,f2=v=>Math.round(v*100)/100;
const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
const view=(w,h,d=1)=>p.setViewport({width:w,height:h,deviceScaleFactor:d,hasTouch:true,isMobile:true});

// What the test adds to the page.  Its names begin with __k, so that none is a name of the page's own.
const INJECT=`(()=>{const G=__game,r=v=>Math.round(v*1e4)/1e4,el=id=>document.getElementById(id);
window.__kWhite=()=>+el('skullWhite').style.opacity||0;
// everything that could move, for "nothing moves while paused"
window.__kSnap=()=>{const k=G.sk,h=G.hero,c=__scene.cam,e=G.boss;return {mode:G.mode,paused:G.paused,t:r(G.t),scroll:r(G.scroll),top:G.top,fly:G.fly,ph:k?k.ph:null,kt:k?r(k.t):0,kf:k?r(k.f):0,white:r(__kWhite()),
  cam:[r(c.x),r(c.y),r(c.h),r(c.pitch),r(c.fov)],ship:[r(h.x),r(h.y)],tgt:[r(h.tx),r(h.ty)],tp:G.tp?[r(G.tp.u),r(G.tp.v)]:null,alive:h.alive,score:G.score,hull:G.hull,shield:G.shield,pow:G.pow,rapid:G.rapid,hits:G.nHits,stat:JSON.stringify(G.stat),
  boss:e?[r(e.x),r(e.y),r(e.z),r(e.hp),e.st,e.ph,r(e.jaw),e.act?e.act.k+':'+r(e.act.t):'']:null,
  n:[G.en.length,G.es.length,G.orb.length,G.sh.length,G.sp.length,G.fl.length,G.tf.length,G.tb.length,G.tm.length,G.tw.length,G.pk.length,G.pops.length],
  first:[G.es[0]?r(G.es[0].y):0,G.orb[0]?r(G.orb[0].z):0,G.sh[0]?r(G.sh[0].y):0,G.sp[0]?r(G.sp[0].t):0],ban:G.banT>0?G.ban:null,banT:r(G.banT||0),toast:G.toastT>0?G.toast:null,endT:r(G.endT)};};
// a flight that has just begun again, seen from above, with nothing left of the skull: the list of what is wrong (empty: fresh)
window.__kFresh=()=>{const k=G.sk,c=__scene.cam,bad=[],want=(n,ok,v)=>{if(!ok)bad.push(n+'='+JSON.stringify(v));},on=id=>el(id).classList.contains('on');
  want('mode',G.mode==='play',G.mode);want('paused',!G.paused,G.paused);want('t',G.t<2,G.t);want('top',G.top===true&&G.fly===true,[G.top,G.fly]);want('sk',k===null,k&&k.ph);want('boss',!G.boss,1);
  want('lists',G.en.length+G.es.length+G.orb.length+G.tf.length+G.tb.length+G.tm.length+G.tw.length+G.pk.length===0,[G.en.length,G.es.length,G.orb.length,G.tf.length,G.tb.length,G.tm.length,G.tw.length,G.pk.length]);
  want('events',G.ev.length===0,G.ev.length);want('white',__kWhite()===0,__kWhite());want('banner',!(G.banT>0),G.ban);want('toast',!(G.toastT>0),G.toast);want('endT',!G.endT,G.endT);
  want('score',G.score===0,G.score);want('hull',G.hull===G.hullMax,G.hull);want('shield',G.shield===3,G.shield);want('power',G.pow===1&&!G.rapid&&!G.fast,[G.pow,G.rapid,G.fast]);want('hits',G.nHits===0,G.nHits);
  want('tally',G.stat.downed===0&&G.stat.best===0&&G.stat.whole===0,G.stat);want('parts',Object.values(G.parts).every(v=>v===0),G.parts);want('why',!G.why,G.why);
  want('camera',Math.abs(c.pitch+35)<.01&&Math.abs(c.fov-48)<.01,[c.pitch,c.fov]);want('place',Math.abs(G.tp.u-.5)<1e-6,G.tp.u);want('view',G.view===null,G.view);
  want('class',el('wrap').classList.contains('top'),0);want('card',!on('end'),1);want('panel',!on('paused'),1);want('pause button',getComputedStyle(el('pause')).display!=='none'&&el('pause').style.visibility!=='hidden',0);
  want('one white',document.querySelectorAll('#skullWhite').length===1,0);want('autopilot',G.auto===false,G.auto);want('guns armed with no finger',G.firing===false,G.firing);want('hurt layer',!(+el('hurt').style.opacity>0),el('hurt').style.opacity);return bad;};
// the held game stepped, a sixtieth at a time, to a moment.  Gives the seconds stepped, or -1 if the moment never came
const here_=()=>G.boss&&G.boss.st===2&&G.boss.roar<=0,busy=()=>{const e=G.boss;return !!(e&&!(e.stag>0)&&e.act&&e.act.k!=='rest'&&((e.beams&&e.beams.some(q=>q.hot))||G.es.length>0||G.orb.length>0||e.charge>.3));};
const until=(f,max)=>{for(let i=0;i<max*60;i++){if(f())return i/60;__simSkip(1/60-1e-9);}return f()?max:-1;};
const phase=n=>{const a=until(here_,20);if(a<0)return -1;const e=G.boss;if(n===1)e.hp=Math.min(e.hp,e.max*.6);if(n===2)e.hp=Math.min(e.hp,e.max*.3);const c=until(()=>G.boss&&G.boss.ph===n&&busy(),25);return c<0?-1:a+c;};
window.__kTo=m=>m==='wait'?(G.pk.push({k:'S',u:0,y:500,x:0,z:0,t:0}),until(()=>G.sk&&G.sk.ph==='wait'&&G.t>=53.4,12)):m==='in'?until(()=>G.sk&&G.sk.ph==='in',12):m==='tip'?until(()=>G.sk&&G.sk.ph==='tip'&&G.sk.t>=.5,12):m==='white'?until(()=>G.sk&&G.sk.ph==='tip'&&G.sk.t>=1.3,12):m==='back'?until(()=>G.sk&&G.sk.on&&G.sk.f>=.2,12):m==='on'?until(()=>G.sk&&G.sk.on,12):
  m==='here'?until(here_,30):m==='p0'?phase(0):m==='p1'?phase(1):m==='p2'?phase(2):-1;
// where the ship and the thumb's target are on the picture, in the fight (CSS px), with the shake of the camera taken out
window.__kPx=()=>{const h=G.hero,E=__engine;G.shake=0;__draw();const a=E.project(h.x,h.y,12),c=E.project(h.tx,h.ty,12);return {x:a[0],y:a[1],tx:c[0],ty:c[1],wx:h.x,wy:h.y,gx:h.tx,gy:h.ty};};
// every piece of text one drawing of the instruments writes
window.__kTexts=()=>{const C=CanvasRenderingContext2D.prototype,o=C.fillText,out=[];C.fillText=function(t,...a){if(this.canvas.id==='hud'&&this.globalAlpha>.02)out.push(String(t));return o.call(this,t,...a);};try{__draw();}finally{C.fillText=o;}return out;};
window.__kCard=()=>({on:el('end').classList.contains('on'),kick:el('endKick').textContent,title:el('endTitle').textContent,note:el('endNote').textContent,score:el('endScore').textContent,
  rows:[...document.querySelectorAll('#endStat .tb')].map(d=>d.firstChild.textContent+'='+d.querySelector('b').textContent)});
// what a frame costs: a step and a drawing, the middle one of 24
window.__kCost=()=>{const was=G.paused;G.paused=true;const ts=[];for(let i=0;i<24;i++){const a=performance.now();__simSkip(1/60-1e-9);__draw();__engine.gl.finish();ts.push(performance.now()-a);}G.paused=was;ts.sort((a,c)=>a-c);return Math.round(ts[12]*100)/100;};
// A thumb for the fight, of the same two characters as top_thumbs.js (how late it sees, how far off it aims, how fast it moves, how much it notices, how soon it steps aside).
// It sees only what __skull.see() shows and moves as a finger does, through __skull.drag(px, px).  It stays under the skull, low on the picture, and steps out of
// a lane the eye bar has marked, off the ring of a mouth shot, and out of the way of a bolt: the casual one only for the 7 in 10 it notices, and only when they are under 0.8 s away.
window.__kThumb=(kind,seed)=>{ const K={casual:{late:.33,err:5,speed:300,notice:.7,warn:.8,every:.8},skilled:{late:.15,err:1.2,speed:700,notice:1,warn:1.2,every:.5}}[kind];if(!K)return ()=>{};
  let a=(seed*2654435761+77)>>>0;const rnd=()=>{a=Math.imul(a^a>>>15,a|1)+0x6D2B79F5|0;let t=Math.imul(a^a>>>7,61|a);return((t^t>>>14)>>>0)/4294967296;};
  const hist=[],seen=new Map(),noticed=k=>{if(!seen.has(k))seen.set(k,rnd()<K.notice);return seen.get(k);};let t=0,err=0,next=0,rake=0,hadL=false,shot=0,hadM=false;
  return dt=>{ t+=dt;const now=__skull.see();if(!now.on)return;
    if(now.lanes.length&&!hadL)rake++;hadL=!!now.lanes.length;if(now.mark&&!hadM)shot++;hadM=!!now.mark;now.rake=rake;now.shot=shot;
    hist.push([t,now]);while(hist.length>1&&hist[1][0]<=t-K.late)hist.shift();const v=hist[0][1],late=t-hist[0][0],me=now.ship;
    if(t>=next){next=t+K.every*(.7+.6*rnd());err=(rnd()*2-1)*K.err;}
    let tx=(v.skull?Math.max(-9,Math.min(9,v.skull.x)):0)+err;const ty=4,danger=[];
    for(const L of v.lanes){const T=L.T-late;if(T<-.25||T>K.warn)continue;if(noticed('r'+v.rake+':'+L.lane))danger.push([L.x,4.6,T]);}
    if(v.mark){const T=v.mark.T-late;if(T<=K.warn+.4&&Math.abs(v.mark.y-me.y)<9&&noticed('m'+v.shot))danger.push([v.mark.x,6.6,T]);}
    for(const o of v.orbs){ if(o.vz>=0)continue;const T=(o.z-12)/-o.vz,x=o.x+o.vx*T,y=o.y+o.vy*T;if(T-late<=K.warn+.4&&Math.abs(y-me.y)<9&&noticed('o'+Math.round(o.vx*10)+':'+Math.round(o.vy*10)))danger.push([x,6.6,T-late]); }
    for(const q of v.bolts){ if(q.vy>=0||q.y<me.y)continue;const T=(q.y-me.y)/-q.vy-late;if(T<-.05||T>K.warn)continue;if(noticed('b'+Math.round(q.vx*10)+':'+Math.round(q.vy*10)))danger.push([q.x+q.vx*(T+late),3.6,T]); }
    if(danger.some(d=>Math.abs(tx-d[0])<d[1]+.5||Math.abs(me.x-d[0])<d[1]+.5)){ let best=tx,bv=1e9;
      for(let x=-12;x<=12;x+=.5){ let c=Math.abs(x-tx)*.4+Math.abs(x-me.x)*.6;for(const d of danger){const o=d[1]+1-Math.abs(x-d[0]);if(o>0)c+=40+o*8;if((me.x-d[0])*(x-d[0])<0&&d[2]<.35&&Math.abs(me.x-d[0])>d[1])c+=60;}if(c<bv){bv=c;best=x;} }
      tx=best; }
    tx=Math.max(-12,Math.min(12,tx));
    const step=K.speed*now.W/390*dt,k=1-Math.exp(-dt/.09);let dx=(tx-me.x)*now.ppm.x*k,dy=-(ty-me.y)*now.ppm.y*k;const d=Math.hypot(dx,dy);if(d>step){dx*=step/d;dy*=step/d;}
    __skull.drag(dx,dy); }; };
})()`;

const load=async(hash)=>{await p.goto('about:blank');await p.goto(URL0+(hash==null?SMALL:hash));await p.waitForFunction('window.__ready===true',{timeout:300000});await p.evaluate(INJECT);};
const frames=(n=2)=>p.evaluate(n=>new Promise(r=>{const f=()=>n--?requestAnimationFrame(f):r();f();}),n);
const snap=()=>p.evaluate(()=>__kSnap()),px=()=>p.evaluate(()=>__kPx());
const shown=sel=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>0;},sel);
// a real flight: START tapped on a page whose address asks for second 52 of the level (the skull is called at 53; section A uses 53 itself)
const begin=async(w,h,hash=AT)=>{await view(w,h);await load(hash);await p.tap('#start');await p.waitForFunction('__game.mode==="play"');};
// the flight held, stepped by the page's own hook to a moment, and let go (held: kept there, for a tap that must land on that very frame).
// safe: nothing can hurt the ship while a touch is measured
const stage=async(m,safe=true,held=false)=>{const r=await p.evaluate((m,safe)=>{const G=__game;G.paused=true;if(safe)G.inv=1e9;return __kTo(m);},m,safe);if(r<0)throw new Error('the moment "'+m+'" never came');if(!held)await p.evaluate(()=>{__game.paused=false;});return r;};
const panelUp=()=>p.waitForFunction(()=>__game.paused===true&&document.getElementById('paused').classList.contains('on'),{timeout:20000,polling:50});
const hold=()=>p.evaluate(()=>{__game.paused=true;});
// for a measure of the thumb to the pixel: the skull held reeling, so that nothing it does shakes the picture (the old game places the thumb through the picture as it is drawn, shake and all;
// one drag in phase 3 under fire was 2.7 px off for that reason, which is the 28 Dec fight as built)
const calm=()=>p.evaluate(()=>{const G=__game;if(G.boss)G.boss.stag=1e9;G.es.length=0;G.orb.length=0;G.shake=0;});
const settle=()=>p.waitForFunction(()=>{const h=__game.hero;return Math.hypot(h.x-h.tx,h.y-h.ty)<.02;},{timeout:20000,polling:50});
const drag=async(t,from,to,step=8)=>{const n=Math.max(1,Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/step));for(let i=1;i<=n;i++){await t.move(from[0]+(to[0]-from[0])*i/n,from[1]+(to[1]-from[1])*i/n);await frames(1);}};
const setAt=on=>p.evaluate((on,h)=>history.replaceState(null,'',location.pathname+location.search+h),on,on?AT:SMALL);
// the two real ways to begin again
const restart=async()=>{await p.tap('#pause');await panelUp();const ph=await p.evaluate(()=>{const k=__game.sk,e=__game.boss;return k?(k.on?(e?'fight p'+e.ph:'fight'):k.ph):'none';});
  await p.tap('#restart');await p.waitForFunction('__game.mode==="play"&&!__game.paused',{timeout:60000});await frames(2);return ph;};
const again=async()=>{await p.waitForFunction(()=>document.getElementById('end').classList.contains('on'),{timeout:120000,polling:100});await wait(900);await p.tap('#again');await p.waitForFunction('__game.mode==="play"&&!__game.paused',{timeout:60000});await frames(2);};

const sections={
// ---- A. the call, the tip, the white, the cut, and the start of the fight
async A(){ for(const [w,h] of SIZES){ const T=`A ${w}x${h}`;await view(w,h);await load(AT53);
  const r=await p.evaluate(()=>{ const G=__game,c=__scene.cam,rows=[];__flyTop(0,'still',1);const before=__tally().skull;let drift=0,things=0,cutAt=null;
    for(let i=0;i<60*9&&!(G.sk&&G.sk.on);i++){ __simSkip(1/60-1e-9);const k=G.sk;if(k&&k.on){cutAt=k.at;break;}
      if(k&&k.ph==='tip')things=Math.max(things,G.tf.length+G.tb.length+G.tm.length+G.tw.length+G.pk.length);
      const q=__top();rows.push([G.t,k?k.ph:'',k?k.t:0,__kWhite(),c.pitch,c.fov,q.x,q.y]); }
    const at=n=>rows.find(q=>q[1]===n),tip=rows.filter(q=>q[1]==='tip'),x0=rows[0][6],y0=rows[0][7];for(const q of rows)drift=Math.max(drift,Math.hypot(q[6]-x0,q[7]-y0));
    const after={top:G.top,fly:G.fly,view:G.view,lists:[G.en.length,G.es.length,G.orb.length,G.pk.length,G.tf.length,G.tb.length,G.tm.length,G.tw.length],white:__kWhite(),t:G.t,cls:document.getElementById('wrap').classList.contains('top')};
    const toasts=new Set(),told=()=>{if(G.toastT>0&&G.toast)toasts.add(G.toast);};told();                          // every line that is told, from the cut's own frame on
    const fall=[];for(let i=0;i<45;i++){__simSkip(1/60-1e-9);fall.push(__kWhite());told();}
    let bossAt=-1;for(let i=0;i<60*30;i++){if(G.boss&&G.boss.st===2&&G.boss.roar<=0){bossAt=(i+45)/60;break;}__simSkip(1/60-1e-9);told();}
    const e=G.boss;for(let i=0;i<60*8;i++){__simSkip(1/60-1e-9);told();}
    return {before,banner:at('in')[0],tip:at('tip')[0],cut:cutAt,pitch:[tip[0][4],tip[tip.length-1][4]],fov:[tip[0][5],tip[tip.length-1][5]],up:tip.every((q,i)=>!i||q[4]>=tip[i-1][4]-1e-9),
      white:{early:Math.max(...tip.filter(q=>q[2]<1.09).map(q=>q[3])),last:tip[tip.length-1][3],rising:tip.every((q,i)=>!i||q[3]>=tip[i-1][3]-1e-9),falling:fall.every((v,i)=>!i||v<=fall[i-1]+1e-9),gone:fall[35]},
      drift,things,after,bossAt,boss:e?{hp:e.hp,max:e.max,want:__skull.K.hp}:null,info:__tally().skull,texts:__kTexts(),toasts:[...toasts],pause:document.getElementById('pause').style.visibility}; });
  say(`${T} #at=53: the banner at 53.0 s, the tip 0.5 s later, the cut 2.0 s after the banner`,near(r.banner,53.02,.03)&&near(r.tip-r.banner,.5,.03)&&near(r.cut-r.banner,2,.03),{banner:f2(r.banner),tip:f2(r.tip),cut:f2(r.cut)});
  say(`${T} the camera tips from 35 degrees down to the old view's 19.2, field of view 48 to 55, never back`,near(r.pitch[0],-35,.3)&&near(r.pitch[1],-19.2,.4)&&near(r.fov[0],48,.2)&&near(r.fov[1],55,.3)&&r.up,{pitch:r.pitch.map(f2),fov:r.fov.map(f2)});
  say(`${T} the white rises only over the last 0.4 s of the tip, and falls away in the fight`,r.white.early===0&&r.white.last>.9&&r.white.rising&&r.white.falling&&r.white.gone===0&&r.after.white>.9,r.white);
  say(`${T} a ship away from the sides keeps its place on the picture through the banner and the tip`,r.drift<.5,{px:f2(r.drift)});
  const sd=await p.evaluate(()=>{ const G=__game;__flyTop(0,'still',1);G.inv=1e9;const h=G.hero;for(let i=0;i<24;i++){h.pxX-=30;__simSkip(1/60-1e-9);}       // the thumb pushes hard to the left in the banner's half second, then holds still
    const rows=[];for(let i=0;i<60*4&&!(G.sk&&G.sk.on);i++){__simSkip(1/60-1e-9);if(G.sk&&G.sk.on)break;const q=__top();rows.push([G.sk?G.sk.ph:'',q.x,q.box.x0]);}
    const tip=rows.filter(q=>q[0]==='tip'),xs=tip.map(q=>q[1]);let step=0;for(let i=1;i<xs.length;i++)step=Math.max(step,Math.abs(xs[i]-xs[i-1]));
    return {first:xs[0],last:xs[xs.length-1],step,inside:tip.every(q=>q[1]>=q[2]-1),on:!!(G.sk&&G.sk.on)}; });
  say(`${T} a ship parked at the left side: as it grows in the tip it stays whole in the picture (TF3), eased inward smoothly and never thrown`,sd.on&&sd.inside&&sd.step<6,{px:[f2(sd.first),f2(sd.last)],easedInward:f2(sd.last-sd.first),mostInOneFrame:f2(sd.step)});
  say(`${T} nothing of the canyon is in the picture during the tip or crosses the cut`,r.things===0&&r.after.lists.every(v=>v===0),{duringTip:r.things,afterCut:r.after.lists});
  say(`${T} after the cut it is the old game's world, with the page still dressed as the view from above`,r.after.top===false&&r.after.fly===false&&r.after.view===null&&r.after.cls,r.after);
  say(`${T} the skull arrives with the strength the level gives it`,r.bossAt>=0&&r.bossAt<12&&r.boss&&r.boss.hp<=r.boss.want&&r.boss.max===r.boss.want,{secondsAfterCut:f2(r.bossAt),...r.boss});
  say(`${T} __flyTop and __tally give skull: {reached, broken, t}`,r.before.reached===false&&r.before.broken===false&&r.before.t===0&&r.info.reached===true&&r.info.broken===false&&r.info.t>1,{before:r.before,inFight:r.info});
  const has=t=>r.texts.includes(t);
  say(`${T} the fight shows the instruments of the view from above and the skull's bar, not the old rows`,['SCORE','GLASS SKULL','SHIELD','POWER','HULL','MARE SMYTHII','SPD'].every(has)&&!has('ALT')&&r.pause!=='hidden',{texts:r.texts.filter(t=>/^[A-Z ]+$/.test(t))});
  say(`${T} no old help text from the cut on: only the fight's own lines are told`,r.toasts.every(t=>/^(Its eye bar|The skull cracks|It is breaking up|SHIELD DOWN)/.test(t)),r.toasts.map(t=>t.slice(0,40)));
  // and by itself, in real time, from a real tap on START
  await begin(w,h,AT53);const live=await p.waitForFunction('__game.sk&&__game.sk.on&&__game.boss&&__game.boss.st>=1',{timeout:120000,polling:100}).then(()=>true,()=>false);const s=await snap();
  say(`${T} a real START at #at=53 runs by itself through the banner, the tip and the white into the fight`,live&&s.top===false&&s.mode==='play'&&s.white===0&&!!s.boss,{ph:s.ph,t:s.t,white:s.white}); } },

// ---- B. what is carried over the cut, and the tally in the fight
async B(){ const thumbs=fs.readFileSync(path.join(here,'top_thumbs.js'),'utf8');
  for(const [w,h] of SIZES){ const T=`B ${w}x${h}`;await view(w,h);await load(SMALL);await p.addScriptTag({content:thumbs});
    const r=await p.evaluate(()=>{ const G=__game,keys=['score','hull','shield','pow','rapid','fast','kills','landed','nHits'],take=()=>({v:keys.map(k=>G[k]),fired:G.fired,stat:JSON.stringify(G.stat),parts:JSON.stringify(G.parts)});
      for(const seed of [1,2,3,4,5,6]){ __flyTop(0,'still',seed);const step=__thumb('casual',seed);let pre=null;
        for(let i=0;i<70*60&&G.mode==='play'&&G.hero.alive;i++){ pre=take();const w=__top();pre.W=w?[w.x,w.y]:null;step(1/60);__simSkip(1/60-1e-9);if(G.sk&&G.sk.on)break; }
        if(!(G.sk&&G.sk.on))continue;
        const post=take(),q=__kPx(),cut=G.sk.at,see=__skull.see(),kept=[G.tp.u*see.W,G.tp.v*see.H];        // G.tp: the ship's place on the picture as the canyon left it, the cut's own step included
        // the fight: the thumb takes it and holds still, so that it is hit
        const hits=[];let n=G.nHits,sum=G.hull+G.shield;__skull.drag(0,0);
        for(let i=0;i<60*60&&G.mode==='play'&&G.hero.alive&&hits.length<2;i++){ __simSkip(1/60-1e-9);if(G.hull+G.shield<sum){hits.push([sum-(G.hull+G.shield),G.nHits-n]);n=G.nHits;sum=G.hull+G.shield;} }
        G.hull=1;G.shield=0;for(let i=0;i<90*60&&G.mode==='play';i++)__simSkip(1/60-1e-9);
        return {seed,cut,keys,pre,post,kept,ship:[q.x,q.y],hits,tally:__tally(),card:__kCard()}; }
      return null; });
    if(!r){say(`${T} a casual thumb's flight reaches the skull`,false,'none of six seeds did');continue;}
    const same=r.pre.v.every((v,i)=>v===r.post.v[i])&&r.pre.stat===r.post.stat&&r.pre.parts===r.post.parts,fired=r.post.fired-r.pre.fired;
    say(`${T} score, hull, shield, power, rapid fire, hits taken, craft downed and best chain are the same on both sides of the cut (casual thumb, seed ${r.seed}, cut at ${f2(r.cut)} s)`,same&&fired>=0&&fired<=2,
      {before:Object.fromEntries(r.keys.map((k,i)=>[k,r.pre.v[i]])),after:Object.fromEntries(r.keys.map((k,i)=>[k,r.post.v[i]])),tally:r.post.stat,firedInTheCutsOwnStep:fired});
    say(`${T} the ship is on the same place of the picture after the cut (and a step before it was within one step of the thumb's travel)`,Math.hypot(r.ship[0]-r.kept[0],r.ship[1]-r.kept[1])<.6&&r.pre.W&&Math.hypot(r.kept[0]-r.pre.W[0],r.kept[1]-r.pre.W[1])<=300/60*w/390+.6,{aStepBefore:r.pre.W.map(f2),atTheCut:r.kept.map(f2),after:r.ship.map(f2)});
    say(`${T} a hit in the fight counts once in the same tally`,r.hits.length===2&&r.hits.every(q=>q[0]>=1&&q[1]===1),{hits:r.hits});
    const row=k=>(r.card.rows.find(q=>q.startsWith(k+'='))||'').split('=')[1];
    say(`${T} the ship lost in the fight: the lost panel of the view from above, with the same counts and no line about the skull`,r.card.on&&r.card.title==='SHIP LOST'&&/skull/i.test(r.card.note)&&row('DOWNED')===r.tally.downed+' of '+r.tally.total&&row('HITS TAKEN')===String(r.tally.hits)&&row('BEST CHAIN')===String(r.tally.best)&&!row('GLASS SKULL')&&r.tally.skull.reached&&!r.tally.skull.broken,
      {title:r.card.title,note:r.card.note,rows:r.card.rows,tally:{downed:r.tally.downed,hits:r.tally.hits,best:r.tally.best}}); } },

// ---- C. the thumb in the fight: 1 px for 1 px, a touch moves nothing until it moves, a lift leaves the ship where it is
async C(){ for(const [w,h] of SIZES){ const T=`C ${w}x${h}`;await begin(w,h);await stage('here');await calm();await frames(3);const a0=await px();
  const from=[Math.round(w*.5),Math.round(h*.6)],t=await p.touchscreen.touchStart(from[0],from[1]);await frames(12);const a=await px();
  say(`${T} a finger put down in the fight moves nothing`,Math.hypot(a.tx-a0.tx,a.ty-a0.ty)<.01&&Math.hypot(a.x-a0.x,a.y-a0.y)<.6,{px:f2(Math.hypot(a.x-a0.x,a.y-a0.y))});
  const moves=[[60,-40],[-110,25],[35,-70],[40,95]],got=[];let at=from,ref=a;
  for(const [dx,dy] of moves){ const to=[at[0]+dx,at[1]+dy];await drag(t,at,to);await settle();const q=await px();got.push({asked:[dx,dy],target:[f2(q.tx-ref.tx),f2(q.ty-ref.ty)],ship:[f2(q.x-ref.x),f2(q.y-ref.y)]});at=to;ref=q; }
  say(`${T} the thumb drags the ship 1 px for 1 px in the fight (not 1.12)`,got.every(g=>near(g.target[0],g.asked[0],.6)&&near(g.target[1],g.asked[1],.6)&&near(g.ship[0],g.asked[0],1.2)&&near(g.ship[1],g.asked[1],1.2)),got);
  await t.end();await frames(20);const l=await px();
  say(`${T} lifting the finger leaves the ship where it is`,Math.hypot(l.x-ref.x,l.y-ref.y)<.6&&Math.hypot(l.tx-ref.tx,l.ty-ref.ty)<.01,{px:f2(Math.hypot(l.x-ref.x,l.y-ref.y))});
  const g=await p.evaluate(()=>({firing:__game.firing,fired:__game.fired,auto:__game.auto}));await frames(30);const g2=await p.evaluate(()=>__game.fired);
  say(`${T} the guns fire by themselves in the fight, with no finger on the glass`,g.firing===true&&g.auto===false&&g2>g.fired,{bolts:g2-g.fired});
  // one finger put down in the banner, moved, and held still through the tip and the white into the fight
  await begin(w,h);await stage('in');const u=await p.touchscreen.touchStart(w*.5,h*.7);await drag(u,[w*.5,h*.7],[w*.5-30,h*.7-20]);const before=await p.evaluate(()=>__game.sk?__game.sk.ph:null);
  await p.waitForFunction('__game.sk&&__game.sk.on&&__kWhite()===0',{timeout:120000,polling:50});await settle();const kept=await p.evaluate(()=>{const G=__game,v=__skull.see();return [G.tp.u*v.W,G.tp.v*v.H];}),q0=await px();
  await drag(u,[w*.5-30,h*.7-20],[w*.5+10,h*.7-50]);await settle();const q1=await px();await u.end();
  say(`${T} a finger held down from before the tip, through the white: the ship is on the same place of the picture after the cut, and the same finger then moves it 1 px for 1 px`,before!=='fight'&&Math.hypot(q0.x-kept[0],q0.y-kept[1])<.8&&near(q1.tx-q0.tx,40,.6)&&near(q1.ty-q0.ty,-30,.6),{draggedIn:before,placeBeforeCut:kept.map(f2),afterCut:[f2(q0.x),f2(q0.y)],thenMove:[f2(q1.tx-q0.tx),f2(q1.ty-q0.ty)]}); } },

// ---- D. pause: nothing moves while paused (a thumb moved on the glass meanwhile moves nothing, then or later), nothing jumps after.
// The short moments (banner, tip, white) are held on their exact frame by the page's own step, and the real tap on the pause button lands while they are held
// (a tap takes about a second of game time here, longer than the banner lasts); the three phases are paused in full flight.
async D(){ for(const [w,h] of SIZES)for(const m of MOMENTS){ const T=`D ${w}x${h} paused in ${NAME[m]}`,exact=!/^p/.test(m);
  await begin(w,h);await stage(m,true,exact);const texts=m==='in'?await p.evaluate(()=>__kTexts()):[];await p.tap('#pause');await panelUp();const s1=await snap(),panel=await shown('#paused');
  const t=await p.touchscreen.touchStart(w*.4,h*.6);await drag(t,[w*.4,h*.6],[w*.4+50,h*.6-34],10);await frames(20);const mid=await snap();await drag(t,[w*.4+50,h*.6-34],[w*.4+20,h*.6+10],10);await t.end();await wait(300);const s2=await snap();
  const still=JSON.stringify(s1)===JSON.stringify(s2)&&JSON.stringify(s1)===JSON.stringify(mid);
  await p.tap('#resume');await p.waitForFunction('__game.paused===false',{timeout:20000});await frames(2);const s3=await snap(),fight=s1.ph==='fight';
  const dt=s3.ph===s1.ph||s1.ph==='in'?s3.t-s1.t:(1.5-s1.kt)+s3.kf;                                    // the old game's own clock starts at the cut
  const moved=fight?Math.hypot(s3.tgt[0]-s1.tgt[0],s3.tgt[1]-s1.tgt[1]):Math.hypot(s3.tp[0]-s1.tp[0],s3.tp[1]-s1.tp[1])*w,ship=fight?Math.hypot(s3.ship[0]-s1.ship[0],s3.ship[1]-s1.ship[1]):0;
  const smooth=dt>=0&&dt<.5&&moved<(fight?.02:.6)&&ship<.3&&(s3.ph!==s1.ph||(Math.abs(s3.white-s1.white)<=dt/.4+.06&&Math.abs(s3.cam[3]-s1.cam[3])<=dt*40+.4));
  const right=m==='wait'?s1.ph==='wait'&&s1.n[10]===1:m==='in'?s1.ph==='in'&&texts.includes('GLASS SKULL INBOUND'):m==='tip'?s1.ph==='tip'&&s1.white===0&&s1.cam[3]>-34:m==='white'?s1.ph==='tip'&&s1.white>.3:m==='back'?s1.ph==='fight'&&s1.white>.3:(s1.ph==='fight'&&s1.boss&&s1.boss[5]===+m[1]);
  say(T+': the moment was caught, and the panel shows',right&&panel,{ph:s1.ph,white:s1.white,pitch:f2(s1.cam[3]),phase:s1.boss?s1.boss[5]+1:null,attack:s1.boss?s1.boss[7]:null,inFlight:{skullBolts:s1.n[1],mouthShots:s1.n[2],ours:s1.n[3],sparks:s1.n[4]}});
  say(T+': nothing moves while paused, though a thumb is dragged over the glass',still,still?{t:s1.t}:{before:s1,after:s2});
  say(T+': after RESUME nothing jumps, and the dragged thumb has moved nothing',smooth,{seconds:f2(dt),thumbMoved:f2(moved),ph:[s1.ph,s3.ph],white:[s1.white,s3.white],pitch:[f2(s1.cam[3]),f2(s3.cam[3])]}); } },

// ---- E. five restarts from each moment, by real taps on the pause button and START AGAIN
async E(){ for(const [w,h] of SIZES){ const T=`E ${w}x${h}`;await begin(w,h,SMALL);await frames(20);const cost0=await p.evaluate(()=>__kCost()),bad=[],from={};let n=0;
  for(const m of MOMENTS)for(let i=0;i<5;i++){ await setAt(true);await restart();await setAt(false);await stage(m,true,true);const ph=await restart();from[m]=(from[m]||[]).concat(ph);
    const f=await p.evaluate(()=>__kFresh());n++;if(f.length)bad.push(m+' #'+(i+1)+': '+f.join(', ')); }
  await frames(20);const cost1=await p.evaluate(()=>__kCost()),left=await p.evaluate(()=>{const G=__game;return {sparks:G.sp.length,flashes:G.fl.length,ours:G.sh.length,rock:G.ch.length,nodes:document.querySelectorAll('*').length};});
  say(`${T} five restarts from each of the wait for the call, the banner, the tip, the white (both halves) and the three phases: each time the level's start seen from above, nothing left over`,bad.length===0&&n===MOMENTS.length*5,{restarts:n,pausedIn:Object.fromEntries(Object.entries(from).map(([k,v])=>[k,[...new Set(v)].join('/')])),wrong:bad.slice(0,5)});
  say(`${T} after ${n*2} restarts a frame costs no more than before`,cost1<=cost0*1.4+1.5&&left.sparks<400,{msBefore:cost0,msAfter:cost1,...left}); }
  // a test hook that starts a flight while the ship breaks up in the fight and from each card; and the other two games started from the middle of the fight
  const T='E hooks',fresh=`__kFresh().filter(s=>!/^(paused|autopilot)=/.test(s))`,out={};await view(393,852);await load(AT);
  const toFight=kill=>p.evaluate(kill=>{ const G=__game;__flyTop(0,'still',1);__kTo('here');__skull.drag(0,0);
      if(kill==='ship'){G.hull=1;G.shield=0;for(let i=0;i<3600&&G.hero.alive;i++)__simSkip(1/60-1e-9);for(let i=0;i<30;i++)__simSkip(1/60-1e-9);}
      if(kill==='lost card'){G.hull=1;G.shield=0;for(let i=0;i<7200&&G.mode==='play';i++)__simSkip(1/60-1e-9);}
      if(kill==='end card'){G.boss.hp=2;for(let i=0;i<7200&&G.mode==='play';i++)__simSkip(1/60-1e-9);}
      return {mode:G.mode,alive:G.hero.alive,on:!!(G.sk&&G.sk.on),broken:__skull.info().broken}; },kill);
  for(const k of ['ship','lost card','end card']){ await setAt(true);const was=await toFight(k);await setAt(false);out[k]={was,wrong:await p.evaluate(`(()=>{__flyTop(0,'still',1);return ${fresh};})()`)}; }
  await setAt(true);await toFight('');const chase=await p.evaluate(()=>{__fly(0);const G=__game;return {top:G.top,fly:G.fly,sk:G.sk,white:__kWhite(),view:G.view,boss:!!G.boss,t:G.t};});
  await toFight('');const old=await p.evaluate(()=>{__simInit();const G=__game;return {top:G.top,fly:G.fly,sk:G.sk,white:__kWhite(),boss:!!G.boss,t:G.t,events:G.ev.length};});await setAt(false);
  say(`${T}: __flyTop while the ship breaks up in the fight, from the lost panel and from the end card: a fresh flight each time`,out.ship.was.on&&!out.ship.was.alive&&out.ship.was.mode==='play'&&out['lost card'].was.mode==='end'&&!out['lost card'].was.alive&&out['end card'].was.broken&&out['end card'].was.mode==='end'&&Object.values(out).every(o=>o.wrong.length===0),out);
  say(`${T}: the chase game (__fly) and the old game (__simInit) started from the middle of the fight are their own games, with nothing of the skull`,chase.top===false&&chase.fly===true&&chase.sk===null&&chase.white===0&&!chase.boss&&chase.t<.1&&old.top===false&&old.fly===false&&old.sk===null&&old.white===0&&!old.boss&&old.events>20,{chase,old}); },

// ---- F. the ship lost in the fight, then FLY AGAIN by a real tap
async F(){ for(const [w,h] of SIZES){ const T=`F ${w}x${h}`;await begin(w,h);await stage('here',false);await p.evaluate(()=>{__game.hull=1;__game.shield=0;});await setAt(false);
  await p.waitForFunction(()=>document.getElementById('end').classList.contains('on'),{timeout:180000,polling:100});const c=await p.evaluate(()=>__kCard()),s=await snap(),q=await p.evaluate(()=>({tally:__tally(),pause:getComputedStyle(document.getElementById('pause')).display,why:__game.why}));
  const row=k=>(c.rows.find(r=>r.startsWith(k+'='))||'').split('=')[1];
  say(`${T} lost in the fight: SHIP LOST, why, and the counts of the view from above`,c.title==='SHIP LOST'&&c.kick==='MARE SMYTHII'&&/skull/i.test(c.note)&&row('DOWNED')!==undefined&&row('HITS TAKEN')===String(q.tally.hits)&&row('BEST CHAIN')!==undefined&&!row('GLASS SKULL')&&s.alive===false&&q.pause==='none'&&q.tally.hits>=1,{title:c.title,note:c.note,rows:c.rows});
  await again();const f=await p.evaluate(()=>__kFresh());
  say(`${T} FLY AGAIN from the lost panel starts the level from its beginning, seen from above, with nothing of the skull left`,f.length===0,f);
  // lost while the camera tips (the state a last hull point pushed into a wall leaves): the camera stays where it has got to, the white and the banner go, the ordinary lost panel comes
  await begin(w,h);await stage('tip',false,true);const d0=await p.evaluate(()=>{const G=__game,pitch=__scene.cam.pitch;G.hull=0;G.shield=0;G.hero.alive=false;G.endT=G.t+1.8;G.paused=false;return pitch;});await setAt(false);
  const seen=[];for(let i=0;i<6;i++){await frames(3);seen.push(await p.evaluate(()=>({pitch:__scene.cam.pitch,white:__kWhite(),banner:__game.mode==='play'&&__kTexts().includes('GLASS SKULL INBOUND')})));}
  await p.waitForFunction(()=>document.getElementById('end').classList.contains('on'),{timeout:60000,polling:100});const c2=await p.evaluate(()=>({card:__kCard(),top:__game.top,pitch:__scene.cam.pitch,sk:__skull.info()}));
  say(`${T} the ship lost while the camera tips: the camera does not jump back, no white, no banner, and the lost panel of the view from above`,d0>-34&&seen.every(q=>Math.abs(q.pitch-d0)<1&&q.white===0&&!q.banner)&&Math.abs(c2.pitch-d0)<1&&c2.card.title==='SHIP LOST'&&c2.top===true&&!c2.sk.reached,{pitchAtLoss:f2(d0),after:seen.map(q=>f2(q.pitch)),title:c2.card.title});
  await again();const f3=await p.evaluate(()=>__kFresh());say(`${T} FLY AGAIN after that starts fresh`,f3.length===0,f3); } },

// ---- G. the skull broken: the end card with its extra line, then FLY AGAIN
async G(){ for(const [w,h] of SIZES){ const T=`G ${w}x${h}`;await begin(w,h);await stage('p2');const before=await p.evaluate(()=>{const G=__game;G.boss.hp=3;return {score:G.score,hits:G.nHits};});await setAt(false);
  await p.waitForFunction('__skull.info().broken===true',{timeout:120000,polling:50});const mid=await p.evaluate(()=>({score:__game.score,mode:__game.mode,boss:!!__game.boss,card:document.getElementById('end').classList.contains('on')}));
  await p.waitForFunction(()=>document.getElementById('end').classList.contains('on'),{timeout:120000,polling:100});const c=await p.evaluate(()=>__kCard()),q=await p.evaluate(()=>({tally:__tally(),fly:__flyTop.length,top:__game.top}));
  const row=k=>(c.rows.find(r=>r.startsWith(k+'='))||'').split('=')[1];
  say(`${T} the skull breaks, pays its 2,500 points, and the card comes after the break has been seen`,mid.score-before.score===2500&&!mid.boss&&!mid.card&&mid.mode==='play',{paid:mid.score-before.score});
  say(`${T} the end card of the view from above, with one more line: GLASS SKULL BROKEN`,c.title==='CLEARED'&&c.kick==='MARE SMYTHII'&&row('GLASS SKULL')==='BROKEN'&&row('DOWNED')!==undefined&&row('HITS TAKEN')===String(q.tally.hits)&&row('BEST CHAIN')!==undefined&&c.score===q.tally.score.toLocaleString('en-US')&&q.tally.skull.broken&&q.tally.alive&&q.tally.mode==='end',{title:c.title,rows:c.rows,score:c.score});
  await again();const f=await p.evaluate(()=>__kFresh());
  say(`${T} FLY AGAIN from the end card starts the level from its beginning, seen from above`,f.length===0,f);
  const later=await p.evaluate(()=>{__flyTop(70,'still');return {card:__kCard(),skull:__tally().skull};});
  say(`${T} a later flight lost in the canyon shows no line about the skull`,later.card.on&&later.card.title==='SHIP LOST'&&!later.card.rows.some(r=>/SKULL/.test(r))&&!later.skull.reached,{rows:later.card.rows}); } },

// ---- H. a new size, a lost touch, a second finger and a hidden page, in the fight
async H(){ const T='H';
  // a new size in the fight: the game pauses, the ship keeps its place in the world, and the thumb is still 1 px for 1 px
  for(const m of ['here','p2']){ const W_=m==='here'?'as the skull arrives':'in phase 3';
  await begin(393,852);await stage(m);if(m==='here')await calm();const t=await p.touchscreen.touchStart(200,520);await drag(t,[200,520],[240,490]);await t.end();await settle();const a=await px();
  await view(375,667);await p.waitForFunction('__game.paused===true',{timeout:20000}).catch(()=>{});const s1=await snap(),panel=await shown('#paused');await p.tap('#resume');await p.waitForFunction('__game.paused===false',{timeout:20000});await frames(3);const c=await px();
  await calm();
  const t2=await p.touchscreen.touchStart(180,400);await frames(6);const d0=await px();await drag(t2,[180,400],[220,370]);await settle();const d1=await px();await t2.end();
  say(`${T} a new size in the fight ${W_} (393x852 to 375x667): the game pauses and nothing is thrown`,s1.paused&&panel&&Math.hypot(c.wx-a.wx,c.wy-a.wy)<.05&&Math.hypot(d0.tx-c.tx,d0.ty-c.ty)<.01,{paused:s1.paused,shipMovedMetres:f2(Math.hypot(c.wx-a.wx,c.wy-a.wy))});
  say(`${T} after the new size ${W_} the thumb is still 1 px for 1 px`,near(d1.tx-d0.tx,40,.6)&&near(d1.ty-d0.ty,-30,.6),{asked:[40,-30],target:[f2(d1.tx-d0.tx),f2(d1.ty-d0.ty)]}); }
  // a new size in the tip: the game's own rule (pause), and after RESUME the cut still comes
  await begin(393,852);await stage('tip');await view(375,667);await p.waitForFunction('__game.paused===true',{timeout:20000}).catch(()=>{});const s2=await snap();await p.tap('#resume');
  const on=await p.waitForFunction('__game.sk&&__game.sk.on&&__game.boss',{timeout:120000,polling:100}).then(()=>true,()=>false);const s3=await snap();
  say(`${T} a new size during the tip: the game pauses, and after RESUME the cut comes and the fight starts`,s2.paused&&s2.ph==='tip'&&on&&s3.top===false&&s3.white===0,{pausedIn:s2.ph,then:s3.ph});
  // a touch the phone loses, and a second finger (real touch events through the browser's own input)
  await begin(393,852);await stage('here');await calm();const cdp=await p.createCDPSession(),ev=async(type,pts)=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(q=>({x:q[0],y:q[1],id:q[2]||1}))});await frames(2);};
  await ev('touchStart',[[150,520]]);await ev('touchMove',[[180,500]]);await settle();const l0=await px();await ev('touchCancel',[]);await frames(10);const l1=await px();
  await ev('touchStart',[[300,400]]);await frames(6);const l2=await px();await ev('touchMove',[[280,425]]);await settle();const l3=await px();await ev('touchEnd',[]);await cdp.detach();
  say(`${T} a touch the phone loses in the fight: the ship stays, a new touch moves nothing until it moves, and then 1 px for 1 px`,Math.hypot(l1.tx-l0.tx,l1.ty-l0.ty)<.01&&Math.hypot(l2.tx-l1.tx,l2.ty-l1.ty)<.01&&near(l3.tx-l2.tx,-20,.6)&&near(l3.ty-l2.ty,25,.6),{afterLoss:f2(Math.hypot(l1.tx-l0.tx,l1.ty-l0.ty)),newTouch:f2(Math.hypot(l2.tx-l1.tx,l2.ty-l1.ty)),move:[f2(l3.tx-l2.tx),f2(l3.ty-l2.ty)]});
  const u=await p.touchscreen.touchStart(150,520);await drag(u,[150,520],[175,505]);await settle();const f0=await px();
  const v=await p.touchscreen.touchStart(300,300);await frames(4);const f1=await px();await drag(v,[300,300],[330,260]);await frames(8);const f2_=await px();
  await u.end();await frames(8);const f3=await px();await drag(v,[330,260],[355,275]);await settle();const f4=await px();await v.end();
  say(`${T} a second finger in the fight does nothing; when the first lifts it takes over with no jump`,Math.hypot(f1.tx-f0.tx,f1.ty-f0.ty)<.01&&Math.hypot(f2_.tx-f0.tx,f2_.ty-f0.ty)<.01&&Math.hypot(f3.tx-f0.tx,f3.ty-f0.ty)<.01&&near(f4.tx-f3.tx,25,.6)&&near(f4.ty-f3.ty,15,.6),
    {secondDown:f2(Math.hypot(f1.tx-f0.tx,f1.ty-f0.ty)),secondMoved:f2(Math.hypot(f2_.tx-f0.tx,f2_.ty-f0.ty)),firstLifted:f2(Math.hypot(f3.tx-f0.tx,f3.ty-f0.ty)),thenMove:[f2(f4.tx-f3.tx),f2(f4.ty-f3.ty)]});
  // the page hidden and shown (another tab in front: a real visibilitychange), in the white and in the fight
  // the graphics context taken away and given back in the fight (a phone does that to a page in the background)
  { await begin(393,852);await stage('here');await calm();const g0=await px();await p.evaluate(()=>{window.__kLose=__engine.gl.getExtension('WEBGL_lose_context');__kLose.loseContext();});
    const paused=await p.waitForFunction('__game.paused===true',{timeout:20000}).then(()=>true,()=>false);await wait(400);const e0=errs.length;await p.evaluate(()=>__kLose.restoreContext());
    const back=await p.waitForFunction('(window.__restored||0)>=1',{timeout:180000,polling:200}).then(()=>true,()=>false);await wait(400);await p.tap('#resume');await p.waitForFunction('__game.paused===false',{timeout:20000});await frames(4);const s9=await snap(),g1=await px();
    const t9=await p.touchscreen.touchStart(200,500);await frames(4);const g2=await px();await drag(t9,[200,500],[230,470]);await settle();const g3=await px();await t9.end();
    say(`${T} the graphics context lost and given back in the fight: the game pauses, the fight is still there after RESUME, the ship where it was, the thumb 1 px for 1 px`,paused&&back&&s9.ph==='fight'&&s9.top===false&&!!s9.boss&&s9.white===0&&Math.hypot(g1.wx-g0.wx,g1.wy-g0.wy)<.05&&near(g3.tx-g2.tx,30,.6)&&near(g3.ty-g2.ty,-30,.6),{paused,restored:back,ph:s9.ph,shipMovedMetres:f2(Math.hypot(g1.wx-g0.wx,g1.wy-g0.wy)),move:[f2(g3.tx-g2.tx),f2(g3.ty-g2.ty)]}); }
  for(const m of ['in','white','p0']){ await begin(393,852);await stage(m,true,m!=='p0');const other=await b.newPage();await other.goto('about:blank');await other.bringToFront();await wait(500);const h1=await snap();await wait(600);const h2=await snap();
    await p.bringToFront();await other.close();await wait(400);const h3=await snap(),pan=await shown('#paused');await p.tap('#resume');await p.waitForFunction('__game.paused===false',{timeout:20000});await frames(2);const h4=await snap();
    say(`${T} the page hidden and shown in ${m==='in'?'the banner':m==='white'?'the white':'the fight'}: the game pauses, no time passes, and RESUME carries on from there`,h1.paused&&JSON.stringify(h1)===JSON.stringify(h2)&&JSON.stringify(h1)===JSON.stringify(h3)&&pan&&h4.t-h1.t>=0&&h4.t-h1.t<.5,{pausedIn:h1.ph,white:h1.white,secondsAfter:f2(h4.t-h1.t)}); } },

// ---- I. the level without a skull, and the other two games as they were
async I(){ const T='I';await view(393,852);await load(SMALL);
  const a=await p.evaluate(()=>{__peace(true);const r=__flyTop(70,'still');__peace(false);return {r,sk:__game.sk,card:__kCard()};});
  say(`${T} in peace (no craft) no skull comes: the level runs out to its end card as before`,a.r.finished&&near(a.r.t,63,.3)&&a.sk===null&&a.r.skull.reached===false&&a.card.title==='CLEARED'&&!a.card.rows.some(r=>/SKULL/.test(r)),{t:f2(a.r.t),skull:a.r.skull,rows:a.card.rows});
  const s=await p.evaluate(()=>{const G=__game;__flyTop(1,'still');G.inv=1e9;__send({move:'pass',form:'V',n:3,q:0,gap:10,lead:'leader',fire:[460,340],who:[0]});for(let i=0;i<64*60&&G.mode==='play';i++)__simSkip(1/60-1e-9);return {t:G.t,mode:G.mode,sk:G.sk,skull:__tally().skull};});
  say(`${T} a flight sent by hand (__send) in place of the level's script gets no skull`,s.sk===null&&s.skull.reached===false&&s.mode==='end'&&near(s.t,63,.5),{t:f2(s.t),mode:s.mode});
  await load(SMALL+'&chase');await p.tap('#start');await p.waitForFunction('__game.mode==="play"&&__game.t>3',{timeout:120000});const c=await p.evaluate(()=>({top:__game.top,fly:__game.fly,sk:__game.sk,white:__kWhite(),view:__game.view}));
  say(`${T} #chase: the chase game starts and flies, and knows nothing of the skull`,c.top===false&&c.fly===true&&c.sk===null&&c.white===0&&c.view==='chase',c);
  // the old game on its own: its thumb keeps its 1.12, its guns need a finger, its skull keeps its 810, its instruments are the old rows
  await load(SMALL);await p.evaluate(()=>document.getElementById('raised').click());await p.waitForFunction('__game.mode==="play"');await p.evaluate(()=>{__game.inv=1e9;});await frames(30);
  const o0=await px(),g0=await p.evaluate(()=>({firing:__game.firing,top:__game.top,fly:__game.fly,sk:__game.sk}));const t=await p.touchscreen.touchStart(200,560);await frames(4);const o1=await px();await drag(t,[200,560],[250,530]);await frames(4);const o2=await px(),g1=await p.evaluate(()=>__game.firing);await t.end();
  say(`${T} the old game on its own: its thumb still moves the ship 1.12 px for 1 px, and its guns still wait for a finger`,g0.top===false&&g0.fly===false&&g0.sk===null&&g0.firing===false&&g1===true&&near(o2.tx-o1.tx,56,.7)&&near(o2.ty-o1.ty,-33.6,.7)&&Math.hypot(o1.tx-o0.tx,o1.ty-o0.ty)<.01,{asked:[50,-30],target:[f2(o2.tx-o1.tx),f2(o2.ty-o1.ty)],firingNoFinger:g0.firing});
  const o=await p.evaluate(()=>{document.getElementById('toBoss').click();const G=__game;G.paused=true;G.inv=1e9;const at=__kTo('here'),e=G.boss,texts=__kTexts();return {at,hp:e&&e.max,sk:G.sk,top:G.top,texts,white:__kWhite(),info:__skull.info()};});
  say(`${T} the old game's own jump to the skull (OLD VIEW: SKULL): 810 points of strength, the old rows, no white`,o.at>=0&&o.hp===810&&o.sk===null&&o.top===false&&o.texts.includes('ALT')&&o.texts.includes('GLASS SKULL')&&o.white===0&&o.info.reached===false,{hp:o.hp,texts:o.texts.filter(t=>/^[A-Z ]+$/.test(t))});
  // an address that starts the level after the call, and one too late for the cut
  await load(SMALL+'&at=57');const j=await p.evaluate(()=>{const G=__game;__flyTop(0,'still',1);G.inv=1e9;let banner=null;for(let i=0;i<60*8&&!(G.sk&&G.sk.on);i++){__simSkip(1/60-1e-9);if(banner==null&&G.sk&&G.sk.ph==='in')banner=G.t;}return {banner,cut:G.sk?G.sk.at:null,on:!!(G.sk&&G.sk.on)};});
  say(`${T} #at=57 (a start after the call): the skull is called at once, and the cut is 2.0 s after the banner`,j.on&&near(j.banner,57.02,.03)&&near(j.cut-j.banner,2,.03),j);
  await load(SMALL+'&at=60');const j2=await p.evaluate(()=>{const G=__game;__flyTop(0,'still',1);G.inv=1e9;for(let i=0;i<60*8&&G.mode==='play';i++)__simSkip(1/60-1e-9);return {sk:G.sk,mode:G.mode,t:G.t,card:__kCard().title,rows:__kCard().rows.length};});
  say(`${T} #at=60 (too late for the cut to be over before the level's own end): no skull is called, and the level runs out to its end card`,j2.sk===null&&j2.mode==='end'&&j2.card==='CLEARED'&&j2.rows===3,j2);
  // something of the canyon still in the picture at 59.5 s: the call waits no longer, and what is left is gone before the tip
  await load(AT);const fc=await p.evaluate(()=>{ const G=__game;__flyTop(0,'still',1);G.inv=1e9;G.pk.push({k:'S',u:0,y:900,x:0,z:0,t:0});let banner=null,inTip=0,waited=0,atBanner=0;
    for(let i=0;i<60*12&&!(G.sk&&G.sk.on);i++){ __simSkip(1/60-1e-9);const k=G.sk;if(!k||k.on)continue;if(k.ph==='wait')waited++;if(banner==null&&k.ph==='in'){banner=G.t;atBanner=G.pk.length;}if(k.ph==='tip')inTip=Math.max(inTip,G.pk.length+G.tf.length+G.tb.length+G.tm.length); }
    return {waited:waited/60,banner,atBanner,cut:G.sk&&G.sk.on?G.sk.at:null,inTip,after:G.pk.length}; });
  say(`${T} a capsule still in the picture: the call waits for it, the banner comes at 59.5 s at the latest, and what is left is gone before the tip`,fc.waited>6&&near(fc.banner,59.5,.04)&&fc.atBanner===1&&near(fc.cut,61.5,.05)&&fc.inTip===0&&fc.after===0,fc); },

// ---- W. the ground under the fight: only the stretch the fight can see is made at the cut, in place, and the canyon's own rows are put back at the next start
async W(){ const T='W';await view(393,852);await load(AT53);
  const r=await p.evaluate(()=>{ const G=__game,T=__terrain,K=T.TRK,w=K.w,names=[['H',1],['Hr',1],['lit',1],['lit2',1],['sky',2],['data',4]],out={},ms=f=>{const a=performance.now();f();return Math.round(performance.now()-a);};
    const hash=row0=>names.map(([n,c])=>{const A=T.TRK[n],a=new Uint8Array(A.buffer,A.byteOffset+row0*w*c*A.BYTES_PER_ELEMENT);let h=2166136261;for(let i=0;i<a.length;i++){h^=a[i];h=Math.imul(h,16777619);}return h>>>0;}).join(' ');
    const toCut=()=>{for(let i=0;i<600&&!(G.sk&&G.sk.ph==='tip'&&G.sk.t>=1.47);i++)__simSkip(1/60-1e-9);return ms(()=>__simSkip(1/60-1e-9));},row=3500;      // row 3500: 7,000 m, before anything the fight shows (7,290 m on)
    __flyTop(0,'still',1);out.canyon0=hash(0);out.cutMs=toCut();out.on=!!(G.sk&&G.sk.on);out.part=hash(row);out.small=[G.big,G.topWorld,T.STACKS.length];
    out.homeMs=ms(()=>__flyTop(0,'still',1));out.canyon1=hash(0);out.big=[G.big,G.topWorld];out.named=T.ROCKS.list.length>0&&T.ROCKS.list.every(q=>!q.k||T.STACKS.includes(q.k));
    out.cut2Ms=toCut();out.part2=hash(row);out.fullMs=ms(()=>__simInit());out.full=hash(row);out.old=[G.big,G.topWorld,G.top,G.fly];
    return out; });
  say(`${T} the stretch of the old game's ground made at the cut is, cell for cell, what a whole build of that world makes there (heights, shadows, sky, packed picture)`,r.on&&r.part===r.full&&r.part2===r.full&&r.small[0]===false,{sameAsWholeBuild:r.part===r.full,rowsFrom:3500});
  say(`${T} the next start puts the canyon back exactly as it was made, with its standing rocks still known to their blocks`,r.canyon1===r.canyon0&&r.named&&r.big[0]===true&&r.big[1]===true,{same:r.canyon1===r.canyon0,rocksNamed:r.named});
  say(`${T} the cut and the start after a fight hold the page far less long than a whole build (which is what the old game's own start from the fight still does)`,r.cutMs<r.fullMs*.6&&r.cut2Ms<r.fullMs*.6&&r.homeMs<r.fullMs*.3,{cutMs:[r.cutMs,r.cut2Ms],startAfterFightMs:r.homeMs,wholeBuildMs:r.fullMs});
  // the canyon after a fight behaves as a fresh one: the rock on the line of fire is shot down in the first seconds, exactly as on a new page
  await load(SMALL);const state=`(()=>{const G=__game,T=__terrain,K=T.TRK;__flyTop(9,'still',1);let h=2166136261;const a=new Uint8Array(K.H.buffer);for(let i=0;i<a.length;i+=7){h^=a[i];h=Math.imul(h,16777619);}
    return {rocks:G.rocks,down:T.STACKS.filter(k=>k[5]).length,hits:T.STACKS.map(k=>k[4]).join(''),blocks:T.ROCKS.list.length,strip:h>>>0,score:G.score,alive:G.hero.alive};})()`;
  const fresh=await p.evaluate(state);await setAt(true);await p.evaluate(()=>{const G=__game;__flyTop(0,'still',1);for(let i=0;i<900&&!(G.sk&&G.sk.on);i++)__simSkip(1/60-1e-9);for(let i=0;i<300;i++)__simSkip(1/60-1e-9);});await setAt(false);const after=await p.evaluate(state);
  say(`${T} after a fight the level's first nine seconds go exactly as on a new page (the rock on the line of fire shot down, the same strip, the same score)`,JSON.stringify(fresh)===JSON.stringify(after)&&fresh.down>=1,{fresh,after}); },

// ---- M. the measure: three scripted thumbs over six seeds, the canyon by top_thumbs.js, the fight by the thumb above
async M(){ const T='M',SEEDS=(process.env.SEEDS||'1,2,3,4,5,6').split(',').map(Number),WHO=(process.env.WHO||'casual,still,skilled').split(','),HP=+process.env.HP||0,CALL=process.env.CALL||'';      // CALL=early: the call at 53 s with the picture cleared for it; CALL=late: held to 59.5 s.  The fight must not care
  await view(390,844);await load(SMALL);await p.addScriptTag({content:fs.readFileSync(path.join(here,'top_thumbs.js'),'utf8')});
  const hp=await p.evaluate(HP=>{if(HP)__skull.K.hp=HP;return __skull.K.hp;},HP),res={};
  console.log(`     the skull's strength: ${hp}`);console.log('     thumb    seed  downed  hits canyon+fight  cut at  hull shield power  ended');
  for(const who of WHO){ res[who]=[];for(const seed of SEEDS){
    const r=await p.evaluate((who,seed,CALL)=>{ const G=__game;__flyTop(0,'still',seed);const canyon=__thumb(who,seed),fight=__kThumb(who,seed);let cut=null;
      for(let i=0;i<220*60&&G.mode==='play';i++){ const k=G.sk;if(k&&k.on){if(!cut)cut={at:k.at,hits:G.nHits,hull:G.hull,shield:G.shield,pow:G.pow,rapid:G.rapid};fight(1/60);}else{canyon(1/60);if(CALL==='early'&&G.t>=52.9){G.tf.length=G.tb.length=G.tm.length=G.tw.length=G.pk.length=0;}if(CALL==='late'&&G.t>=52.9&&G.t<59.45&&!G.pk.some(q=>q.y>300))G.pk.push({k:'S',u:0,y:900,x:0,z:0,t:0});}__simSkip(1/60-1e-9);if(!G.hero.alive){__simSkip(2.5);break;} }
      const q=__tally();return {cut,downed:q.downed,total:q.total,hits:q.hits,alive:q.alive,mode:q.mode,t:q.t,why:q.why,skull:q.skull,card:__kCard()};},who,seed,CALL);
    res[who].push(r);const c=r.cut;
    console.log(`     ${who.padEnd(8)} ${String(seed).padStart(4)}  ${String(r.downed).padStart(3)}/${r.total}  ${c?String(c.hits).padStart(6)+'+'+String(r.hits-c.hits).padEnd(6):String(r.hits).padStart(6)+'       '}  ${c?c.at.toFixed(1).padStart(6):'     -'}  ${c?String(c.hull).padStart(4)+String(c.shield).padStart(7)+String(c.pow).padStart(6)+(c.rapid?'R':' '):'                  '}  ${
      !c?'lost in the canyon at '+(r.t-1.8).toFixed(1)+' s':r.skull.broken?'skull broken after '+r.skull.t.toFixed(1)+' s of fight':r.alive?'still fighting after '+r.skull.t.toFixed(1)+' s':'lost after '+r.skull.t.toFixed(1)+' s of fight ('+Math.round(100*r.skull.hp/r.skull.max)+'% of the skull left)'}`); } }
  const n=(who,f)=>res[who].filter(f).length,avg=a=>a.reduce((x,y)=>x+y,0)/a.length,pc=v=>Math.round(v*100)+'%';
  for(const who of WHO){ const R=res[who],d=R.map(r=>r.downed/r.total),hc=R.map(r=>r.cut?r.cut.hits:r.hits);
    console.log(`     SUMMARY ${who}: downed ${pc(avg(d))} (${pc(Math.min(...d))} to ${pc(Math.max(...d))}), hit ${avg(hc).toFixed(1)} times before the skull (${Math.min(...hc)} to ${Math.max(...hc)}), reached the skull in ${n(who,r=>r.cut)} of ${R.length}, broke it in ${n(who,r=>r.skull.broken)} of ${R.length}`); }
  const met=Object.values(res).flat().filter(r=>r.cut),cards=met.every(r=>r.mode==='end'&&r.card.on&&(r.skull.broken?r.card.title==='CLEARED'&&r.card.rows.includes('GLASS SKULL=BROKEN'):r.card.title==='SHIP LOST'&&!r.card.rows.some(x=>/SKULL/.test(x))));
  say(`${T} every whole flight of the level that met the skull, from its first second, ended on the right card: CLEARED with GLASS SKULL BROKEN, or SHIP LOST`,met.length>0&&cards,{flights:met.length,broken:met.filter(r=>r.skull.broken).length,lost:met.filter(r=>!r.skull.broken).length});
  if(SEEDS.length!==6){console.log('     (not six seeds: a trial, the three targets are not judged)');return;}
  if(res.casual){ const reach=n('casual',r=>r.cut),broke=n('casual',r=>r.skull.broken);
    say(`${T} a casual thumb reaches the skull in at least 5 flights of 6`,reach>=5,{reached:reach,of:6});
    say(`${T} a casual thumb breaks the skull in 3 to 5 flights of 6 (strength ${hp})`,broke>=3&&broke<=5,{broken:broke,of:6,fightSeconds:res.casual.filter(r=>r.cut).map(r=>f2(r.skull.t))}); }
  if(res.skilled){ const broke=n('skilled',r=>r.skull.broken);say(`${T} a skilled thumb breaks the skull in at least 5 flights of 6 (strength ${hp})`,broke>=5,{broken:broke,of:6,fightSeconds:res.skilled.filter(r=>r.cut).map(r=>f2(r.skull.t))}); }
  if(res.still)say(`${T} a thumb that never moves is lost before the heavy and never meets the skull`,res.still.every(r=>!r.cut&&!r.alive&&r.t-1.8<24),{lostAt:res.still.map(r=>f2(r.t-1.8))}); },

// ---- S. the stills and the clip sheet of the cut (OUT=<dir>), from one casual flight of the whole level
async S(){ if(!OUT)return;fs.mkdirSync(OUT,{recursive:true});await view(390,844,2);await load('#q=high&mp=.84');await p.addScriptTag({content:fs.readFileSync(path.join(here,'top_thumbs.js'),'utf8')});
  const shot=async(name)=>{ await p.evaluate(()=>{__draw();__engine.gl.finish();});let q=84,buf;do{buf=await p.screenshot({type:'jpeg',quality:q});q-=8;}while(buf.length>295000&&q>30);fs.writeFileSync(path.join(OUT,name+'.jpg'),buf);return buf; };
  const step=sec=>p.evaluate(sec=>{for(let i=0;i<Math.round(sec*60);i++)__simSkip(1/60-1e-9);},sec);
  // the canyon by the casual thumb, to the call
  const toCall=seed=>p.evaluate(seed=>{const G=__game;__flyTop(0,'still',seed);const th=__thumb('casual',seed);for(let i=0;i<70*60&&G.mode==='play'&&G.hero.alive&&!(G.sk&&G.sk.ph==='in');i++){th(1/60);__simSkip(1/60-1e-9);}return {ph:G.sk&&G.sk.ph,t:G.t,alive:G.hero.alive};},seed);
  const seed=+process.env.SEED||2,c=await toCall(seed);if(c.ph!=='in'){say('S the flight for the stills reaches the call',false,c);return;}
  await step(.3);await shot('01-banner');                                               // 1.7 s before the cut
  await step(.1);const cells=[];                                                         // the clip: 24 frames 0.1 s apart, from 1.6 s before the cut to 0.7 s after
  for(let i=0;i<24;i++){ const name=i===9?'02-tip':i===14?'03-white':null;await p.evaluate(()=>{__draw();__engine.gl.finish();});cells.push((await p.screenshot({type:'jpeg',quality:80})).toString('base64'));if(name)await shot(name);await step(.1); }
  await step(.2);await shot('04-fight-first-second');                                    // 1.0 s after the cut
  for(const [m,name] of [['p0','05-phase-1'],['p1','06-phase-2'],['p2','07-phase-3']]){ const r=await p.evaluate(m=>__kTo(m),m);if(r<0){say('S the fight reaches '+name,false,r);return;}await step(.25);await shot(name); }
  await p.evaluate(()=>{const G=__game;G.boss.hp=2;for(let i=0;i<600&&!__skull.info().broken;i++)__simSkip(1/60-1e-9);});await step(.45);await shot('08-break');
  await p.evaluate(()=>{const G=__game;for(let i=0;i<600&&G.mode==='play';i++)__simSkip(1/60-1e-9);});await wait(300);await shot('09-end-card');
  // the same flight again, lost in the fight
  const c2=await toCall(seed);await p.evaluate(()=>{const G=__game;__kTo('p0');__skull.drag(0,0);G.hull=1;G.shield=0;for(let i=0;i<3600&&G.mode==='play';i++)__simSkip(1/60-1e-9);document.getElementById('hurt').style.opacity=0;});await wait(300);await shot('10-lost-panel');      // (the red at the edges fades in under half a second of real frames, which a held game does not run: the panel comes 1.8 s after the hit)
  // the sheet: 6 by 4, no wider than 2400 px, each frame with its time from the cut
  let cw=300,data;for(;;){ data=await p.evaluate(async(cells,cw)=>{ const imgs=await Promise.all(cells.map(s=>new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.src='data:image/jpeg;base64,'+s;})));
      const ch=Math.round(cw*imgs[0].height/imgs[0].width),cv=document.createElement('canvas');cv.width=cw*6;cv.height=(ch+22)*4;const x=cv.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,cv.width,cv.height);x.font='600 13px sans-serif';x.textAlign='center';
      imgs.forEach((im,i)=>{const cx=(i%6)*cw,cy=Math.floor(i/6)*(ch+22);x.drawImage(im,cx,cy,cw,ch);const t=(i-16)/10;x.fillStyle='#ddd';x.fillText((t>0?'+':'')+t.toFixed(1)+' s'+(i===16?' (the cut)':''),cx+cw/2,cy+ch+16);});
      let q=.8,out;do{out=cv.toDataURL('image/jpeg',q);q-=.08;}while(out.length*.75>295000&&q>.3);return out;},cells,cw);
    if(data.length*.75<=295000||cw<=180)break;cw-=30; }
  fs.writeFileSync(path.join(OUT,'11-clip-of-the-cut.jpg'),Buffer.from(data.split(',')[1],'base64'));
  const files=fs.readdirSync(OUT).filter(f=>f.endsWith('.jpg')).map(f=>[f,fs.statSync(path.join(OUT,f)).size]);
  say('S the stills and the clip sheet are saved, none over 300 KB',files.length===11&&files.every(f=>f[1]<=300000),{dir:OUT,files:files.map(f=>f[0]+' '+Math.round(f[1]/1024)+' KB'),sheetCell:cw,lost:c2}); },
};

for(const [name,run] of Object.entries(sections)){ if(ONLY?!ONLY.includes(name):name==='S'&&!OUT)continue;
  try{await run();}catch(e){say(name+' ran to its end',false,String(e&&e.stack||e).slice(0,400));} }
say('no page errors',errs.length===0,errs.slice(0,6));
await b.close();process.exit(ok?0:1);
