// Simulated dart hits against the live page's own detector. Synthetic only: no real footage yet.
// Run: git show origin/main:nerf/index.html > /tmp/nerf.html; node sim.js 60   (ALT=1 runs the proposed method)
const fs=require('fs'),vm=require('vm');
const L=fs.readFileSync('/tmp/nerf.html','utf8').split('\n');
// real shipped code: helpers+analysis (script 1) and CameraRig (script 3)
const s1=L.slice(1208,1610).join('\n').replace(/<\/script>[\s\S]*/,''), s3=L.slice(2217,2652).join('\n').replace(/<\/script>[\s\S]*/,'');
let T=0,CUR=null;const el=()=>new Proxy({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}}},{get(t,k){if(k in t)return t[k];return ()=>{}} ,set(t,k,v){t[k]=v;return true}});
const ctx={console,Math,JSON,Uint8Array,Uint8ClampedArray,Date,Set,Map,Number,String,isFinite,setTimeout:()=>0,clearTimeout(){},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>T},requestAnimationFrame:()=>1,cancelAnimationFrame(){},navigator:{},window:{},requestWakeLock(){},
 document:{createElement:t=>{const e=el();if(t==='canvas')e.getContext=()=>({drawImage(){},getImageData:()=>({data:CUR})});return e},createElementNS:el}};
vm.createContext(ctx);vm.runInContext(s1+'\n'+s3+'\nthis.CameraRig=CameraRig;this.homographyFrom=homographyFrom;this.applyH=applyH;',ctx);
let seed=1;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const U=(a,b)=>a+(b-a)*R();const G=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.2832*R());
// scene, metres. wall z=0, x right, y up; image WW x HH centred on origin
const WW=1.77,HH=WW*9/16*.9;const FW=+process.env.FW||256,FH=FW*9/16,SS=FW>300?2:4;
function makeScene(o){const cam={x:U(-.5,.5),y:U(-.2,.3),z:o.camD},f=.76/WW*o.camD; // wall fills 76% of picture
 const proj=(p)=>{const d=cam.z-p.z;return [(.5+(p.x-cam.x)*f/d+cam.x*f/cam.z)*FW,(.5*FH-((p.y-cam.y)*f/d+cam.y*f/cam.z)*FW)]};
 const pr={x:U(-.3,.3),y:-HH/2-.1,z:1.2*WW};
 const shad=p=>{const k=pr.z/(pr.z-p.z);return{x:pr.x+(p.x-pr.x)*k,y:pr.y+(p.y-pr.y)*k,z:0}};
 return{cam,f,proj,shad,pr}}
function wallImg(sc){const a=new Float32Array(FW*FH*3);const c=[[-WW/2,HH/2],[WW/2,HH/2],[WW/2,-HH/2],[-WW/2,-HH/2]].map(q=>{const p=sc.proj({x:q[0],y:q[1],z:0});return{x:p[0]/FW,y:p[1]/FH}});
 const cols=[[235,70,80],[250,200,60],[90,190,250],[150,110,220],[60,200,110]],T5=cols.map(k=>({k,x:U(-.7,.7),y:U(-.35,.35),r:.14}));
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const u=(x/FW-c[0].x)/(c[1].x-c[0].x),v=(y/FH-c[0].y)/(c[3].y-c[0].y);let k=[28,28,32];
  if(u>0&&u<1&&v>0&&v<1){k=[205,208,200];const X=(u-.5)*WW,Y=(.5-v)*HH;for(const t of T5)if(Math.hypot(X-t.x,Y-t.y)<t.r)k=t.k}
  a.set(k,(y*FW+x)*3)}return{a,c}}
