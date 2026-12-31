// Peregrine flight engine: the real-time version of toolkit/flight/flight.js (same shaders, same look).
// A tilted, into-the-screen pass over baked ground tiles, with path-traced sprites drawn as billboards.
// World: X right, Y forward, Z up, metres, in a frame that travels with the camera.
(function(){
'use strict';
const D2R=Math.PI/180,fract=x=>x-Math.floor(x);

// What GLSL leaves undefined (a power of a negative number, a zero vector made unit length, a smoothstep run backwards ...) is a harmless number on a desktop and NaN on Apple's chips, and one NaN
// in the scene becomes a black block, because each smaller copy made for the glow spreads it.  So: shaders use these helpers, every shader that draws the scene ends in keep(), and every
// stage that reads the scene reads it through keep().  The test looks at the number's bits, because a compiler set for speed may delete isnan().
const SAFE=`
float keep1(float x,float top){ return (floatBitsToUint(x)&0x7F800000u)==0x7F800000u?0.:clamp(x,0.,top); }
vec3 keep(vec3 c){ return vec3(keep1(c.r,1024.),keep1(c.g,1024.),keep1(c.b,1024.)); }
vec4 keep(vec4 c){ return vec4(keep(c.rgb),keep1(c.a,1.)); }                                       // alpha 0 = "craft or sky": the motion blur leaves such a pixel alone
vec3 unit(vec3 v,vec3 other){ return dot(v,v)>1e-20?normalize(v):other; }                          // other: what to use when v has no direction
float angle(float y,float x){ return abs(x)+abs(y)>1e-12?atan(y,x):0.; }
float falls(float a,float b,float x){ return 1.-smoothstep(a,b,x); }                               // 1 up to a, 0 from b on
float sq(float x){ return x*x; }
`;
const PREC=`precision highp float; precision highp int; precision highp sampler2D; precision highp samplerCube; precision highp sampler2DShadow;
`;
const FS_HEAD=`#version 300 es
`+PREC+SAFE;
const TRI_VS=`#version 300 es
layout(location=0) in vec2 aPos; void main(){ gl_Position=vec4(aPos,0.,1.); }`;

// ---- pieces shared by every shader that draws something in the world ----
// Air: uAir = its colour and how thick it is per metre.  Zero on the Moon: with no air, far hills are as sharp and as dark as near ones.
const AIR=`uniform vec4 uAir;
vec3 air(vec3 c,float d){ return uAir.w>0.?mix(uAir.rgb,c,exp(-d*uAir.w)):c; }
`;
// The outlines of the solid craft as the Sun sees them: up to four small depth pictures in one texture.  A point behind a craft is in its shadow, on floor, wall or another craft;
// the edge softens with distance because the Sun is a disc (0.0093 rad across), not a point.
const CRAFT_SHADOW=`uniform highp sampler2DShadow uSM; uniform int uSMn; uniform vec4 uSMc[4]; uniform mat3 uSMb; uniform vec2 uSMq;   // centres (from the camera) and radii; world to light; one texel, taps on
float craftShadow(vec3 p,float bias){ float s=1.;
  for(int i=0;i<uSMn;i++){ vec3 q=uSMb*(p-uSMc[i].xyz)/max(uSMc[i].w,1e-3); if(abs(q.x)>1.||abs(q.y)>1.||q.z>1.) continue;
    float r=max(max(-q.z,0.)*.0093*.28,uSMq.x),ref=clamp(.5-.5*q.z-bias,0.,1.),k=0.; vec2 o=vec2(float(i&1),float(i>>1)),u=q.xy*.5+.5;
    if(uSMq.y<.5) k=texture(uSM,vec3((o+clamp(u,.004,.996))*.5,ref));
    else { for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){ float w=(a==0?.5:.25)*(b==0?.5:.25); k+=w*texture(uSM,vec3((o+clamp(u+vec2(float(a),float(b))*r,.004,.996))*.5,ref)); } }
    s*=k; }
  return s; }
`;
// Looking up the surroundings: any shader for a model can include this and bind the two cubes that Stages.surroundings() returns.  Plain directions and numbers in, light out.
const ENV_LOOK=`uniform samplerCube uEnv,uIrr; uniform float uEnvTop;
vec3 envSoft(vec3 n){ return textureLod(uIrr,n,0.).rgb; }                                          // all the light that falls on a face looking along n
vec3 envShine(vec3 r,float rough){ return textureLod(uEnv,r,rough*uEnvTop).rgb; }                  // what a surface of that roughness mirrors along r
vec3 envFresnel(vec3 F0,float rough,float nv){ vec4 r=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y; vec2 k=vec2(-1.04,1.04)*a+r.zw; return F0*k.x+k.y; }
`;
// Bare rock, for the canyon walls and for every loose block: one small picture of broken basalt (peregrine/rock/skin.py) laid on from three sides at two sizes, in metres of the
// level itself, so nothing stretches however steep the face.  Gives how light the rock is (1 = middling) and how its small relief tips the surface.
const ROCK_SKIN=`uniform sampler2D uSkin;
vec4 skinAt(vec2 u,vec2 a,vec2 b){ vec4 p=textureGrad(uSkin,u/31.,a/31.,b/31.),q=textureGrad(uSkin,u/6.1+.37,a/6.1,b/6.1);
  return vec4(p.r*1.3+q.r*.7,(p.gb-.502)*2.4+(q.gb-.502)*1.6,0.); }
float beds(vec3 p){ float u=p.z*.30+1.6*sin(p.x*.021+p.y*.013)+.9*sin(p.y*.037+1.),i=floor(u),f=u-i; vec2 h=fract(sin(vec2(i,i+1.)*12.9898)*43758.55); return mix(h.x,h.y,smoothstep(.70,1.,f))-.5; }   // the lava beds: about three metres to a shade, very faint
void rockSkin(vec3 p,vec3 n,vec3 dx,vec3 dy,out float light,out vec3 tip){ vec3 w=n*n; w*=w*abs(n); w/=max(w.x+w.y+w.z,1e-6); light=0.; tip=vec3(0.);
  if(w.x>.04){ vec4 t=skinAt(p.yz,dx.yz,dy.yz); light+=w.x*t.x; tip+=w.x*vec3(0.,t.y,t.z); }
  if(w.y>.04){ vec4 t=skinAt(p.xz+7.3,dx.xz,dy.xz); light+=w.y*t.x; tip+=w.y*vec3(t.y,0.,t.z); }
  if(w.z>.04){ vec4 t=skinAt(p.xy+3.1,dx.xy,dy.xy); light+=w.z*t.x; tip+=w.z*vec3(t.y,t.z,0.); }
  tip-=dot(tip,n)*n; }
`;
// The Sun's view of the loose rock in one large depth picture that is redrawn only every few dozen metres of flight: hard shadows on ground, walls and other rock.
// Past its edges the coarser shadow baked into the level's strip takes over (far).  Needs uSMb from CRAFT_SHADOW.
const ROCK_SHADOW=`uniform highp sampler2DShadow uRM; uniform vec3 uRMc,uRMh; uniform vec2 uRMq;   // its middle (from the camera), its half-sizes; one texel, on
float rockShadow(vec3 p,float far){ if(uRMq.y<.5) return far; vec3 q=uSMb*(p-uRMc)/max(uRMh,vec3(1e-3)); float e=max(abs(q.x),abs(q.y)); if(e>1.||abs(q.z)>1.) return far;
  vec3 u=vec3(q.xy*.5+.5,.5-.5*q.z); float o=uRMq.x*.6,k=(texture(uRM,u+vec3(-o,-o*.4,0.))+texture(uRM,u+vec3(o*.4,-o,0.))+texture(uRM,u+vec3(o,o*.4,0.))+texture(uRM,u+vec3(-o*.4,o,0.)))*.25;
  return mix(k,far,smoothstep(.88,1.,e)); }
`;
// How the Moon's dust and rock send sunlight back (lunar-Lambert, with the surge when the Sun is behind you): n, v to the eye, l to the Sun
const LUNAR=`float lunar(vec3 n,vec3 v,vec3 l){ float mu0=max(dot(n,l),0.),mu=max(dot(n,v),.03),al=acos(clamp(dot(l,v),-1.,1.));
  return (.78*2.*mu0/(mu0+mu)+.22*mu0)*(.25+.75*exp(-al/.6)+.35*exp(-al/.06)); }
`;
// Fresh rock and the light that reaches it out of the Sun.  Broken faces shine back much less toward the Sun than dust does, so each shows its own angle to it (mostly Lambert).
// A face in shadow is not black: on the Moon the light comes from the sunlit ground below it and, for a face turned from the Sun, from the sunlit wall it looks at.  away: how far the face
// looks along the ground away from the Sun (-1 to 1); up: its normal's z.  Both in units of a sunlit level surface, before the rock's own lightness.
const ROCK_LIGHT=`float rocky(vec3 n,vec3 v,vec3 l){ float mu0=max(dot(n,l),0.),mu=max(dot(n,v),.03),al=acos(clamp(dot(l,v),-1.,1.));
  return (.16*2.*mu0/(mu0+mu)+1.12*mu0)*(.34+.62*exp(-al/.8)+.20*exp(-al/.06)); }
float bounced(float away,float up){ return .040+.050*(.5-.5*up)+.055*sq(.5+.5*away)*sqrt(max(1.-up*up,0.)); }
`;
const NEAR='8.';                                          // alpha of the scene = NEAR / distance for ground and rock, 0 for craft and sky: the motion blur reads it

const GROUND_VS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec2 aPos;
uniform mat4 uVP; uniform float uHead,uCamH,uAzHalf,uDNear,uDFar,uInvTwoR;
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
  float th=(aPos.x*2.-1.)*uAzHalf+uHead;                            // the fan opens round the way the camera looks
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
uniform vec3 uSunTex,uGround; uniform float uCamH,uAmb,uSMax,uExp,uFill;
uniform vec4 uShA[12]; uniform vec4 uShB[12]; uniform int uShN;
uniform vec4 uScar[8]; uniform int uScarN;
uniform sampler2D uTrk; uniform vec4 uTrkP; uniform float uTrkX;
uniform sampler2D uSky; uniform float uSkyOn;                        // how much open sky each cell of the strip sees (baked in game.js, shadeRect)
out vec4 fragColor;
`+AIR+CRAFT_SHADOW+ROCK_SHADOW+ROCK_SKIN+LUNAR+ROCK_LIGHT+`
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
  float bounce=0.,open=1.,bare=0.,slope=0.; vec3 nR=vec3(0.,0.,1.);
  if(uTrkP.w>0.){ vec4 tk=texture(uTrk,vec2((vRel.x+uTrkX)*uTrkP.x+.5,(uTrkP.z+vRel.y)*uTrkP.y));
    float sl1=length(tk.gb),steep=smoothstep(.95,1.7,sl1),tal=smoothstep(.24,.52,sl1);          // steep: bare rock.  tal: slopes of rubble at the angle they came to rest
    vec2 tp=vec2(vRel.x+uTrkX,uTrkP.z+vRel.y),far=vec2(1.);                                      // metres across and along the strip, so the rock's markings stay on the rock
    if(uSkyOn>0.) far=texture(uSky,vec2((vRel.x+uTrkX)*uTrkP.x+.5,(uTrkP.z+vRel.y)*uTrkP.y)).rg;
    open=far.r; sh=min(sh,tk.a*rockShadow(vec3(vRel,vH-uCamH+.05),far.g)); bounce=.10*(1.-tk.a*far.g)+.02*steep;
    slope=tal; vec3 P=vec3(tp,tk.r),dx=dFdx(P),dy=dFdy(P);
    if(tal>0.){ vec3 g=normalize(vec3(-tk.gb,1.)),tip=vec3(0.); float li=1.; rockSkin(P,g,dx,dy,li,tip);
      float fresh=1.03*li*(1.+.12*beds(P)),rubble=mix(.45+.60*li,1.,smoothstep(300.,900.,length(vRel)));
      nR=unit(g-tip*mix(.75,1.15,steep),g); bare=mix(tal*.55,1.,steep);
      alb*=mix(1.+tal*(rubble*(.90+.25*vn2(tp*.11))-1.),1.,steep); alb=mix(alb,fresh,steep); }
    sl+=vec2(dot(tk.gb,uLt),dot(tk.gb,uLp)); }
  alb*=1.+.55*smoothstep(.0,.25,vFar);
  // fresh impact scars: a dark-floored pit with a bright thrown-out apron (the ground reacts)
  for(int i=0;i<uScarN;i++){ vec2 q=(vRel-uScar[i].xy)/max(uScar[i].z,1e-3); float r=length(q);
    if(r<4.){
    alb*=1.+uScar[i].w*(.55*exp(-max(r-1.,0.)*1.6)*step(.8,r)-.35*falls(.5,1.,r));
    sl+=vec2(dot(q,uLt),dot(q,uLp))/max(r,1e-4)*(.55*smoothstep(.15,.9,r)*falls(.95,1.25,r)-.25*smoothstep(.95,1.1,r)*falls(1.1,1.7,r))*uScar[i].w; } }
  vec3 n=normalize(vec3(-sl,1.));
  if(bare>0.) n=unit(mix(n,vec3(dot(nR.xy,uLt),dot(nR.xy,uLp),nR.z),bare),n);
  vec3 V=unit(vec3(-vRel,uCamH-vH),vec3(0.,0.,1.));
  vec3 v=vec3(dot(V.xy,uLt),dot(V.xy,uLp),V.z);
  float rk=bare*bare*bare,I=mix(lunar(n,v,uSunTex),rocky(n,v,uSunTex),rk);
  // shadows of the craft: blurred more the higher they fly (the sun is a disc, not a point)
  float shd=1.;
  for(int i=0;i<uShN;i++){
    vec2 q=vRel-uShA[i].xy; float s=max(uShA[i].z,1e-3),k=0.;
    if(abs(q.x)>s*2.2||abs(q.y)>s*2.2) continue;
    q=vec2(q.x*uShB[i].x+q.y*uShB[i].y,-q.x*uShB[i].y+q.y*uShB[i].x);
    if(uShB[i].w>.5){ vec2 t=vec2(q.x*uShB[i].z,q.y)/(2.*s)+.5; t.y=1.-t.y; k=textureLod(uShTex,t,uShA[i].w).r*step(abs(t.x-.5),.5)*step(abs(t.y-.5),.5); }
    else { float e=length(q/vec2(s,s*max(uShB[i].z,1e-3))),w=max(uShA[i].w,1e-3); k=falls(1.-w,1.+w,e); }
    shd*=1.-k;
  }
  if(uSMn>0) shd*=craftShadow(vec3(vRel,vH-uCamH),.0);
  // Creases and the feet of walls see little open space, so little bounced light finds its way in; even in sunlight their small self-shadows run together.
  float ao=mix(open*open,open,slope);
  vec3 col=uGround*alb*(I*sh*shd*mix(.62,1.,smoothstep(.25,.95,open))+(uAmb+mix(bounce,bounced(n.x,n.z),slope)*uFill*mix(.55,1.,shd))*ao);
  fragColor=keep(vec4(air(col,1./max(gl_FragCoord.w,1e-7))*uExp,clamp(`+NEAR+`*gl_FragCoord.w,0.,1.)));
}`;
const SKY_FS=FS_HEAD+`
uniform vec2 uRes; uniform vec3 uR,uU,uF; uniform vec2 uTan; uniform vec3 uEarth,uSun; uniform float uEarthR,uExp; uniform vec4 uAir; uniform float uAirH;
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
  vec3 ex=unit(cross(vec3(0.,0.,1.),uEarth),vec3(1.,0.,0.)),ey=cross(uEarth,ex);
  vec2 p=vec2(dot(d,ex),dot(d,ey))/max(sin(uEarthR),1e-5);
  float r2=dot(p,p);
  if(dot(d,uEarth)>0.&&r2<1.08){
    float nz=sqrt(max(1.-r2,0.));
    vec3 N=unit(p.x*ex+p.y*ey-nz*uEarth,-uEarth);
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
    e+=vec3(.05,.12,.34)*pow(max(1.-nz,0.),2.4)*day;
    float lim=falls(.965,1.,r2);
    col=e*day*lim+vec3(.05,.12,.32)*day*falls(1.,1.07,r2)*(1.-lim)*.5;
  }
  if(uAir.w>0.) col=mix(uAir.rgb,col,exp(-uAir.w*uAirH/max(d.z,.004)));
  fragColor=keep(vec4(col*uExp,0.));
}`;
const SPRITE_VS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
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
in vec2 vUV; uniform sampler2D uTex; uniform float uHdr,uGain,uAlpha,uExp; uniform vec3 uAdd,uTint;
out vec4 fragColor;
`+AIR+`
void main(){
  vec4 t=texture(uTex,vUV); if(t.a<.03) discard;
  vec3 lin=air(uHdr*pow(max(t.rgb,0.),vec3(2.2))*uGain*uTint+uAdd,1./max(gl_FragCoord.w,1e-7));
  fragColor=keep(vec4(lin*t.a*uExp,t.a)*uAlpha);
}`;
// Solid craft: real triangles at any attitude.  Three pictures of the craft (from above, from below, from behind) sit side by side in one texture and are
// laid on along the craft's own axes, whichever way each face points, so no unwrapping is needed.
const MESH_VS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN;
uniform mat4 uV,uP; uniform mat3 uM; uniform vec3 uC; uniform float uR;
out vec3 vO,vN,vNO,vW; flat out int vPart;
void main(){ vO=aP.xyz*uR; vPart=int(aP.w*32767.+.5); vNO=aN.xyz; vN=uM*aN.xyz; vW=uM*vO+uC; gl_Position=uP*(uV*vec4(vW,1.)); }`;
const MESH_FS=FS_HEAD+`
in vec3 vO,vN,vNO,vW; flat in int vPart;
uniform sampler2D uTex; uniform vec4 uBox[3],uCell[3],uEng[4]; uniform vec3 uSun,uAdd,uGlowC,uHeat,uTint; uniform float uSunK,uGain,uGlow,uExp,uHdr,uSelf;
uniform uint uBad;                                    // test switch (#nan): the bits written over the engine throats, 0 = off
uniform float uFloor; uniform vec4 uWall,uWallL;       // surroundings; walls left and right: foot and top (rise over run), then their light
out vec4 fragColor;
`+AIR+CRAFT_SHADOW+ENV_LOOK+`
vec3 art(int i,vec2 p,vec2 dx,vec2 dy){ vec2 k=uCell[i].zw*vec2(.5,-.5)/uBox[i].zw,q=clamp((p-uBox[i].xy)/uBox[i].zw*.5+.5,.004,.996); return pow(max(textureGrad(uTex,uCell[i].xy+vec2(q.x,1.-q.y)*uCell[i].zw,dx*k,dy*k).rgb,0.),vec3(2.2)); }
// What the craft sees along a direction, blurred by how rough the surface is: the level's environment map, with the canyon walls that stand beside it right now laid over it.
vec3 around(vec3 d,float rough){ vec3 e=envShine(d,rough)*mix(uFloor,1.,smoothstep(-.10,.05,d.z));
  float q=d.z/max(abs(d.x),.04),w=.06+rough*.9; vec2 f=d.x<0.?uWall.xy:uWall.zw; float l=d.x<0.?uWallL.x:uWallL.y;
  return mix(e,uWallL.z*l*vec3(1.06,1.,.92),smoothstep(f.x-w,f.x+w,q)*(1.-smoothstep(f.y-w,f.y+w,q))*step(f.x,f.y)); }
