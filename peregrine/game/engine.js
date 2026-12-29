// Peregrine flight engine: the real-time version of toolkit/flight/flight.js (same shaders, same look).
// A tilted, into-the-screen pass over baked ground tiles, with path-traced sprites drawn as billboards.
// World: X right, Y forward, Z up, metres, in a frame that travels with the camera.
(function(){
'use strict';
const D2R=Math.PI/180,fract=x=>x-Math.floor(x);

const FS_HEAD=`#version 300 es
precision highp float; precision highp sampler2D;
`;
const TRI_VS=`#version 300 es
layout(location=0) in vec2 aPos; void main(){ gl_Position=vec4(aPos,0.,1.); }`;

const GROUND_VS=`#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 aPos;
uniform mat4 uVP; uniform float uCamH,uAzHalf,uDNear,uDFar,uInvTwoR;
uniform sampler2D uTB0,uTB1;
uniform vec2 uLt,uLp; uniform vec2 uOff[5]; uniform float uInvT[5]; uniform float uHA[5]; uniform float uHB[5];
uniform vec2 uFarOff; uniform float uFarAmp,uFarInvT;
uniform sampler2D uTrk; uniform vec4 uTrkP; uniform float uTrkK,uTrkX;   // level relief: 1/width, 1/length, track position of the camera's ground point, on; grid step per texel; the camera's place across the strip
out vec2 vRel; out vec2 vFarSl; out float vH; out float vFar;
float farH(vec2 rel){ float d=length(rel);
  float hv=textureLod(uTB1,rel*uFarInvT+uFarOff,4.2).g;
  float m=smoothstep(.40,.80,hv); m=m*m*(3.-2.*m);
  return uFarAmp*m*smoothstep(9000.,26000.,d); }
void main(){
  float th=(aPos.x*2.-1.)*uAzHalf;
  float d=uDNear*pow(uDFar/uDNear,aPos.y);
  vec2 rel=d*vec2(sin(th),cos(th));
  vec2 base=vec2(dot(rel,uLt),dot(rel,uLp));
  float sp=d*.026;
  float h=0.;
  for(int i=2;i<5;i++){
    vec2 uv=base*uInvT[i]+uOff[i];
    float lod=log2(max(sp*uInvT[i]*1024.,1.));
    float hv=(i==3)?textureLod(uTB1,uv,lod).g:textureLod(uTB0,uv,lod).g;
    h+=hv*uHA[i]+uHB[i];
  }
  float fh=0.; vFarSl=vec2(0.);
  if(d>8000.){ fh=farH(rel); const float E=700.;
    vFarSl=vec2(farH(rel+vec2(E,0.))-farH(rel-vec2(E,0.)),farH(rel+vec2(0.,E))-farH(rel-vec2(0.,E)))/(2.*E); }
  h+=fh;
  if(uTrkP.w>0.) h+=textureLod(uTrk,vec2((rel.x+uTrkX)*uTrkP.x+.5,(uTrkP.z+rel.y)*uTrkP.y),log2(max(d*uTrkK,1.))).r;
  vH=h; vFar=fh/max(uFarAmp,1.);
  float z=-uCamH-d*d*uInvTwoR+h;
  vRel=rel;
  gl_Position=uVP*vec4(rel,z,1.);
}`;
const GROUND_FS=FS_HEAD+`
in vec2 vRel; in vec2 vFarSl; in float vH; in float vFar;
uniform sampler2D uTA0,uTA1,uTB0,uTB1,uShTex;
uniform vec2 uLt,uLp; uniform vec2 uOff[5]; uniform float uInvT[5]; uniform float uSAmp[5]; uniform float uShOn[5]; uniform float uAlbW[5];
uniform vec3 uSunTex,uGround; uniform float uCamH,uAmb,uSMax,uExp;
uniform vec4 uShA[12]; uniform vec4 uShB[12]; uniform int uShN;
uniform vec4 uScar[8]; uniform int uScarN;
uniform sampler2D uTrk; uniform vec4 uTrkP; uniform float uTrkX;
uniform sampler2D uRock; uniform vec2 uRockP;                        // rock picture: 1/metres it spans, on
out vec4 fragColor;
float dec(float e){ float q=e*2.-1.; return sign(q)*q*q*uSMax; }
float h21(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float vn2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y); }
void main(){
  vec2 base=vec2(dot(vRel,uLt),dot(vRel,uLp));
  vec2 sl=vec2(0.); float sh=1.,alb=1.;
  for(int i=0;i<5;i++){
    vec2 uv=base*uInvT[i]+uOff[i];
    vec4 a,b; if(i==1||i==3){a=texture(uTA1,uv);b=texture(uTB1,uv);}else{a=texture(uTA0,uv);b=texture(uTB0,uv);}
    sl+=vec2(dec(a.r),dec(a.g))*uSAmp[i];
    sh=min(sh,mix(1.,a.b,uShOn[i]));
    alb*=1.+(b.r-.5)*uAlbW[i];
  }
  sl+=vec2(dot(vFarSl,uLt),dot(vFarSl,uLp));
  // The level's relief (canyon walls, rock stacks): its slope tilts the normal, its baked sun shadow darkens the floor,
  // and steep faces show layered rock instead of dust.  In shadow, light bounced off the sunlit wall fills in.
  float bounce=0.;
  if(uTrkP.w>0.){ vec4 tk=texture(uTrk,vec2((vRel.x+uTrkX)*uTrkP.x+.5,(uTrkP.z+vRel.y)*uTrkP.y));
    float sl1=length(tk.gb),steep=smoothstep(.55,1.5,sl1);
    vec2 tp=vec2(vRel.x+uTrkX,uTrkP.z+vRel.y);                                   // metres across and along the strip, so the rock's markings stay on the rock
    // Rock faces, after the layered walls of Hadley Rille: a straight-on picture of stacked lava layers is laid on every steep face,
    // across by distance along the strip and up by height, so its layers lie level and stay on the rock.  Far off it runs together.
    float rock=.9+.2*vn2(tp*.05);
    if(uRockP.y>0.){ float hs=textureLod(uTrk,vec2((vRel.x+uTrkX)*uTrkP.x+.5,(uTrkP.z+vRel.y)*uTrkP.y),1.6).r;       // height read coarsely, so the layers run in long level lines and do not kink at every cell
      float rl=dot(texture(uRock,vec2((tp.x+tp.y)*uRockP.x,hs*uRockP.x)).rgb,vec3(.3333));
      rock*=mix(1.,clamp(rl*2.,.42,1.6),smoothstep(520.,170.,length(vRel))); }
    float tal=smoothstep(.22,.5,sl1)*(1.-steep);                           // rubble slopes: dust with blocks in it, speckled
    sl=sl*(1.+1.4*steep)+vec2(dot(tk.gb,uLt),dot(tk.gb,uLp));              // bare rock is rougher than dust
    sh=min(sh,tk.a); bounce=.10*(1.-tk.a)+.02*steep;
    alb*=mix(1.+tal*(.08+.34*(vn2(tp*.8)-.5)),rock*(.70+.4*alb*alb),steep); }
  alb*=1.+.55*smoothstep(.0,.25,vFar);
  // fresh impact scars: a dark-floored pit with a bright thrown-out apron (the ground reacts)
  for(int i=0;i<uScarN;i++){ vec2 q=(vRel-uScar[i].xy)/uScar[i].z; float r=length(q);
    if(r<4.){
    alb*=1.+uScar[i].w*(.55*exp(-max(r-1.,0.)*1.6)*step(.8,r)-.35*smoothstep(1.,.5,r));
    sl+=normalize(vec2(dot(q,uLt),dot(q,uLp))+1e-5)*(.55*smoothstep(.15,.9,r)*smoothstep(1.25,.95,r)-.25*smoothstep(.95,1.1,r)*smoothstep(1.7,1.1,r))*uScar[i].w; } }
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
    vec2 q=vRel-uShA[i].xy; float s=uShA[i].z,k;
    if(abs(q.x)>s*2.2||abs(q.y)>s*2.2) continue;
    q=vec2(q.x*uShB[i].x+q.y*uShB[i].y,-q.x*uShB[i].y+q.y*uShB[i].x);
    if(uShB[i].w>.5){ vec2 t=vec2(q.x*uShB[i].z,q.y)/(2.*s)+.5; t.y=1.-t.y; k=textureLod(uShTex,t,uShA[i].w).r*step(abs(t.x-.5),.5)*step(abs(t.y-.5),.5); }
    else { float e=length(q/vec2(s,s*uShB[i].z)); k=smoothstep(1.+uShA[i].w,1.-uShA[i].w,e); }
    shd*=1.-k;
  }
  fragColor=vec4(uGround*alb*(I*sh*shd+uAmb+bounce*shd)*uExp,1.);
}`;
const SKY_FS=FS_HEAD+`
uniform vec2 uRes; uniform vec3 uR,uU,uF; uniform vec2 uTan; uniform vec3 uEarth,uSun; uniform float uEarthR,uExp;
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
    vec3 q=vec3(p.x*.83+nz*.55,p.y,nz*.83-p.x*.55);
    float land=smoothstep(.56,.62,fbm(q*1.9+vec3(3.1,.7,5.)));
    float lat=abs(q.y);
    vec3 oc=vec3(.007,.026,.085);
    vec3 ld=mix(vec3(.040,.055,.030),vec3(.13,.11,.075),smoothstep(.40,.70,fbm(q*5.+2.)));
    vec3 sfc=mix(oc,ld,land*(1.-smoothstep(.70,.88,lat)));
    sfc=mix(sfc,vec3(.72),smoothstep(.82,.94,lat+.08*fbm(q*6.)));
    float cl=fbm(vec3(q.x*2.6,q.y*6.5,q.z*2.6)+fbm(q*3.6)*1.9);
    float cl2=fbm(q*9.+4.);
    cl=smoothstep(.42,.70,cl)*(.45+.55*smoothstep(.30,.70,cl2));
    sfc=mix(sfc,vec3(.80),cl*.9);
    vec3 e=sfc*max(lit,0.)*1.27;
    e+=vec3(.05,.12,.34)*pow(1.-nz,2.4)*day;
    float lim=smoothstep(1.0,.965,r2);
    col=e*day*lim+vec3(.05,.12,.32)*day*smoothstep(1.07,1.,r2)*(1.-lim)*.5;
  }
  fragColor=vec4(col*uExp,1.);
}`;
const SPRITE_VS=`#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
uniform mat4 uV,uP; uniform vec3 uC; uniform vec2 uSize; uniform float uRoll; uniform vec3 uBank;
out vec2 vUV;
void main(){
  vec2 q=aPos*.5+.5; vUV=vec2(q.x,1.-q.y);
  vec4 c=uV*vec4(uC,1.);
  float cr=cos(uRoll),sr=sin(uRoll);
  // Banking a single picture: a craft rolling about its long axis shows a narrower span, one wingtip up and one down.
  // uBank = (bank angle, how much of a wingtip's rise the camera sees, squash along the picture's height).
  vec2 a=vec2(aPos.x*cos(uBank.x),aPos.y*uBank.z+aPos.x*sin(uBank.x)*uBank.y);
  vec2 o=vec2(a.x*cr-a.y*sr,a.x*sr+a.y*cr)*uSize*.5;
  gl_Position=uP*(c+vec4(o,0.,0.));
}`;
const SPRITE_FS=FS_HEAD+`
in vec2 vUV; uniform sampler2D uTex; uniform float uHdr,uGain,uAlpha,uExp; uniform vec3 uAdd;
out vec4 fragColor;
void main(){
  vec4 t=texture(uTex,vUV); if(t.a<.03) discard;
  vec3 lin=uHdr*pow(t.rgb,vec3(2.2))*uGain+uAdd;
  fragColor=vec4(lin*t.a*uExp,t.a)*uAlpha;
}`;
// Solid craft: real triangles at any attitude.  Three pictures of the craft (from above, from below, from behind) sit side by side in one texture and are
// laid on along the craft's own axes, whichever way each face points, so no unwrapping is needed.
const MESH_VS=`#version 300 es
precision highp float;
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN;
uniform mat4 uV,uP; uniform mat3 uM; uniform vec3 uC; uniform float uR;
out vec3 vO,vN,vNO,vW; flat out int vPart;
void main(){ vO=aP.xyz*uR; vPart=int(aP.w*32767.+.5); vNO=aN.xyz; vN=uM*aN.xyz; vW=uM*vO+uC; gl_Position=uP*(uV*vec4(vW,1.)); }`;
const MESH_FS=FS_HEAD+`
in vec3 vO,vN,vNO,vW; flat in int vPart;
uniform sampler2D uTex; uniform vec4 uBox[3],uCell[3]; uniform vec3 uSun,uAdd,uGlowC,uTint; uniform float uSunK,uGain,uGlow,uExp,uHdr;
out vec4 fragColor;
vec3 art(int i,vec2 p,vec2 dx,vec2 dy){ vec2 k=uCell[i].zw*vec2(.5,-.5)/uBox[i].zw,q=clamp((p-uBox[i].xy)/uBox[i].zw*.5+.5,.004,.996); return pow(textureGrad(uTex,uCell[i].xy+vec2(q.x,1.-q.y)*uCell[i].zw,dx*k,dy*k).rgb,vec3(2.2)); }
void main(){
  vec3 N=normalize(vN),V=normalize(-vW),o=normalize(vNO);                                      // world normal, direction to the eye, normal along the craft's own axes
  float wr=smoothstep(.62,.84,-o.y),wt=smoothstep(-.10,.10,o.z);
  vec3 dx=dFdx(vO),dy=dFdy(vO);
  vec3 c=mix(mix(art(1,vO.xy,dx.xy,dy.xy),art(0,vO.xy,dx.xy,dy.xy),wt),art(2,vO.xz,dx.xz,dy.xz),wr);
  // ---- material: four named terms ----
  float line=vPart==0?smoothstep(.16,.50,min(c.g*1.25,c.b)):0.;                               // the bright painted lines light themselves
  vec3 albedo=vPart==1?vec3(.030,.045,.085):c*uTint*(1.-line);
  float roughness=vPart==1?.38:.34, metalness=vPart==1?.9:.35;
  vec3 emissive=vPart==2?uGlowC:c*line*.70+(vPart==1?vec3(.02,.20,.42)*smoothstep(.0,-1.,o.y):vec3(0.));
  // ---- light: each term on its own line, linear and unclamped ----
  vec3 sunC=vec3(1.,.97,.92)*uSunK, F0=mix(vec3(.04),albedo*2.,metalness), H=normalize(uSun+V), R=reflect(-V,N);
  float nl=max(dot(N,uSun),0.),nv=max(dot(N,V),0.);
  vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-roughness);
  vec3 sunTerm=albedo*sunC*nl*1.5;
  vec3 fillTerm=albedo*1.5*mix(vec3(.34,.33,.31)*(.35+.65*uSunK),vec3(.13,.15,.20),N.z*.5+.5);  // the ground throws light up, the sky gives a little
  vec3 specTerm=sunC*nl*(F0+.10)*pow(max(dot(N,H),0.),mix(160.,8.,roughness))*3.;
  vec3 envTerm=F*mix(vec3(.16,.155,.15)*(.3+.7*uSunK),vec3(.012,.020,.040),smoothstep(-.25,.15,R.z));   // stand-in for an environment map: grey ground below, dark sky above, looked up along R
  vec3 lin=uHdr*uGain*(sunTerm+fillTerm+specTerm+envTerm+uAdd)+emissive*uGlow*(vPart==2?1.:uHdr*uGain);
  fragColor=vec4(lin*uExp,1.);                                                                  // linear HDR; tone mapping is the post pass's job
}`;
// instanced glows: flashes, shells, dust
const GLOW_VS=`#version 300 es
precision highp float;
layout(location=0) in vec2 aPos; layout(location=1) in vec3 aC; layout(location=2) in vec4 aSRK; layout(location=3) in vec4 aCol;
uniform mat4 uV,uP; uniform vec3 uCamO;
out vec2 vP; out vec4 vCol; flat out int vKind;
void main(){
  vec4 c=uV*vec4(aC-uCamO,1.);
  float cr=cos(aSRK.z),sr=sin(aSRK.z);
  vec2 o=vec2(aPos.x*cr-aPos.y*sr,aPos.x*sr+aPos.y*cr)*aSRK.xy*.5;
  vP=aPos; vCol=aCol; vKind=int(aSRK.w+.5);
  gl_Position=uP*(c+vec4(o,0.,0.));
}`;
const GLOW_FS=FS_HEAD+`
in vec2 vP; in vec4 vCol; flat in int vKind; uniform float uExp; out vec4 fragColor;
void main(){
  vec2 p=vP; float r=length(p);
  float g=exp(-r*r*7.)+.22*exp(-r*r*1.8);
  if(vKind==2){ float a=atan(p.y,p.x); float sp=pow(abs(cos(a*2.)),40.)+.5*pow(abs(cos(a*2.+.785)),60.); g+=sp*exp(-r*3.2)*.9; }
  if(vKind==3){ float ring=exp(-pow((r-.72)/.045,2.)); g=g*.35+ring*.55; }
  if(vKind==4){ g=smoothstep(1.,.2,r)*(.55+.45*smoothstep(.9,.0,abs(p.x)))*smoothstep(-1.,-.2,p.y); }
  if(vKind==5){ float rr=r/.80,zz=sqrt(max(1.-rr*rr,0.)); vec2 q=p/.80/(1.+zz)*7.5;                     // shield: a dome of six-sided cells, bright at the limb
    vec2 ha=mod(q,vec2(1.,1.732))-vec2(.5,.866),hb=mod(q+vec2(.5,.866),vec2(1.,1.732))-vec2(.5,.866);
    float cell=sqrt(min(dot(ha,ha),dot(hb,hb))),edge=smoothstep(.40,.50,cell),inside=step(rr,1.);
    g=exp(-pow((r-.775)/.035,2.))*.9+(edge*(.05+.6*pow(rr,3.))+.02)*inside; }
  g*=smoothstep(1.,.82,r);
  if(vKind==4) fragColor=vec4(vCol.rgb*g*vCol.a*uExp,g*vCol.a); else fragColor=vec4(vCol.rgb*g*vCol.a*uExp,0.);
}`;
// instanced ribbons: tracers, sparks, exhaust
const RIB_VS=`#version 300 es
precision highp float;
layout(location=0) in vec2 aPos; layout(location=1) in vec3 aA; layout(location=2) in vec3 aB; layout(location=3) in vec2 aWK; layout(location=4) in vec4 aCol;
uniform mat4 uV,uP; uniform vec3 uCamO;
out vec2 vQ; out vec4 vCol; flat out int vKind;
void main(){
  vec3 a=(uV*vec4(aA-uCamO,1.)).xyz,b=(uV*vec4(aB-uCamO,1.)).xyz;
  float t=aPos.y*.5+.5; vec3 c=mix(a,b,t);
  vec3 dir=normalize(b-a); vec3 side=normalize(cross(dir,normalize(c)));
  c+=side*aPos.x*aWK.x; vQ=vec2(aPos.x,t); vCol=aCol; vKind=int(aWK.y+.5);
  gl_Position=uP*vec4(c,1.);
}`;
const RIB_FS=FS_HEAD+`
in vec2 vQ; in vec4 vCol; flat in int vKind; uniform float uExp; out vec4 fragColor;
void main(){
  float x=vQ.x,t=vQ.y,g;
  if(vKind==0){ g=exp(-x*x*9.)*smoothstep(0.,.75,t)*smoothstep(1.,.93,t); g+=.25*exp(-x*x*2.)*smoothstep(0.,.9,t)*smoothstep(1.,.8,t); }
  else if(vKind==2){ g=(exp(-x*x*10.)+.18*exp(-x*x*2.))*smoothstep(0.,.10,t)*smoothstep(1.,.90,t); }                     // laser bolt: even along its length
  else { g=exp(-x*x*5.)*pow(1.-t,1.6)*smoothstep(0.,.06,t); }
  fragColor=vec4(vCol.rgb*g*vCol.a*uExp,0.);
}`;
// the shared toolkit grade (toolkit/photoreal/shaders.js POST): bloom from mips, ACES, grain
const POST_FS=`#version 300 es
precision highp float; out vec4 fragColor;
uniform sampler2D uScene; uniform vec2 uOut; uniform float uSS; uniform float uExposure; uniform float uSeed; uniform vec3 uGrade;
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec2 uv=gl_FragCoord.xy/uOut;
  float base=log2(uSS);
  vec2 c=uv-.5; float r2=dot(c,c);
  vec2 off=c*r2*.0022;
  vec3 col=vec3(textureLod(uScene,uv+off,base).r,textureLod(uScene,uv,base).g,textureLod(uScene,uv-off,base).b)*uExposure;
  vec3 bl=vec3(0.);
  bl+=max(textureLod(uScene,uv,base+2.).rgb*uExposure-1.0,0.)*.45;
  bl+=max(textureLod(uScene,uv,base+3.5).rgb*uExposure-.85,0.)*.40;
  bl+=max(textureLod(uScene,uv,base+5.).rgb*uExposure-.7,0.)*.30;
  bl+=textureLod(uScene,uv,base+6.5).rgb*uExposure*.045;
  col+=bl;
  col*=1.-.55*smoothstep(.12,.62,r2);
  col=aces(col);
  col=pow(col,vec3(1./2.2));
  col=mix(col,col*col*(3.-2.*col),.28);
  float l=dot(col,vec3(.299,.587,.114));
  col=mix(vec3(l),col,uGrade.x);
  col*=mix(vec3(1.),vec3(1.03,1.,.95),uGrade.y);
  col+=(hash12(gl_FragCoord.xy+uSeed)-.5)*.030*(1.-l*.6);
  fragColor=vec4(col,1.);
}`;

function create(canvas,opt){
  opt=opt||{};
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:!!opt.preserve});
  if(!gl)throw new Error('This device has no WebGL2.');
  const hdrOK=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
  gl.getExtension('OES_texture_float_linear');
  const ANISO=gl.getExtension('EXT_texture_filter_anisotropic');
  function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('SHADER: '+gl.getShaderInfoLog(s));return s;}
  function prog(vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('LINK: '+gl.getProgramInfoLog(p));
    const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}
    p.u=u;return p;}
  const P={ground:prog(GROUND_VS,GROUND_FS),sky:prog(TRI_VS,SKY_FS),sprite:prog(SPRITE_VS,SPRITE_FS),mesh:prog(MESH_VS,MESH_FS),glow:prog(GLOW_VS,GLOW_FS),rib:prog(RIB_VS,RIB_FS),post:prog(TRI_VS,POST_FS)};

  // ---- geometry ----
  const buf=(data,target,usage)=>{const b=gl.createBuffer();gl.bindBuffer(target||gl.ARRAY_BUFFER,b);gl.bufferData(target||gl.ARRAY_BUFFER,data,usage||gl.STATIC_DRAW);return b;};
  const quadB=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1])),triB=buf(new Float32Array([-1,-1,3,-1,-1,3]));
  const vao=(b)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);return v;};
  const quadVAO=vao(quadB),triVAO=vao(triB);
  const GX=opt.gx||128,GY=opt.gy||340;
  const gridVAO=(()=>{const v=new Float32Array((GX+1)*(GY+1)*2);let k=0;for(let j=0;j<=GY;j++)for(let i=0;i<=GX;i++){v[k++]=i/GX;v[k++]=j/GY;}
    const ix=new Uint32Array(GX*GY*6);k=0;for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const a=j*(GX+1)+i,b=a+1,c=a+GX+1,d=c+1;ix[k++]=a;ix[k++]=b;ix[k++]=c;ix[k++]=b;ix[k++]=d;ix[k++]=c;}
    const va=vao(buf(v));buf(ix,gl.ELEMENT_ARRAY_BUFFER);return va;})();
  const MAXG=600,MAXR=1400;
  const glowData=new Float32Array(MAXG*11),puffData=new Float32Array(MAXG*11),ribData=new Float32Array(MAXR*12);
  let nGlow=0,nPuff=0,nRib=0;
  const glowB=buf(glowData.byteLength,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW),ribB=buf(ribData.byteLength,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);
  function begin(){nGlow=nPuff=nRib=0;}
  // kind: 1 soft glow, 2 star flash, 3 thin shell, 4 dust (alpha-blended), 5 shield dome
  function glow(x,y,z,size,aspect,roll,kind,r,g,b,gain){
    const dust=kind===4,arr=dust?puffData:glowData,n=dust?nPuff:nGlow;if(n>=MAXG)return;const o=n*11;
    arr[o]=x;arr[o+1]=y;arr[o+2]=z;arr[o+3]=size;arr[o+4]=size*aspect;arr[o+5]=roll*D2R;arr[o+6]=kind;arr[o+7]=r;arr[o+8]=g;arr[o+9]=b;arr[o+10]=gain;
    if(dust)nPuff++;else nGlow++;}
  // kind: 0 tracer or spark (head at b), 1 exhaust (bright at a), 2 laser bolt
  function rib(ax,ay,az,bx,by,bz,w,kind,r,g,b,gain){
    if(nRib>=MAXR)return;const o=nRib*12;
    ribData[o]=ax;ribData[o+1]=ay;ribData[o+2]=az;ribData[o+3]=bx;ribData[o+4]=by;ribData[o+5]=bz;ribData[o+6]=w;ribData[o+7]=kind;ribData[o+8]=r;ribData[o+9]=g;ribData[o+10]=b;ribData[o+11]=gain;nRib++;}
  const inst=(b,stride,attrs)=>{const v=vao(quadB);gl.bindBuffer(gl.ARRAY_BUFFER,b);let o=0;attrs.forEach((n,i)=>{gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,n,gl.FLOAT,false,stride*4,o*4);gl.vertexAttribDivisor(i+1,1);o+=n;});return v;};
  const glowVAO=inst(glowB,11,[3,4,4]),ribVAO=inst(ribB,12,[3,3,2,4]);
  gl.bindVertexArray(null);

  // ---- textures ----
  const tex={};
  function loadTex(name,url,repeat){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const w=repeat==='mirror'?gl.MIRRORED_REPEAT:repeat&&repeat!=='clamp'?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);   // 'mirror': a picture that was not made to tile still joins up with itself
    if(ANISO&&repeat)gl.texParameterf(gl.TEXTURE_2D,ANISO.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ANISO.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    tex[name]=t;res(t);};im.onerror=()=>rej(new Error('Could not load '+url));im.src=url;});}
  // ---- solid craft: <name>.json + <name>.bin (peregrine/ship_delta/game_mesh.py writes them) and <name>_art.jpg ----
  const mesh={};
  async function loadMesh(name,A){
    const [j,b]=await Promise.all([fetch(A+name+'.json').then(r=>r.json()),fetch(A+name+'.bin').then(r=>r.arrayBuffer()),loadTex(name+'_art',A+name+'_art.jpg','clamp')]);
    const v=gl.createVertexArray();gl.bindVertexArray(v);buf(new Int16Array(b,0,j.v*8));
    for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.SHORT,true,16,i*8);}
    buf(new Uint16Array(b,j.v*16,j.i),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
    const c=j.cells,k=['top','under','rear'];mesh[name]={vao:v,n:j.i,r:j.r,engines:j.engines,box:new Float32Array(k.flatMap(q=>j.views[q])),cell:new Float32Array(k.flatMap(q=>c[q]))}; }
  // Attitude in degrees: roll + right wing down, pitch + nose up, yaw + nose to the right.  Column-major, and the scale is in it.
  function meshMat(o){ const r=(o.roll||0)*D2R,p=(o.pitch||0)*D2R,w=-(o.yaw||0)*D2R,k=o.scale||1,cr=Math.cos(r)*k,sr=Math.sin(r)*k,cp=Math.cos(p),sp=Math.sin(p),cw=Math.cos(w),sw=Math.sin(w);
    return [cr*cw-sw*sp*sr,cr*sw+cw*sp*sr,-cp*sr, -sw*cp*k,cw*cp*k,sp*k, sr*cw+sw*sp*cr,sr*sw-cw*sp*cr,cp*cr]; }
  function meshAt(o,x,y,z){ const m=meshMat(o);return [o.x+m[0]*x+m[3]*y+m[6]*z,o.y+m[1]*x+m[4]*y+m[7]*z,o.z+m[2]*x+m[5]*y+m[8]*z]; }   // a point on the craft -> the world: nozzles, guns, wingtips
  const bind=(unit,t,loc)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc,unit);};

  // ---- HDR target (falls back to 8-bit where float targets are missing) ----
  let fb=null,ft=null,rb=null,FW=0,FH=0,hdr=hdrOK;
  function target(w,h){
    if(fb){gl.deleteFramebuffer(fb);gl.deleteTexture(ft);gl.deleteRenderbuffer(rb);}
    FW=w;FH=h;
    const mk=(fmt)=>{ft=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ft);
      gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(w,h)))+1,fmt,w,h);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
      fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
      return gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;};
    if(hdr&&!mk(gl.RGBA16F)){hdr=false;gl.deleteFramebuffer(fb);gl.deleteTexture(ft);gl.deleteRenderbuffer(rb);}
    if(!hdr&&!mk(gl.RGBA8))throw new Error('Could not create a render target.');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }

  // ---- camera ----
  const cam={V:new Float32Array(16),P:new Float32Array(16),VP:new Float32Array(16),R:[1,0,0],U:[0,0,1],F:[0,1,0],tan:[1,1],h:53,x:0,y:-57,W:1,H:1};
  function setCamera(c,aspect){
    const pitch=c.pitch*D2R,cp=Math.cos(pitch),sp=Math.sin(pitch),roll=(c.roll||0)*D2R,cr=Math.cos(roll),sr=Math.sin(roll);
    const F=[0,cp,sp],R0=[1,0,0],U0=[0,-sp,cp];
    const R=[R0[0]*cr+U0[0]*sr,R0[1]*cr+U0[1]*sr,R0[2]*cr+U0[2]*sr],U=[U0[0]*cr-R0[0]*sr,U0[1]*cr-R0[1]*sr,U0[2]*cr-R0[2]*sr];
    cam.V.set([R[0],U[0],-F[0],0, R[1],U[1],-F[1],0, R[2],U[2],-F[2],0, 0,0,0,1]);
    const f=1/Math.tan(c.fov*D2R/2),n=2,fa=250000;
    cam.P.set([f/aspect,0,0,0, 0,f,0,0, 0,0,(fa+n)/(n-fa),-1, 0,0,2*fa*n/(n-fa),0]);
    for(let cc=0;cc<4;cc++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=cam.P[k*4+r]*cam.V[cc*4+k];cam.VP[cc*4+r]=s;}
    cam.R=R;cam.U=U;cam.F=F;cam.tan=[Math.tan(c.fov*D2R/2)*aspect,Math.tan(c.fov*D2R/2)];cam.h=c.h;cam.x=c.x||0;cam.y=c.y;
  }
  // frame coordinates -> CSS pixels, and a screen point back onto a level plane
  function project(x,y,z){const r0=x-cam.x,r1=y-cam.y,r2=z-cam.h,V=cam.VP;
    const X=V[0]*r0+V[4]*r1+V[8]*r2+V[12],Y=V[1]*r0+V[5]*r1+V[9]*r2+V[13],Wc=V[3]*r0+V[7]*r1+V[11]*r2+V[15];
    return [(X/Wc*.5+.5)*cam.W,(1-(Y/Wc*.5+.5))*cam.H,Wc];}
  function dirToScreen(azd,eld){const a=azd*D2R,e=eld*D2R,d=[Math.sin(a)*Math.cos(e),Math.cos(a)*Math.cos(e),Math.sin(e)],V=cam.VP;
    const X=V[0]*d[0]+V[4]*d[1]+V[8]*d[2],Y=V[1]*d[0]+V[5]*d[1]+V[9]*d[2],Wc=V[3]*d[0]+V[7]*d[1]+V[11]*d[2];
    return [(X/Wc*.5+.5)*cam.W,(1-(Y/Wc*.5+.5))*cam.H];}
  function unproject(sx,sy,z){const nx=sx/cam.W*2-1,ny=1-sy/cam.H*2;
    const d=[cam.F[0]+nx*cam.tan[0]*cam.R[0]+ny*cam.tan[1]*cam.U[0],cam.F[1]+nx*cam.tan[0]*cam.R[1]+ny*cam.tan[1]*cam.U[1],cam.F[2]+nx*cam.tan[0]*cam.R[2]+ny*cam.tan[1]*cam.U[2]];
    if(d[2]>-1e-3)return null;const t=(z-cam.h)/d[2];return [cam.x+d[0]*t,cam.y+d[1]*t];}

  // ---- level relief: a strip of heights the game builds (see game.js), as a half-float texture with its own mip levels ----
  let trk=null;
  function patchTrack(lv,x,y,w,l,d){ if(!trk)return;gl.bindTexture(gl.TEXTURE_2D,trk.t);gl.texSubImage2D(gl.TEXTURE_2D,lv,x,y,w,l,gl.RGBA,gl.FLOAT,d); }
  function setTrack(o){ if(trk){gl.deleteTexture(trk.t);trk=null;} if(!o)return;
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    let w=o.w,l=o.l,d=o.data,lv=0;
    for(;;){ gl.texImage2D(gl.TEXTURE_2D,lv,gl.RGBA16F,w,l,0,gl.RGBA,gl.FLOAT,d);
      if(lv>=5||w<2||l<2)break;
      const w2=w>>1,l2=l>>1,e=new Float32Array(w2*l2*4);
      for(let j=0;j<l2;j++)for(let i=0;i<w2;i++){const a=((j*2)*w+i*2)*4,b=a+4,c=a+w*4,f=c+4,k=(j*w2+i)*4;for(let q=0;q<4;q++)e[k+q]=(d[a+q]+d[b+q]+d[c+q]+d[f+q])*.25;}
      d=e;w=w2;l=l2;lv++; }
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,lv);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(ANISO)gl.texParameterf(gl.TEXTURE_2D,ANISO.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ANISO.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    trk={t,w:o.w,l:o.l,mpt:o.mpt}; }
  // ---- ground set-up ----
  const G={T:[28,121,530,2300,10100],amp:[1,1,1,.12,.03],shOn:[1,1,1,0,0],albW:[.6,.9,1,.9,.7],color:[.52,.49,.45],gain:.27,amb:.02,farAmp:1500,farOff:[.80,.33],dNear:26,dFar:90000,azHalf:25,R:1737400};
  let meta=[{hmin:-.02,hmax:.015,smax:2},{hmin:-.02,hmax:.015,smax:2}];
  const off=new Float32Array(10),invT=new Float32Array(5),hA=new Float32Array(5),hB=new Float32Array(5),shA=new Float32Array(48),shB=new Float32Array(48),scv=new Float32Array(32);
  async function load(o){
    const A=o.assets||'assets/';meta=o.meta||meta;Object.assign(G,o.ground||{});
    const jobs=[loadTex('ta0',A+o.tiles[0]+'_a.'+o.tileExt,true),loadTex('tb0',A+o.tiles[0]+'_b.'+o.tileExt,true),loadTex('ta1',A+o.tiles[1]+'_a.'+o.tileExt,true),loadTex('tb1',A+o.tiles[1]+'_b.'+o.tileExt,true)];
    (o.sprites||[]).forEach(n=>jobs.push(loadTex(n,A+n,false)));
    if(o.rock)jobs.push(loadTex('rock',A+o.rock,'mirror'));                 // a straight-on picture of a layered cliff, laid on every steep face of the level's relief
    (o.meshes||[]).forEach(n=>jobs.push(loadMesh(n,A)));
    let done=0;jobs.forEach(j=>j.then(()=>{done++;o.progress&&o.progress(done/jobs.length);}));
    await Promise.all(jobs);
    for(let i=0;i<5;i++){invT[i]=1/G.T[i];const m=meta[(i===1||i===3)?1:0];hA[i]=G.T[i]*G.amp[i]*(m.hmax-m.hmin);hB[i]=G.T[i]*G.amp[i]*m.hmin;}
  }
  function resize(cssW,cssH,scale){
    const w=Math.max(64,Math.round(cssW*scale)),h=Math.max(64,Math.round(cssH*scale));
    cam.W=cssW;cam.H=cssH;
    if(w!==FW||h!==FH){canvas.width=w;canvas.height=h;target(w,h);}
  }

  // ---- one frame ----
  let seed=1;
  function frame(S){
    const exp=S.exposure||2.45;
    setCamera(S.cam,cam.W/cam.H);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,FW,FH);gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const az=S.sun.az*D2R,el=S.sun.el*D2R,Lt=[-Math.sin(az),-Math.cos(az)],Lp=[-Lt[1],Lt[0]];
    // sky
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    let p=P.sky,u=p.u;gl.useProgram(p);gl.bindVertexArray(triVAO);
    gl.uniform2f(u.uRes,FW,FH);gl.uniform3fv(u.uR,cam.R);gl.uniform3fv(u.uU,cam.U);gl.uniform3fv(u.uF,cam.F);gl.uniform2fv(u.uTan,cam.tan);
    const E=S.earth,ea=E.az*D2R,ee=E.el*D2R;
    gl.uniform3f(u.uEarth,Math.sin(ea)*Math.cos(ee),Math.cos(ea)*Math.cos(ee),Math.sin(ee));gl.uniform3f(u.uSun,Math.sin(az)*Math.cos(el),Math.cos(az)*Math.cos(el),Math.sin(el));
    gl.uniform1f(u.uEarthR,E.r*D2R);gl.uniform1f(u.uExp,exp);
    gl.drawArrays(gl.TRIANGLES,0,3);
    // ground
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    p=P.ground;u=p.u;gl.useProgram(p);gl.bindVertexArray(gridVAO);
    const gx=S.scrollX+cam.x,gy=S.scrollY+cam.y-(S.baseY==null?cam.y:S.baseY),bs0=gx*Lt[0]+gy*Lt[1],bs1=gx*Lp[0]+gy*Lp[1];   // baseY: the camera's usual place, so the dust stays put when the camera moves along
    for(let i=0;i<5;i++){off[i*2]=fract(bs0/G.T[i]+.37*i);off[i*2+1]=fract(bs1/G.T[i]+.61*i);}
    gl.uniformMatrix4fv(u.uVP,false,cam.VP);gl.uniform1f(u.uCamH,cam.h);gl.uniform1f(u.uAzHalf,G.azHalf*D2R);gl.uniform1f(u.uDNear,G.dNear);gl.uniform1f(u.uDFar,G.dFar);gl.uniform1f(u.uInvTwoR,1/(2*G.R));
    gl.uniform2fv(u.uLt,Lt);gl.uniform2fv(u.uLp,Lp);gl.uniform2fv(u.uOff,off);gl.uniform1fv(u.uInvT,invT);gl.uniform1fv(u.uHA,hA);gl.uniform1fv(u.uHB,hB);
    gl.uniform1fv(u.uSAmp,G.amp);gl.uniform1fv(u.uShOn,G.shOn);gl.uniform1fv(u.uAlbW,G.albW);
    gl.uniform2f(u.uFarOff,G.farOff[0],G.farOff[1]);gl.uniform1f(u.uFarAmp,G.farAmp);gl.uniform1f(u.uFarInvT,1/52000);
    gl.uniform3f(u.uSunTex,-Math.cos(el),0,Math.sin(el));gl.uniform3f(u.uGround,G.color[0]*G.gain,G.color[1]*G.gain,G.color[2]*G.gain);gl.uniform1f(u.uAmb,G.amb);gl.uniform1f(u.uSMax,meta[0].smax||2);gl.uniform1f(u.uExp,exp);
    bind(0,tex.ta0,u.uTA0);bind(1,tex.ta1,u.uTA1);bind(2,tex.tb0,u.uTB0);bind(3,tex.tb1,u.uTB1);bind(4,tex[S.shadowTex]||tex.ta0,u.uShTex);
    gl.uniform1f(u.uTrkX,cam.x);
    if(trk){bind(5,trk.t,u.uTrk);gl.uniform4f(u.uTrkP,1/(trk.w*trk.mpt),1/(trk.l*trk.mpt),S.scrollY+cam.y+(S.trackOff||0),1);gl.uniform1f(u.uTrkK,Math.log(G.dFar/G.dNear)/GY/trk.mpt);}
    else{bind(5,tex.ta0,u.uTrk);gl.uniform4f(u.uTrkP,0,0,0,0);gl.uniform1f(u.uTrkK,1);}
    bind(6,tex.rock||tex.ta0,u.uRock);gl.uniform2f(u.uRockP,1/(G.rockSpan||18),tex.rock?1:0);
    const shs=S.shadows,ns=Math.min(12,shs.length);
    for(let i=0;i<ns;i++){const s=shs[i],k=s.alt/Math.tan(el),x=s.x-cam.x+Lt[0]*k,y=s.y-cam.y+Lt[1]*k,pen=s.alt*.0093/Math.sin(el),j=i*4;
      if(s.hero){shA[j]=x;shA[j+1]=y;shA[j+2]=s.half;shA[j+3]=Math.log2(Math.max(pen/(2*s.half)*256,1));shB[j]=1;shB[j+1]=0;shB[j+2]=s.widen||1;shB[j+3]=1;}
      else{shA[j]=x;shA[j+1]=y;shA[j+2]=s.half;shA[j+3]=Math.min(.9,pen/s.half+.12);shB[j]=1;shB[j+1]=0;shB[j+2]=s.aspect||1;shB[j+3]=0;}}
    gl.uniform4fv(u.uShA,shA);gl.uniform4fv(u.uShB,shB);gl.uniform1i(u.uShN,ns);
    const sc=S.scars,nc=Math.min(8,sc.length);for(let i=0;i<nc;i++){scv[i*4]=sc[i].x-cam.x;scv[i*4+1]=sc[i].y-cam.y;scv[i*4+2]=sc[i].r;scv[i*4+3]=sc[i].k;}
    gl.uniform4fv(u.uScar,scv);gl.uniform1i(u.uScarN,nc);
    gl.drawElements(gl.TRIANGLES,GX*GY*6,gl.UNSIGNED_INT,0);
    // solid craft: opaque, so the depth buffer sorts them against the ground and each other
    const ms=S.meshes;
    if(ms&&ms.length){ p=P.mesh;u=p.u;gl.useProgram(p);gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);gl.uniform1f(u.uExp,exp);gl.uniform1f(u.uHdr,3);
      gl.uniform3f(u.uSun,Math.sin(az)*Math.cos(el),Math.cos(az)*Math.cos(el),Math.sin(el));gl.enable(gl.CULL_FACE);
      for(const o of ms){const m=mesh[o.mesh];if(!m)continue;const ad=o.add||0,gc=o.glowCol||[.42,.85,1.25];
        gl.bindVertexArray(m.vao);gl.uniformMatrix3fv(u.uM,false,meshMat(o));gl.uniform3f(u.uC,o.x-cam.x,o.y-cam.y,o.z-cam.h);gl.uniform1f(u.uR,m.r);gl.uniform4fv(u.uBox,m.box);gl.uniform4fv(u.uCell,m.cell);
        gl.uniform1f(u.uGain,o.gain==null?1:o.gain);gl.uniform1f(u.uSunK,o.sun==null?1:o.sun);gl.uniform1f(u.uGlow,o.glow==null?1:o.glow);gl.uniform3fv(u.uGlowC,gc);gl.uniform3fv(u.uTint,o.tint||[1,1,1]);gl.uniform3f(u.uAdd,ad,ad*.8,ad*.6);
        bind(0,tex[o.mesh+'_art'],u.uTex);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);}
      gl.disable(gl.CULL_FACE); }
    // sprites, far to near; they write depth so tracers and flashes pass behind them correctly
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    p=P.sprite;u=p.u;gl.useProgram(p);gl.bindVertexArray(quadVAO);
    gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);gl.uniform1f(u.uExp,exp);
    const sp=S.sprites;sp.sort((a,b)=>b.y-a.y);
    for(let i=0;i<sp.length;i++){const s=sp[i],t=tex[s.tex];if(!t)continue;
      gl.uniform3f(u.uC,s.x-cam.x,s.y-cam.y,s.z-cam.h);gl.uniform2f(u.uSize,s.size,s.size);gl.uniform1f(u.uRoll,(s.roll||0)*D2R);gl.uniform3f(u.uBank,(s.bank||0)*D2R,s.bankK==null?.8:s.bankK,s.squash==null?1:s.squash);
      gl.uniform1f(u.uHdr,3);gl.uniform1f(u.uGain,s.gain==null?1:s.gain);gl.uniform1f(u.uAlpha,s.alpha==null?1:s.alpha);const ad=s.add||0;gl.uniform3f(u.uAdd,ad,ad*.8,ad*.6);
      bind(0,t,u.uTex);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    gl.depthMask(false);
    // dust (alpha), then light (additive)
    p=P.glow;u=p.u;gl.useProgram(p);gl.bindVertexArray(glowVAO);gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);gl.uniform1f(u.uExp,exp);gl.uniform3f(u.uCamO,cam.x,cam.y,cam.h);
    gl.bindBuffer(gl.ARRAY_BUFFER,glowB);
    if(nPuff){gl.bufferSubData(gl.ARRAY_BUFFER,0,puffData,0,nPuff*11);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nPuff);}
    if(nGlow){gl.bufferSubData(gl.ARRAY_BUFFER,0,glowData,0,nGlow*11);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nGlow);}
    if(nRib){p=P.rib;u=p.u;gl.useProgram(p);gl.bindVertexArray(ribVAO);gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);gl.uniform1f(u.uExp,exp);gl.uniform3f(u.uCamO,cam.x,cam.y,cam.h);
      gl.bindBuffer(gl.ARRAY_BUFFER,ribB);gl.bufferSubData(gl.ARRAY_BUFFER,0,ribData,0,nRib*12);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nRib);}
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);
    // post
    gl.bindTexture(gl.TEXTURE_2D,ft);gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,FW,FH);
    p=P.post;u=p.u;gl.useProgram(p);gl.bindVertexArray(triVAO);
    bind(0,ft,u.uScene);gl.uniform2f(u.uOut,FW,FH);gl.uniform1f(u.uSS,1);gl.uniform1f(u.uExposure,1);gl.uniform1f(u.uSeed,(seed=(seed*7+3)%977));gl.uniform3f(u.uGrade,1,0,0);
    gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
  }
  return {gl,load,resize,frame,begin,glow,rib,setTrack,patchTrack,meshAt,mesh,project,dirToScreen,unproject,cam,ground:G,get hdr(){return hdr;},get size(){return [FW,FH];}};
}
window.Flight={create};
})();
