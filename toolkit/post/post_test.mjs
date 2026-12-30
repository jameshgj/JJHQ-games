// Checks toolkit/post/post.js through its demo page, on the software renderer: each part does what it should and nothing else, bad numbers do not spread, the fallbacks draw, a lost context comes back, #bench reports.
// usage: node toolkit/post/post_test.mjs      (CHROME=<path>, SAVE=<dir> to keep pictures; exit code 1 on failure).  One Chrome at a time; a few minutes on two cores.
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';import os from 'os';import {spawnSync} from 'child_process';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../'))('puppeteer-core'),PAGE='file://'+path.join(here,'demo.html'),PER=path.join(here,'../../peregrine'),CHROME=process.env.CHROME||'/usr/bin/google-chrome';
const ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'];
let good=0,all=0;const say=(n,pass,x)=>{all++;if(pass)good++;console.log((pass?'PASS ':'FAIL ')+n+(x===undefined?'':' '+JSON.stringify(x)));},errs=[];
// a page with the demo held still, and in it T: picture and HDR buffers of one moment, with some parts left out.  All rows run upwards from the bottom, as WebGL reads them
async function open(hash,before,free){
  const b=await puppeteer.launch({executablePath:CHROME,headless:'new',protocolTimeout:600000,args:ARGS}),p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200));});
  if(!free)await p.evaluateOnNewDocument('window.__hold=true');for(const s of before||[])await p.evaluateOnNewDocument(s);
  await p.goto(PAGE+hash);await p.waitForFunction('window.__demo&&window.__demo.ready',{timeout:120000});
  await p.evaluate(()=>{ const D=__demo,P=D.post,gl=P.gl,T=window.T={t:2.9,
    pic(off,o){ P.off(off||[]);D.draw(T.t,Object.assign({held:true,seed:5},o));const [w,h]=P.size,a=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);return a; },
    diff(a,b,where){ let n=0,most=0,sum=0,k=0,up=0,down=0;for(let i=0;i<a.length;i++){if(i%4===3||where&&!where(i>>2))continue;const d=a[i]-b[i];k++;if(d){n++;most=Math.max(most,Math.abs(d));sum+=Math.abs(d);if(d>0)up=Math.max(up,d);else down=Math.max(down,-d);}}return {changed:+(n/k).toFixed(4),most,up,down,mean:+(sum/k).toFixed(4)}; },
    mean(a){ let s=0;for(let i=0;i<a.length;i+=4)s+=a[i]+a[i+1]+a[i+2];return +(s/a.length*4/3).toFixed(2); } }; });
  return {b,p}; }

