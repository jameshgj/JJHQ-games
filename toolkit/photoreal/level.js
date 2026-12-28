// Level builder: turns a hand-authored burrow layout into signed-distance textures.
// World units: 480 x 1040 (phone portrait). Mask is built at S x resolution.
(function(){
const W=480,H=1040,S=2;

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// --- small value-noise for organic edges -----------------------------------
function makeNoise(seed){
  const r=mulberry32(seed),N=256,t=new Float32Array(N*N);
  for(let i=0;i<N*N;i++)t[i]=r();
  const at=(x,y)=>t[((y&255)<<8)|(x&255)];
  return function(x,y){
    const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;
    fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
    const a=at(xi,yi),b=at(xi+1,yi),c=at(xi,yi+1),d=at(xi+1,yi+1);
    return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy;
  };
}
function fbm(n,x,y,o){let s=0,a=0.5,f=1,m=0;for(let i=0;i<o;i++){s+=a*n(x*f,y*f);m+=a;a*=0.5;f*=2.03}return s/m}

function seg(px,py,ax,ay,bx,by){
  const vx=bx-ax,vy=by-ay,wx=px-ax,wy=py-ay;
  let t=(wx*vx+wy*vy)/(vx*vx+vy*vy);t=t<0?0:t>1?1:t;
  const dx=wx-vx*t,dy=wy-vy*t;return [Math.sqrt(dx*dx+dy*dy),t];
}

// --- exact euclidean distance transform (Felzenszwalb) ----------------------
function edt(bin,w,h){
  const INF=1e20,g=new Float64Array(w*h),n=Math.max(w,h);
  const f=new Float64Array(n),d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1);
  for(let i=0;i<w*h;i++)g[i]=bin[i]?0:INF;
  function run(len){
    let k=0;v[0]=0;z[0]=-INF;z[1]=INF;
    for(let q=1;q<len;q++){
      let s;
      do{const p=v[k];s=((f[q]+q*q)-(f[p]+p*p))/(2*q-2*p);}while(s<=z[k]&&--k>=0);
      k++;v[k]=q;z[k]=s;z[k+1]=INF;
    }
    k=0;
    for(let q=0;q<len;q++){while(z[k+1]<q)k++;const p=v[k];d[q]=(q-p)*(q-p)+f[p];}
  }
  for(let x=0;x<w;x++){for(let y=0;y<h;y++)f[y]=g[y*w+x];run(h);for(let y=0;y<h;y++)g[y*w+x]=d[y];}
  for(let y=0;y<h;y++){for(let x=0;x<w;x++)f[x]=g[y*w+x];run(w);for(let x=0;x<w;x++)g[y*w+x]=d[x];}
  return g;
}
function signedDist(solid,w,h){ // + in air, - in solid, in mask texels
  const inv=new Uint8Array(w*h);for(let i=0;i<w*h;i++)inv[i]=solid[i]?0:1;
  const dOut=edt(solid,w,h),dIn=edt(inv,w,h),o=new Float32Array(w*h);
  for(let i=0;i<w*h;i++)o[i]=solid[i]?-(Math.sqrt(dIn[i])-0.5):(Math.sqrt(dOut[i])-0.5);
  // light 3x3 binomial blur to round off pixel stairs
  const b=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const xm=x>0?x-1:x,xp=x<w-1?x+1:x,ym=y>0?y-1:y,yp=y<h-1?y+1:y;
    b[y*w+x]=(o[ym*w+xm]+2*o[ym*w+x]+o[ym*w+xp]+2*o[y*w+xm]+4*o[y*w+x]+2*o[y*w+xp]+o[yp*w+xm]+2*o[yp*w+x]+o[yp*w+xp])/16;
  }
  return b;
}

// --- the layout ---------------------------------------------------------------
// Ground line (shared with the shader: keep the formula identical there).
function surface(x){
  return 168+5*Math.sin(x*0.013+0.5)+3*Math.sin(x*0.041+2.0)-17*Math.exp(-Math.pow((x-96)/40,2));
}

const LAYOUT={
  // air pockets: polylines with radius
  caves:[
    {pts:[[96,150],[96,262]],r:19,rough:0.35},                 // entrance drop
    {pts:[[58,268],[200,280],[332,270]],r:27,rough:1},          // gallery A
    {pts:[[132,476],[300,490],[432,472]],r:28,rough:1},         // gallery B
    {pts:[[140,486],[118,580],[134,720],[120,800]],r:25,rough:0.8}, // long drop C
    {pts:[[92,818],[240,826],[414,812]],r:35,rough:1},          // chamber D
  ],
  basins:[{c:[258,866],r:[66,34]}],                             // pool under D
  water:{x0:186,x1:330,y:858},
  // undiggable stone
  rocks:[
    {c:[98,338],r:[74,19],rot:0.05},     // slab under left of A
    {c:[420,276],r:[52,46],rot:0.3},     // boulder closing A
    {c:[352,392],r:[26,20],rot:-0.4},
    {c:[52,628],r:[30,24],rot:0.5},
    {c:[388,650],r:[38,27],rot:-0.2},
    {c:[300,590],r:[15,12],rot:0.9},
    {c:[236,362],r:[13,10],rot:0.2},
    {c:[448,878],r:[30,22],rot:0.1},
  ],
  bedrockY:948,
  // already-dug shafts in the mock-up moment
  dug:[
    {x:262,y0:292,y1:470,hw:12.5},       // finished dig A -> B
    {x:328,y0:286,y1:330,hw:12.5},       // dig in progress
  ],
  // builder's steps over the pool (run 10, rise 4)
  stairs:{x:196,y:852,n:12,run:10,rise:3,len:14,th:4.2},
  entrance:[96,150],
  exit:[412,846],
};

