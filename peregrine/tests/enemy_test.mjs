// The enemy flights of the chase view, checked with numbers read from the page while the real game code flies them.
// usage: node peregrine/tests/enemy_test.mjs      (PAGE=<index.html> to test another copy; exit code 1 on failure)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:900000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
await p.goto(/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE+(process.env.CANYON==='today'?'#canyon=today':''));await p.waitForFunction('window.__ready===true',{timeout:120000});
let ok=true;const say=(n,pass,x)=>{console.log((pass?'PASS ':'FAIL ')+n+' '+JSON.stringify(x));if(!pass)ok=false;};
// The pilots.  weave: the game's autopilot, which breaks when warned.  steady: the autopilot that ignores the warning.  low, high, early, late: other places for the player to be, so the enemies fly other paths.
const F=await p.evaluate(()=>{ const G=__game,h=G.hero,T=__terrain,X=__foes,out={},PT=[[0,5.4,0],[0,-5.2,0],[-5.95,0,0],[5.95,0,0],[0,0,1.4],[0,0,-1],[-1.75,-5.2,0],[1.75,-5.2,0]];
  // a scout the pilot has shot at may be brought down while it jinks, so 'away' can be missing
  X.FOE3.help=0;                       // the lock is off for this part, so nobody dies before the moves are done; it is about the flying
  for(const pilot of ['weave','steady','low','high','early','late']){ __fly(0);G.steady=pilot==='steady';G.hunt=9;if(pilot==='early')G.t+=2.5;if(pilot==='late')G.t+=1.2;                       // the autopilot's own weave runs on the clock, so a shifted clock puts the player elsewhere
    const o={minV:1e9,maxV:0,back:0,maxG:0,clear:1e9,at:'',rollRate:0,turn:0,bankN:0,bankErr:0,bankBad:0,signBad:0,signN:0,maxBank:0,moves:{},order:'',inverted:0,near:1e9,skin:1e9,steps:0,two:0,first:null,met:null,flights:{},quiet:[]},prev=new Map();
    for(let i=0;i<80*60&&G.mode==='play';i++){ G.over=1;                                                                                   // nothing can end the flight: this part is about the enemies' flying
      const s=T.TS();if(pilot==='low')h.ta=9;if(pilot==='high')h.ta=70;
      __simSkip(1/60);
      // one flight attacking at a time, and how long the last few seconds before each gap have been empty of attackers and of their rounds
      const at=G.fo.filter(e=>!['leave','away','up','wait','roll','pull'].includes(e.st)),fl=new Set(at.map(e=>e.fl));if(fl.size>1)o.two++;if(G.fo.length&&o.first===null)o.first=+G.t.toFixed(1);if(o.met===null&&G.fs.length)o.met=+G.t.toFixed(1);if(G.fo.length||G.fs.length)o.busy=G.t;
      for(const e of at){const q=o.flights[e.kind]||(o.flights[e.kind]=[+G.t.toFixed(1),0,0]);q[1]=+G.t.toFixed(1);q[2]=Math.max(q[2],new Set(at.map(e=>e.slot)).size);}
      const gi=o.quiet.length,gt=T.GATES[gi];if(gt&&T.TS()>gt.s-gt.len/2)o.quiet.push(+(G.t-(o.busy||0)).toFixed(1));
      for(const e of G.fo){ o.steps++;const v=Math.hypot(...e.v),P=X.pose(e),k=e.kind+e.slot,w=prev.get(k),nose=X.at(e,0,1,0),c0=X.at(e,0,0,0);
        const fw=((nose[0]-c0[0])*e.v[0]+(nose[1]-c0[1])*e.v[1]+(nose[2]-c0[2])*e.v[2])/v;o.back=Math.max(o.back,1-fw);
        o.minV=Math.min(o.minV,v);o.maxV=Math.max(o.maxV,v);o.maxG=Math.max(o.maxG,Math.hypot(...e.a)/9.8);if(Math.abs(P.roll)>150)o.inverted++;
        for(const a of PT){const r=X.at(e,...a),c=r[2]-T.floorH(r[0],r[1]);if(c<o.clear){o.clear=c;o.at=k+' '+e.st+' '+Math.round(e.s);}}
        if(w){ const dv=e.v.map((x,j)=>x-w.v[j]),t=Math.acos(Math.min(1,(e.v[0]*w.v[0]+e.v[1]*w.v[1]+e.v[2]*w.v[2])/v/Math.hypot(...w.v)))*60*57.3;o.turn=Math.max(o.turn,t);o.rollRate=Math.max(o.rollRate,Math.abs(e.rr)*57.3);
          // measured from the path itself, not from what the code asked for: sideways pull, to the right of where it is going
          const hz=Math.hypot(e.v[0],e.v[1]),side=(dv[0]*e.v[1]-dv[1]*e.v[0])/hz*60,up=dv[2]*60;
          if(['in','over','jink','leave','away'].includes(e.st)&&Math.abs(P.pitch)<25&&Math.abs(P.roll)<120&&Math.abs(e.rr)<.35){ const b=Math.atan2(side,9.8+up)*57.3,d=Math.abs(b-P.roll);o.bankN++;o.bankErr+=d;if(d>20)o.bankBad++;o.maxBank=Math.max(o.maxBank,Math.abs(P.roll));if(Math.abs(side)>6){o.signN++;if(Math.sign(side)!==Math.sign(P.roll))o.signBad++;} } }
        prev.set(k,{v:e.v.slice()});(o.moves[k]=o.moves[k]||[]);if(o.moves[k].at(-1)!==e.st)o.moves[k].push(e.st);
        const nr=Math.hypot(e.x-h.x,e.s-T.TS(),e.z-h.z);o.near=Math.min(o.near,nr);if(nr<16){const Q=__ship.points();for(let i=0;i<PT.length;i++)for(let j=i;j<PT.length;j++){const a=X.at(e,...PT[i].map((v,k)=>(v+PT[j][k])/2));for(const q of Q)o.skin=Math.min(o.skin,Math.hypot(a[0]-q[1],a[1]-T.TS()-q[2],a[2]-q[3]));}} } }
    out[pilot]=o; }
  X.FOE3.help=1;
  return out; });
