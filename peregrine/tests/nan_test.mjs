// No bad number (NaN, infinity) may reach the picture.  On Apple's chips one of them became a black block over the ship, which the software renderer used here never shows by itself.
// So: (a) NaN and infinity are forced over the engine throats and must stay where they are put; (b) the HDR scene is read back as floats at 12 moments of the chase view and 3 of the
// raised view, at every quality, once as it is and once with strict.js, which makes every undefined operation really give NaN, and then with the guards off too, so that a guard cannot hide a bad source: not one non-finite value is allowed.
// usage: node peregrine/tests/nan_test.mjs      (PAGE=<index.html> to test another copy, SAVE=<dir> to keep pictures; exit code 1 on failure)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
let ok=true;const say=(n,pass,x)=>{console.log((pass?'PASS ':'FAIL ')+n+' '+JSON.stringify(x));if(!pass)ok=false;};
const errs=[];
async function open(hash,strict){
  const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:600000,
    args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200));});
  if(strict)await p.evaluateOnNewDocument(fs.readFileSync(path.join(here,'strict.js'),'utf8'));
  await p.goto((/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE)+(process.env.CANYON==='today'?(hash||'#')+(hash?'&':'')+'canyon=today':hash));                                              // CANYON=today: the same checks in the older canyon
  await p.waitForFunction('window.__ready===true',{timeout:120000});return {b,p}; }
