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
  await p.goto((/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE)+hash);await p.waitForFunction('window.__ready===true',{timeout:120000});return {b,p}; }
// (a) the same moment three times: clean, NaN and infinity.  The forced pixels turn black, and the glow they gave their surroundings goes with them (a faint, smooth change); anything more is a spread
{ const {b,p}=await open('#q=high');
  const R=await p.evaluate(async()=>{ const E=__engine,cv=document.getElementById('gl'),shot={},bad={},mask={};__fly(2);E.dbg.seed=5;let px={};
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
