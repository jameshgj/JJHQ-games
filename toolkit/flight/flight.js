// Flight renderer: a tilted-perspective low pass over baked ground tiles, with path-traced sprites.
// Same harness contract as ../photoreal/main.js: window.__ready, window.__render(job) -> data URL.
// Ground = tileable (slope, slope, sun-shadow) + (albedo, height, rock) tiles from blend/ground_tile.py,
// reused at several scales (cratering is close to self-similar), lit with a lunar photometric law.
// World: X right, Y forward, Z up, metres. Everything is drawn camera-relative.
(function(){
const cv=document.getElementById('c');
const gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false,alpha:false});
gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');
const ANISO=gl.getExtension('EXT_texture_filter_anisotropic');
const log=(...a)=>console.log(...a);
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const info=gl.getShaderInfoLog(s);const lines=src.split('\n');
    const m=[...info.matchAll(/0:(\d+)/g)].slice(0,6).map(x=>+x[1]);
    throw new Error('SHADER: '+info+'\n'+m.map(n=>n+': '+lines[n-1]).join('\n'));}
  return s;}
function prog(vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
  gl.bindAttribLocation(p,0,'aPos');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('LINK: '+gl.getProgramInfoLog(p));
  const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}
  p.u=u;return p;}
const D2R=Math.PI/180;