const AMMO={elite:{len:.073,d:.013,v:[16,22],col:[40,95,215]},mega:{len:.095,d:.019,v:[16,22],col:[215,40,40]},rival:{len:.0,d:.022,v:[25,30],col:[235,205,40]}};
function shot(o){const sc=makeScene(o),{a:base,c}=wallImg(sc),A=AMMO[o.ammo];
 const hit={x:U(-.75,.75),y:U(-.36,.36)},v=U(...A.v),S={x:U(-.5,.5),y:U(-.2,.3),z:o.shootD};const D=Math.hypot(hit.x-S.x,hit.y-S.y,S.z),dir={x:(hit.x-S.x)/D,y:(hit.y-S.y)/D,z:-S.z/D};
 const e=U(...o.rest),vb={x:dir.x*v*.3+U(-.6,.6),y:dir.y*v*.3+U(-.6,.6),z:-dir.z*v*e},w=U(8,35)*(R()<.5?-1:1),ax=U(0,6.28);
 const t0=U(.0,1/o.fps); // sub-frame phase of impact
 const state=t=>{let p,q;if(t<0){p={x:hit.x+dir.x*v*t,y:hit.y+dir.y*v*t,z:-dir.z*v*-t+0};p.z=-dir.z*v*(-t);q=dir;if(p.z>o.shootD)return null}
  else{if(o.stick){p={x:hit.x,y:hit.y,z:.03};q=dir}else{p={x:hit.x+vb.x*t,y:hit.y+vb.y*t-4.9*t*t,z:vb.z*t+.01};const th=w*t;q={x:Math.sin(th)*Math.cos(ax),y:Math.sin(th)*Math.sin(ax),z:-Math.cos(th)};if(p.y<-1.3||p.z>o.camD-.2)return null}}return{p,q}};
 const cov=new Float32Array(FW*SS*FH*SS),cos=new Float32Array(FW*SS*FH*SS);
 const cap=(buf,p0,p1,r,w)=>{const x0=Math.max(0,Math.floor((Math.min(p0[0],p1[0])-r)*SS)),x1=Math.min(FW*SS-1,Math.ceil((Math.max(p0[0],p1[0])+r)*SS)),y0=Math.max(0,Math.floor((Math.min(p0[1],p1[1])-r)*SS)),y1=Math.min(FH*SS-1,Math.ceil((Math.max(p0[1],p1[1])+r)*SS));const dx=p1[0]-p0[0],dy=p1[1]-p0[1],l=dx*dx+dy*dy+1e-9;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=(x+.5)/SS,py=(y+.5)/SS;let k=((px-p0[0])*dx+(py-p0[1])*dy)/l;k=k<0?0:k>1?1:k;const ex=px-p0[0]-k*dx,ey=py-p0[1]-k*dy;if(ex*ex+ey*ey<r*r)buf[y*FW*SS+x]+=w}};
 const frame=t=>{cov.fill(0);cos.fill(0);let any=false;const N=12;if(t!=null)for(let i=0;i<N;i++){const s=state(t+o.exp*i/N);if(!s)continue;any=true;const h=A.len/2,m=k=>({x:s.p.x+s.q.x*k,y:s.p.y+s.q.y*k,z:Math.max(.004,s.p.z+s.q.z*k+h*Math.abs(s.q.z))});const a=m(-h),b=m(h);const sz=sc.f*FW/(sc.cam.z-s.p.z);
    if(a.z<sc.cam.z-.15&&b.z<sc.cam.z-.15)cap(cov,sc.proj(a),sc.proj(b),A.d/2*sz,1/N);
    if(a.z<sc.pr.z-.2&&b.z<sc.pr.z-.2){const k=sc.pr.z/(sc.pr.z-s.p.z);cap(cos,sc.proj(sc.shad(a)),sc.proj(sc.shad(b)),A.d/2*k*sc.f*FW/sc.cam.z,1/N)}}
  const out=new Uint8ClampedArray(FW*FH*4);for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){let cv=0,cs=0;if(any)for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){const q=(y*SS+j)*FW*SS+x*SS+i;cv+=Math.min(1,cov[q]);cs+=Math.min(1,cos[q])}cv/=16;cs/=16;const b=(y*FW+x)*3,p=b/3*4;for(let k=0;k<3;k++){let val=base[b+k]*(1-.85*cs);val=val*(1-cv)+A.col[k]*.8*cv;out[p+k]=val+G()*o.noise}out[p+3]=255}return out};
 T+=1e4;const rig=new ctx.CameraRig({});rig.corners=c;rig.sensitivity=o.sens||5;rig.stream={};rig.locked=true;rig.video.videoWidth=1280;rig.video.videoHeight=720;rig.showMarker=()=>{};
 let res=null;rig.opts.onShot=(x,y,src)=>{res={x:(x-.5)*WW,y:(.5-y)*HH,src};return true};rig.arm();
 for(let i=0;i<14;i++){T+=1000/o.fps;CUR=frame(null);rig.loop()}
 if(!rig.armed)return{noarm:1};const rej={};
 
 if(o.alt){ // impact = first moment the changed area is most compact (dart furthest from camera, dart meets its own shadow)
  let bg=new Float32Array(FW*FH*3);for(let i=0;i<8;i++){const f=frame(null);for(let p=0;p<FW*FH;p++)for(let k=0;k<3;k++)bg[p*3+k]+=f[p*4+k]/8}
  const m=rig.masks?null:0;const x0=c[0].x*FW,x1=c[1].x*FW,y0=c[0].y*FH,y1=c[3].y*FH;const seq=[];let first=null;const win=Math.round(.15*o.fps);
  for(let i=Math.floor(-.3*o.fps);i<o.fps*1.1;i++){const f=frame(i/o.fps-t0);let mnx=1e9,mny=1e9,mxx=-1,mxy=-1,n=0,sx=0,sy=0;const on=new Uint8Array(FW*FH);
   for(let y=Math.ceil(y0)+1;y<y1-1;y++)for(let x=Math.ceil(x0)+1;x<x1-1;x++){const p=y*FW+x;const d=Math.max(Math.abs(f[p*4]-bg[p*3]),Math.abs(f[p*4+1]-bg[p*3+1]),Math.abs(f[p*4+2]-bg[p*3+2]));if(d>22)on[p]=1}
   for(let y=Math.ceil(y0)+1;y<y1-1;y++)for(let x=Math.ceil(x0)+1;x<x1-1;x++){const p=y*FW+x;if(on[p]&&(on[p-1]+on[p+1]+on[p-FW]+on[p+FW])>=1){n++;sx+=x;sy+=y;if(x<mnx)mnx=x;if(x>mxx)mxx=x;if(y<mny)mny=y;if(y>mxy)mxy=y}}
   const edge=mnx<=x0+3||mxx>=x1-3||mny<=y0+3||mxy>=y1-3;if(n>=3){if(first==null)first=i;if(!edge)seq.push({i,ext:Math.hypot(mxx-mnx+1,mxy-mny+1),x:sx/n,y:sy/n})}
   if(first!=null&&i-first>=win)break}
  if(!seq.length)return{miss:1,rej:'not visible'};let b=seq[0];for(const q of seq)if(q.ext<b.ext)b=q;
  const X=((b.x+.5)/FW-c[0].x)/(c[1].x-c[0].x),Y=((b.y+.5)/FH-c[0].y)/(c[3].y-c[0].y);return{err:Math.hypot((X-.5)*WW-hit.x,(.5-Y)*HH-hit.y)}}
 const frames=[];for(let i=Math.floor(-.25*o.fps);i<o.fps*1.1&&!res;i++){T+=1000/o.fps;CUR=frame(i/o.fps-t0);rig.lastReject='';rig.loop();if(rig.lastReject)rej[rig.lastReject]=1}
 return res?{err:Math.hypot(res.x-hit.x,res.y-hit.y),dy:res.y-hit.y,src:res.src}:{miss:1,rej:Object.keys(rej).join('|')||'never seen as dart-like'}}
