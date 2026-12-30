// The Moon canyon's rock: is what is drawn what you hit?  And can both narrow gaps be flown?
// CANYON=deep tests the deep canyon (#canyon=deep) instead of the one in the build: there every piece counts, the walls' great rock too.
// usage: node peregrine/tests/rock_test.mjs      (PAGE=<index.html> to test another copy; exit code 1 on failure)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:600000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
const DEEP=process.env.CANYON==='deep';await p.goto('file://'+PAGE+(DEEP?'#canyon=deep':''));await p.waitForFunction('window.__ready===true',{timeout:120000});
let ok=true;const say=(n,pass,x)=>{console.log((pass?'PASS ':'FAIL ')+n+' '+JSON.stringify(x));if(!pass)ok=false;};
// 1. every block that belongs to the level (the great rock that only dresses the walls is never hit: rock_same_test.mjs watches where that stands): its drawn corners against the shape the ship's points are tested on (floorH), both ways
const D=await p.evaluate(()=>{ __fly(0);const T=__terrain,L=T.ROCKS.list,E=__engine;T.floorH(0,10);let out=0,outAt=null,over=0,overAt=null,small=0,solid=0,pts=0,meshPts=0,tris=0;const kinds={};let wall=0;
  const near=(p,a,b,c)=>{const s=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]],d=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2],ab=s(b,a),ac=s(c,a),ap=s(p,a),d1=d(ab,ap),d2=d(ac,ap),L=(q,e,t)=>[q[0]+e[0]*t,q[1]+e[1]*t,q[2]+e[2]*t],D=q=>Math.hypot(...s(p,q));      // distance from a point to a triangle
    if(d1<=0&&d2<=0)return D(a);const bp=s(p,b),d3=d(ab,bp),d4=d(ac,bp);if(d3>=0&&d4<=d3)return D(b);const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return D(L(a,ab,d1/(d1-d3)));const cp=s(p,c),d5=d(ab,cp),d6=d(ac,cp);if(d6>=0&&d5<=d6)return D(c);
    const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return D(L(a,ac,d2/(d2-d6)));const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0)return D(L(b,s(c,b),(d4-d3)/((d4-d3)+(d5-d6))));const k=1/(va+vb+vc);return D(L(L(a,ab,vb*k),ac,vc*k));};
  for(const o of L){ if(o.wall){wall++;continue;}const M=E.mesh[o.kit],m=o.m,V=M.V,q=M.r/32767,P=[],used=new Set(M.I);
    for(let i=0;i<V.length/8;i++){const x=V[i*8]*q,y=V[i*8+1]*q,z=V[i*8+2]*q;P.push([m[0]*x+m[3]*y+m[6]*z+o.x,m[1]*x+m[4]*y+m[7]*z+o.s,m[2]*x+m[5]*y+m[8]*z+o.z]);}
    if(o.Z)solid++;else small++;kinds[o.kit]=(kinds[o.kit]||0)+1;
    for(const i of used){ const v=P[i];if(v[2]<=T.floorH(v[0],v[1])+.05)continue;meshPts++;let d=9;                                                     // how far a drawn corner stands out of the shape you hit
      for(let a=-1.5;a<=1.5;a+=.25)for(let c=-1.5;c<=1.5;c+=.25){const h=Math.hypot(a,c);if(h<d)d=Math.min(d,Math.hypot(h,Math.max(0,v[2]-T.floorH(v[0]+a,v[1]+c))));}
      if(d>out){out=d;outAt=[o.kit,Math.round(o.s),+o.size.toFixed(1)];} }
    if(!o.Z)continue;const tr=[];for(let k=0;k<M.I.length;k+=3)tr.push([P[M.I[k]],P[M.I[k+1]],P[M.I[k+2]]]);
    const n=o.size>30?28:o.size>9?40:14,dx=(o.x1-o.x0)/n,ds=(o.s1-o.s0)/n;                                                                                            // and how far the shape you hit stands out of the drawn block
    for(let a=.5;a<n;a++)for(let c=.5;c<n;c++){ const x=o.x0+a*dx,s=o.s0+c*ds,h=T.blockTop(x,s,false);if(h<0)continue;const g=T.groundAt(x,s);if(h<g+.2)continue;
      const u=(x-o.x0)/o.d,v=(s-o.s0)/o.d,i=u|0,j=v|0,k=j*o.w+i,fu=u-i,fv=v-j,own=(o.Z[k]*(1-fu)+o.Z[k+1]*fu)*(1-fv)+(o.Z[k+o.w]*(1-fu)+o.Z[k+o.w+1]*fu)*fv;if(own<g+.2||own+o.rel-T.relief(x,s)<h-.02)continue;pts++;
      const z=own+o.rel,p=[x,s,z];let d=9;for(const t of tr){ if(Math.min(t[0][0],t[1][0],t[2][0])-x>d||x-Math.max(t[0][0],t[1][0],t[2][0])>d||Math.min(t[0][1],t[1][1],t[2][1])-s>d||s-Math.max(t[0][1],t[1][1],t[2][1])>d)continue;const e=near(p,t[0],t[1],t[2]);if(e<d)d=e;if(d<.05)break; }
      if(d>over){over=d;overAt=[o.kit,Math.round(o.s),+o.size.toFixed(1)];} } }
  return {blocks:L.length,solid,tooSmallToHit:small,onlyOnTheWallsNeverHit:wall,kinds,drawnCornersTested:meshPts,shapePointsTested:pts,drawnOutsideHit:+out.toFixed(2),outAt,hitOutsideDrawn:+over.toFixed(2),overAt};});