// ---------------------------------------------------------------- shaders
const GROUND_VS=`#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 aPos;
uniform mat4 uVP; uniform float uCamH,uAzHalf,uDNear,uDFar,uInvTwoR;
uniform sampler2D uTB0,uTB1;
uniform vec2 uLt,uLp; uniform vec2 uOff[5]; uniform float uInvT[5]; uniform float uHA[5]; uniform float uHB[5];
uniform vec2 uFarOff; uniform float uFarAmp,uFarInvT;
out vec2 vRel; out float vD; out vec2 vFarSl; out float vH; out float vFar;
float farH(vec2 rel){ float d=length(rel);
  float hv=textureLod(uTB1,rel*uFarInvT+uFarOff,4.2).g;
  float m=smoothstep(.40,.80,hv); m=m*m*(3.-2.*m);
  return uFarAmp*m*smoothstep(9000.,26000.,d); }
void main(){
  float th=(aPos.x*2.-1.)*uAzHalf;
  float d=uDNear*pow(uDFar/uDNear,aPos.y);
  vec2 rel=d*vec2(sin(th),cos(th));
  vec2 base=vec2(dot(rel,uLt),dot(rel,uLp));
  float sp=d*.020;                                   // ring spacing, for band-limiting the displacement
  float h=0.;
  for(int i=2;i<5;i++){
    vec2 uv=base*uInvT[i]+uOff[i];
    float lod=log2(max(sp*uInvT[i]*1024.,1.));
    float hv=(i==3)?textureLod(uTB1,uv,lod).g:textureLod(uTB0,uv,lod).g;
    h+=hv*uHA[i]+uHB[i];
  }
  float fh=farH(rel); const float E=700.;
  vFarSl=vec2(farH(rel+vec2(E,0.))-farH(rel-vec2(E,0.)),farH(rel+vec2(0.,E))-farH(rel-vec2(0.,E)))/(2.*E);
  h+=fh; vH=h; vFar=fh/max(uFarAmp,1.);
  float z=-uCamH-d*d*uInvTwoR+h;
  vRel=rel; vD=d;
  gl_Position=uVP*vec4(rel,z,1.);
}`;
const GROUND_FS=`#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vRel; in float vD; in vec2 vFarSl; in float vH; in float vFar;
uniform sampler2D uTA0,uTA1,uTB0,uTB1,uShTex;
uniform vec2 uLt,uLp; uniform vec2 uOff[5]; uniform float uInvT[5]; uniform float uSAmp[5]; uniform float uShOn[5]; uniform float uAlbW[5];
uniform vec3 uSunTex,uGround; uniform float uCamH,uAmb,uSMax;
uniform vec4 uShA[12]; uniform vec4 uShB[12]; uniform int uShN;
uniform vec4 uScar[8]; uniform int uScarN;
out vec4 fragColor;
float dec(float e){ float q=e*2.-1.; return sign(q)*q*q*uSMax; }
void main(){
  vec2 base=vec2(dot(vRel,uLt),dot(vRel,uLp));
  vec2 sl=vec2(0.); float sh=1.,alb=1.,rock=0.;
  for(int i=0;i<5;i++){
    vec2 uv=base*uInvT[i]+uOff[i];
    vec4 a,b; if(i==1||i==3){a=texture(uTA1,uv);b=texture(uTB1,uv);}else{a=texture(uTA0,uv);b=texture(uTB0,uv);}
    sl+=vec2(dec(a.r),dec(a.g))*uSAmp[i];
    sh=min(sh,mix(1.,a.b,uShOn[i]));
    alb*=1.+(b.r-.5)*uAlbW[i];
  }
  sl+=vec2(dot(vFarSl,uLt),dot(vFarSl,uLp));
  alb*=1.+.55*smoothstep(.0,.25,vFar);
  // fresh impact scars: a small dark-floored pit with a bright thrown-out apron (the ground reacts)
  for(int i=0;i<uScarN;i++){ vec2 q=(vRel-uScar[i].xy)/uScar[i].z; float r=length(q);
    alb*=1.+uScar[i].w*(.55*exp(-max(r-1.,0.)*1.6)*step(.8,r)-.35*smoothstep(1.,.5,r));
    sl+=normalize(vec2(dot(q,uLt),dot(q,uLp))+1e-5)*(.55*smoothstep(.15,.9,r)*smoothstep(1.25,.95,r)-.25*smoothstep(.95,1.1,r)*smoothstep(1.7,1.1,r))*uScar[i].w; }
  vec3 n=normalize(vec3(-sl,1.));
  vec3 V=normalize(vec3(-vRel,uCamH-vH));
  vec3 v=vec3(dot(V.xy,uLt),dot(V.xy,uLp),V.z);
  float mu0=max(dot(n,uSunTex),0.),mu=max(dot(n,v),.03);
  float al=acos(clamp(dot(uSunTex,v),-1.,1.));
  float f=.25+.75*exp(-al/.6)+.35*exp(-al/.06);            // phase curve with the opposition surge
  float I=(.78*2.*mu0/(mu0+mu)+.22*mu0)*f;                   // lunar-Lambert (Lommel-Seeliger weighted)
  // shadows of the craft: blurred more the higher they fly (the sun is a disc, not a point)
  float shd=1.;
  for(int i=0;i<uShN;i++){
    vec2 q=vRel-uShA[i].xy; q=vec2(q.x*uShB[i].x+q.y*uShB[i].y,-q.x*uShB[i].y+q.y*uShB[i].x);
    float s=uShA[i].z,k;
    if(uShB[i].w>.5){ vec2 t=q/(2.*s)+.5; t.y=1.-t.y; k=textureLod(uShTex,t,uShA[i].w).r*step(abs(t.x-.5),.5)*step(abs(t.y-.5),.5); }
    else { float e=length(q/vec2(s,s*uShB[i].z)); k=smoothstep(1.+uShA[i].w,1.-uShA[i].w,e); }
    shd*=1.-k;
  }
  vec3 col=uGround*alb*(I*sh*shd+uAmb);
  fragColor=vec4(col,1.);
}`;
const SKY_FS=`#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec3 uR,uU,uF; uniform vec2 uTan; uniform vec3 uEarth,uSun; uniform float uEarthR,uEarthGain;
out vec4 fragColor;
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n3(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }
void main(){
  vec2 ndc=gl_FragCoord.xy/uRes*2.-1.;
  vec3 d=normalize(uF+ndc.x*uTan.x*uR+ndc.y*uTan.y*uU);
  vec3 col=vec3(0.);
  vec3 ex=normalize(cross(vec3(0.,0.,1.),uEarth)),ey=cross(uEarth,ex);
  vec2 p=vec2(dot(d,ex),dot(d,ey))/sin(uEarthR);
  float r2=dot(p,p);
  if(dot(d,uEarth)>0.&&r2<1.08){
    float nz=sqrt(max(1.-r2,0.));
    vec3 N=normalize(p.x*ex+p.y*ey-nz*uEarth);
    float lit=dot(N,uSun);
    float day=smoothstep(-.06,.22,lit);
    vec3 q=vec3(p.x*.83+nz*.55,p.y,nz*.83-p.x*.55);                 // spin the globe a little
    float land=smoothstep(.56,.62,fbm(q*1.9+vec3(3.1,.7,5.)));
    float lat=abs(q.y);
    vec3 oc=vec3(.007,.026,.085);
    vec3 ld=mix(vec3(.040,.055,.030),vec3(.13,.11,.075),smoothstep(.40,.70,fbm(q*5.+2.)));
    vec3 sfc=mix(oc,ld,land*(1.-smoothstep(.70,.88,lat)));
    sfc=mix(sfc,vec3(.72),smoothstep(.82,.94,lat+.08*fbm(q*6.)));               // polar ice
    float cl=fbm(vec3(q.x*2.6,q.y*6.5,q.z*2.6)+fbm(q*3.6)*1.9);                // weather bands
    float cl2=fbm(q*9.+4.);
    cl=smoothstep(.42,.70,cl)*(.45+.55*smoothstep(.30,.70,cl2));
    sfc=mix(sfc,vec3(.80),cl*.9);
    vec3 e=sfc*max(lit,0.)*1.27;
    e+=vec3(.05,.12,.34)*pow(1.-nz,2.4)*day*1.0;                                // air glow toward the limb
    float lim=smoothstep(1.0,.965,r2);
    col=e*day*lim*uEarthGain+vec3(.05,.12,.32)*day*smoothstep(1.07,1.,r2)*(1.-lim)*.5*uEarthGain;
  }
  fragColor=vec4(col,1.);
}`;
const SPRITE_VS=`#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
uniform mat4 uV,uP; uniform vec3 uC; uniform vec2 uSize; uniform float uRoll; uniform vec4 uUV;
out vec2 vUV;
void main(){
  vec2 q=aPos*.5+.5; vUV=mix(uUV.xy,uUV.zw,vec2(q.x,1.-q.y));
  vec4 c=uV*vec4(uC,1.);
  float cr=cos(uRoll),sr=sin(uRoll);
  vec2 o=vec2(aPos.x*cr-aPos.y*sr,aPos.x*sr+aPos.y*cr)*uSize*.5;
  gl_Position=uP*(c+vec4(o,0.,0.));
}`;
const SPRITE_FS=`#version 300 es
precision highp float;
in vec2 vUV; uniform sampler2D uTex; uniform float uHdr; uniform vec4 uTint; uniform int uKind;
out vec4 fragColor;
void main(){
  if(uKind==0){ vec4 t=texture(uTex,vUV); vec3 lin=uHdr*pow(t.rgb,vec3(2.2)); fragColor=vec4(lin*t.a,t.a)*uTint; }
  else { vec2 p=vUV*2.-1.; float r=length(p);
    float g=exp(-r*r*7.)+.22*exp(-r*r*1.8);
    if(uKind==2){ float a=atan(p.y,p.x); float sp=pow(abs(cos(a*2.)),40.)+.5*pow(abs(cos(a*2.+.785)),60.); g+=sp*exp(-r*3.2)*.9; }   // star flash
    if(uKind==3){ float ring=exp(-pow((r-.72)/.045,2.)); g=g*.35+ring*.55; }                                                          // thin gas shell
    if(uKind==4){ g=smoothstep(1.,.2,r)*(.55+.45*smoothstep(.9,.0,abs(p.x)))*smoothstep(-1.,-.2,p.y); }                              // dust puff (alpha)
    g*=smoothstep(1.,.82,r);
    if(uKind==4) fragColor=vec4(uTint.rgb*g*uTint.a,g*uTint.a); else fragColor=vec4(uTint.rgb*g*uTint.a,0.); }
}`;
const RIBBON_VS=`#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
uniform mat4 uV,uP; uniform vec3 uA,uB; uniform float uW;
out vec2 vQ;
void main(){
  vec3 a=(uV*vec4(uA,1.)).xyz,b=(uV*vec4(uB,1.)).xyz;
  float t=aPos.y*.5+.5; vec3 c=mix(a,b,t);
  vec3 dir=normalize(b-a); vec3 side=normalize(cross(dir,normalize(c)));
  c+=side*aPos.x*uW; vQ=vec2(aPos.x,t);
  gl_Position=uP*vec4(c,1.);
}`;
const RIBBON_FS=`#version 300 es
precision highp float;
in vec2 vQ; uniform vec4 uTint; uniform int uKind; out vec4 fragColor;
void main(){
  float x=vQ.x,t=vQ.y,g;
  if(uKind==0){ g=exp(-x*x*9.)*smoothstep(0.,.75,t)*smoothstep(1.,.93,t); g+=.25*exp(-x*x*2.)*smoothstep(0.,.9,t)*smoothstep(1.,.8,t); }   // tracer: hot head, fading tail
  else { g=exp(-x*x*5.)*pow(1.-t,1.6)*smoothstep(0.,.06,t); }                                                                           // exhaust: brightest at the nozzle
  fragColor=vec4(uTint.rgb*g*uTint.a,0.);
}`;