module.exports={shot,seedSet:n=>seed=n};
if(require.main===module){const N=+process.argv[2]||150;const base=[['Elite 60fps',{ammo:'elite',fps:60,exp:1/120}],['Elite 30fps',{ammo:'elite',fps:30,exp:1/60}],['Mega 60fps',{ammo:'mega',fps:60,exp:1/120}],['Mega 30fps',{ammo:'mega',fps:30,exp:1/60}],['Sticky Elite 60fps',{ammo:'elite',fps:60,exp:1/120,stick:1}],['Sticky Mega 60fps',{ammo:'mega',fps:60,exp:1/120,stick:1}]];
 const cases=process.env.ALT?base.map(([n,o])=>['NEW '+n+' '+FW,{...o,alt:1}]):base;
 for(const [n,o] of cases){seed=7;const r=[];for(let i=0;i<N;i++)r.push(shot({camD:2.6,shootD:3,rest:[.1,.3],noise:3,...o}));const h=r.filter(x=>x.err!=null),e=h.map(x=>x.err*100).sort((a,b)=>a-b);const why={};r.filter(x=>x.miss).forEach(x=>why[x.rej]=(why[x.rej]||0)+1);
  console.log(n.padEnd(30),'registered',(100*h.length/N).toFixed(0)+'%','within 21cm (big target)',(100*e.filter(x=>x<21).length/N).toFixed(0)+'%','median err',e.length?e[e.length>>1].toFixed(0)+'cm':'-','noarm',r.filter(x=>x.noarm).length,JSON.stringify(why))}}