say('drawn against hit, metres: every block',D.drawnOutsideHit<=1&&D.hitOutsideDrawn<=1.5&&(!DEEP||D.onlyOnTheWallsNeverHit===0),D);
// 1b. the deep canyon: air under a leaning face counts as rock, because the shape that is hit is a map of heights.  How far would a point just off such a face have to move sideways to be free?
if(DEEP){ const U=await p.evaluate(()=>{const T=__terrain,E=__engine,top=T.DEEP.ceil+14,v=[];let n=0;for(const o of T.ROCKS.list){ if(!o.Z||o.z0>top)continue;const M=E.mesh[o.kit],m=o.m,q=M.r/32767;for(let k=0;k<M.I.length;k+=3){const P=[0,1,2].map(a=>{const i=M.I[k+a]*8,x=M.V[i]*q,y=M.V[i+1]*q,z=M.V[i+2]*q;return [m[0]*x+m[3]*y+m[6]*z+o.x,m[1]*x+m[4]*y+m[7]*z+o.s,m[2]*x+m[5]*y+m[8]*z+o.z];});
        const a=P[1].map((c,i)=>c-P[0][i]),b=P[2].map((c,i)=>c-P[0][i]),N=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],L=Math.hypot(...N);if(L<1||N[2]/L>-.02)continue;const c=[0,1,2].map(i=>(P[0][i]+P[1][i]+P[2][i])/3+N[i]/L*.1);if(c[2]>top||T.floorH(c[0],c[1])<=c[2])continue;
        let own=0;for(const w of T.ROCKS.near.get(Math.floor(c[1]/16))||[]){if(w===o||c[0]<=w.x0||c[0]>=w.x1||c[1]<=w.s0||c[1]>=w.s1)continue;const i=Math.round((c[0]-w.x0)/w.d),j=Math.round((c[1]-w.s0)/w.d);if(w.Z[j*w.w+i]+w.rel>c[2]+.5){own=1;break;}}if(own||T.groundAt(c[0],c[1])+T.relief(c[0],c[1])>c[2])continue;                // inside another piece or in the ground: nobody can be there
        n++;let d=0;const h=Math.hypot(N[0],N[1])||1;while(d<9&&T.floorH(c[0]+N[0]/h*d,c[1]+N[1]/h*d)>c[2])d+=.1;v.push([+d.toFixed(1),o.kit,Math.round(o.size),Math.round(c[1]),Math.round(c[2])]);} }
    v.sort((a,b)=>b[0]-a[0]);return {facesThatOverhang:n,most:v[0]?v[0][0]:0,overOneAndAHalf:v.filter(q=>q[0]>1.5).length,worst:v.slice(0,6)};});say('no more than about 1.5 m of air counts as rock under a leaning face, up to the ceiling',U.most<=1.6,U); }