{ const {b,p}=await open('#q=high');
  const run=(f,...a)=>p.evaluate(f,...a);await run(()=>{__demo.post.resize(390,844,.5);});
  let r=await run(()=>{const a=T.pic(),i=__demo.post.info;return {info:i,size:__demo.post.size,mean:T.mean(a),bad:[__demo.post.badPixels('scene'),__demo.post.badPixels('blur')],gl:__demo.post.gl.getError()};});
  say('the demo draws: HDR, 4 samples, no WebGL error',r.info.colour==='RGBA16F'&&r.info.samples===4&&!r.info.setupError&&r.gl===0&&r.mean>30&&r.mean<220,r);
  say('no pixel that is not finite',r.bad[0]===0&&r.bad[1]===0,r.bad);
  r=await run(()=>{const o=__demo.post,out=[];for(const [w,h,k] of [[390,844],[1000,2000],[200,300]]){o.resize(w,h,k);const s=o.size;out.push([...s,+(s[0]*s[1]/1e6).toFixed(3)]);}o.resize(390,844,.5);return out;});
  say('the size keeps to the pixel budget',r.every(s=>s[2]<=.845),r);

  // the finish, one part at a time, against the same sums done here on the HDR picture it was given
  r=await run(()=>{ const O=__demo.post,ALL=['glow','tone','grade','grain','lens'],but=k=>ALL.filter(q=>q!==k),out={},[w,h]=[...O.size];
    const c01=x=>Math.min(1,Math.max(0,x)),aces=x=>c01((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14)),gam=x=>Math.pow(x,1/2.2),wx=[1.03,1,.95];void wx;
    const plain=T.pic(ALL),hdr=O.read('blur').a,scene=O.read('scene').a,want=(f,e=1)=>{const a=new Uint8Array(hdr.length);for(let i=0;i<a.length;i+=4){const q=f([hdr[i]*e,hdr[i+1]*e,hdr[i+2]*e]);for(let k=0;k<3;k++)a[i+k]=Math.round(255*c01(q[k]));}return a;};
    const same=()=>{const b=O.read('scene').a;for(let i=0;i<b.length;i++)if(b[i]!==scene[i])return false;return true;},grade=c=>c.map(x=>{return x+(x*x*(3-2*x)-x)*.28;});
    out.plain=T.diff(plain,want(c=>c.map(x=>gam(c01(x)))));
    out.half=T.diff(T.pic(ALL,{exposure:.5}),want(c=>c.map(x=>gam(c01(x))),.5));
    out.tone=T.diff(T.pic(but('tone')),want(c=>c.map(x=>gam(aces(x)))));out.toneChanged=T.diff(T.pic(but('tone')),plain);
    out.grade=T.diff(T.pic(but('grade')),want(c=>grade(c.map(x=>gam(c01(x))))));out.gradeChanged=T.diff(T.pic(but('grade')),plain);
    const g=T.pic(but('grain'));let s=0,n=0,m=0;for(let i=0;i<g.length;i+=4){const v=plain[i+1];if(v<8||v>247)continue;const d=g[i+1]-v;s+=d;n++;m=Math.max(m,Math.abs(d));}out.grain={mean:+(s/n).toFixed(3),most:m,changed:T.diff(g,plain).changed};
    const l=T.pic(but('lens')),r2=j=>{const x=(j%w+.5)/w-.5,y=(Math.floor(j/w)+.5)/h-.5;return x*x+y*y;};let a=0,b=0;for(let j=0;j<w*h;j++)if(r2(j)>.44){a+=l[j*4+1];b+=plain[j*4+1];}out.lens={middle:T.diff(l,plain,j=>r2(j)<.11),corners:+(a/b).toFixed(3)};
    const G=T.pic(but('glow'));let top=0,at=0;for(let i=0;i<hdr.length;i+=4)if(hdr[i]>top){top=hdr[i];at=i/4;}const X=at%w,Y=Math.floor(at/w),d=j=>Math.hypot(j%w-X,Math.floor(j/w)-Y);out.glow={ring:T.diff(G,plain,j=>d(j)>6&&d(j)<16),far:T.diff(G,plain,j=>d(j)>90),lamp:+top.toFixed(1)};out.sceneSame=same();
    const F=T.pic([]),N=T.pic(['glow']);out.glowInFull=T.diff(F,N,j=>d(j)>6&&d(j)<16);return out; });
  say('finish with every part off is the HDR picture with display gamma only',r.plain.most<=1,r.plain);
  say('exposure halved: exactly the picture of half the light',r.half.most<=1,r.half);
  say('tone: the film curve, exactly, and nothing else',r.tone.most<=1&&r.toneChanged.mean>2,{againstSums:r.tone,changes:r.toneChanged});
  say('grade: its contrast curve, exactly, and nothing else',r.grade.most<=1&&r.gradeChanged.mean>.5,{againstSums:r.grade,changes:r.gradeChanged});
  say('grain: small, even noise that does not shift the brightness',Math.abs(r.grain.mean)<.15&&r.grain.most<=5&&r.grain.changed>.4,r.grain);
  say('lens: darker corners, the middle left alone',r.lens.corners<.9&&r.lens.middle.mean<.2,r.lens);
  say('glow: light round the lamp, next to none far off, nowhere darker',r.glow.ring.mean>10&&r.glow.down===undefined&&r.glow.ring.down===0&&r.glow.far.down===0&&r.glow.far.mean<r.glow.ring.mean/5&&r.glowInFull.mean>5,{...r.glow,inTheFullPicture:r.glowInFull.mean});
  say('no switch of the finish touches the scene itself',r.sceneSame);

  r=await run(()=>{ const O=__demo.post,out={},[w,h]=[...O.size];T.pic();const s=O.read('scene').a,b=O.read('blur').a;T.pic(['blur']);const s2=O.read('scene').a,b2=O.read('blur').a;
    const eq=(p,q,where)=>{let n=0;for(let i=0;i<p.length;i++)if((!where||where(i>>2))&&Math.abs(p[i]-q[i])>.01*(Math.abs(p[i])+.01))n++;return n;},                          // a hundredth: read through a smoothing sampler, a pixel takes up to 1/256 of its neighbour even where nothing moves
      step=a=>{let t=0,k=0;for(let x=Math.round(w*.42);x<w*.58;x++){let m=0;for(let y=2;y<h*.12;y++)m=Math.max(m,Math.abs(a[(y*w+x)*4+1]-a[((y+1)*w+x)*4+1]));t+=m;k++;}return +(t/k).toFixed(4);};         // the hardest step up each column of near ground
    out.sceneSame=eq(s,s2);out.offIsScene=eq(s2,b2);let zero=0;for(let i=3;i<s.length;i+=4)if(s[i]===0)zero++;out.sharpPixels=zero;out.sharpChanged=eq(s,b,j=>s[j*4+3]===0);out.streak={off:step(b2),on:step(b)};
    T.pic([],{still:true});out.still=eq(O.read('scene').a,O.read('blur').a);T.pic([],{noCamera:true});out.noCamera=eq(O.read('scene').a,O.read('blur').a);
    // the ordinary way (eye and time from frame to frame) against the distance worked out by hand
    P2:{O.off([]);__demo.draw(T.t-1/60,{seed:5});__demo.draw(T.t,{seed:5});const q=O.read('blur').a;let m=0;for(let i=0;i<q.length;i++)m=Math.max(m,Math.abs(q[i]-b[i]));out.live=m;}
    return out; });
  say('blur: joints across the way are smeared at speed, sharp with it off',r.streak.on<r.streak.off*.6,r.streak);
  say('blur: what has alpha 0 (craft, sky) is left alone, and the scene too',r.sharpPixels>1000&&r.sharpChanged===0&&r.sceneSame===0&&r.offIsScene===0,{alpha0:r.sharpPixels,changed:r.sharpChanged});
  say('blur: none when the camera stands still, and none without a camera',r.still===0&&r.noCamera===0,[r.still,r.noCamera]);
  say('blur: eye and time from frame to frame give the same as the distance itself',r.live<.02,r.live);
  r=await run(()=>{ const {view,proj}=(()=>{const a=.7,b=-.4,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),R=[ca,sa,0],U=[-sa*sb,ca*sb,cb],F=[-sa*cb,ca*cb,-sb],f=1.7;return {view:[R[0],U[0],-F[0],0,R[1],U[1],-F[1],0,R[2],U[2],-F[2],0,5,6,7,1],proj:[f/.5,0,0,0,0,f,0,0,0,0,-1.001,-1,0,0,-.2,0]};})();
    const c=__demo.post.camera(view,proj);let worst=0;for(const [x,y,z] of [[.3,-.6,4],[-.9,.8,120]]){const q=[0,1,2].map(i=>z*(c.F[i]+x*c.tan[0]*c.R[i]+y*c.tan[1]*c.U[i])),m=r=>c.VP[r]*q[0]+c.VP[4+r]*q[1]+c.VP[8+r]*q[2]+c.VP[12+r];worst=Math.max(worst,Math.abs(m(0)/m(3)-x),Math.abs(m(1)/m(3)-y),Math.abs(m(3)/z-1));}return worst;});
  say('camera(): a pixel put out into the world comes back to the same pixel',r<1e-5,r);

  r=await run(()=>{ const O=__demo.post,Q=['blur','glow','grain','lens'],k=.5,pic=q=>T.pic([...Q,...q]);O.resize(390,844,k*3);const big=T.pic([...Q,'msaa','edge']),[W]=O.size;O.resize(390,844,k);const four=pic([]),n4=O.info.samples,edge=pic(['msaa']),n0=O.info.samples,none=pic(['msaa','edge']),[w,h]=O.size;
    const sc=O.read('scene').a,step=a=>{let s=0,n=0;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const j=y*w+x,c=[j,j-1,j+1,j-w,j+w].filter(q=>sc[q*4+3]===0).length;if(!c||c===5)continue;s+=Math.max(Math.abs(a[j*4+1]-a[j*4+5]),Math.abs(a[j*4+1]-a[(j+w)*4+1]));n++;}return +(s/n).toFixed(1);};
    const err=a=>{let s=0,n=0;for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){let t=0;for(let j=0;j<3;j++)for(let i=0;i<3;i++)t+=big[((y*3+j)*W+x*3+i)*4+1]/9;const d=a[(y*w+x)*4+1]-t;s+=d*d;n++;}return +Math.sqrt(s/n).toFixed(3);};
    return {samples:[n4,n0],error:{fourSamples:err(four),edgeFilter:err(edge),none:err(none)},stepAtOutlines:{fourSamples:step(four),edgeFilter:step(edge),none:step(none)},touched:{fourSamples:T.diff(four,none).changed,edgeFilter:T.diff(edge,none).changed}}; });
  say('msaa: nearer to a picture of nine times the pixels than without',r.samples[0]===4&&r.samples[1]===0&&r.error.fourSamples<r.error.none*.95,r);
  // the edge filter softens the stairs, but does not bring the picture nearer to the true one here (error above); only multisampling does
  say('edge: takes over when multisampling is off, and softens the steps along outlines',r.stepAtOutlines.edgeFilter<r.stepAtOutlines.none*.93&&r.touched.edgeFilter>0&&r.touched.edgeFilter<.35,r.stepAtOutlines);

  r=await run(()=>{ const O=__demo.post,out={};T.t=2.2;                                                              // a moment when the lamp is clear of the ball: where the two share an edge pixel, a NaN takes the whole pixel and the lamp's light in it
    for(const g of ['on','off']){const off=g==='off'?['guard']:[],zero=T.pic(off,{bad:1}),scene=[],o=out[g]={};for(const [k,bits] of [['nan',0x7FC00000],['inf',0x7F800000]]){const a=T.pic(off,{bad:bits}),s=O.read('scene').a,[w,h]=O.size,near=new Uint8Array(w*h);let n=0;for(let j=0;j<w*h;j++)if(!isFinite(s[j*4]+s[j*4+3])){n++;const X=j%w,Y=Math.floor(j/w);for(let y=Math.max(0,Y-8);y<=Math.min(h-1,Y+8);y++)near.fill(1,y*w+Math.max(0,X-8),y*w+Math.min(w,X+9));}
      o[k]={forced:n,afterBlur:O.badPixels('blur'),away:T.diff(a,zero,j=>!near[j])};}}T.t=2.9;return out; });
  say('guard: NaN and infinity forced over the ball stay where they are put',['nan','inf'].every(k=>r.on[k].forced>200&&r.on[k].afterBlur===0&&r.on[k].away.most<=3),r.on);
  say('guard: with it off they do get through (so the check above means something)',r.off.nan.afterBlur>200&&r.off.nan.away.most>20,r.off);

  r=await run(()=>{ const O=__demo.post,a=T.pic(),m=T.mean(a),b=T.pic(['hdr']),s=O.read('scene').a;let top=0;for(const v of s)top=Math.max(top,v);return {info:O.info.colour,samples:O.info.samples,mean:[m,T.mean(b)],top,gl:O.gl.getError(),bad:O.badPixels()}; });
  say('8-bit target by switch: draws, clipped at 1',r.info==='RGBA8'&&r.gl===0&&!r.bad&&r.top<=1&&Math.abs(r.mean[1]/r.mean[0]-1)<.25,r);
  r=await run(()=>{ const O=__demo.post,out={};for(const q of ['low','medium','high']){O.quality(q);const a=T.pic();out[q]={samples:O.info.samples,taps:O.info.blur,mean:T.mean(a),gl:O.gl.getError()};}return out; });
  say('the three levels draw',r.low.samples===0&&r.low.taps===0&&r.medium.taps===6&&r.high.samples===4&&r.high.taps===12&&['low','medium'].every(k=>r[k].gl===0&&Math.abs(r[k].mean/r.high.mean-1)<.05),r);

  r=await run(async()=>{ const O=__demo.post,out={};for(const m of [true,'wall']){out[m]={mode:O.timing(m)};for(let i=0;i<5;i++){__demo.draw(2+i/60,{seed:5});await new Promise(r=>setTimeout(r,60));}out[m]=Object.assign(out[m],O.times());}O.timing(false);out.off=O.times();out.gl=O.gl.getError();return out; });
  const st=['scene','resolve','blur','glow','finish'];say('timing: every stage has its time, by the best clock here and by the wall clock',r.wall.mode==='wall'&&st.every(k=>r.wall[k]>0)&&(r.true.mode==='wall'||st.every(k=>r.true[k]>=0))&&r.gl===0&&r.off.clock==='off',r);

  r=await run(async()=>{ const O=__demo.post,gl=O.gl,before=T.pic(),x=gl.getExtension('WEBGL_lose_context'),nap=m=>new Promise(r=>setTimeout(r,m));x.loseContext();await nap(300);const lost=O.lost,drew=__demo.draw(3);x.restoreContext();for(let i=0;i<100&&(O.lost||gl.isContextLost());i++)await nap(50);await nap(100);
    const after=T.pic();const first={lost,drewWhileLost:drew,back:!O.lost,diff:T.diff(before,after),gl:gl.getError(),info:O.info};x.loseContext();await nap(200);x.restoreContext();await nap(600);first.again=T.diff(before,T.pic()).most;return first; });
  say('a lost context: nothing drawn meanwhile, and the same picture afterwards, twice',r.lost&&r.drewWhileLost===false&&r.back&&r.diff.most===0&&r.again===0&&r.gl===0&&r.info.samples===4,r);

  r=await run(()=>{ const fake={bindFramebuffer(){},readPixels(){}},mk=ms=>{const got=[],P=Post.pacer({gl:()=>fake,fixed:'',apply:s=>got.push([s.level,+s.mp.toFixed(2)])});const spin=()=>{const a=performance.now();while(performance.now()-a<ms);};for(let i=0;i<40&&P.asks;i++)P.time(spin);return {P,got};};
    const fast=mk(3),slow=mk(25),m=fast.P;for(let i=0;i<60;i++)m.step(16.7,'play');for(let i=0;i<200;i++)m.step(i%3?16.7:34,'play');const lines=fast.got.slice();for(let i=0;i<200;i++)m.step(i%3?16.7:34,'play');m.step(16.7,'menu');return {fast:lines,thenBetweenPlays:fast.got.slice(lines.length),slow:slow.got}; });
  say('pacer: a slow chip gets a lower level; late frames bring one step down in size, then a level between plays',r.fast[0][0]==='high'&&r.fast.length===2&&r.fast[1][1]<r.fast[0][1]&&r.fast[1][0]==='high'&&r.thenBetweenPlays.length===1&&r.thenBetweenPlays[0][0]==='medium'&&r.slow[0][0]!=='high',r);
  if(process.env.SAVE)await p.screenshot({path:path.join(process.env.SAVE,'post_test.png')});
  await b.close(); }