function build(){
  const w=W*S,h=H*S,n=makeNoise(7),n2=makeNoise(91);
  const solid=new Uint8Array(w*h),rock=new Uint8Array(w*h),wood=new Uint8Array(w*h),fresh=new Uint8Array(w*h);
  const open=new Uint8Array(w*h);
  const L=LAYOUT;
  for(let j=0;j<h;j++){
    const y=(j+0.5)/S;
    for(let i=0;i<w;i++){
      const x=(i+0.5)/S,k=j*w+i;
      const sy=surface(x)+(fbm(n,x*0.09,3.1,2)-0.5)*5;
      const ground=y>sy;
      open[k]=Math.max(0,Math.min(255,Math.round(255*(0.5+(sy-y)/10))));
      // organic wall wobble
      const wob=(fbm(n,x*0.022,y*0.022,3)-0.5)*20+(fbm(n2,x*0.09,y*0.09,2)-0.5)*7;
      let air=false;
      for(const c of L.caves){
        let dm=1e9;
        for(let s=0;s<c.pts.length-1;s++){
          const a=c.pts[s],b=c.pts[s+1],r=seg(x,y,a[0],a[1],b[0],b[1]);
          if(r[0]<dm)dm=r[0];
        }
        if(dm-c.r+wob*c.rough<0){air=true;break;}
      }
      for(const b of L.basins){
        const dx=(x-b.c[0])/b.r[0],dy=(y-b.c[1])/b.r[1];
        if(dx*dx+dy*dy+wob*0.012<1)air=true;
      }
      let isRock=false;
      for(const r of L.rocks){
        const c=Math.cos(r.rot),s=Math.sin(r.rot),dx=x-r.c[0],dy=y-r.c[1];
        const u=(dx*c+dy*s)/r.r[0],v=(-dx*s+dy*c)/r.r[1];
        // superellipse for chunky boulders + wobble
        const d=Math.pow(Math.abs(u),2.6)+Math.pow(Math.abs(v),2.6)+(fbm(n2,x*0.05+r.c[0],y*0.05,2)-0.5)*0.55;
        if(d<1){isRock=true;break;}
      }
      const bed=y>L.bedrockY+(fbm(n,x*0.03,9.7,3)-0.5)*26;
      if(bed)isRock=true;
      let dugHere=false;
      for(const d of L.dug){
        const hw=d.hw+(fbm(n2,d.x*0.3,y*0.16,2)-0.5)*3.2;
        if(Math.abs(x-d.x)<hw&&y>d.y0-4&&y<d.y1+Math.sqrt(Math.max(0,hw*hw-(x-d.x)*(x-d.x)))*0.55)dugHere=true;
      }
      let sol=ground&&(!air||isRock);
      if(dugHere&&!isRock){if(sol)fresh[k]=255;sol=false;}
      solid[k]=sol?1:0;
      rock[k]=(isRock&&ground)?1:0;
    }
  }
  // freshly dug: mark a rim around the dug shafts so walls read as new earth
  for(const d of L.dug){
    for(let j=Math.floor((d.y0-8)*S);j<(d.y1+14)*S;j++)for(let i=Math.floor((d.x-d.hw-9)*S);i<(d.x+d.hw+9)*S;i++){
      if(i>=0&&i<w&&j>=0&&j<h)fresh[j*w+i]=255;
    }
  }
  // builder's steps
  const st=L.stairs;
  for(let q=0;q<st.n;q++){
    const x0=st.x+q*st.run,y1=st.y-q*st.rise,y0=y1-st.th;
    for(let j=Math.floor(y0*S);j<y1*S;j++)for(let i=Math.floor(x0*S);i<(x0+st.len)*S;i++){
      if(i>=0&&i<w&&j>=0&&j<h){solid[j*w+i]=1;wood[j*w+i]=255;rock[j*w+i]=0;}
    }
  }
  const sd=signedDist(solid,w,h);
  const rsd=signedDist(rock,w,h);
  // soft masks
  function soften(m){
    const o=new Uint8Array(w*h);
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const k=y*w+x;o[k]=(m[k-w-1]+2*m[k-w]+m[k-w+1]+2*m[k-1]+4*m[k]+2*m[k+1]+m[k+w-1]+2*m[k+w]+m[k+w+1])>>4;
    }
    return o;
  }
  const woodS=soften(wood),freshS=soften(soften(soften(fresh)));
  const t0=new Uint8Array(w*h*4),t1=new Uint8Array(w*h*4);
  const enc=(v,range)=>Math.max(0,Math.min(255,Math.round(255*(0.5+v/(2*range)))));
  for(let i=0;i<w*h;i++){
    const d=sd[i]/S,r=rsd[i]/S;
    t0[i*4]=enc(d,16);t0[i*4+1]=enc(d,128);t0[i*4+2]=open[i];t0[i*4+3]=freshS[i];
    t1[i*4]=enc(r,16);t1[i*4+1]=woodS[i];t1[i*4+2]=0;t1[i*4+3]=255;
  }
  function isSolid(x,y){const i=Math.floor(x*S),j=Math.floor(y*S);if(i<0||i>=w)return true;if(j<0)return false;if(j>=h)return true;return solid[j*w+i]===1;}
  function floorBelow(x,y){let yy=y;for(let q=0;q<2000&&!isSolid(x,yy);q++)yy+=0.5;return yy;}
  return {w,h,t0,t1,isSolid,floorBelow,layout:L,W,H};
}

window.LevelKit={build,surface,W,H,LAYOUT};
})();
