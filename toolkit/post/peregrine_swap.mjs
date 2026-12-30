// Proof that Peregrine can load post.js in place of its own copy without its picture changing, and the recipe for doing it.  Nothing under peregrine/ is written: a copy of the game is made in OUT, its engine.js
// is edited there (the edits below, one by one), and both games draw the same moments; the pictures must be equal, value for value.
// usage: node toolkit/post/peregrine_swap.mjs      (OUT=<dir> for the edited copy, a new temporary folder by default)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';import os from 'os';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../'))('puppeteer-core'),GAME=path.join(here,'../../peregrine/game'),OUT=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'peregrine-post-'));
fs.cpSync(GAME,OUT,{recursive:true});fs.copyFileSync(path.join(here,'post.js'),path.join(OUT,'post.js'));
let s=fs.readFileSync(path.join(GAME,'engine.js'),'utf8');const lineOf=i=>s.slice(0,i).split('\n').length,done=[];const base=s;
function cut(why,from,to,put){ const a=base.indexOf(from),b=base.indexOf(to,a+from.length);if(a<0||b<0||base.indexOf(from,a+1)>=0)throw new Error('engine.js has changed: '+why);const old=base.slice(a,b);if(!s.includes(old))throw new Error('cut twice: '+why);
  const n=t=>base.slice(0,t).split('\n').length;done.push('engine.js '+n(a)+(n(b-1)>n(a)?' to '+n(b-1):'')+': '+why);s=s.replace(old,()=>put); }
const look=base.slice(base.indexOf('vec3 look(vec3 d){'),base.indexOf('void main(){',base.indexOf('vec3 look(vec3 d){')));
cut('guards, precision, full-screen triangle: from Post.GLSL','const SAFE=`','\n// ---- pieces shared by every shader',"const {SAFE,PREC,HEAD:FS_HEAD,TRI_VS,ENV_LOOK,SHADOW:CRAFT_SHADOW}=Post.GLSL;\n");
cut('craft shadow and surroundings look-up: from Post.GLSL','// The outlines of the solid craft as the Sun sees them','// Bare rock, for the canyon walls','');
cut('surroundings: only look() and its uniforms stay','const ENV_FS=FS_HEAD+`','// Motion blur: where was','const MOON_SKY=`uniform float uEarthR,uAmb; uniform vec3 uGround,uSun,uEarth; uniform vec4 uAir;\n'+look+'`;\n');
cut('motion blur shader','// Motion blur: where was','// instanced glows','');
cut('finish shader and Stages','// the shared toolkit grade','function create(canvas,opt){','');
cut('the stages come from the module','X=Stages(gl,prog);','\n','X=Post.Stages(gl,prog);X.sky(MOON_SKY);');
cut('the sky and its uniforms are handed over','env=X.surroundings({','env.key=key;','env=X.surroundings({sky:MOON_SKY,hdr,set:u=>{gl.uniform3fv(u.uGround,G.color.map(c=>c*G.gain));gl.uniform1f(u.uAmb,G.amb);gl.uniform3fv(u.uSun,sd);gl.uniform3fv(u.uEarth,ed);gl.uniform1f(u.uEarthR,S.earth.r*D2R);gl.uniform4fv(u.uAir,at);}});');
cut('pacer','// ---- pacing: the one place','window.Flight=','');cut('pacer from the module','window.Flight={create,pacer};','\n','window.Flight={create,pacer:Post.pacer};');
fs.writeFileSync(path.join(OUT,'engine.js'),s);const h=fs.readFileSync(path.join(OUT,'index.html'),'utf8');fs.writeFileSync(path.join(OUT,'index.html'),h.replace('<script src="engine.js"></script>','<script src="post.js"></script>\n<script src="engine.js"></script>'));
console.log(done.join('\n')+'\nindex.html: post.js loaded before engine.js\nengine.js '+base.split('\n').length+' lines before, '+s.split('\n').length+' after; copy in '+OUT);

const errs=[],shots=async(page)=>{ const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:600000,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200));});
  await p.evaluateOnNewDocument(()=>{let s=7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;});await p.goto('file://'+page);await p.waitForFunction('window.__ready===true',{timeout:120000});
  const out=[];for(const q of ['high','medium','low'])for(const t of [2,14.5,39]){ out.push([q+' '+t,...await p.evaluate(async(q,t)=>{ const E=__engine,cv=document.getElementById('gl');__scene.quality=q;__fly(t);E.dbg.seed=5;__simFrame({w:390,h:844,dt:0,sub:1,scale:.7});if(E.quality.level!==q)throw new Error('level '+E.quality.level);
      const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.drawImage(cv,0,0);const d=x.getImageData(0,0,c.width,c.height).data,h=await crypto.subtle.digest('SHA-256',d).catch(()=>null);let m=0;for(let i=0;i<d.length;i+=4)m+=d[i+1];
      let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode.apply(null,d.subarray(i,i+32768));return [btoa(s),+(m/d.length*4).toFixed(2),c.width+'x'+c.height,!!h]; },q,t)]);}
  await b.close();return out; };
const A=await shots(path.join(GAME,'index.html')),A2=process.env.CONTROL===undefined?null:await shots(path.join(GAME,'index.html')),B=await shots(path.join(OUT,'index.html'));let ok=errs.length===0;
const cmp=(a,b)=>{const p=Buffer.from(a[1],'base64'),q=Buffer.from(b[1],'base64');let n=0,m=0;for(let i=0;i<p.length;i++){const d=Math.abs(p[i]-q[i]);if(d){n++;m=Math.max(m,d);}}return [n,m];};
A.forEach((a,i)=>{const [n,m]=cmp(a,B[i]);if(n)ok=false;console.log((n?'FAIL ':'PASS ')+a[0]+' ('+a[3]+', mean '+a[2]+'): '+n+' values differ, at most '+m+(A2?'; old against old '+cmp(a,A2[i]).join(', at most '):''));});
console.log(errs.length?'errors: '+errs.slice(0,4).join(' | '):'no page errors');process.exit(ok?0:1);