// a chip that has neither float targets nor multisampling
{ const {b,p}=await open('#q=high&off=glow+grain',[`{const P=WebGL2RenderingContext.prototype,g=P.getExtension,f=P.getInternalformatParameter;P.getExtension=function(n){return /color_buffer/.test(n)?null:g.call(this,n);};P.getInternalformatParameter=function(a,b,c){return c===this.SAMPLES?new Int32Array(0):f.call(this,a,b,c);};}`]);
  const r=await p.evaluate(()=>{__demo.post.resize(390,844,.5);const i0=__demo.post.info.off,a=T.pic();return {address:i0,info:__demo.post.info,mean:T.mean(a),bad:__demo.post.badPixels('blur'),gl:__demo.post.gl.getError()};});
  say('a chip without float targets or multisampling still draws',r.info.colour==='RGBA8'&&r.info.samples===0&&!r.info.setupError&&r.gl===0&&r.bad===0&&r.mean>30,r);say('#off= in the address is obeyed',r.address.join()==='glow,grain',r.address);await b.close(); }

// a chip on which everything that GLSL leaves undefined really gives NaN (Peregrine's strict.js), with the guards and without them
const strict=path.join(PER,'tests/strict.js');
if(fs.existsSync(strict))for(const g of [true,false]){ const {b,p}=await open('#q=high'+(g?'':'&off=guard'),[fs.readFileSync(strict,'utf8')]);
  const r=await p.evaluate(g=>{const O=__demo.post,out=[];let top=0;O.resize(390,844,.6);for(const q of ['high','medium','low']){O.quality(q);for(const t of [.4,1.3,2.9,5.1,7.7,11.2]){T.t=t;T.pic(g?[]:['guard']);const n=O.badPixels('scene')+O.badPixels('blur');for(const v of O.read('scene').a)top=Math.max(top,v);if(n)out.push(q+' '+t+': '+n);}}return {bad:out,brightest:+top.toFixed(1)};},g);
  say('strict chip'+(g?'':', guards off')+': no bad number at 6 moments and 3 levels',r.bad.length===0,r);await b.close(); }