// 2. the two gaps: how wide, how high, and flown
const W=await p.evaluate(()=>__terrain.GATES.map(g=>{const T=__terrain;let lo=99,hi=0,top=99;for(let s=g.s-10;s<=g.s+10;s+=1)for(let z=3;z<=18;z+=1.5){const f=T.groundAt(g.x,s)+T.relief(g.x,s)+z;let a=0,b=0;while(a<20&&T.floorH(g.x-a,s)<f)a+=.05;while(b<20&&T.floorH(g.x+b,s)<f)b+=.05;lo=Math.min(lo,a+b);hi=Math.max(hi,a+b);}
  for(const q of [-1,1]){let m=0;for(let x=5;x<20;x++)m=Math.max(m,T.floorH(g.x+q*x,g.s)-T.floorH(g.x,g.s));top=Math.min(top,m);}return {at:g.s,narrowest:+lo.toFixed(1),widest:+hi.toFixed(1),lowerSide:+top.toFixed(1)};}));
say('gaps 9 to 11 m wide up to 18 m, and at least 18 m high',W.every(w=>w.narrowest>=8.6&&w.widest<=11.4&&w.lowerSide>=18),W);
const fly=(sec,src)=>p.evaluate((sec,src)=>{const G=__game,h=G.hero,T=__terrain,f=new Function('G','h','s',src);__fly(sec);G.auto=false;G.edge=0;let min=9;for(let i=0;i<300&&h.alive;i++){f(G,h,T.TS());__simSkip(1/60);const s=T.TS();if(h.alive&&T.GATES.some(g=>Math.abs(s-g.s)<20))for(const q of __ship.points())for(let a=0;a<min;a+=.1)if(T.floorH(q[1]-a,s+q[2])>q[3]||T.floorH(q[1]+a,s+q[2])>q[3])min=a;}      // clearance: metres sideways from the nearest point of the ship to rock, while in the gap
    return {alive:h.alive,parts:{...G.parts},hull:G.hull,clearance:+min.toFixed(2),score:G.score,why:G.why};},sec,src);
for(const [i,t] of [[0,11.2],[1,32.8]]){ const g=`const g=__terrain.GATES[${i}];`,on=await fly(t,g+`h.tx=g.x;if(Math.abs(h.roll)<50)h.ta=18;G.edge=s>g.s-90&&s<g.s+20?g.side:0;`),flat=await fly(t,g+'h.tx=g.x;h.ta=14;');
  say('gap '+(i+1)+' on edge: through, untouched',on.alive&&on.hull===4&&on.parts.L+on.parts.R===0&&on.score>=1000&&on.clearance>.3,on);say('gap '+(i+1)+' wings level: refused',!flat.alive,{why:flat.why}); }
// 3. the level end to end on the autopilot
const A=await p.evaluate(()=>{const G=__game,h=G.hero,T=__terrain;__fly(0);let min=9;const hurt=[];let was='';for(let i=0;i<4800&&G.mode==='play';i++){__simSkip(1/60);const s=T.TS();if(h.alive)for(const q of __ship.points())min=Math.min(min,q[3]-T.floorH(q[1],s+q[2]));const st=Object.values(G.parts).join('')+G.hull;if(st!==was){hurt.push([Math.round(s),st,G.dmg&&G.dmg.why]);was=st;}}return {mode:G.mode,alive:h.alive,t:+G.t.toFixed(1),clearance:+min.toFixed(2),score:G.score,hurt};});
say('autopilot flies the whole level',A.mode==='end'&&A.alive&&A.clearance>-.1,A);
const B=await p.evaluate(()=>{const T=__terrain,L=T.ROCKS.list,n=L.length;__fly(7);__game.auto=false;const k=T.STACKS[1],y=k[0]-T.TS();const h0=T.trkH(k[7],k[0]);for(let i=0;i<400&&!k[5];i++){__game.t+=.31;T.rockHit(k[7],y,1,10);}return {broken:k[5],before:+h0.toFixed(1),after:+T.trkH(k[7],k[0]).toFixed(1),blocks:[n,T.ROCKS.list.length]};});
say('a group shot to pieces comes down, drawn and hit',B.broken===1&&B.after<B.before*.45,B);
const K=await p.evaluate(async()=>{const T=__terrain,E=__engine,o=[];__fly(0);for(const t of [2,14,21,42,55]){__fly(t);await __simFrame({w:390,h:844,dt:1/60,sub:1,scale:.3});o.push({t,level:T.ROCKS.list.length,engine:E.rocks.list.length,drawn:E.rocks.n});}return o;});
say('drawing leaves the level its rock: every block is still there, and some are drawn at every moment',K.every(q=>q.engine===q.level&&q.drawn>50),K);
say('no page errors',errs.length===0,errs.slice(0,4));
await b.close();process.exit(ok?0:1);