void main(){
  vec3 N=unit(vN,vec3(0.,0.,1.)),V=unit(-vW,vec3(0.,-1.,0.)),o=unit(vNO,vec3(0.,0.,1.));                                      // world normal, direction to the eye, normal along the craft's own axes
  float wr=smoothstep(.62,.84,-o.y),wt=smoothstep(-.10,.10,o.z);
  vec3 dx=dFdx(vO),dy=dFdy(vO);
  vec3 c=mix(mix(art(1,vO.xy,dx.xy,dy.xy),art(0,vO.xy,dx.xy,dy.xy),wt),art(2,vO.xz,dx.xz,dy.xz),wr);
  float eR=9.,eA=0.; for(int i=0;i<4;i++){ vec2 q=vO.xz-uEng[i].xz; float r=length(q)/max(uEng[i].w,1e-3); if(r<eR){eR=r;eA=angle(q.y,q.x);} }   // distance from the nearest engine's axis, in nozzle radii
  // ---- material: four named terms.  Light painted into the art is pressed flat first, so what shines is the real light. ----
  float lum=dot(c,vec3(.3333)),line=vPart==0?smoothstep(.16,.50,min(c.g*1.25,c.b)):0.;          // the bright painted lines light themselves
  vec3 albedo=mix(vec3(lum),c*uTint,.82)*(1.-line)*1.6/(1.+18.*lum),emissive=c*line*.78;
  float roughness=.30+.16*falls(.004,.02,lum),metalness=.55;                                // painted metal; the darker insets are duller
  if(vPart==1){ // nozzles: dark hot metal in overlapping petals, with bands along them, glowing where the flame has heated them
    float pw=fwidth(eA)*1.6+.02,pet=smoothstep(0.,pw,abs(fract(eA*2.5465+.5)-.5)*.785-.02),band=smoothstep(.35,.65,abs(fract(vO.y*3.2)-.5)*2.);
    albedo=vec3(.16,.17,.20)*mix(.35,1.,pet)*mix(.75,1.,band); roughness=mix(.42,.28,band); metalness=.92;
    emissive=uHeat*falls(-1.,.1,o.y)*falls(.75,1.25,eR); }
  if(vPart==2){ // the throat: a white-hot middle, a darker ring, then the lit inner wall
    float core=exp(-eR*eR*7.),ring=exp(-sq((eR-.80)/.10)),mid=exp(-sq((eR-.50)/.07));
    albedo=vec3(.02); metalness=.6; emissive=uGlowC*(1.5*core+.42*ring+.30*mid+.10)+vec3(.5,.55,.5)*core; }
  // ---- light: each term on its own line, linear and unclamped.  One unit of sun is what the ground pass uses, so craft and ground answer the same Sun. ----
  float nl=max(dot(N,uSun),0.),nv=max(dot(N,V),1e-3); vec3 H=unit(uSun+V,N),Rf=reflect(-V,N);
  float own=uSelf>0.?craftShadow(vW+N*.07,.004):1.;
  vec3 sunC=vec3(1.,.97,.92)*max(uSunK*1.6667-.6667,0.)*own,F0=mix(vec3(.04),albedo*1.5+.05,metalness),dif=albedo*(1.-metalness*.55);
  float a=roughness*roughness,nh=clamp(dot(N,H),0.,1.),dn=nh*nh*(a*a-1.)+1.,k=a*.5;
  float gl1=clamp(1.-dot(V,H),0.,1.); vec3 Fh=F0+(1.-F0)*sq(sq(gl1))*gl1;
  vec3 sunTerm=dif*sunC*nl*1.25;
  vec3 wallIn=uWallL.z*(uWallL.x*max(-N.x,0.)*clamp(uWall.y-uWall.x,0.,1.)+uWallL.y*max(N.x,0.)*clamp(uWall.w-uWall.z,0.,1.))*vec3(1.06,1.,.92)*.6;
  vec3 fillTerm=dif*(envSoft(N)*uFloor+wallIn)*2.2;                                 // soft light: all the ground, wall and Earth that this face sees
  vec3 specTerm=min(sunC*nl*Fh*(a*a/(dn*dn))*.25/max((nl*(1.-k)+k)*(nv*(1.-k)+k),.05),vec3(5.));
  vec3 envTerm=around(Rf,roughness)*envFresnel(F0,roughness,nv)*2.2;                                           // shine: the surroundings along the mirror direction, stronger at a glancing angle
  /*TERMS*/
  vec3 lin=uHdr*uGain*(sunTerm+fillTerm+specTerm+envTerm+uAdd)+emissive*uGlow*(vPart==2?1.:uHdr*uGain);
  fragColor=keep(vec4(air(lin,length(vW))*uExp,0.));                                                    // linear HDR; tone mapping is the post pass's job
  if(uBad!=0u&&vPart==2) fragColor=vec4(uBad==1u?0.:uintBitsToFloat(uBad));
}`;
// Loose rock (part 3 of the mesh format): the kit's blocks, many at a time, each with its own turn, size and place in the level.  Same Sun, dust and shadows as the ground pass.
const ROCK_VS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; layout(location=2) in vec3 aX; layout(location=3) in vec3 aY; layout(location=4) in vec3 aZ; layout(location=5) in vec3 aC; layout(location=6) in vec3 aK;   // turn and size; place; seed, shade, ground under its middle that is not in the strip
uniform mat4 uV,uP; uniform vec3 uCam; uniform float uR; uniform sampler2D uTrk; uniform vec4 uTrkP;
out vec3 vL,vN,vW,vK; out float vAo,vUp; flat out float vTone;
void main(){ mat3 M=mat3(aX,aY,aZ); vL=M*(aP.xyz*uR)+aC; vN=M*aN.xyz; vW=vL-uCam; vAo=aN.w; vK=aK; vTone=fract(sin(dot(floor(aN.xyz*511.+.5),vec3(12.9898,78.233,37.719))+aK.x)*4375.85)-.5;      // each face its own shade, a little
 
  vUp=vL.z-aK.z-textureLod(uTrk,vec2(vL.x*uTrkP.x+.5,vL.y*uTrkP.y),0.).r; gl_Position=uP*(uV*vec4(vW,1.)); }`;