// the bench, as it is and as a page run in virtual time
{ const {b,p}=await open('#bench&n=2',[],true);await p.waitForFunction('window.__postbench',{timeout:400000});const r=await p.evaluate(()=>[__postbench,document.title,document.getElementById('postbench').textContent]);
  say('#bench writes its line in all three places, no error, nothing non-finite',r[0]===r[1]&&r[0]===r[2]&&/^POSTBENCH chip .+ \| size 623x1348 \| .*whole [\d.]+\/.*non-finite 0 \| errors none$/.test(r[0]),r[0]);await b.close();
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'post-')),v=spawnSync(CHROME,['--headless=new','--user-data-dir='+dir,...ARGS,'--window-size=390,844','--virtual-time-budget=20000','--dump-dom',PAGE+'#bench&n=1'],{encoding:'utf8',timeout:500000,maxBuffer:1e8}),m=/<div id="postbench"[^>]*>([^<]*)</.exec(v.stdout||'');fs.rmSync(dir,{recursive:true,force:true});
  say('#bench is done within 20 s of virtual time',!!m&&/^POSTBENCH chip .*errors none$/.test(m[1]),m?m[1]:String(v.stderr).slice(-300)); }

// the shader text against Peregrine's own, for as long as it has a copy
{ const f=path.join(PER,'game/engine.js'),src=fs.existsSync(f)?fs.readFileSync(f,'utf8'):'',mine=fs.readFileSync(path.join(here,'post.js'),'utf8'),names=['SAFE','PREC','TRI_VS','CRAFT_SHADOW','ENV_LOOK','BLUR_FS','POST_FS'],take=(s,n)=>{const i=s.indexOf('const '+n+'=');if(i<0)return null;const a=s.indexOf('`',i);return s.slice(i,s.indexOf('`;',a+1));};
  if(names.some(n=>take(src,n)))say("the shaders are Peregrine's, letter for letter",names.every(n=>take(src,n)===null||take(src,n)===take(mine,n)),names.filter(n=>take(src,n)!==null&&take(src,n)!==take(mine,n))); }
say('no page errors',errs.length===0,errs.slice(0,4));
console.log(good+' of '+all+' checks passed');process.exit(good===all?0:1);