const all=Object.values(F),mn=k=>+Math.min(...all.map(o=>o[k])).toFixed(1),mx=k=>+Math.max(...all.map(o=>o[k])).toFixed(1);
say('speed: never under 40 m/s, never backwards',mn('minV')>40&&mx('back')<.02,{min:mn('minV'),max:mx('maxV'),craftSteps:all.reduce((a,o)=>a+o.steps,0)});
say('limits: 6 g and the roll rate hold',mx('maxG')<=6.15&&mx('rollRate')<=245,{g:mx('maxG'),rollRate:mx('rollRate'),turnRate:mx('turn')});
const sum=k=>all.reduce((a,o)=>a+o[k],0);say('bank agrees with the sideways pull measured from the path',sum('bankN')>1500&&sum('bankErr')/sum('bankN')<8&&sum('bankBad')/sum('bankN')<.1&&sum('signBad')/sum('signN')<.02,{samples:sum('bankN'),meanErrorDeg:+(sum('bankErr')/sum('bankN')).toFixed(1),over20deg:+(sum('bankBad')/sum('bankN')).toFixed(3),wrongWay:sum('signBad')+' of '+sum('signN'),steepest:mx('maxBank')});
say('no part of any scout inside rock, six different players',mn('clear')>1,Object.fromEntries(Object.entries(F).map(([k,o])=>[k,[+o.clear.toFixed(1),o.at]])));
// the autopilot always fires, so a scout flying straight at its guns may be shot before it breaks off
const ORDER={buzz1:/^in,up$/,buzz2:/^in,up$/,low1:/^in(,leave)?$/,low2:/^in(,leave)?$/,drop0:/^wait,roll,pull,in,leave$/,drop1:/^wait,roll,pull,in,leave$/,drop2:/^wait,roll,pull,jink(,away)?$/,pass2:/^in,loop,rollout,bait,jink(,away)?$/,pass:/^in,loop,rollout,dive,gun,over,jink(,away)?$/,rear:/^dive,gun,over,jink(,away)?$/},WHO=['buzz1','buzz2','low1','low2','drop0','drop1','drop2','pass0','pass1','pass2','rear1','rear2'],bad=[];
for(const [k,o] of Object.entries(F))for(const w of WHO){const m=(o.moves[w]||[]).join();if(!(ORDER[w]||ORDER[w.slice(0,4)]).test(m))bad.push(k+' '+w+' '+m);}
say('all five flights come, each with its moves in order',bad.length===0,bad);
say('the first flight is there within 4 s and firing within 8',[F.weave,F.steady,F.low,F.high].every(o=>o.first<4&&o.met<8),all.map(o=>[o.first,o.met]));
say('never two flights attacking at once',all.every(o=>o.two===0),Object.fromEntries(Object.entries(F).map(([k,o])=>[k,o.flights])));
say('at least 3 s with nobody about before each gap',all.every(o=>o.quiet.length===2&&o.quiet.every(q=>q>=3)),all.map(o=>o.quiet));
say('they fly on their backs, and pass close without touching',all.every(o=>o.inverted>100)&&mn('near')>7&&mn('skin')>1&&Math.max(...all.map(o=>o.near))<32,{invertedSteps:all.map(o=>o.inverted),nearest:all.map(o=>+o.near.toFixed(1)),hullToHull:all.map(o=>o.skin>99?null:+o.skin.toFixed(1))});
// the gun run: the same flight met three ways.  hold: straight on through the warning.  drift: a gentle slide.  break: hard to the side with room, and along the wall once it gets there
const gun=(slot,how,kind='pass')=>p.evaluate((slot,how,kind)=>{ const G=__game,h=G.hero,T=__terrain;__fly(kind==='rear'?55:41.5);if(kind==='rear'){G.fo.length=0;G.encI=4;}G.steady=true;G.hunt=9;__foes.FOE3.help=0;G.inv=0;let run=0,sd=0,x0=0,took=0,warnT=null,burstT=null,first=null;
  for(let i=0;i<20*60&&G.mode==='play';i++){ const e=G.fo.find(e=>e.kind===kind&&e.slot===slot);for(const o of G.fo)if(o!==e&&(o.st==='dive'||o.st==='gun'))o.gone=1;
    if(e&&e.warn&&!run){run=1;warnT=G.t;x0=h.x;sd=h.x>T.canyonAt(T.TS()+90).c?-1:1;G.shield=3;G.hull=4;G.inv=0;G.took=0;}
    if(run===1){ G.auto=false;h.ta=h.a;const c=T.canyonAt(T.TS()+20);h.tx=how==='break'?((h.x-c.c)*sd<c.w-13?h.x+sd*20:c.c+sd*(c.w-13)):how==='drift'?h.x+sd*1.6:x0;if(e&&e.fired&&burstT===null)burstT=G.t;if(burstT!==null&&G.t>burstT+1.9)break; }
    __simSkip(1/60); }
  return {took:G.took,shield:G.shield,hull:G.hull,alive:h.alive,warning:+(burstT-warnT).toFixed(2),moved:+(h.x-x0).toFixed(0)}; },slot,how,kind);