const ROCK_FS=FS_HEAD+`
in vec3 vL,vN,vW,vK; in float vAo,vUp; flat in float vTone; out vec4 fragColor;
uniform vec3 uSun,uGround; uniform float uAmb,uExp,uFill; uniform sampler2D uTrk; uniform vec4 uTrkP;
`+AIR+CRAFT_SHADOW+ROCK_SHADOW+ROCK_SKIN+LUNAR+ROCK_LIGHT+`
void main(){
  vec3 N=unit(vN,vec3(0.,0.,1.)),p=vL+vK.x*vec3(37.7,0.,11.3),tip=vec3(0.); float li=1.; rockSkin(p,N,dFdx(vL),dFdy(vL),li,tip);
  float up=max(vUp,0.),dust=max(smoothstep(.72,.93,N.z),.6*falls(0.,1.1,vUp)*smoothstep(-.1,.5,N.z));   // dust lies on the tops and is banked against the foot; broken faces are fresh
  float nl=dot(N,uSun); vec3 n=unit(N-tip*min(1.,2.2*abs(nl)+.15),N);                                    // the relief can never turn a face that the Sun grazes away from it: that is what made black patches
  float alb=mix(1.03*(1.+.36*vTone)*(1.+.05*beds(vL+vK.x*9.)),1.02,dust)*max(li,.2)*vK.y;
  float sky=vAo*mix(.22,1.,smoothstep(-.4,2.6,vUp));
  float sz=max(uSun.z,.01),lit=textureLod(uTrk,vec2((vL.x-uSun.x*up/sz)*uTrkP.x+.5,(vL.y-uSun.y*up/sz)*uTrkP.y),1.6).a;   // the walls' shadow, read where this ray of sun would have reached the ground; softened, because the strip's 2 m cells drew it on tall faces as a curtain of stripes
  float sh=uFill>1.? rockShadow(vW+N*.30,lit) : lit*rockShadow(vW+N*.30,1.); if(uSMn>0) sh*=craftShadow(vW,.0);      // uFill over 1: the deep canyon, whose walls are all blocks, so the sharp picture holds everything that throws a shadow near by
  vec3 V=unit(-vW,N); float I=mix(rocky(n,V,uSun),lunar(n,V,uSun),dust)*step(0.,nl),fill=bounced(-dot(n.xy,uSun.xy)/max(length(uSun.xy),1e-3),n.z);
  vec3 col=uGround*alb*(I*sh*mix(.6,1.,smoothstep(.1,.6,sky))+(uAmb+fill*uFill)*mix(.25,1.,sky));
  fragColor=keep(vec4(air(col,length(vW))*uExp,clamp(`+NEAR+`*gl_FragCoord.w,0.,1.))); }`;
const ROCKSUN_VS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec4 aP; layout(location=2) in vec3 aX; layout(location=3) in vec3 aY; layout(location=4) in vec3 aZ; layout(location=5) in vec3 aC;
uniform mat3 uSMb; uniform vec3 uRMc,uRMh; uniform float uR;
void main(){ vec3 q=uSMb*(mat3(aX,aY,aZ)*(aP.xyz*uR)+aC-uRMc)/uRMh; gl_Position=vec4(q.xy,-q.z,1.); }`;
// The craft's outline seen from the Sun, for CRAFT_SHADOW
const OUT_VS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec4 aP; uniform mat3 uM,uSMb; uniform float uR,uRad;
void main(){ vec3 q=uSMb*(uM*(aP.xyz*uR))/max(uRad,1e-3); gl_Position=vec4(q.xy,-q.z,1.); }`;
const OUT_FS=`#version 300 es
`+PREC+`void main(){}`;
// The level's surroundings as a small picture wrapped round the craft, made once at load: uPass 0 draws it, 1 blurs it for rough surfaces (GGX), 2 gathers it for soft light.
// The ground in it uses the ground pass's own colour and phase curve.  The Sun itself is left out: it is lit directly, so that its shadows work.
const ENV_FS=FS_HEAD+`
uniform int uPass,uFace; uniform float uSize,uRough,uEarthR; uniform vec3 uGround,uSun,uEarth; uniform vec4 uAir; uniform float uAmb; uniform samplerCube uSrc; out vec4 fragColor;
float h21(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y); }
vec3 look(vec3 d){
  float hill=.03+.05*vn(vec2(angle(d.x,d.y)*4.+9.,3.));                                            // a low broken skyline
  if(d.z<hill){ float mu=max(-d.z,.06),mu0=uSun.z,al=acos(clamp(dot(uSun,-d),-1.,1.)); vec2 g=d.xy/max(-d.z,.05)*12.;
    float f=.25+.75*exp(-al/.6)+.35*exp(-al/.06),I=(.78*2.*mu0/max(mu0+mu,1e-3)+.22*mu0)*f;
    vec3 c=uGround*(.62+.55*vn(g*.09+3.)+.30*vn(g*.35))*I*.9+uGround*uAmb; return uAir.w>0.?mix(uAir.rgb,c,exp(-uAir.w*12./mu)):c; }
  if(dot(d,uEarth)>cos(uEarthR*1.4)) return vec3(.10,.16,.30);
  return uAir.w>0.?mix(uAir.rgb,vec3(0.),exp(-uAir.w*9000./max(d.z,.02))):vec3(0.); }
void main(){
  vec2 p=gl_FragCoord.xy/uSize*2.-1.;
  vec3 N=normalize(uFace==0?vec3(1.,-p.y,-p.x):uFace==1?vec3(-1.,-p.y,p.x):uFace==2?vec3(p.x,1.,p.y):uFace==3?vec3(p.x,-1.,-p.y):uFace==4?vec3(p.x,-p.y,1.):vec3(-p.x,-p.y,-1.));
  if(uPass==0){ fragColor=keep(vec4(look(N),1.)); return; }
  vec3 T=normalize(cross(abs(N.z)<.9?vec3(0.,0.,1.):vec3(1.,0.,0.),N)),B=cross(N,T),s=vec3(0.); float w=0.,a=uRough*uRough;
  for(int i=0;i<96;i++){ float u=(float(i)+.5)/96.,ph=float(i)*2.399963;
    if(uPass==2){ float r=sqrt(u); s+=textureLod(uSrc,T*(r*cos(ph))+B*(r*sin(ph))+N*sqrt(1.-u),2.).rgb; w+=1.; }
    else { float ct=sqrt(max((1.-u)/(1.+(a*a-1.)*u),0.)),st=sqrt(max(1.-ct*ct,0.)); vec3 H=T*(st*cos(ph))+B*(st*sin(ph))+N*ct,L=2.*dot(N,H)*H-N; float nl=dot(N,L); if(nl>0.){ s+=textureLod(uSrc,L,1.+2.*uRough).rgb*nl; w+=nl; } } }
  fragColor=keep(vec4(s/max(w,1e-3),1.));
}`;
// Motion blur: where was this bit of ground a moment ago?  Alpha holds NEAR / distance, so each point is put back in the world, moved by how far the camera
// travelled while the shutter was open, and smeared between the two.  Craft and sky have alpha 0: they stay sharp and never bleed into the ground.
const BLUR_FS=FS_HEAD+`
uniform sampler2D uScene; uniform float uNear; uniform vec2 uOut,uTan; uniform vec3 uR,uU,uF,uMove; uniform mat4 uVP; uniform float uMax; uniform int uN; out vec4 fragColor;
void main(){
  vec2 uv=gl_FragCoord.xy/uOut,nd=uv*2.-1.; vec4 c=keep(textureLod(uScene,uv,0.)); fragColor=c; if(uN==0||c.a<.004) return;   // no taps: only the clean copy that the glow is made from
  vec4 q=uVP*vec4((uNear/c.a)*(uF+nd.x*uTan.x*uR+nd.y*uTan.y*uU)+uMove,1.); if(q.w<1e-3) return;
  vec2 v=(nd-q.xy/q.w)*.5; float l=length(v*uOut); if(l<.75) return;
  v*=min(1.,uMax/l); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),w=.35; vec3 s=c.rgb*w;
  for(int i=0;i<uN;i++){ vec4 t=keep(textureLod(uScene,uv+v*((float(i)+j)/float(uN)-.5),0.)); float k=smoothstep(.15,.6,t.a/c.a); s+=t.rgb*k; w+=k; }
  fragColor=keep(vec4(s/w,c.a));
}`;
// instanced glows: flashes, shells, dust
const GLOW_VS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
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
  if(vKind==2){ float a=angle(p.y,p.x); float sp=pow(abs(cos(a*2.)),40.)+.5*pow(abs(cos(a*2.+.785)),60.); g+=sp*exp(-r*3.2)*.9; }
  if(vKind==3){ float ring=exp(-sq((r-.72)/.045)); g=g*.35+ring*.55; }
  if(vKind==4){ g=falls(.2,1.,r)*(.55+.45*falls(0.,.9,abs(p.x)))*smoothstep(-1.,-.2,p.y); }
  if(vKind==5){ float rr=r/.80,zz=sqrt(max(1.-rr*rr,0.)); vec2 q=p/.80/(1.+zz)*7.5;                     // shield: a dome of six-sided cells, bright at the limb
    vec2 ha=mod(q,vec2(1.,1.732))-vec2(.5,.866),hb=mod(q+vec2(.5,.866),vec2(1.,1.732))-vec2(.5,.866);
    float cell=sqrt(min(dot(ha,ha),dot(hb,hb))),edge=smoothstep(.40,.50,cell),inside=step(rr,1.);
    g=exp(-sq((r-.775)/.035))*.9+(edge*(.05+.6*rr*rr*rr)+.02)*inside; }
  g*=falls(.82,1.,r);
  if(vKind==4) fragColor=keep(vec4(vCol.rgb*.6*g*vCol.a*uExp,g*vCol.a)); else { vec3 q=vCol.rgb*g*vCol.a*uExp; fragColor=keep(vec4(q,clamp(max(q.r,max(q.g,q.b))*1.5-.15,0.,1.))); }
}`;
// instanced ribbons: tracers, sparks, exhaust
const RIB_VS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec2 aPos; layout(location=1) in vec3 aA; layout(location=2) in vec3 aB; layout(location=3) in vec2 aWK; layout(location=4) in vec4 aCol;
uniform mat4 uV,uP; uniform vec3 uCamO;
out vec2 vQ; out vec4 vCol; flat out int vKind;
void main(){
  vec3 a=(uV*vec4(aA-uCamO,1.)).xyz,b=(uV*vec4(aB-uCamO,1.)).xyz;
  float t=aPos.y*.5+.5; vec3 c=mix(a,b,t);
  vec3 side=cross(b-a,c); float sl=dot(side,side); side=sl>1e-16?side*inversesqrt(sl):vec3(0.);                 // a ribbon seen exactly end on, or with no length, has no side: draw nothing
  c+=side*aPos.x*aWK.x; vQ=vec2(aPos.x,t); vCol=aCol; vKind=int(aWK.y+.5);
  gl_Position=uP*vec4(c,1.);
}`;
const RIB_FS=FS_HEAD+`
in vec2 vQ; in vec4 vCol; flat in int vKind; uniform float uExp; out vec4 fragColor;
void main(){
  float x=vQ.x,t=clamp(vQ.y,0.,1.),g;                                                              // at a multisampled edge t is read outside the ribbon and passes 1: pow(1.-t,1.6) was then NaN on Apple's chips, the black block of 2026-12-29
  if(vKind==0){ g=exp(-x*x*9.)*smoothstep(0.,.75,t)*falls(.93,1.,t); g+=.25*exp(-x*x*2.)*smoothstep(0.,.9,t)*falls(.8,1.,t); }
  else if(vKind==2){ g=(exp(-x*x*10.)+.18*exp(-x*x*2.))*smoothstep(0.,.10,t)*falls(.90,1.,t); }                     // laser bolt: even along its length
  else { g=exp(-x*x*5.)*pow(1.-t,1.6)*smoothstep(0.,.06,t); }
  vec3 q=vCol.rgb*g*vCol.a*uExp; fragColor=keep(vec4(q,clamp(max(q.r,max(q.g,q.b))*1.5-.15,0.,1.)));
}`;
// the shared toolkit grade (toolkit/photoreal/shaders.js POST): bloom from mips, ACES, grain
const POST_FS=FS_HEAD+`
out vec4 fragColor;
uniform sampler2D uScene; uniform vec2 uOut; uniform float uSS; uniform float uExposure; uniform float uSeed; uniform vec3 uGrade; uniform float uEdge,uGlow,uFlip,uShow; uniform vec2 uOrg;      // uOrg: the corner of the rectangle on the screen; uFlip 1: left and right changed over, as in a mirror; uShow: how solid
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec3 seen(sampler2D t,vec2 u,float lod){ return keep(textureLod(t,u,lod).rgb); }
float lm(vec2 u){ vec3 c=seen(uScene,u,0.); float l=dot(c,vec3(.299,.587,.114)); return sqrt(l/(1.+l)); }
// Edge filter for targets without multisampling: find which way the edge runs from the four corners, then average along it (weighted so a bright side cannot swamp a dark one)
vec3 smoothEdge(vec2 uv){ vec2 p=1./uOut; float a=lm(uv+p*vec2(-.5,-.5)),b=lm(uv+p*vec2(.5,-.5)),c=lm(uv+p*vec2(-.5,.5)),d=lm(uv+p*vec2(.5,.5)),lo=min(min(a,b),min(c,d)),hi=max(max(a,b),max(c,d));
  vec3 m=seen(uScene,uv,0.); if(hi-lo<max(.035,hi*.12)) return m;
  vec2 g=vec2(-((a+b)-(c+d)),((a+c)-(b+d))); g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-6.,6.)*p;
  vec3 s=vec3(0.); float w=0.; for(int i=0;i<4;i++){ vec3 t=seen(uScene,uv+g*(float(i)/3.-.5),0.); float k=1./(1.+max(t.r,max(t.g,t.b))); s+=t*k; w+=k; } return s/w; }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 bloom(sampler2D t,vec2 uv,float base,float ex){                                               // soft glow, read from the scene's own mip levels
  return max(seen(t,uv,base+2.)*ex-1.0,0.)*.45+max(seen(t,uv,base+3.5)*ex-.85,0.)*.40+max(seen(t,uv,base+5.)*ex-.7,0.)*.30+seen(t,uv,base+6.5)*ex*.045; }
vec3 tone(vec3 c,float r2){ return pow(aces(c*(1.-.55*smoothstep(.12,.62,r2))),vec3(1./2.2)); }     // vignette, film curve, display gamma
vec3 grade(vec3 c,vec3 g){ c=mix(c,c*c*(3.-2.*c),.28); c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,g.x); return c*mix(vec3(1.),vec3(1.03,1.,.95),g.y); }
void main(){
  vec2 uv=(gl_FragCoord.xy-uOrg)/uOut; if(uFlip>.5) uv.x=1.-uv.x;
  float base=log2(max(uSS,1.));
  vec2 c=uv-.5; float r2=dot(c,c);
  vec2 off=c*r2*.0022;
  vec3 col=vec3(seen(uScene,uv+off,base).r,seen(uScene,uv,base).g,seen(uScene,uv-off,base).b)*uExposure;
  if(uEdge>0.) col=smoothEdge(uv)*uExposure;
  col=grade(tone(uGlow>0.?col+bloom(uScene,uv,base,uExposure):col,r2),uGrade);
  col+=(hash12(gl_FragCoord.xy+uSeed)-.5)*.030*(1.-dot(col,vec3(.299,.587,.114))*.6);
  fragColor=vec4(keep(col),uShow);
}`;

