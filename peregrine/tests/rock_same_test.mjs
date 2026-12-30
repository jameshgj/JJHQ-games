// Does a new version of the rock leave what the ship can hit where it was?  Reads the shape that is hit (floorH) in two copies of the game on the same grid and compares them;
// then flies the level on the autopilot and measures how near the ship and every scout come to the rock that only dresses the walls (never hit).
// usage: OLD=<folder with the older index.html> node peregrine/tests/rock_same_test.mjs      (without OLD only the second part runs; exit code 1 on failure)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),NEW=path.join(here,'../game');let ok=true;
const say=(n,pass,x)=>{console.log((pass?'PASS ':'FAIL ')+n+' '+JSON.stringify(x));if(!pass)ok=false;};
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:1200000,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files']});
const open=async d=>{const p=await b.newPage();await p.goto('file://'+path.resolve(d)+'/index.html#canyon=today');await p.waitForFunction('window.__ready===true',{timeout:240000});await p.evaluate(()=>{__fly(0);});return p;};
const grid=p=>p.evaluate(()=>{const T=__terrain,o=[];for(let s=40;s<5900;s+=1)for(let x=-150;x<=150;x+=1)o.push(Math.round((T.trkH(x,s))*50));const a=new Int16Array(o);let t='';const u=new Uint8Array(a.buffer);for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(t);});
const blocks=p=>p.evaluate(()=>__terrain.ROCKS.list.filter(q=>!q.wall).map(q=>[q.kit,q.x,q.s,q.size,q.z0]).sort((a,b)=>a[2]-b[2]||a[1]-b[1]));
const p=await open(NEW);
if(process.env.OLD){ const q=await open(process.env.OLD),rd=t=>{const u=Buffer.from(t,'base64');return new Int16Array(u.buffer,u.byteOffset,u.length/2);},A=rd(await grid(q)),B=rd(await grid(p));let out=0,at=null,n=0,cells=0,over=0,far=0,farAt=null;
  for(let i=0;i<A.length;i++){ const s=40+Math.floor(i/301),x=i%301-150,d=(B[i]-A[i])/50;cells++;if(d>.5)over++;if(d<=out&&d<=.5)continue;
    let g=9;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const k=i+a*301+c;if(k<0||k>=A.length)continue;g=Math.min(g,Math.max(Math.hypot(a,c),0)+Math.max(0,(B[i]-A[k])/50));}      // how far outside the old shape this point of the new one is, in any direction
    if(d>out){out=d;at=[x,s];}if(g>far){far=g;farAt=[x,s];}if(g>1)n++; }
  const a=await blocks(q),c=await blocks(p);let moved=a.length!==c.length?99:0,sunk=0;if(!moved)for(let i=0;i<a.length;i++){moved=Math.max(moved,Math.hypot(a[i][1]-c[i][1],a[i][2]-c[i][2]));sunk=Math.max(sunk,Math.abs(a[i][4]-c[i][4]));if(a[i][0]!==c[i][0]||a[i][3]!==c[i][3])moved=99;}
  say('the blocks that can be hit stand where they stood',moved<.01&&sunk<.8,{blocks:[a.length,c.length],moved:+moved.toFixed(3),heightChanged:+sunk.toFixed(2)});
  say('the shape that is hit has nowhere grown by more than about a metre',far<=1.45&&n<cells*2e-5,{cells,higherByHalfAMetre:over,mostStraightUp:+out.toFixed(1),at,furthestOutsideOldShape:+far.toFixed(2),farAt,pointsMoreThanOneMetreOutside:n}); }
const W=await p.evaluate(()=>{ const T=__terrain,G=__game,W=T.ROCKS.list.filter(q=>q.wall);__fly(0);let floor=99,ship=99,foe=99,shipAt=null,foeAt=null,inside=0,n=0;const top=(x,s)=>{const h=T.blockTop(x,s,false,T.ROCKS.wall);return h<-90?-99:h+T.relief(x,s);};
  for(let s=950;s<5900;s+=2){const q=T.canyonAt(s);for(let x=q.c-q.w;x<=q.c+q.w;x+=2)if(T.blockTop(x,s,true,T.ROCKS.wall)>T.groundAt(x,s)+.3)floor=Math.min(floor,q.w-Math.abs(x-q.c));}
  const near=(x,s,z,hold)=>{let m=99;for(let a=-24;a<=24;a+=4)for(let c=-12;c<=12;c+=4){const h=top(x+a,s+c);if(h>-90)m=Math.min(m,Math.hypot(a,c,Math.max(0,z-h)));}return m;};
  for(let i=0;i<4800&&G.mode==='play';i++){__simSkip(1/60);if(i%3)continue;const s=T.TS(),h=G.hero;if(h.alive){const d=near(h.x,s,h.z);if(d<ship){ship=d;shipAt=[Math.round(s),Math.round(h.z)];}}for(const e of G.fo||[]){if(e.st==='wait'||e.st==='up'||e.st==='away'||e.X==null&&e.t===0)continue;n++;const d=near(e.x,e.s,e.z);if(d<foe){foe=d;foeAt=[e.kind,e.st,Math.round(e.s),Math.round(e.z)];}if(top(e.x,e.s)>e.z)inside++;} }
  const P=[];for(let s2=1500;s2<4300;s2+=6){const q=T.canyonAt(s2);for(let x=-150;x<=150;x+=3){const h=T.blockTop(x,s2,false,T.ROCKS.wall);if(h<-90)continue;const g=T.trkH(x,s2);if(h>g+.5&&h<62)P.push(h-g);}}P.sort((a,b)=>a-b);
  return {standsProudOfWhatIsHit:P.length?{median:+P[P.length>>1].toFixed(1),most:+P[P.length-1].toFixed(1),shareOfStrip:+(P.length/(467*101)).toFixed(3)}:0,pieces:W.length,biggest:+Math.max(...W.map(q=>q.size)).toFixed(0),metresInsideTheFloorsEdge:floor===99?'none':floor,ship:+ship.toFixed(1),shipAt,scout:+foe.toFixed(1),foeAt,scoutPlacesTested:n,scoutInside:inside}; });
say('the rock that is never hit is off the floor, and nothing that flies by itself goes into it',W.metresInsideTheFloorsEdge==='none'&&W.ship>8&&W.scoutInside===0&&W.scout>6,W);
await b.close();process.exit(ok?0:1);