// ---------------------------------------------------------------- GL resources
const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const tri=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const GX=160,GY=440;
const gridV=gl.createBuffer(),gridI=gl.createBuffer();
{ const v=new Float32Array((GX+1)*(GY+1)*2);let k=0;for(let j=0;j<=GY;j++)for(let i=0;i<=GX;i++){v[k++]=i/GX;v[k++]=j/GY;}
  const ix=new Uint32Array(GX*GY*6);k=0;for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const a=j*(GX+1)+i,b=a+1,c=a+GX+1,d=c+1;ix[k++]=a;ix[k++]=b;ix[k++]=c;ix[k++]=b;ix[k++]=d;ix[k++]=c;}
  gl.bindBuffer(gl.ARRAY_BUFFER,gridV);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gridI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW); }
gl.enableVertexAttribArray(0);
const P={};let postP=null;
function programs(){ if(P.ground)return;
  P.ground=prog(GROUND_VS,GROUND_FS);P.sky=prog(Shaders.VERT,SKY_FS);P.sprite=prog(SPRITE_VS,SPRITE_FS);P.ribbon=prog(RIBBON_VS,RIBBON_FS);postP=prog(Shaders.VERT,Shaders.POST); }
const texCache={};
function loadTex(url,repeat){ if(texCache[url])return texCache[url];
  return texCache[url]=new Promise((res,rej)=>{const im=new Image();im.onload=()=>{
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const w=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
    if(ANISO&&repeat)gl.texParameterf(gl.TEXTURE_2D,ANISO.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(16,gl.getParameter(ANISO.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    t.w=im.width;t.h=im.height;res(t);};im.onerror=()=>rej(new Error('image '+url));im.src=url;});}
function bind(unit,t,loc){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc,unit);}

// ---------------------------------------------------------------- camera maths (column-major)
function camera(o,aspect){
  const pitch=o.pitch*D2R,cp=Math.cos(pitch),sp=Math.sin(pitch);
  const R=[1,0,0],F=[0,cp,sp],U=[0,-sp,cp];
  const V=new Float32Array([R[0],U[0],-F[0],0, R[1],U[1],-F[1],0, R[2],U[2],-F[2],0, 0,0,0,1]);
  const f=1/Math.tan(o.fov*D2R/2),n=2,fa=250000;
  const Pm=new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,(fa+n)/(n-fa),-1, 0,0,2*fa*n/(n-fa),0]);
  const VP=new Float32Array(16);
  for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=Pm[k*4+r]*V[c*4+k];VP[c*4+r]=s;}
  return {V,P:Pm,VP,R,U,F,tan:[Math.tan(o.fov*D2R/2)*aspect,Math.tan(o.fov*D2R/2)]};
}
const fract=x=>x-Math.floor(x);