const g={};for(const how of ['hold','drift','break']){g[how]=[];for(let i=0;i<2;i++)g[how].push(await gun(i,how));/* the third of the pass turns ahead of you and makes no gun run */for(const i of [1,2])g[how].push(await gun(i,how,'rear'));}
say('gun run: hits a player who holds straight',g.hold.every(r=>r.took>=2&&r.shield<3),g.hold);say('gun run: hits a gentle drift too',g.drift.filter(r=>r.took>=1).length>=3,g.drift);
say('gun run: misses a player who breaks',g.break.every(r=>r.took===0&&r.shield===3&&r.alive),g.break);say('the warning comes well before the burst',g.hold.every(r=>r.warning>.6),g.hold.map(r=>r.warning));
const K=await p.evaluate(()=>{ const G=__game;__foes.FOE3.help=1;__fly(41.5);G.shield=5;const k0=G.kills,s0=G.score;for(let i=0;i<26*60&&G.mode==='play'&&G.kills===k0;i++){G.inv=1;const h=G.hero,s=__terrain.TS(),e=G.fo.find(e=>e.st==='jink');G.auto=!e;G.firing=!!e;if(e){const y=e.s-s;h.tx=e.x+e.v[0]*.25-h.vx*.007*y;h.ta=h.a+e.z-h.z-h.va*.0157*y*.6;}__simSkip(1/60);}return {kills:G.kills-k0,score:G.score-s0,left:G.fo.length,t:+G.t.toFixed(1),fragments:G.sp.length};});
say('a scout can be shot down',K.kills===1&&K.score>=150&&K.fragments>20,K);
// markers: what the edge of the screen shows while they are behind
const M=await p.evaluate(async()=>{ const G=__game,x=document.getElementById('hud').getContext('2d');__fly(41.5);G.steady=false;const f=()=>__simFrame({w:390,h:844,dt:1/60,sub:1,scale:.4});const red=()=>{const d=x.getImageData(0,740,390,40).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]<190&&d[i+2]<140&&d[i+3]>150)n++;return n;};
  let w=null;for(let i=0;i<16*60&&!w;i++){__simSkip(1/60);w=G.fo.find(e=>e.warn);}/* 16 s, was 9: with the canyon's new rock the first gun run comes about 12.5 s after this start */G.t+=.06;await f();const on=red(),cap=G.cap&&G.cap.k;G.fo.length=0;await f();return {marks:on,without:red(),caption:cap};});
say('a mark at the edge for those behind, and the warning',M.marks>M.without+60&&M.caption==='behind',M);
const A=await p.evaluate(async()=>{ const G=__game,h=G.hero;__fly(0);let bad=0;for(let i=0;i<80*60&&G.mode==='play';i++){__simSkip(1/60);if(G.fo.some(e=>![e.x,e.s,e.z,...e.v,...e.u].every(Number.isFinite)))bad++;if(i%20===0)await __simFrame({w:390,h:844,dt:0,sub:1,scale:.4});}
  return {t:+G.t.toFixed(1),mode:G.mode,alive:h.alive,flights:G.encI,kills:G.kills,shield:G.shield,hull:G.hull,bad};});
say('the whole level, all five flights, drawn',A.t>60&&A.mode==='end'&&A.flights===5&&A.bad===0,A);say('no page errors',errs.length===0,errs.slice(0,4));
await b.close();process.exit(ok?0:1);