// (a) the same moment three times: clean, NaN and infinity.  The forced pixels turn black, and the glow they gave their surroundings goes with them (a faint, smooth change); anything more is a spread
{ const {b,p}=await open('#q=high');
  // the 8-pixel rule below was set with the far camera (A) at this size, .82 pixels to one; the comparison with plain black after it holds at any size, and is made at two
  const R=await p.evaluate(async()=>{ const E=__engine,cv=document.getElementById('gl'),shot={},bad={},mask={};__fly(2);__game.encI=99;__game.fo.length=__game.fs.length=0;__game.view='chaseA';E.dbg.seed=5;let px={};E.resize(390,844,.82);
    for(const [k,f] of [['clean',0],['nan',1],['inf','inf']]){ __forceNaN=f;__simFrame({w:390,h:844,dt:0,sub:1,scale:1});const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.drawImage(cv,0,0);shot[k]=c.toDataURL('image/png');px[k]=x.getImageData(0,0,c.width,c.height).data;
      const s=E.dbg.scene().a;let n=0;for(let i=0;i<s.length;i+=4)if(!(isFinite(s[i])&&isFinite(s[i+1])&&isFinite(s[i+2])&&isFinite(s[i+3]))){n++;(mask[k]=mask[k]||new Set()).add(i/4%cv.width+(cv.height-1-Math.floor(i/4/cv.width))*cv.width);}bad[k]=n; }
    const w=cv.width,diff=(a,b,th)=>{let n=0,m=0,B=[1e9,1e9,-1,-1];for(let i=0;i<px[a].length;i+=4){const d=Math.max(...[0,1,2].map(k=>Math.abs(px[a][i+k]-px[b][i+k])));m=Math.max(m,d);if(d>th){n++;const X=i/4%w,Y=Math.floor(i/4/w);B=[Math.min(B[0],X),Math.min(B[1],Y),Math.max(B[2],X),Math.max(B[3],Y)];}}return {pixels:n,box:n?B:null,most:m};};
    const away=(k,R)=>{const M=new Set();for(const i of mask[k])for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++)M.add(i+x+y*w);let most=0,over=0,sum=0,n=0;for(let i=0;i<px[k].length;i+=4)if(!M.has(i/4)){const d=Math.max(...[0,1,2].map(c=>Math.abs(px[k][i+c]-px.clean[i+c])));most=Math.max(most,d);sum+=d;n++;if(d>8)over++;}return {most,over8:over,mean:+(sum/n).toFixed(4)};};
    const mean=k=>{let s=0;for(let i=0;i<px[k].length;i+=4)s+=px[k][i]+px[k][i+1]+px[k][i+2];return +(s/px[k].length*4/3).toFixed(2);};
    return {shot,bad,size:[w,cv.height],nanVsClean:diff('nan','clean',0),nanVsCleanOver8:diff('nan','clean',8),nanAway1:away('nan',1),nanAway:away('nan',8),infAway:away('inf',8),infVsNan:diff('inf','nan',0),mean:{clean:mean('clean'),nan:mean('nan')}}; });
  if(process.env.SAVE)for(const k of ['clean','nan'])fs.writeFileSync(path.join(process.env.SAVE,k==='nan'?'nan_forced_after.png':'nan_forced_clean.png'),Buffer.from(R.shot[k].split(',')[1],'base64'));delete R.shot;
  say('the switch really puts bad numbers in the scene',R.bad.clean===0&&R.bad.nan>50&&R.bad.inf>50,R.bad);
  const q=R.nanVsCleanOver8,B=q.box||[0,0,0,0];say('forced NaN stays where it is put',q.pixels<=R.bad.nan*2.5&&B[2]-B[0]<60&&B[3]-B[1]<40,{size:R.size,forced:R.bad.nan,changed:R.nanVsClean,changedByOver8:q,mean:R.mean});
  // 8 pixels is as far as the sharpest part of the glow reaches (quarter-size copy, smoothed): inside that the throats' own missing light shows, outside it nothing may
  say('more than 8 pixels from a forced pixel nothing visible changes',[R.nanAway,R.infAway].every(q=>q.over8===0)&&R.infVsNan.pixels===0,{nan:R.nanAway,infinity:R.infAway,infinityAgainstNan:R.infVsNan.pixels,from1pixelAway:R.nanAway1});
  // 8 pixels or more from the throats, a forced NaN must give the picture that plain black there gives: their light is missing, and nothing has spread.  (Nearer, the two differ: at a softened edge a NaN takes the whole pixel, black is averaged in.)  Measured, of 255: 1 at .82 and 9 at 1, where plain black itself changes 36; the limit of 16 was set after seeing that.  The black block was over 90
  const Z=await p.evaluate(async()=>{ const E=__engine,cv=document.getElementById('gl'),out=[];for(const k of [.82,1]){ __fly(2);__game.encI=99;__game.fo.length=__game.fs.length=0;__game.view='chaseA';E.dbg.seed=5;E.resize(390,844,k);const P={};
      for(const f of ['zero',1,'inf',0]){__forceNaN=f;__simFrame({w:390,h:844,dt:0,sub:1});const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.drawImage(cv,0,0);P[f]=x.getImageData(0,0,c.width,c.height).data;if(f===1){const q=E.dbg.scene().a,w=cv.width,h=cv.height;P.far=new Uint8Array(w*h).fill(1);for(let i=0;i<w*h;i++)if(!isFinite(q[i*4])||!isFinite(q[i*4+3])){const X=i%w,Y=h-1-Math.floor(i/w);for(let y=Math.max(0,Y-8);y<=Math.min(h-1,Y+8);y++)for(let x=Math.max(0,X-8);x<=Math.min(w-1,X+8);x++)P.far[y*w+x]=0;}}}
      const d=(a,b)=>{let m=0,n=0;for(let i=0;i<P[a].length;i++){if(!P.far[i>>2])continue;const q=Math.abs(P[a][i]-P[b][i]);if(q){n++;m=Math.max(m,q);}}return {values:n,most:m};};out.push({size:[cv.width,cv.height],nan:d(1,'zero'),inf:d('inf','zero'),blackAgainstClean:d('zero',0)}); }__forceNaN=0;return out; });
  say('away from the throats a forced NaN or infinity looks like plain black there, at two sizes',Z.every(z=>z.nan.most<=16&&z.inf.most<=16),Z);
  // the close camera of the build, against the same throats painted plain black (which takes the same glow away).  Where a throat's edge shares a pixel the whole pixel goes, so a few there differ; 8 pixels off, nothing may
  const C=await p.evaluate(()=>{const E=__engine,cv=document.getElementById('gl'),px={},mask=[];__fly(2);__game.encI=99;__game.fo.length=__game.fs.length=0;E.dbg.seed=5;__forceNaN=0;for(let i=0;i<70;i++)__simFrame({w:391,h:844,dt:0,sub:1,scale:.12});                       // let the eased light on the ship settle, so only the forced pixels can differ
    for(const [k,f] of [['zero','zero'],['nan',1],['inf','inf']]){__forceNaN=f;__simFrame({w:390,h:844,dt:0,sub:1,scale:1});const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.drawImage(cv,0,0);px[k]=x.getImageData(0,0,c.width,c.height).data;if(k==='nan'){const s=E.dbg.scene().a;for(let i=0;i<s.length;i+=4)if(!isFinite(s[i]+s[i+1]+s[i+2]+s[i+3]))mask.push([i/4%cv.width,cv.height-1-Math.floor(i/4/cv.width)]);}}
    __forceNaN=0;const w=cv.width,n=k=>{let most=0,far=0;for(let i=0;i<px[k].length;i+=4){const d=Math.max(...[0,1,2].map(c=>Math.abs(px[k][i+c]-px.zero[i+c])));if(!d)continue;most=Math.max(most,d);const j=i/4,X=j%w,Y=(j-X)/w;if(d>8&&!mask.some(m=>Math.abs(m[0]-X)<=8&&Math.abs(m[1]-Y)<=8))far++;}return {most,visibleFurtherThan8px:far};};return {view:__game.view,forced:mask.length,nan:n('nan'),inf:n('inf')};});
  say('close camera: NaN and infinity look like plain black, and do not spread',C.view==='chase'&&C.forced>50&&C.nan.visibleFurtherThan8px===0&&C.inf.visibleFurtherThan8px===0,C);
  await b.close(); }
// (b) the scan
for(const [strict,guard] of [[false,true],[true,true],[true,false]]){ const {b,p}=await open(guard?'':'#off=guard',strict);
  for(const q of ['high','medium','low']){
    const r=await p.evaluate(async q=>{ const E=__engine,out=[];let top=0,samples=0;__scene.quality=q;
      const look=name=>{ __simFrame({w:390,h:844,dt:1/60,sub:1,scale:.7});const S=E.dbg.scene().a;let n=0;for(let i=0;i<S.length;i++){if(!isFinite(S[i]))n++;else if(S[i]>top)top=S[i];}samples+=S.length;if(E.quality.level!==q)out.push(name+' wrong quality '+E.quality.level);if(n)out.push(name+': '+n); };
      for(const t of [.5,3,7,12,17,22,27,32,37,43,50,58]){__fly(t);__game.firing=true;look('chase '+t);}
      for(const t of [6,24,60]){__simInit();__simSkip(t);look('raised '+t);}
      return {bad:out,brightest:+top.toFixed(1),samples,paths:E.quality}; },q);
    say(`${strict?'strict chip':'as it is'}${guard?'':', guards off'}, ${q}: no bad number at 15 moments`,r.bad.length===0,r); }
  await b.close(); }
say('no page errors',errs.length===0,errs.slice(0,4));
process.exit(ok?0:1);