// ---------------------------------------------------------------- one frame
async function render(o){
  programs();
  const A=o.assets||'';
  const [ta0,tb0,ta1,tb1]=await Promise.all([loadTex(A+o.tiles[0]+'_a.png',true),loadTex(A+o.tiles[0]+'_b.png',true),loadTex(A+o.tiles[1]+'_a.png',true),loadTex(A+o.tiles[1]+'_b.png',true)]);
  const sprites=o.sprites||[];
  const stex=await Promise.all(sprites.map(s=>loadTex(A+s.img,false)));
  const shTex=o.shadowTex?await loadTex(A+o.shadowTex,false):ta0;
  const OW=o.w,OH=o.h,ss=o.ss||1,FW=OW*ss,FH=OH*ss;
  cv.width=OW;cv.height=OH;
  const cam=camera(o.cam,OW/OH);
  const ft=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ft);
  gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(FW,FH)))+1,gl.RGBA16F,FW,FH);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,FW,FH);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('fbo');
  gl.viewport(0,0,FW,FH);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const t0=performance.now();
  // light basis on the ground: +u is the way the light travels
  const az=o.sun.az*D2R,el=o.sun.el*D2R;
  const Lt=[-Math.sin(az),-Math.cos(az)],Lp=[-Lt[1],Lt[0]];
  const sunW=[Math.sin(az)*Math.cos(el),Math.cos(az)*Math.cos(el),Math.sin(el)];
  // ---- sky (Earth) ----
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.useProgram(P.sky);let u=P.sky.u;gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.uniform2f(u.uRes,FW,FH);gl.uniform3fv(u.uR,cam.R);gl.uniform3fv(u.uU,cam.U);gl.uniform3fv(u.uF,cam.F);gl.uniform2fv(u.uTan,cam.tan);
  const E=o.earth||{az:6,el:7,r:1.2,gain:1};const ea=E.az*D2R,ee=E.el*D2R;
  gl.uniform3f(u.uEarth,Math.sin(ea)*Math.cos(ee),Math.cos(ea)*Math.cos(ee),Math.sin(ee));gl.uniform3fv(u.uSun,sunW);
  gl.uniform1f(u.uEarthR,E.r*D2R);gl.uniform1f(u.uEarthGain,E.gain==null?1:E.gain);
  gl.drawArrays(gl.TRIANGLES,0,3);
  // ---- ground ----
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  gl.useProgram(P.ground);u=P.ground.u;
  gl.bindBuffer(gl.ARRAY_BUFFER,gridV);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gridI);
  const G=Object.assign({T:[28,121,530,2300,10100],amp:[1,1,1,.12,.03],shOn:[1,1,1,0,0],albW:[.6,.9,1,.9,.7],color:[.52,.49,.45],gain:.27,amb:.02,farAmp:1500,farOff:[.13,.71],dNear:26,dFar:90000,azHalf:25,R:1737400},o.ground||{});
  const S=o.scroll||[0,0],bs=[S[0]*Lt[0]+S[1]*Lt[1],S[0]*Lp[0]+S[1]*Lp[1]];
  const off=new Float32Array(10),invT=new Float32Array(5),hA=new Float32Array(5),hB=new Float32Array(5);
  for(let i=0;i<5;i++){ off[i*2]=fract(bs[0]/G.T[i]+.37*i);off[i*2+1]=fract(bs[1]/G.T[i]+.61*i);invT[i]=1/G.T[i];
    const m=o.meta[(i===1||i===3)?1:0];hA[i]=G.T[i]*G.amp[i]*(m.hmax-m.hmin);hB[i]=G.T[i]*G.amp[i]*m.hmin; }
  gl.uniformMatrix4fv(u.uVP,false,cam.VP);gl.uniform1f(u.uCamH,o.cam.h);gl.uniform1f(u.uAzHalf,G.azHalf*D2R);gl.uniform1f(u.uDNear,G.dNear);gl.uniform1f(u.uDFar,G.dFar);gl.uniform1f(u.uInvTwoR,1/(2*G.R));
  gl.uniform2fv(u.uLt,Lt);gl.uniform2fv(u.uLp,Lp);gl.uniform2fv(u.uOff,off);gl.uniform1fv(u.uInvT,invT);gl.uniform1fv(u.uHA,hA);gl.uniform1fv(u.uHB,hB);
  gl.uniform1fv(u.uSAmp,new Float32Array(G.amp));gl.uniform1fv(u.uShOn,new Float32Array(G.shOn));gl.uniform1fv(u.uAlbW,new Float32Array(G.albW));
  gl.uniform2f(u.uFarOff,G.farOff[0],G.farOff[1]);gl.uniform1f(u.uFarAmp,G.farAmp);gl.uniform1f(u.uFarInvT,1/52000);
  gl.uniform3f(u.uSunTex,-Math.cos(el),0,Math.sin(el));gl.uniform3f(u.uGround,G.color[0]*G.gain,G.color[1]*G.gain,G.color[2]*G.gain);gl.uniform1f(u.uAmb,G.amb);gl.uniform1f(u.uSMax,o.meta[0].smax||2);
  bind(0,ta0,u.uTA0);bind(1,ta1,u.uTA1);bind(2,tb0,u.uTB0);bind(3,tb1,u.uTB1);bind(4,shTex,u.uShTex);
  const shs=(o.shadows||[]).slice(0,12),sa=new Float32Array(48),sb=new Float32Array(48);
  shs.forEach((s,i)=>{ const k=s.alt/Math.tan(el);                     // where the shadow lands: down-light of the craft
    const x=s.pos[0]+Lt[0]*k,y=s.pos[1]-o.cam.y+Lt[1]*k,pen=s.alt*.0093/Math.sin(el);
    const yaw=(s.yaw||0)*D2R;
    if(s.hero){ const lod=Math.log2(Math.max(pen/(2*s.half)*256,1)); sa.set([x,y,s.half,lod],i*4); sb.set([Math.cos(yaw),Math.sin(yaw),1,1],i*4); }
    else { sa.set([x,y,s.half,Math.min(.9,pen/s.half+.12)],i*4); sb.set([Math.cos(yaw),Math.sin(yaw),s.aspect||1,0],i*4); } });
  gl.uniform4fv(u.uShA,sa);gl.uniform4fv(u.uShB,sb);gl.uniform1i(u.uShN,shs.length);
  const sc=(o.scars||[]).slice(0,8),scv=new Float32Array(32);sc.forEach((s,i)=>scv.set([s.pos[0],s.pos[1]-o.cam.y,s.r,s.k==null?1:s.k],i*4));
  gl.uniform4fv(u.uScar,scv);gl.uniform1i(u.uScarN,sc.length);
  // draw the ground in strips so the software rasteriser never stalls the watchdog
  const rows=GY,step=40;for(let j=0;j<rows;j+=step){gl.drawElements(gl.TRIANGLES,Math.min(step,rows-j)*GX*6,gl.UNSIGNED_INT,j*GX*6*4);gl.finish();await new Promise(r=>setTimeout(r,0));}
  // ---- sprites, far to near ----
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const rel=p=>[p[0],p[1]-o.cam.y,p[2]-o.cam.h];                       // world -> camera-relative
  const items=[];
  sprites.forEach((s,i)=>items.push({k:'s',s,t:stex[i],d:rel(s.pos)[1]}));
  (o.glows||[]).forEach(g=>items.push({k:'g',g,d:rel(g.pos)[1]-(g.bias||0)}));
  (o.ribbons||[]).forEach(r=>items.push({k:'r',r,d:(rel(r.a)[1]+rel(r.b)[1])/2}));
  items.sort((a,b)=>b.d-a.d);
  for(const it of items){
    if(it.k==='r'){ const r=it.r;gl.useProgram(P.ribbon);u=P.ribbon.u;gl.blendFunc(gl.ONE,gl.ONE);
      gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);gl.uniform3fv(u.uA,rel(r.a));gl.uniform3fv(u.uB,rel(r.b));gl.uniform1f(u.uW,r.w);
      gl.uniform4f(u.uTint,r.col[0],r.col[1],r.col[2],r.gain==null?1:r.gain);gl.uniform1i(u.uKind,r.kind||0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);continue; }
    gl.useProgram(P.sprite);u=P.sprite.u;gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);
    if(it.k==='s'){ const s=it.s;gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform3fv(u.uC,rel(s.pos));gl.uniform2f(u.uSize,s.size*(s.flip?-1:1),s.size*(s.aspect||1));gl.uniform1f(u.uRoll,(s.roll||0)*D2R);
      const uv=s.uv||[0,0,1,1];gl.uniform4f(u.uUV,uv[0],uv[1],uv[2],uv[3]);gl.uniform1f(u.uHdr,s.hdr||3);const k=s.gain==null?1:s.gain;gl.uniform4f(u.uTint,k,k,k,1);gl.uniform1i(u.uKind,0);bind(0,it.t,u.uTex);
    } else { const g=it.g;if(g.kind===4)gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);else gl.blendFunc(gl.ONE,gl.ONE);
      gl.uniform3fv(u.uC,rel(g.pos));gl.uniform2f(u.uSize,g.size,g.size*(g.aspect||1));gl.uniform1f(u.uRoll,(g.roll||0)*D2R);gl.uniform4f(u.uUV,0,0,1,1);
      gl.uniform4f(u.uTint,g.col[0],g.col[1],g.col[2],g.gain==null?1:g.gain);gl.uniform1i(u.uKind,g.kind||1); }
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  gl.finish();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);
  log('scene ms',Math.round(performance.now()-t0));
  // ---- post: the shared toolkit grade (bloom from mips, ACES, grain) ----
  gl.bindTexture(gl.TEXTURE_2D,ft);gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,OW,OH);gl.useProgram(postP);u=postP.u;
  gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  bind(0,ft,u.uScene);gl.uniform2f(u.uOut,OW,OH);gl.uniform1f(u.uSS,ss);gl.uniform1f(u.uExposure,o.exposure||1);gl.uniform1f(u.uSeed,o.seed||1);
  const gr=o.grade||[1.0,0,0];gl.uniform3f(u.uGrade,gr[0],gr[1],gr[2]);
  gl.drawArrays(gl.TRIANGLES,0,3);gl.finish();
  gl.deleteFramebuffer(fb);gl.deleteTexture(ft);gl.deleteRenderbuffer(rb);
  if(!o.hud)return cv.toDataURL(o.jpeg?'image/jpeg':'image/png',o.jpeg||undefined);
  if(o.hudScript&&!window.__hud)await new Promise((res,rej)=>{const sc=document.createElement('script');sc.src=o.hudScript;sc.onload=res;sc.onerror=()=>rej(new Error('hud script'));document.head.appendChild(sc);});
  if(document.fonts&&o.hud.font){try{await document.fonts.load('600 20px '+o.hud.font);await document.fonts.load('400 20px '+o.hud.font);}catch(e){}}
  // ---- HUD drawn over a copy (the game itself will use DOM for this) ----
  const c2=document.createElement('canvas');c2.width=OW;c2.height=OH;const x=c2.getContext('2d');x.drawImage(cv,0,0);
  window.__hud&&window.__hud(x,OW,OH,o.hud,{cam,rel,project:(p)=>{const r=rel(p),V=cam.VP;const X=V[0]*r[0]+V[4]*r[1]+V[8]*r[2]+V[12],Y=V[1]*r[0]+V[5]*r[1]+V[9]*r[2]+V[13],Wc=V[3]*r[0]+V[7]*r[1]+V[11]*r[2]+V[15];return [(X/Wc*.5+.5)*OW,(1-(Y/Wc*.5+.5))*OH];},
    dir:(azd,eld)=>{const a=azd*D2R,e=eld*D2R,d=[Math.sin(a)*Math.cos(e),Math.cos(a)*Math.cos(e),Math.sin(e)],V=cam.VP;const X=V[0]*d[0]+V[4]*d[1]+V[8]*d[2],Y=V[1]*d[0]+V[5]*d[1]+V[9]*d[2],Wc=V[3]*d[0]+V[7]*d[1]+V[11]*d[2];return [(X/Wc*.5+.5)*OW,(1-(Y/Wc*.5+.5))*OH];}});
  return c2.toDataURL(o.jpeg?'image/jpeg':'image/png',o.jpeg||undefined);
}
window.__render=render;
window.__ready=true;
})();