// ---- the self-contained stages: each takes textures, numbers and matrices, and knows nothing of this game or its scene.  Written to be lifted into a shared module ----
function Stages(gl,prog){
  const P={env:prog(TRI_VS,ENV_FS),blur:prog(TRI_VS,BLUR_FS),post:prog(TRI_VS,POST_FS)},vao=gl.createVertexArray(),b=gl.createBuffer();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  const use=(p,f,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.useProgram(p);gl.bindVertexArray(vao);return p.u;};
  const input=(t,loc)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc,0);},draw=()=>{gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);};
  // a texture that can be drawn into: {t: texture, f: framebuffer}
  const target=(w,h,fmt,mips)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,mips?Math.floor(Math.log2(Math.max(w,h)))+1:1,fmt,w,h);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,f};};
  // anti-aliasing 1: average the samples of a multisampled target (from) into a plain one (to), then let the device forget the samples
  function resolve(from,to,w,h){ gl.bindFramebuffer(gl.READ_FRAMEBUFFER,from);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,to);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]); }
  // motion blur.  o: scene (colour, with near/distance in alpha, 0 = keep sharp), w, h, near, R U F tan VP (camera, eye at the origin), move (metres while the shutter is open), max (pixels), taps
  function motionBlur(f,o){ const u=use(P.blur,f,o.w,o.h);input(o.scene,u.uScene);gl.uniform2f(u.uOut,o.w,o.h);gl.uniform1f(u.uNear,o.near);gl.uniform2fv(u.uTan,o.tan);gl.uniform3fv(u.uR,o.R);gl.uniform3fv(u.uU,o.U);gl.uniform3fv(u.uF,o.F);
    gl.uniform3fv(u.uMove,o.move);gl.uniformMatrix4fv(u.uVP,false,o.VP);gl.uniform1f(u.uMax,o.max);gl.uniform1i(u.uN,o.taps);draw(); }
  // soft glow, first half: smaller and smaller copies of the scene.  The second half is bloom() in POST_FS, which adds them back
  function bloom(t){ gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D); }
  // the picture on screen: edge filter (anti-aliasing 2, edge 1 = on), glow, tone curve, grade, grain.  o: scene (with its small copies), w, h, exposure, edge, seed, grade [saturation, warmth, 0].  For a small picture laid over another: x, y (its corner), flip, show (under 1: see-through)
  function finish(f,o){ const u=use(P.post,f,o.w,o.h),sw=o.show==null?1:o.show;gl.viewport(o.x||0,o.y||0,o.w,o.h);if(sw<1){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);}input(o.scene,u.uScene);gl.uniform2f(u.uOrg,o.x||0,o.y||0);gl.uniform1f(u.uFlip,o.flip?1:0);gl.uniform1f(u.uShow,sw);gl.uniform2f(u.uOut,o.w,o.h);gl.uniform1f(u.uSS,1);gl.uniform1f(u.uExposure,o.exposure);gl.uniform1f(u.uEdge,o.edge);gl.uniform1f(u.uGlow,o.glow===false?0:1);gl.uniform1f(u.uSeed,o.seed);gl.uniform3fv(u.uGrade,o.grade);draw(); }
  function cube(n,lv,fmt){ const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_CUBE_MAP,t);gl.texStorage2D(gl.TEXTURE_CUBE_MAP,lv,fmt,n,n);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,lv>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t; }
  // the surroundings as two small cubes for ENV_LOOK: spec (blurrier in each level) and soft.  o: sun, earth (directions), earthR, ground (colour), amb, air [r,g,b,per metre], hdr.  What they show is look() in ENV_FS
  function surroundings(o){ const n=64,lv=5,fmt=o.hdr?gl.RGBA16F:gl.RGBA8,src=cube(n,7,fmt),spec=cube(n,lv,fmt),soft=cube(8,1,fmt),f=gl.createFramebuffer(),u=use(P.env,f,n,n);
    gl.uniform3fv(u.uGround,o.ground);gl.uniform1f(u.uAmb,o.amb);gl.uniform3fv(u.uSun,o.sun);gl.uniform3fv(u.uEarth,o.earth);gl.uniform1f(u.uEarthR,o.earthR);gl.uniform4fv(u.uAir,o.air);
    const run=(t,m,l,pass,rough)=>{gl.uniform1i(u.uPass,pass);gl.uniform1f(u.uSize,m);gl.uniform1f(u.uRough,rough);gl.viewport(0,0,m,m);
      for(let i=0;i<6;i++){gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,t,l);gl.uniform1i(u.uFace,i);gl.drawArrays(gl.TRIANGLES,0,3);}};
    gl.uniform1i(u.uSrc,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_CUBE_MAP,soft);run(src,n,0,0,0);                       // (another cube stands in while the source is being drawn)
    gl.bindTexture(gl.TEXTURE_CUBE_MAP,src);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    for(let l=0;l<lv;l++)run(spec,n>>l,l,1,Math.max(.06,l/(lv-1)));
    run(soft,8,0,2,1);gl.deleteTexture(src);gl.deleteFramebuffer(f);gl.bindVertexArray(null);return {spec,soft,top:lv-1}; }
  return {target,resolve,motionBlur,bloom,finish,surroundings};
}

