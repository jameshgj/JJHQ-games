// The guard on the HUD's layout.  The casual thumb of thumb_pilot.js flies the level in both views at four phone sizes, and every tenth of a second
// the boxes of all that the HUD drew (window.__hudBoxes) are held to the rule.  It fails if
//   a box of a kind that is not allowed lies in the play area (15% to 85% of the picture across, 28% to 78% down),
//   two boxes overlap (the marks that sit on things in the world may overlap one another), or a box leaves the picture.
//   node peregrine/tests/hud_test.mjs        SIZES=390x844 and VIEWS=LEVEL narrow it; PAGE, CHROME, ANGLE, NOSANDBOX as in sizes_test
// The thumb's hull is made good as it goes, so that one flight sees the whole level; a ship lost against rock is started again past the place.
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..'),puppeteer=createRequire(ROOT+'/toolkit/')('puppeteer-core');
const PAGE=process.env.PAGE||path.join(ROOT,'peregrine/game/index.html'),ANGLE=process.env.ANGLE||'swiftshader';
const args=['--use-gl=angle','--use-angle='+ANGLE,'--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'];
if(ANGLE==='swiftshader')args.push('--enable-unsafe-swiftshader');else args.push('--enable-gpu');if(process.env.NOSANDBOX!=='0')args.push('--no-sandbox');
const sizes=(process.env.SIZES||'375x667,393x852,430x932,844x390').split(',').map(s=>s.split('x').map(Number)),views=(process.env.VIEWS||'LEVEL,HIGH').split(',');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:1200000,args});
let bad=0;
for(const [w,h] of sizes)for(const view of views){
  const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width:w,height:h,deviceScaleFactor:1,hasTouch:true});
  const t0=Date.now();await p.goto('file://'+PAGE+'#q=low&mp=.03&view='+view,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForFunction('window.__ready===true',{timeout:300000,polling:200});
  await p.evaluate(fs.readFileSync(path.join(HERE,'thumb_pilot.js'),'utf8'));
  const r=await p.evaluate(()=>{const G=__game,h=G.hero,T=__terrain,cv=document.getElementById('hud'),W=cv.clientWidth,H=cv.clientHeight;
    const IN=['ring','near','lock','gap','popup','ground','pickup'],seen={},faults={};let frames=0,from=0,flights=0;
    const look=()=>{__draw();frames++;const B=__hudBoxes(),s=Math.round(T.TS()),f=(key,a,c)=>{const o=faults[key]||(faults[key]={n:0,s,a,c});o.n++;},
        meet=(a,c,m)=>a.x<c.x+c.w-m&&c.x<a.x+a.w-m&&a.y<c.y+c.h-m&&c.y<a.y+a.h-m,play={x:.15*W,y:.28*H,w:.7*W,h:.5*H},say=a=>[a.kind,...[a.x,a.y,a.w,a.h].map(Math.round)].join(' ');
      for(let i=0;i<B.length;i++){const a=B[i];seen[a.kind]=(seen[a.kind]||0)+1;
        if(!IN.includes(a.kind)&&meet(a,play,.5))f('in the play area: '+a.kind,say(a));
        if(a.x<-.5||a.y<-.5||a.x+a.w>W+.5||a.y+a.h>H+.5)f('leaves the picture: '+a.kind,say(a));
        for(let j=i+1;j<B.length;j++){const c=B[j];if(!(IN.includes(a.kind)&&IN.includes(c.kind))&&meet(a,c,.5))f('overlap: '+[a.kind,c.kind].sort().join(' + '),say(a),say(c));}}};
    for(;flights<6&&from<7600;flights++){ __fly(0,false,37*(flights+1));if(from){G.scroll=G.s0+from;h.x=h.tx=T.canyonAt(from).c;}
      const P=__pilot(101*(flights+1),{casual:true});let after=0;
      for(let i=0;i<60*75&&G.mode==='play';i++){ if(h.alive){P.step();G.hull=G.hullMax;}else if(++after>90)break;__simSkip(1/60-1e-7,1/60);__aimCam();if(i%6===0)look(); }
      const s=T.TS();if(h.alive){from=1e9;flights++;break;}from=Math.round(s+250); }
    return {W,H,frames,flights,to:from>=1e9?'the end':from,seen,faults};});
  const F=Object.entries(r.faults);const ok=!F.length&&!errs.length&&r.frames>200&&r.seen.score&&r.seen.mirror&&r.seen.banner;if(!ok)bad++;
  console.log((ok?'ok  ':'FAIL')+' '+w+'x'+h+' '+view+'  picture '+r.W+'x'+r.H+', '+r.frames+' frames, '+r.flights+' flight(s), '+Math.round((Date.now()-t0)/1000)+' s; boxes seen '+JSON.stringify(r.seen));
  for(const [k,v] of F)console.log('      '+k+'  x'+v.n+', first at '+v.s+' m: '+v.a+(v.c?'  |  '+v.c:''));
  if(errs.length)console.log('      page errors: '+errs.join('; ').slice(0,300));
  await p.close(); }
await b.close();console.log(bad?'# '+bad+' failed':'# the HUD keeps out of the play area');process.exit(bad?1:0);