function create(canvas,opt){
  opt=opt||{};
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:!!opt.preserve});
  if(!gl)throw new Error('This device has no WebGL2.');
  const EXT={f:!!gl.getExtension('EXT_color_buffer_float'),h:!!gl.getExtension('EXT_color_buffer_half_float')},hdrOK=!/hdr=0/.test(location.hash)&&(EXT.f||EXT.h);          // no 32-bit float texture is used anywhere, so float_linear is not needed
  const ANISO=gl.getExtension('EXT_texture_filter_anisotropic');
  function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('SHADER: '+gl.getShaderInfoLog(s));return s;}
  // for checks on real hardware: #off=<names> leaves stages out (bloom, blur, msaa, mesh, rock, glow, rib, sprite, outline) or single terms of the craft's light (tsun, tfill, tspec, tenv, temit, tself), or the rear view (mirror); off=guard takes the keep() guards out, to see whether a source is really clean; #hdr=0 uses 8-bit targets
  const OFF=new Set((/off=([\w,]+)/.exec(location.hash)||['',''])[1].split(',')),TERMS={tsun:'sunTerm',tfill:'fillTerm',tspec:'specTerm',tenv:'envTerm',temit:'emissive'};
  const terms=src=>src.replace('/*TERMS*/',Object.keys(TERMS).filter(k=>OFF.has(k)).map(k=>TERMS[k]+'=vec3(0.);').join(''));
  function prog(vs,fs){if(OFF.has('guard'))fs=fs.replace(/float keep1\([^}]*\}/,'float keep1(float x,float top){ return x; }');const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('LINK: '+gl.getProgramInfoLog(p));
    const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}
    p.u=u;return p;}
  const P={ground:prog(GROUND_VS,GROUND_FS),sky:prog(TRI_VS,SKY_FS),sprite:prog(SPRITE_VS,SPRITE_FS),mesh:prog(MESH_VS,terms(MESH_FS)),glow:prog(GLOW_VS,GLOW_FS),rib:prog(RIB_VS,RIB_FS),out:prog(OUT_VS,OUT_FS),rock:prog(ROCK_VS,ROCK_FS),rocksun:prog(ROCKSUN_VS,OUT_FS)},X=Stages(gl,prog);

  // ---- geometry ----
  const buf=(data,target,usage)=>{const b=gl.createBuffer();gl.bindBuffer(target||gl.ARRAY_BUFFER,b);gl.bufferData(target||gl.ARRAY_BUFFER,data,usage||gl.STATIC_DRAW);return b;};
  const quadB=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1])),triB=buf(new Float32Array([-1,-1,3,-1,-1,3]));
  const vao=(b)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);return v;};
  const quadVAO=vao(quadB),triVAO=vao(triB);
  const GX=opt.gx||420,GY=opt.gy||340;
  const BX=48,BY=120,fan=(GX,GY)=>{const v=new Float32Array((GX+1)*(GY+1)*2);let k=0;for(let j=0;j<=GY;j++)for(let i=0;i<=GX;i++){v[k++]=i/GX;v[k++]=j/GY;}
    const ix=new Uint32Array(GX*GY*6);k=0;for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const a=j*(GX+1)+i,b=a+1,c=a+GX+1,d=c+1;ix[k++]=a;ix[k++]=b;ix[k++]=c;ix[k++]=b;ix[k++]=d;ix[k++]=c;}
    const va=vao(buf(v));buf(ix,gl.ELEMENT_ARRAY_BUFFER);return va;},gridVAO=fan(GX,GY),gridBack=fan(BX,BY);                       // the ground's fan of rays and rings, and a coarser one for the rear view
  const MAXG=600,MAXR=1400;
  const lights=()=>({glow:new Float32Array(MAXG*11),puff:new Float32Array(MAXG*11),rib:new Float32Array(MAXR*12),nGlow:0,nPuff:0,nRib:0}),ML=lights(),RL=lights();      // for the main view, and for the rear view
  let split=null;
  const glowB=buf(ML.glow.byteLength,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW),ribB=buf(ML.rib.byteLength,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);
  // o, only while a rear view is shown: {behind: lights further back than this (y) are drawn in it, cut: those further back than this are left out of the main view}
  function begin(o){ split=o||null;ML.nGlow=ML.nPuff=ML.nRib=RL.nGlow=RL.nPuff=RL.nRib=0; }
  // kind: 1 soft glow, 2 star flash, 3 thin shell, 4 dust (alpha-blended), 5 shield dome
  function glow(x,y,z,size,aspect,roll,kind,r,g,b,gain){ if(split){if(y<split.behind)putGlow(RL,x,y,z,size,aspect,roll,kind,r,g,b,gain);if(y<split.cut)return;}putGlow(ML,x,y,z,size,aspect,roll,kind,r,g,b,gain); }
  function putGlow(l,x,y,z,size,aspect,roll,kind,r,g,b,gain){
    const dust=kind===4,arr=dust?l.puff:l.glow,n=dust?l.nPuff:l.nGlow;if(n>=MAXG)return;const o=n*11;
    arr[o]=x;arr[o+1]=y;arr[o+2]=z;arr[o+3]=size;arr[o+4]=size*aspect;arr[o+5]=roll*D2R;arr[o+6]=kind;arr[o+7]=r;arr[o+8]=g;arr[o+9]=b;arr[o+10]=gain;
    if(dust)l.nPuff++;else l.nGlow++;}
  // kind: 0 tracer or spark (head at b), 1 exhaust (bright at a), 2 laser bolt
  function rib(ax,ay,az,bx,by,bz,w,kind,r,g,b,gain){ if(split){if(Math.max(ay,by)<split.behind)putRib(RL,ax,ay,az,bx,by,bz,w,kind,r,g,b,gain);if(Math.min(ay,by)<split.cut)return;}putRib(ML,ax,ay,az,bx,by,bz,w,kind,r,g,b,gain); }
  function putRib(l,ax,ay,az,bx,by,bz,w,kind,r,g,b,gain){
    if(l.nRib>=MAXR)return;const o=l.nRib*12,q=l.rib;
    q[o]=ax;q[o+1]=ay;q[o+2]=az;q[o+3]=bx;q[o+4]=by;q[o+5]=bz;q[o+6]=w;q[o+7]=kind;q[o+8]=r;q[o+9]=g;q[o+10]=b;q[o+11]=gain;l.nRib++;}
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
    const [j,b]=await Promise.all([fetch(A+name+'.json').then(r=>r.json()),fetch(A+name+'.bin').then(r=>r.arrayBuffer()),/^kit_/.test(name)?0:loadTex(name+'_art',A+name+'_art.jpg','clamp')]);
    const v=gl.createVertexArray();gl.bindVertexArray(v);const vb=buf(new Int16Array(b,0,j.v*8));
    for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.SHORT,true,16,i*8);}
    buf(new Uint16Array(b,j.v*16,j.i),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
    if(j.rock){ mesh[name]={vao:v,n:j.i,r:j.r,rock:true,lods:j.lods,bbox:j.bbox,foot:j.foot||null,V:new Int16Array(b,0,j.v*8),I:new Uint16Array(b,j.v*16,j.lods[0][1]),mid:new Uint16Array(b,j.v*16+j.lods[1][0]*2,j.lods[1][1])};return; }      // the block's points stay at hand: the game makes the shape you hit from them
    const c=j.cells,k=['top','under','rear'];mesh[name]={vao:v,n:j.i,r:j.r,vb,pts:new Int16Array(b,0,j.v*8),idx:new Uint16Array(b,j.v*16,j.i),engines:j.engines,eng:new Float32Array([0,1,2,3].flatMap(i=>j.engines[i]||[99,0,99,1])),box:new Float32Array(k.flatMap(q=>j.views[q])),cell:new Float32Array(k.flatMap(q=>c[q]))}; }
  // Attitude in degrees: roll + right wing down, pitch + nose up, yaw + nose to the right.  Column-major, and the scale is in it.
  function meshMat(o){ const r=(o.roll||0)*D2R,p=(o.pitch||0)*D2R,w=-(o.yaw||0)*D2R,k=o.scale||1,cr=Math.cos(r)*k,sr=Math.sin(r)*k,cp=Math.cos(p),sp=Math.sin(p),cw=Math.cos(w),sw=Math.sin(w);
    return [cr*cw-sw*sp*sr,cr*sw+cw*sp*sr,-cp*sr, -sw*cp*k,cw*cp*k,sp*k, sr*cw+sw*sp*cr,sr*sw-cw*sp*cr,cp*cr]; }
  function meshAt(o,x,y,z){ const m=meshMat(o);return [o.x+m[0]*x+m[3]*y+m[6]*z,o.y+m[1]*x+m[4]*y+m[7]*z,o.z+m[2]*x+m[5]*y+m[8]*z]; }   // a point on the craft -> the world: nozzles, guns, wingtips
  // Parts that can be left out of a mesh: cuts = {name: (x,y,z) => true for the triangles to drop, by their middle, in metres on the craft}.  Then o.hide = 'name', or '' for the whole craft; its shadow follows
  function setCuts(name,cuts){ const m=mesh[name];if(!m||!m.pts)return;m.cut={};for(const k in cuts){ const o=[],V=m.pts,I=m.idx,q=m.r/32767/3;
      for(let i=0;i<I.length;i+=3){const a=I[i]*8,b=I[i+1]*8,c=I[i+2]*8;if(!cuts[k]((V[a]+V[b]+V[c])*q,(V[a+1]+V[b+1]+V[c+1])*q,(V[a+2]+V[b+2]+V[c+2])*q))o.push(I[i],I[i+1],I[i+2]);}
      const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.SHORT,true,16,i*8);}
      buf(new Uint16Array(o),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);m.cut[k]={vao:v,n:o.length}; } }
  const shape=(m,o)=>o.hide&&m.cut&&m.cut[o.hide]||m;
  const bind=(unit,t,loc)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc,unit);};

  // ---- quality: what each level switches.  'auto' is high.  Which level a device gets, and at what size, is decided in one place: pacer(), below ----
  const LEVELS={low:{ms:0,blur:0,craft:256,soft:0,self:0},medium:{ms:2,blur:6,craft:512,soft:1,self:0},high:{ms:4,blur:12,craft:512,soft:1,self:1}},ORDER=['low','medium','high'];
  const FULL=JSON.parse(JSON.stringify(LEVELS)),cutLevels=()=>{for(const k in LEVELS){Object.assign(LEVELS[k],FULL[k]);if(OFF.has('blur'))LEVELS[k].blur=0;if(OFF.has('msaa'))LEVELS[k].ms=0;if(OFF.has('tself'))LEVELS[k].self=0;}};cutLevels();
  const asked=(/q=(low|medium|high)/.exec(location.hash)||[])[1];let level='high',want='',tune=null,dirty=true;
  function setQuality(q){ want=q;const n=LEVELS[q]?q:'high';if(n!==level||tune!==LEVELS[n]){level=n;tune=LEVELS[n];dirty=true;} }
  // ---- HDR target (falls back to 8-bit where float targets are missing).  Drawn multisampled where the device can, then resolved into a plain texture ----
  const F={};let FW=0,FH=0,hdr=hdrOK,msaa=0,seen=0;
  const whole=()=>gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  function target(w,h){
    for(const k in F){const q=F[k];gl.deleteFramebuffer(q.f);q.t&&gl.deleteTexture(q.t);q.c&&gl.deleteRenderbuffer(q.c);q.d&&gl.deleteRenderbuffer(q.d);delete F[k];}
    FW=w;FH=h;dirty=false;msaa=0;
    const depth=(q,n)=>{q.d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,q.d);n?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,q.d);};
    let fmt=hdr?gl.RGBA16F:gl.RGBA8;F.flat=X.target(w,h,fmt,false);
    if(hdr&&!whole()){hdr=false;gl.deleteFramebuffer(F.flat.f);gl.deleteTexture(F.flat.t);fmt=gl.RGBA8;F.flat=X.target(w,h,fmt,false);}
    if(!whole())throw new Error('Could not create a render target.');
    if(tune.ms){ const can=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)||[]).filter(n=>n>=2).sort((a,b)=>a-b),n=can.filter(q=>q<=tune.ms).pop()||0;                          // a device that offers only 4 samples uses the edge filter at medium
      if(n){ while(gl.getError()&&!gl.isContextLost());const q=F.ms={f:gl.createFramebuffer(),c:gl.createRenderbuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,q.f);gl.bindRenderbuffer(gl.RENDERBUFFER,q.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,fmt,w,h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,q.c);depth(q,n);let ok=whole();
        if(ok){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,q.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,F.flat.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);ok=!gl.getError();}
        if(ok)msaa=n;else{gl.deleteFramebuffer(q.f);gl.deleteRenderbuffer(q.c);gl.deleteRenderbuffer(q.d);delete F.ms;} } }
    if(!msaa){gl.bindFramebuffer(gl.FRAMEBUFFER,F.flat.f);depth(F.flat,0);}
    F.blur=X.target(w,h,fmt,true);if(!whole())throw new Error('Could not create a render target.');                                    // always there: with the blur off it takes the clean copy
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const g=window.__gfx=window.__gfx||{};Object.assign(g,{colour:hdr?'RGBA16F':'RGBA8',extension:EXT.f?'float':EXT.h?'half_float':'none',samples:msaa,offered:Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)||[]).join('/')||'0',blur:tune.blur});
    let e;while((e=gl.getError())&&!gl.isContextLost())g.setupError='0x'+e.toString(16);
  }

  // ---- the craft's outlines seen from the Sun: a 2 by 2 sheet of small depth pictures ----
  let sun=null;const smC=new Float32Array(16),smB=new Float32Array(9);let smN=0;
  function depthSheet(n){
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    const ok=whole();(window.__gfx=window.__gfx||{})['shadow'+n]=ok?'depth24':'off';return {t,f,n,ok}; }
  function sunSheet(n){ if(sun&&sun.n===n)return;if(sun){gl.deleteTexture(sun.t);gl.deleteFramebuffer(sun.f);}
    sun=depthSheet(n*2);sun.n=n; }
  function drawOutlines(ms,d){ sunSheet(tune.craft);smN=0;const L=Math.hypot(d[0],d[1])||1,r=[d[1]/L,-d[0]/L,0],up=[r[1]*d[2]-r[2]*d[1],r[2]*d[0]-r[0]*d[2],r[0]*d[1]-r[1]*d[0]];
    for(let i=0;i<3;i++){smB[i*3]=r[i];smB[i*3+1]=up[i];smB[i*3+2]=d[i];}
    if(!sun.ok||!ms||!ms.length)return;
    gl.bindFramebuffer(gl.FRAMEBUFFER,sun.f);gl.viewport(0,0,sun.n*2,sun.n*2);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
    const p=P.out,u=p.u;gl.useProgram(p);gl.uniformMatrix3fv(u.uSMb,false,smB);
    for(const o of ms){const m=mesh[o.mesh];if(!m||o.shadow===false||smN>3)continue;const rad=m.r*(o.scale||1)*1.03;gl.viewport((smN&1)*sun.n,(smN>>1)*sun.n,sun.n,sun.n);
      gl.uniformMatrix3fv(u.uM,false,meshMat(o));gl.uniform1f(u.uR,m.r);gl.uniform1f(u.uRad,rad);const g=shape(m,o);gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0);
      smC.set([o.x-cam.x,o.y-cam.y,o.z-cam.h,rad],smN*4);smN++;}
    gl.disable(gl.POLYGON_OFFSET_FILL); }
  function useOutlines(u,unit){ gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,sun.t);gl.uniform1i(u.uSM,unit);gl.uniform1i(u.uSMn,smN);gl.uniform4fv(u.uSMc,smC);gl.uniformMatrix3fv(u.uSMb,false,smB);gl.uniform2f(u.uSMq,1/sun.n,tune.soft); }

  // the surroundings are drawn once, and again only if the Sun, Earth, ground colour or air change
  let env=null;
  function surround(S,sd,ed,at){ const key=[sd,ed,S.earth.r,G.color,G.gain,G.amb,at].join();if(env&&env.key===key)return;if(env){gl.deleteTexture(env.spec);gl.deleteTexture(env.soft);}
    env=X.surroundings({sun:sd,earth:ed,earthR:S.earth.r*D2R,ground:G.color.map(c=>c*G.gain),amb:G.amb,air:at,hdr});env.key=key; }
  // The canyon round one craft, read from the level's strip: is the ground below it in the sun, how high do the walls stand on each side, and how lit are they?
  const sides=new WeakMap();
  function beside(o,S,sd){ let q=sides.get(o);const f=1,w=[-1,-1,-1,-1],l=[0,0];let fl=1;
    if(trk&&trk.d){ const m=trk.mpt,j=Math.round((S.scrollY+(S.trackOff||0)+o.y)/m-.5),i=Math.round(o.x/m+trk.w/2-.5);
      if(j>=6&&j<trk.l-6&&i>=0&&i<trk.w){ let n=0;fl=0;for(let b=-5;b<=5;b+=2)for(let a=-5;a<=5;a+=2){const c=i+a;if(c<0||c>=trk.w)continue;fl+=trk.d[((j+b)*trk.w+c)*4+3];n++;}fl=.10+.90*fl/n;
        for(let e=0;e<2;e++){ const g=e?1:-1;let top=-9,foot=null,sum=0,k=0;
          for(let a=1;a<66;a+=a<20?1:3){const c=i+g*a;if(c<0||c>=trk.w)break;let h=0,lit=0;for(let b=-4;b<=4;b+=4){const z=((j+b)*trk.w+c)*4,hx=trk.d[z+1],hy=trk.d[z+2];h+=trk.d[z]/3;if(Math.hypot(hx,hy)>.4){lit+=trk.d[z+3]*Math.max(0,(-hx*sd[0]-hy*sd[1]+sd[2])/Math.sqrt(1+hx*hx+hy*hy));k++;}}
            sum+=lit;const t=(h-o.z)/(a*m);if(h>4&&foot===null)foot=t;if(t>top)top=t;}
          if(foot!==null){w[e*2]=foot;w[e*2+1]=top;l[e]=.04+.9*(k?sum/k:0);} } } }
    if(!q){q={w,l,fl};sides.set(o,q);} else{const r=.18;for(let i=0;i<4;i++)q.w[i]+=(w[i]-q.w[i])*r;for(let i=0;i<2;i++)q.l[i]+=(l[i]-q.l[i])*r;q.fl+=(fl-q.fl)*r;}
    return q; }

  // ---- camera ----
  const cam={V:new Float32Array(16),P:new Float32Array(16),VP:new Float32Array(16),R:[1,0,0],U:[0,0,1],F:[0,1,0],tan:[1,1],yaw:0,head:[0,1],h:53,x:0,y:-57,W:1,H:1};
  // c: x y h (place), yaw (heading, + to the right, 0 = along the level), pitch, roll, fov (up and down), all in degrees
  function setCamera(c,aspect){
    const pitch=c.pitch*D2R,cp=Math.cos(pitch),sp=Math.sin(pitch),roll=(c.roll||0)*D2R,cr=Math.cos(roll),sr=Math.sin(roll),yaw=(c.yaw||0)*D2R,cy=Math.cos(yaw),sy=Math.sin(yaw);
    const F=[sy*cp,cy*cp,sp],R0=[cy,-sy,0],U0=[-sy*sp,-cy*sp,cp];
    const R=[R0[0]*cr+U0[0]*sr,R0[1]*cr+U0[1]*sr,R0[2]*cr+U0[2]*sr],U=[U0[0]*cr-R0[0]*sr,U0[1]*cr-R0[1]*sr,U0[2]*cr-R0[2]*sr];
    cam.yaw=yaw;cam.head=[sy,cy];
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
  const skyPart=(x,y,w,l)=>{gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,trk.w);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,x);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,l,gl.RG,gl.UNSIGNED_BYTE,trk.sky);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,0);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);};
  function patchTrack(lv,x,y,w,l,d){ if(!trk)return;gl.bindTexture(gl.TEXTURE_2D,trk.t);gl.texSubImage2D(gl.TEXTURE_2D,lv,x,y,w,l,gl.RGBA,gl.FLOAT,d);
    if(lv===0&&trk.st){gl.bindTexture(gl.TEXTURE_2D,trk.st);skyPart(x,y,w,l);gl.generateMipmap(gl.TEXTURE_2D);} }
  function setTrack(o){ if(trk){gl.deleteTexture(trk.t);trk.st&&gl.deleteTexture(trk.st);trk=null;} if(!o)return;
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
    trk={t,w:o.w,l:o.l,mpt:o.mpt,d:o.data,sky:o.sky,st:null};
    if(o.sky){ trk.st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,trk.st);gl.texStorage2D(gl.TEXTURE_2D,6,gl.RG8,o.w,o.l);skyPart(0,0,o.w,o.l);gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); } }
  // ---- loose rock.  The game hands over one list, sorted along the level: {kit, m: turn and size (column-major), x, s, z, size (metres across), seed, tone, rel}.  s runs along the strip ----
  const RK={list:[],kits:[],at:null,see:[],cast:[],buf:null,sb:null,map:null,mapAt:null,n:0,tris:0};
  function setRocks(list){ RK.list=list||[];RK.at=RK.mapAt=R2.at=null;RK.kits=[...new Set(RK.list.map(o=>o.kit))]; }
  function rockData(rows){ const d=new Float32Array(rows.length*15);rows.forEach((o,i)=>{d.set(o.m,i*15);d[i*15+9]=o.x;d[i*15+10]=o.s;d[i*15+11]=o.z;d[i*15+12]=o.seed;d[i*15+13]=o.tone;d[i*15+14]=o.rel;});return d; }
  function rockRuns(pick,key){ const g=new Map();for(const o of pick){const k=o.kit+'|'+key(o);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(o);}      // one draw for each shape and level of detail
    const rows=[],runs=[];for(const [k,a] of g){const [kit,l]=k.split('|');runs.push({m:mesh[kit],lod:mesh[kit].lods[+l],first:rows.length,n:a.length});rows.push(...a);}return {rows,runs}; }
  function rockDraw(u,b,runs,full){ let t=0;for(const r of runs){ gl.bindVertexArray(r.m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);
      for(let i=0;i<(full?5:4);i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,3,gl.FLOAT,false,60,r.first*60+i*12);gl.vertexAttribDivisor(2+i,1);}
      gl.uniform1f(u.uR,r.m.r);gl.drawElementsInstanced(gl.TRIANGLES,r.lod[1],gl.UNSIGNED_SHORT,r.lod[0]*2,r.n);t+=r.lod[1]/3*r.n; }
    gl.bindVertexArray(null);return t; }
  // which blocks are worth drawing from here: ahead of the camera, roughly inside the view, and bigger than three pixels.  Looked up again every 14 m, not every frame
  function rockPick(cs,P){ if(P.at&&Math.abs(cs-P.at[0])<14&&Math.abs(cam.x-P.at[1])<9&&Math.abs(cam.h-P.at[2])<30&&Math.abs(cam.yaw-P.at[3])<.04)return;P.at=[cs,cam.x,cam.h,cam.yaw];
    const px=cam.H/2/cam.tan[1],side=(P===RK?cam.tan[0]:R2.reach)*1.5+.10,far=P===RK?1700:R2.far,[sy,cy]=cam.head,from=cy>.5?-60:-far,to=cy<-.5?60:far,out=[],L=RK.list;let lo=0,hi=L.length;while(lo<hi){const m=lo+hi>>1;if(L[m].s<cs+from)lo=m+1;else hi=m;}      // the list is sorted along the strip, and no block is 60 m across
    for(let i=lo;i<L.length;i++){ const o=L[i];if(o.s-cs>to)break;const dx=o.x-cam.x,y=(o.s-cs)*cy+dx*sy,w=dx*cy-(o.s-cs)*sy;if(y<-200||y>far)continue;const d=Math.max(1,Math.hypot(y,o.z-cam.h)-14);if(o.size*px<d*3.2||Math.abs(w)>(Math.abs(y)+170)*side+26+o.size)continue;      // y: how far off along the way the camera looks, w: how far to the side of that
      {const q=o.size*px/d;o.lod=q>90?0:q>28?1:2;}out.push(o); }
    const q=rockRuns(out,o=>o.lod);P.see=q.runs;P.picked=out;P.n=out.length;if(!P.buf)P.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,P.buf);gl.bufferData(gl.ARRAY_BUFFER,rockData(q.rows),gl.DYNAMIC_DRAW); }
  // the Sun's view of them: from just behind the camera to about 360 m ahead
  function rockSun(cs){ const n=tune.craft>256?2048:1024;if(RK.map&&RK.map.n!==n){gl.deleteTexture(RK.map.t);gl.deleteFramebuffer(RK.map.f);RK.map=RK.mapAt=null;}
    if(!RK.map)RK.map=depthSheet(n);
    if(RK.mapAt&&Math.abs(cs-RK.mapAt.cs)<28&&Math.abs(cam.x-RK.mapAt.cx)<30)return;
    RK.mapAt={cs,cx:cam.x,c:[cam.x,cs+165,cam.h-30],h:[235,190,420]};const m=RK.mapAt,near=RK.list.filter(o=>o.size>1.3&&Math.abs(o.s-m.c[1])<300&&Math.abs(o.x-m.c[0])<300),q=rockRuns(near,o=>o.size>5?0:1);
    if(!RK.sb)RK.sb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,RK.sb);gl.bufferData(gl.ARRAY_BUFFER,rockData(q.rows),gl.DYNAMIC_DRAW);
    gl.bindFramebuffer(gl.FRAMEBUFFER,RK.map.f);gl.viewport(0,0,n,n);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
    const u=P.rocksun.u;gl.useProgram(P.rocksun);gl.uniformMatrix3fv(u.uSMb,false,smB);gl.uniform3fv(u.uRMc,m.c);gl.uniform3fv(u.uRMh,m.h);rockDraw(u,RK.sb,q.runs,false);gl.disable(gl.POLYGON_OFFSET_FILL); }
  function useRockSun(u,unit,cs){ const m=RK.mapAt;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,(RK.map||sun).t);gl.uniform1i(u.uRM,unit);gl.uniform2f(u.uRMq,RK.map?1/RK.map.n:1,m&&RK.list.length&&RK.map.ok?1:0);
    if(m){gl.uniform3f(u.uRMc,m.c[0]-cam.x,m.c[1]-cs,m.c[2]-cam.h);gl.uniform3fv(u.uRMh,m.h);} }
  // ---- ground set-up ----
  const G={T:[28,121,530,2300,10100],amp:[1,1,1,.12,.03],shOn:[1,1,1,0,0],albW:[.6,.9,1,.9,.7],color:[.52,.49,.45],gain:.27,amb:.02,farAmp:1500,farOff:[.80,.33],dNear:26,dFar:90000,azHalf:25,R:1737400};
  let meta=[{hmin:-.02,hmax:.015,smax:2},{hmin:-.02,hmax:.015,smax:2}];
  const off=new Float32Array(10),invT=new Float32Array(5),hA=new Float32Array(5),hB=new Float32Array(5),shA=new Float32Array(48),shB=new Float32Array(48),scv=new Float32Array(32);
  async function load(o){
    const A=o.assets||'assets/';meta=o.meta||meta;Object.assign(G,o.ground||{});
    const jobs=[loadTex('ta0',A+o.tiles[0]+'_a.'+o.tileExt,true),loadTex('tb0',A+o.tiles[0]+'_b.'+o.tileExt,true),loadTex('ta1',A+o.tiles[1]+'_a.'+o.tileExt,true),loadTex('tb1',A+o.tiles[1]+'_b.'+o.tileExt,true)];
    (o.sprites||[]).forEach(n=>jobs.push(loadTex(n,A+n,false)));
    jobs.push(loadTex('skin',A+'rock_skin.jpg',true));                      // broken rock, for walls and blocks (peregrine/rock/skin.py)
    (o.meshes||[]).forEach(n=>jobs.push(loadMesh(n,A)));
    let done=0;jobs.forEach(j=>j.then(()=>{done++;o.progress&&o.progress(done/jobs.length);}));
    await Promise.all(jobs);
    for(let i=0;i<5;i++){invT[i]=1/G.T[i];const m=meta[(i===1||i===3)?1:0];hA[i]=G.T[i]*G.amp[i]*(m.hmax-m.hmin);hB[i]=G.T[i]*G.amp[i]*m.hmin;}
  }
  function resize(cssW,cssH,scale){
    const w=Math.max(64,Math.round(cssW*scale)),h=Math.max(64,Math.round(cssH*scale));
    cam.W=cssW;cam.H=cssH;
    if(w!==FW||h!==FH){canvas.width=w;canvas.height=h;FW=w;FH=h;dirty=true;}
  }

  // ---- one frame ----
  let seed=1,lastT=0,avg=16,badge=null;const was={x:0,y:0,h:0,s:0,t:null},move=[0,0,0];
  // frame time, averaged over about the last forty frames: read by tests as window.__frameMs, shown with #fps in the address
  function clock(S){ const t=performance.now(),d=t-lastT;lastT=t;if(d>0&&d<1000)avg+=(d-avg)*.05;window.__frameMs=avg;window.__quality=level;
    if(badge===null&&/fps/.test(location.hash)){badge=document.createElement('div');badge.style.cssText='position:fixed;left:6px;bottom:6px;z-index:99;font:11px/1.3 monospace;color:#9fe;background:#000a;padding:2px 5px;pointer-events:none';document.body.appendChild(badge);}
    if(badge&&(seen%15)===0)badge.textContent=Math.round(1000/avg)+' fps  '+avg.toFixed(1)+' ms  '+level+'  '+FW+'x'+FH+(msaa?'  '+msaa+' samples':'  edge filter');seen++; }
  // How far the camera moved over the ground while the shutter was open.  Measured in game time, so a clip filmed at any rate has the same blur as the game.
  function shutter(S){ const now=S.time==null?performance.now()/1000:S.time,dt=was.t===null?9:now-was.t,sy=S.scrollY,k=S.blur==null?1:S.blur;
    if(dt!==0){ if(dt>0&&dt<=.12&&Math.abs(sy-was.s)<40){const q=k*.009/dt;move[0]=(cam.x-was.x)*q;move[1]=(cam.y-was.y+sy-was.s)*q;move[2]=(cam.h-was.h)*q;}else move[0]=move[1]=move[2]=0;
      was.x=cam.x;was.y=cam.y;was.h=cam.h;was.s=sy;was.t=now; } }
  const rocky={};
  // for tests.  #nan or window.__forceNaN = 1 writes NaN over the engine throats, past every guard in that shader; 'inf' writes infinity; 'zero' writes black (what a guarded NaN should look like)
  const badBits=()=>{const f=window.__forceNaN===undefined?/nan/.test(location.hash):window.__forceNaN;return !f?0:f==='zero'?1:f==='inf'?0x7F800000:0x7FC00000;};
  const dbg={seed:null,after:null,off(names){OFF.clear();for(const n of names||[])OFF.add(n);cutLevels();dirty=true;RK.mapAt=null;},redo(what){if(what!=='sun')RK.at=R2.at=null;if(what!=='pick')RK.mapAt=null;},
    mirror(){ return R2.f?this.scene(R2.f.f,R2.w,R2.h):null; },                                    // the same for the rear view
    scene(f=F.flat.f,FW=canvas.width,FH=canvas.height){ gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f);const a=new Float32Array(FW*FH*4);if(hdr)gl.readPixels(0,0,FW,FH,gl.RGBA,gl.FLOAT,a);else{const b=new Uint8Array(FW*FH*4);gl.readPixels(0,0,FW,FH,gl.RGBA,gl.UNSIGNED_BYTE,b);for(let i=0;i<b.length;i++)a[i]=b[i]/255;}
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);return {w:FW,h:FH,a}; } };   // the HDR scene of the last frame, after the resolve, as floats
  function frame(S){
    const exp=S.exposure||2.45;
    const q=asked||S.quality||'auto';if(q!==want)setQuality(q);if(dirty)target(FW,FH);clock(S);
    setCamera(S.cam,cam.W/cam.H);shutter(S);const eye=cam.W/cam.H;
    const at=S.atmos?[...S.atmos.color,S.atmos.density]:[0,0,0,0],sd=[Math.sin(S.sun.az*D2R)*Math.cos(S.sun.el*D2R),Math.cos(S.sun.az*D2R)*Math.cos(S.sun.el*D2R),Math.sin(S.sun.el*D2R)],
      ed=[Math.sin(S.earth.az*D2R)*Math.cos(S.earth.el*D2R),Math.cos(S.earth.az*D2R)*Math.cos(S.earth.el*D2R),Math.sin(S.earth.el*D2R)];
    if(S.meshes&&S.meshes.length||RK.list.length)surround(S,sd,ed,at);
    const cs=S.scrollY+(S.trackOff||0)+cam.y;                                                                                          // the camera's place along the strip
    drawOutlines(OFF.has('outline')?null:S.meshes,sd);if(RK.list.length&&trk){if(OFF.has('rocksun'))RK.mapAt=null;else rockSun(cs);}
    scene(S,exp,at,sd,cs,(F.ms||F.flat).f,FW,FH,false);
    // the picture stages, in order: smooth the edges, streak what moved, glow, then curve and grade
    if(F.ms)X.resolve(F.ms.f,F.flat.f,FW,FH);
    let pic=F.flat.t;
    {X.motionBlur(F.blur.f,{scene:pic,w:FW,h:FH,near:+NEAR,R:cam.R,U:cam.U,F:cam.F,tan:cam.tan,VP:cam.VP,move,max:FH*.03,taps:tune.blur});pic=F.blur.t;}
    if(!OFF.has('bloom'))X.bloom(pic);
    const noise=dbg.seed!=null?dbg.seed:(seed=(seed*7+3)%977);
    X.finish(null,{scene:pic,w:FW,h:FH,exposure:1,glow:!OFF.has('bloom'),edge:msaa?0:1,seed:noise,grade:S.grade||[1,0,0]});
    const m=S.mirror;if(m&&m.show>.004&&!OFF.has('mirror')){ mirror(S,m,exp,at,sd,noise);setCamera(S.cam,eye); }                             // the main view's camera is put back: the HUD is placed with it
    if(dbg.after)dbg.after();
  }
  // ---- the rear view: the same scene once more, small, from another camera, laid over the finished picture inside a rectangle.
  // S.mirror: {cam (as S.cam), x, y, w, h (CSS pixels on the page), res (picture pixels to one CSS pixel), show (0 to 1, how solid), hide (a craft to leave out), gain and add (craft lit up by this much, because small dark things against the sky are hard to see)}
  const R2={at:null,see:[],buf:null,n:0,azHalf:60,reach:.6,far:900,picked:[],bare:false,dFar:12000,w:0,h:0,f:null,ms:null,near:3};
  function mirrorTarget(w,h){ if(R2.w===w&&R2.h===h&&R2.hdr===hdr&&R2.level===level)return;for(const q of [R2.f,R2.ms])if(q){gl.deleteFramebuffer(q.f);q.t&&gl.deleteTexture(q.t);q.c&&gl.deleteRenderbuffer(q.c);gl.deleteRenderbuffer(q.d);}
    Object.assign(R2,{w,h,hdr,level,ms:null});const fmt=hdr?gl.RGBA16F:gl.RGBA8,n=msaa,depth=(q,n)=>{q.d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,q.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,q.d);};
    R2.f=X.target(w,h,fmt,true);if(!n){depth(R2.f,0);return;}
    const q=R2.ms={f:gl.createFramebuffer(),c:gl.createRenderbuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,q.f);gl.bindRenderbuffer(gl.RENDERBUFFER,q.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,fmt,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,q.c);depth(q,n); }
  function mirror(S,m,exp,at,sd,noise){ const k=m.res||1.6,w=Math.max(16,Math.round(m.w*k)),h=Math.max(16,Math.round(m.h*k)),keepH=cam.H,ox=cam.x,oy=cam.y,oh=cam.h;mirrorTarget(w,h);
    setCamera(m.cam,m.w/m.h);cam.H=m.h*k;R2.reach=Math.max(cam.tan[0],cam.tan[1]*.5)+.25;
    { const p=Math.abs(m.cam.pitch)*D2R,b=Math.cos(p)-cam.tan[1]*Math.sin(p);R2.azHalf=b>.15?Math.min(75,Math.atan(cam.tan[0]/b)/D2R+5):75; }                      // the fan is only as wide as the view needs: looking up or down, that is wider
    const cs=S.scrollY+(S.trackOff||0)+cam.y;if(RK.list.length&&trk)rockPick(cs,R2);R2.bare=skyOnly(cs,cam.tan[1],m.cam.pitch);
    for(let i=0;i<smN;i++){smC[i*4]+=ox-cam.x;smC[i*4+1]+=oy-cam.y;smC[i*4+2]+=oh-cam.h;}                                            // the outlines drawn for the main view serve here too, seen from this camera
    scene(S,exp,at,sd,S.scrollY+(S.trackOff||0)+cam.y,(R2.ms||R2.f).f,w,h,true);cam.H=keepH;
    if(R2.ms)X.resolve(R2.ms.f,R2.f.f,w,h);X.bloom(R2.f.t);
    const p=FW/cam.W;X.finish(null,{scene:R2.f.t,w:Math.round(m.w*p),h:Math.round(m.h*p),x:Math.round(m.x*p),y:FH-Math.round(m.y*p)-Math.round(m.h*p),flip:true,show:Math.min(1,m.show),exposure:1,edge:msaa?0:1,seed:noise,grade:S.grade||[1,0,0]}); }
  // Is there only sky in the rear view?  Then its ground and rock need not be drawn.  Looks along nine directions over the level's strip, and at the top of every block, and leaves four degrees to spare
  function skyOnly(cs,tanV,pitch){ const low=pitch*D2R-Math.atan(tanV);if(!trk||!trk.d||low<.03)return false;const most=Math.tan(low-.07),wide=R2.azHalf*D2R,m=trk.mpt;if(low-.07<=0)return false;
    for(let a=-4;a<=4;a++){ const th=cam.yaw+a/4*wide,sx=Math.sin(th),sy=Math.cos(th);for(let d=8;d<1500;d*=1.22){ const i=Math.round((cam.x+sx*d)/m+trk.w/2-.5),j=Math.round((cs+sy*d)/m-.5);if(i<0||i>=trk.w||j<0||j>=trk.l)break;if(trk.d[(j*trk.w+i)*4]+6-cam.h>most*d)return false; } }
    for(const o of R2.picked){ const d=Math.hypot(o.x-cam.x,o.s-cs);if(o.z+o.size-cam.h>most*Math.max(4,d-o.size*.7))return false; }
    return true; }
  // everything in the world, from the camera that is set, into one target.  back: this is the rear view, with its own choice of rock, a coarser ground, and its own list of lights
  function scene(S,exp,at,sd,cs,main,FW,FH,back){
    const RP=back?R2:RK,L=back?RL:ML;if(RK.list.length&&trk)rockPick(cs,RP);
    gl.bindFramebuffer(gl.FRAMEBUFFER,main);gl.viewport(0,0,FW,FH);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const az=S.sun.az*D2R,el=S.sun.el*D2R,Lt=[-Math.sin(az),-Math.cos(az)],Lp=[-Lt[1],Lt[0]];
    // sky
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    let p=P.sky,u=p.u;gl.useProgram(p);gl.bindVertexArray(triVAO);
    gl.uniform2f(u.uRes,FW,FH);gl.uniform3fv(u.uR,cam.R);gl.uniform3fv(u.uU,cam.U);gl.uniform3fv(u.uF,cam.F);gl.uniform2fv(u.uTan,cam.tan);
    const E=S.earth,ea=E.az*D2R,ee=E.el*D2R;
    gl.uniform3f(u.uEarth,Math.sin(ea)*Math.cos(ee),Math.cos(ea)*Math.cos(ee),Math.sin(ee));gl.uniform3f(u.uSun,Math.sin(az)*Math.cos(el),Math.cos(az)*Math.cos(el),Math.sin(el));
    gl.uniform1f(u.uEarthR,E.r*D2R);gl.uniform1f(u.uExp,exp);gl.uniform4fv(u.uAir,at);gl.uniform1f(u.uAirH,S.atmos&&S.atmos.height||11000);
    if(!OFF.has('sky'))gl.drawArrays(gl.TRIANGLES,0,3);
    // ground
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    // loose rock first: what it covers, the costlier ground pass then skips
    if(RK.list.length&&trk&&RP.see.length&&!(back&&R2.bare)&&!OFF.has('rock')){ p=P.rock;u=p.u;gl.useProgram(p);gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);gl.uniform3f(u.uCam,cam.x,cs,cam.h);
      gl.uniform3fv(u.uSun,sd);gl.uniform3f(u.uGround,G.color[0]*G.gain,G.color[1]*G.gain,G.color[2]*G.gain);gl.uniform1f(u.uAmb,G.amb);gl.uniform1f(u.uFill,S.fill||1);gl.uniform1f(u.uExp,exp);gl.uniform4fv(u.uAir,at);
      bind(5,trk.t,u.uTrk);gl.uniform4f(u.uTrkP,1/(trk.w*trk.mpt),1/(trk.l*trk.mpt),0,1);bind(6,tex.skin,u.uSkin);useOutlines(u,8);useRockSun(u,9,cs);
      gl.enable(gl.CULL_FACE);{const t=rockDraw(u,RP.buf,RP.see,true);if(!back)RK.tris=t;}gl.disable(gl.CULL_FACE); }
    p=P.ground;u=p.u;gl.useProgram(p);gl.bindVertexArray(back?gridBack:gridVAO);
    const gx=S.scrollX+cam.x,gy=S.scrollY+cam.y-(S.baseY==null?cam.y:S.baseY),bs0=gx*Lt[0]+gy*Lt[1],bs1=gx*Lp[0]+gy*Lp[1];   // baseY: the camera's usual place, so the dust stays put when the camera moves along
    for(let i=0;i<5;i++){off[i*2]=fract(bs0/G.T[i]+.37*i);off[i*2+1]=fract(bs1/G.T[i]+.61*i);}
    gl.uniformMatrix4fv(u.uVP,false,cam.VP);gl.uniform1f(u.uCamH,cam.h);const half=back?R2.azHalf:G.azHalf,step=2*half*D2R/(back?BX:GX);gl.uniform1f(u.uHead,Math.round(cam.yaw/step)*step);gl.uniform1f(u.uAzHalf,half*D2R);gl.uniform1f(u.uDNear,back?R2.near:G.dNear);gl.uniform1f(u.uDFar,back?R2.dFar:G.dFar);gl.uniform1f(u.uInvTwoR,1/(2*G.R));
    gl.uniform2fv(u.uLt,Lt);gl.uniform2fv(u.uLp,Lp);gl.uniform2fv(u.uOff,off);gl.uniform1fv(u.uInvT,invT);gl.uniform1fv(u.uHA,hA);gl.uniform1fv(u.uHB,hB);
    gl.uniform1fv(u.uSAmp,G.amp);gl.uniform1fv(u.uShOn,G.shOn);gl.uniform1fv(u.uAlbW,G.albW);
    gl.uniform2f(u.uFarOff,G.farOff[0],G.farOff[1]);gl.uniform1f(u.uFarAmp,G.farAmp);gl.uniform1f(u.uFarInvT,1/52000);
    gl.uniform3f(u.uSunTex,-Math.cos(el),0,Math.sin(el));gl.uniform3f(u.uGround,G.color[0]*G.gain,G.color[1]*G.gain,G.color[2]*G.gain);gl.uniform1f(u.uAmb,G.amb);gl.uniform1f(u.uFill,S.fill||1);gl.uniform1f(u.uSMax,meta[0].smax||2);gl.uniform1f(u.uExp,exp);
    bind(0,tex.ta0,u.uTA0);bind(1,tex.ta1,u.uTA1);bind(2,tex.tb0,u.uTB0);bind(3,tex.tb1,u.uTB1);bind(4,tex[S.shadowTex]||tex.ta0,u.uShTex);
    gl.uniform1f(u.uTrkX,cam.x);
    if(trk){bind(5,trk.t,u.uTrk);gl.uniform4f(u.uTrkP,1/(trk.w*trk.mpt),1/(trk.l*trk.mpt),S.scrollY+cam.y+(S.trackOff||0),1);gl.uniform1f(u.uTrkK,Math.log(back?R2.dFar/R2.near:G.dFar/G.dNear)/(back?BY:GY)/trk.mpt);}
    else{bind(5,tex.ta0,u.uTrk);gl.uniform4f(u.uTrkP,0,0,0,0);gl.uniform1f(u.uTrkK,1);}
    bind(6,tex.skin,u.uSkin);useRockSun(u,9,cs);
    bind(7,trk&&trk.st||tex.ta0,u.uSky);gl.uniform1f(u.uSkyOn,trk&&trk.st?1:0);useOutlines(u,8);gl.uniform4fv(u.uAir,at);
    const shs=smN?S.shadows.filter(q=>!q.hero):S.shadows,ns=Math.min(12,shs.length);              // a craft drawn as a solid throws its true outline, not the old picture
    for(let i=0;i<ns;i++){const s=shs[i],k=s.alt/Math.tan(el),x=s.x-cam.x+Lt[0]*k,y=s.y-cam.y+Lt[1]*k,pen=s.alt*.0093/Math.sin(el),j=i*4;
      if(s.hero){shA[j]=x;shA[j+1]=y;shA[j+2]=s.half;shA[j+3]=Math.log2(Math.max(pen/(2*s.half)*256,1));shB[j]=1;shB[j+1]=0;shB[j+2]=s.widen||1;shB[j+3]=1;}
      else{shA[j]=x;shA[j+1]=y;shA[j+2]=s.half;shA[j+3]=Math.min(.9,pen/s.half+.12);shB[j]=1;shB[j+1]=0;shB[j+2]=s.aspect||1;shB[j+3]=0;}}
    gl.uniform4fv(u.uShA,shA);gl.uniform4fv(u.uShB,shB);gl.uniform1i(u.uShN,ns);
    const sc=S.scars,nc=Math.min(8,sc.length);for(let i=0;i<nc;i++){scv[i*4]=sc[i].x-cam.x;scv[i*4+1]=sc[i].y-cam.y;scv[i*4+2]=sc[i].r;scv[i*4+3]=sc[i].k;}
    gl.uniform4fv(u.uScar,scv);gl.uniform1i(u.uScarN,nc);
    if(!OFF.has('ground')&&!(back&&R2.bare))gl.drawElements(gl.TRIANGLES,(back?BX*BY:GX*GY)*6,gl.UNSIGNED_INT,0);
    // solid craft: opaque, so the depth buffer sorts them against the ground and each other
    const ms=S.meshes;
    if(ms&&ms.length&&!OFF.has('mesh')){ p=P.mesh;u=p.u;gl.useProgram(p);gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);gl.uniform1f(u.uExp,exp);gl.uniform1f(u.uHdr,2);gl.uniform1ui(u.uBad,badBits());
      useOutlines(u,8);gl.uniform1f(u.uSelf,tune.self&&smN?1:0);gl.uniform4fv(u.uAir,at);gl.uniform1f(u.uEnvTop,env.top);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_CUBE_MAP,env.spec);gl.uniform1i(u.uEnv,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_CUBE_MAP,env.soft);gl.uniform1i(u.uIrr,2);
      gl.uniform3f(u.uSun,Math.sin(az)*Math.cos(el),Math.cos(az)*Math.cos(el),Math.sin(el));gl.enable(gl.CULL_FACE);
      for(const o of ms){const m=mesh[o.mesh];if(!m||back&&o===S.mirror.hide)continue;const ad=(o.add||0)+(back&&S.mirror.add||0),gc=o.glowCol||[.42,.85,1.25];
        const g=shape(m,o);gl.bindVertexArray(g.vao);gl.uniformMatrix3fv(u.uM,false,meshMat(o));gl.uniform3f(u.uC,o.x-cam.x,o.y-cam.y,o.z-cam.h);gl.uniform1f(u.uR,m.r);gl.uniform4fv(u.uBox,m.box);gl.uniform4fv(u.uCell,m.cell);gl.uniform4fv(u.uEng,m.eng);
        const bs=back&&sides.get(o)||beside(o,S,sd);gl.uniform4fv(u.uWall,bs.w);gl.uniform4f(u.uWallL,bs.l[0],bs.l[1],G.color[1]*G.gain,0);gl.uniform1f(u.uFloor,bs.fl);
        gl.uniform1f(u.uGain,(o.gain==null?1:o.gain)*(back&&S.mirror.gain||1));gl.uniform1f(u.uSunK,o.sun==null?1:o.sun);gl.uniform1f(u.uGlow,o.glow==null?1:o.glow);gl.uniform3fv(u.uGlowC,gc);gl.uniform3fv(u.uHeat,o.glowCol?gc.map(v=>v*.24):[.02,.13,.30]);gl.uniform3fv(u.uTint,o.tint||[1,1,1]);gl.uniform3f(u.uAdd,ad,ad*.8,ad*.6);
        bind(0,tex[o.mesh+'_art'],u.uTex);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0);}
      gl.disable(gl.CULL_FACE); }
    // sprites, far to near; they write depth so tracers and flashes pass behind them correctly
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.CONSTANT_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    p=P.sprite;u=p.u;gl.useProgram(p);gl.bindVertexArray(quadVAO);
    gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);gl.uniform1f(u.uExp,exp);gl.uniform4fv(u.uAir,at);
    const sp=OFF.has('sprite')?[]:S.sprites;{const [sy,cy]=cam.head;sp.sort((a,b)=>(b.y-a.y)*cy+(b.x-a.x)*sy);}
    for(let i=0;i<sp.length;i++){const s=sp[i],t=tex[s.tex];if(!t)continue;const rk=rocky[s.tex]===undefined?(rocky[s.tex]=/^(rock|block)_/.test(s.tex)):rocky[s.tex];
      gl.blendColor(0,0,0,rk?Math.min(1,NEAR/Math.max(1,(s.x-cam.x)*cam.F[0]+(s.y-cam.y)*cam.F[1]+(s.z-cam.h)*cam.F[2])):0);                                  // rock belongs to the ground: it streaks with it.  Craft do not
      if(rk)gl.uniform3f(u.uTint,.56,.53,.48);else gl.uniform3f(u.uTint,1,1,1);                                                     // the rock pictures were painted as pale stone; this brings them to the ground's own reflectance
      gl.uniform3f(u.uC,s.x-cam.x,s.y-cam.y,s.z-cam.h);gl.uniform2f(u.uSize,s.size,s.size);gl.uniform1f(u.uRoll,(s.roll||0)*D2R);gl.uniform3f(u.uBank,(s.bank||0)*D2R,s.bankK==null?.8:s.bankK,s.squash==null?1:s.squash);
      gl.uniform1f(u.uHdr,3);gl.uniform1f(u.uGain,s.gain==null?1:s.gain);gl.uniform1f(u.uAlpha,s.alpha==null?1:s.alpha);const ad=s.add||0;gl.uniform3f(u.uAdd,ad,ad*.8,ad*.6);
      bind(0,t,u.uTex);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    gl.depthMask(false);
    // dust (alpha), then light (additive)
    p=P.glow;u=p.u;gl.useProgram(p);gl.bindVertexArray(glowVAO);gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);gl.uniform1f(u.uExp,exp);gl.uniform3f(u.uCamO,cam.x,cam.y,cam.h);
    gl.bindBuffer(gl.ARRAY_BUFFER,glowB);
    if(OFF.has('glow'))L.nPuff=L.nGlow=0;if(OFF.has('rib'))L.nRib=0;
    if(L.nPuff){gl.bufferSubData(gl.ARRAY_BUFFER,0,L.puff,0,L.nPuff*11);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L.nPuff);}
    if(L.nGlow){gl.bufferSubData(gl.ARRAY_BUFFER,0,L.glow,0,L.nGlow*11);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L.nGlow);}
    if(L.nRib){p=P.rib;u=p.u;gl.useProgram(p);gl.bindVertexArray(ribVAO);gl.uniformMatrix4fv(u.uV,false,cam.V);gl.uniformMatrix4fv(u.uP,false,cam.P);gl.uniform1f(u.uExp,exp);gl.uniform3f(u.uCamO,cam.x,cam.y,cam.h);
      gl.bindBuffer(gl.ARRAY_BUFFER,ribB);gl.bufferSubData(gl.ARRAY_BUFFER,0,L.rib,0,L.nRib*12);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L.nRib);}
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);
  }
  return {gl,stages:X,dbg,load,resize,frame,begin,glow,rib,setTrack,patchTrack,setRocks,rocks:RK,meshAt,mesh,setCuts,project,dirToScreen,unproject,cam,ground:G,get hdr(){return hdr;},get quality(){return {level,samples:msaa,blur:tune?tune.blur:0,hdr};},get size(){return [FW,FH];}};
}
// ---- pacing: the one place that decides how much is drawn.  Behind the title screen it times the real flight scene on this device, picks a level and a size, and leaves them alone.
// During a flight it may make one step down, in size only (a new level would make the chip build its programs again, which is itself a stutter); between flights it may drop one level.  It never goes up.
// o: {gl, apply(settings), fixed: a level from the address, or ''}.  Settings: {level, mp: millions of pixels, hud: device pixels to one for the HUD}
function pacer(o){
  // Milliseconds a frame on the Apple M2 measured in #gpucheck&bench: fixed part + part per million pixels, the wait for the chip included.  Another device is taken to be k times that.
  const COST={high:[1.49,2.5],medium:[1.5,1.9],low:[1.3,1.42]},BUDGET=9,TOP=1.3,LEAST={high:.62,medium:.50,low:.33},START=.84,DOWN={high:'medium',medium:'low',low:'low'};
  const st={level:LEVEL_OK[o.fixed]?o.fixed:'high',mp:+(/mp=([\d.]+)/.exec(location.hash)||[0,START])[1],hud:3}                                      /* #q=high&mp=.6: hold a level and a size, for checks */,log=[],took=[],gaps=[];let phase=o.fixed?'fixed':'time',k=null,T=1000/60,ahead=0,n=0,ring=[],late=0,stepped=false,still=false,t=0,slow=0,wasPlay=false;
  const set=(why,c)=>{Object.assign(st,c);log.push({at:Math.round(t)/1000,why,level:st.level,mp:+st.mp.toFixed(2)});o.apply(st);};
  const fit=lv=>Math.min(TOP,(BUDGET/k-COST[lv][0])/COST[lv][1]);
  function decide(ms){ k=ms/(COST[st.level][0]+COST[st.level][1]*st.mp);for(const lv of ['high','medium','low']){const mp=fit(lv);if(mp>=LEAST[lv]||lv==='low'){set('timed',{level:lv,mp:Math.max(LEAST[lv],mp),hud:lv==='low'?2:3});return;}} }
  return {st,log,get k(){return k;},get interval(){return T;},get phase(){return phase;},
    scale(w,h,dpr){ return Math.min(dpr,2.2,Math.sqrt(st.mp*1e6/(w*h))); },
    // title screen: draw() is the flight scene.  Called at most once a frame until it stops asking
    get asks(){ return phase==='time'; },
    time(draw){ const gl=o.gl(),a=performance.now(),px=new Uint8Array(4);draw();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const d=performance.now()-a;
      n++;if(n<=5){slow=d>120?slow+1:0;if(slow<3)return;set('very slow',{level:'low',mp:LEAST.low,hud:2});phase='steady';return;}                                       // the first frames build programs and wake the chip
      took.push(d);if(took.length<14)return;took.sort((x,y)=>x-y);const m=took[7];phase='steady';if(m>.4)decide(m);                                                  // under .4 ms the clock is not real (a test page): keep the starting size
    },
    // every frame: raw ms since the last one.  Returns the seconds the game should move on: whole screen refreshes when the frame came on one, so that a clock rounded to a millisecond does not shake the picture
    step(raw,mode){ t+=Math.min(raw,1000);if(raw>250){ring.length=late=0;ahead=0;return .05;}
      if(phase==='steady'){ gaps.push(raw);if(gaps.length>=40){const g=gaps.sort((x,y)=>x-y)[20],c=[1000/120,1000/90,1000/60,1000/30].find(v=>Math.abs(v-g)<v*.08);T=c&&(c<30||took[7]<20)?c:1000/60;phase='run';} }
      if(phase==='run'&&mode==='play'){ wasPlay=true;const l=raw>T*1.45?1:0;ring.push(l);late+=l;if(ring.length>180)late-=ring.shift();
        if(!stepped&&ring.length>=120&&late>ring.length*.2){stepped=true;ring.length=late=0;set('late frames',{mp:Math.max(LEAST.low,st.mp*.64)});}
        still=stepped&&ring.length>=120&&late>ring.length*.2; }
      else if(wasPlay&&mode!=='play'){ wasPlay=false;ring.length=late=0;if(still&&st.level!=='low')set('still late, between flights',{level:DOWN[st.level]});stepped=still=false; }
      const w=Math.round(raw/T),d=w*T;if(w<1||w>3||Math.abs(raw-d)>T*.25||Math.abs(ahead+d-raw)>T*.6){ahead=0;return Math.min(raw,50)/1000;}ahead+=d-raw;return Math.min(d,50)/1000; },
    restart(){ ring.length=late=0;ahead=0; } };
}
const LEVEL_OK={low:1,medium:1,high:1};
window.Flight={create,pacer};
})();
