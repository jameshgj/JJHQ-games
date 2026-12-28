// GLSL for the photoreal cutaway renderer.  One scene program per LOOK (world) + CAST (creature).
(function(){
const VERT=`#version 300 es
in vec2 aPos; void main(){ gl_Position=vec4(aPos,0.,1.); }`;

const HEAD=`#version 300 es
precision highp float; precision highp int;
out vec4 fragColor;
const vec2 LVL=vec2(480.,1040.);
const float DEPTH=48.;
uniform sampler2D uT0,uT1;
uniform vec2 uRes; uniform vec4 uView; uniform vec3 uCam; uniform float uTime;
uniform vec4 uCrA[16]; uniform vec4 uCrB[16]; uniform int uCrN;
uniform vec4 uWater; uniform vec4 uExit; uniform vec4 uStudio; uniform vec4 uStairs;

// ------------------------------------------------------------------ noise
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float hash13(vec3 p3){ p3=fract(p3*.1031); p3+=dot(p3,p3.zyx+31.32); return fract((p3.x+p3.y)*p3.z); }
vec4 hash42(vec2 p){ vec4 p4=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099)); p4+=dot(p4,p4.wzxy+33.33); return fract((p4.xxyz+p4.yzzw)*p4.zywx); }
float n2d(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y); }
float n3d(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z); }
const mat2 R2=mat2(.8,-.6,.6,.8);
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n2d(p); p=R2*p*2.03+vec2(17.3,9.1); a*=.5; } return s/.9375; }
float fbm2(vec2 p){ return (n2d(p)*.5+n2d(R2*p*2.03+vec2(17.3,9.1))*.25)/.75; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }

// ------------------------------------------------------------------ level fields
float surf(float x){ float e=(x-96.)/40.; return 168.+5.*sin(x*.013+.5)+3.*sin(x*.041+2.)-17.*exp(-e*e); }
float sdT(vec2 p){ vec4 t=textureLod(uT0,p/LVL,0.); float a=(t.r-.5)*32.,b=(t.g-.5)*256.; return abs(a)<15.?a:b; }
float sdN(vec2 p){ return (textureLod(uT0,p/LVL,0.).r-.5)*32.; }
vec2 gradT(vec2 p){ const float e=.8; return normalize(vec2(sdN(p+vec2(e,0))-sdN(p-vec2(e,0)),sdN(p+vec2(0,e))-sdN(p-vec2(0,e)))+1e-5); }
vec2 proj(vec3 P){ return uCam.xy+(P.xy-uCam.xy)*uCam.z/(uCam.z+P.z); }

// ------------------------------------------------------------------ shared material helpers
// embedded stones at one scale. returns dome height 0..1 (or <0 outside)
float pebbles(vec2 m,float cell,float dens,out vec4 ph){
  vec2 pw=m+(vec2(n2d(m*(1.5/cell)),n2d(m*(1.5/cell)+19.))-.5)*cell*.5;
  vec2 g=floor(pw/cell),f=fract(pw/cell); float best=-1.; ph=vec4(0.);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 o=vec2(float(i),float(j)); vec4 hh=hash42(g+o+cell);
    if(hh.a>dens)continue;
    vec2 c=o+.28+.44*hh.rg; float r=mix(.14,.40,hh.b*hh.b);
    vec2 dv=rot(hh.r*6.28)*(f-c); dv.y*=mix(1.,1.9,hh.g);
    float d=1.-length(dv)/r; if(d>best){best=d;ph=hh;}
  }
  return best;
}
// cellular structure: (edge distance, cell id)
vec2 clods(vec2 m,float cell){
  vec2 g=floor(m/cell),f=fract(m/cell); float d1=9.,d2=9.,id=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 o=vec2(float(i),float(j)); vec4 hh=hash42(g+o+cell*3.);
    float d=length(o+.15+.7*hh.rg-f); if(d<d1){d2=d1;d1=d;id=hh.b;}else if(d<d2)d2=d;
  }
  return vec2(d2-d1,id);
}
float bokeh(vec2 w,float cell,float seed){
  vec2 g=floor(w/cell),f=fract(w/cell); float s=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 o=vec2(float(i),float(j)); vec4 hh=hash42(g+o+seed);
    float r=mix(.18,.46,hh.b); float d=length(o+hh.rg-f);
    s+=smoothstep(r,r-.05,d)*(.55+.45*smoothstep(r-.16,r-.02,d))*hh.a*hh.a;
  }
  return s;
}
`;

const LOOKS=[];

// ============ LOOK 0 : MEADOW (temperate soil, daylight) =====================
LOOKS[0]=`
const vec3 LDIR=vec3(-.3287,-.4183,-.8467);
const vec3 RIMDIR=vec3(.5108,-.6130,.6027); const vec3 RIM=vec3(1.,.90,.70)*1.5;
const vec3 KEY=vec3(1.,.93,.80)*2.7;
const vec3 AMB_UP=vec3(.50,.62,.82)*.50;
const vec3 AMB_DN=vec3(.36,.25,.15)*.34;
const vec3 FILL=vec3(.42,.40,.38)*.55;
const vec3 SSS=vec3(0.);
const vec3 WATER_ABS=vec3(.034,.016,.024);
const vec3 WATER_TINT=vec3(.08,.15,.11);
const vec3 HAZE=vec3(.80,.90,.78);
const vec3 CAVE_TINT=vec3(1.);
const vec3 GRASS_A=vec3(.026,.070,.016), GRASS_B=vec3(.18,.30,.055);
const float GRASS_DENS=1., GRASS_LEN=1.;
const vec3 DIRT=vec3(.30,.20,.12);
const vec3 FG_COL=vec3(.10,.22,.04);
const vec3 LAMP=vec3(1.,.62,.26)*5.;
const vec3 DOOR=vec3(.50,.085,.055);
const vec3 WOOD_A=vec3(.24,.16,.09), WOOD_B=vec3(.50,.37,.22);

float rootsF(vec2 m,float dps){
  float dens=smoothstep(240.,6.,dps); if(dens<=0.)return 0.;
  vec2 q=m*vec2(.060,.017); q.x+=(fbm2(m*.016)-.5)*1.8;
  float r=abs(n2d(q*3.1)-.5); float w=.006*dens+.002;
  float line=smoothstep(w,w*.3,r);
  line*=smoothstep(.42,.66,n2d(m*.022+11.)+dens*.30);
  return line;
}
float ground(vec2 m,float dps,float lod,out vec3 alb,out float rough,out float spec){
  float n1=fbm(m*.011),n2=fbm(m*.045+7.),n3=n2d(R2*m*1.25),n4=fbm(m*.21+13.);
  float d=dps+(n1-.5)*60.;
  // horizons: dark humus, loam, pale subsoil, dense clay
  vec3 c=mix(vec3(.028,.020,.014),vec3(.100,.061,.034),smoothstep(10.,70.,d));
  c=mix(c,vec3(.170,.108,.062),smoothstep(190.,330.,d));
  c=mix(c,vec3(.142,.100,.070),smoothstep(470.,600.,d));
  c=mix(c,vec3(.092,.068,.054),smoothstep(700.,800.,d));
  float band=sin(d*.085+n2*6.)*.5+.5; c*=.78+.38*band*n1;
  c*=.55+.90*n2;
  c*=.72+.56*n4;
  float damp=smoothstep(.50,.72,fbm(m*.017+31.));
  c*=mix(1.,.60,damp); rough=mix(.97,.70,damp); spec=mix(.012,.045,damp);
  float h=fbm(m*.013+2.)*2.6+n2*.9+n4*.85;
  // fine crumbs and pores
  vec2 c2=clods(m+31.+(vec2(n2d(m*.4),n2d(m*.4+7.))-.5)*3.,3.3);
  float e2=smoothstep(0.,.30,c2.x);
  c*=mix(.74,1.,e2)*(.84+.32*c2.y); h+=e2*.20*(.4+c2.y);
  float pore=smoothstep(.80,.93,n2d(m*.62+70.)*n4*1.9); c*=1.-.6*pore; h-=pore*.55;
  // a few shrinkage cracks, only in drier patches
  float dry=smoothstep(.50,.66,fbm(m*.014+60.));
  vec2 c1=clods(m+(vec2(n2d(m*.09),n2d(m*.09+5.))-.5)*14.,23.);
  float e1=mix(1.,smoothstep(0.,.05,c1.x),dry*.8);
  c*=mix(.42,1.,e1); h-=(1.-e1)*.8;
  // grit
  c*=.84+.32*n3; c+=vec3(.085,.075,.06)*smoothstep(.86,.98,n3)*(1.-lod);
  h+=n3*.10;
  // dark organic flecks near the top
  c=mix(c,vec3(.018,.013,.01),smoothstep(.70,.9,n2d(m*.31+50.))*.55*smoothstep(240.,30.,dps));
  // stones: cobbles, pebbles, gravel
  vec4 ph; float pb;
  pb=pebbles(m+11.,44.,.15,ph);
  if(pb>0.){ vec3 pc=mix(vec3(.17,.17,.17),vec3(.25,.20,.15),step(.5,ph.g)); pc=mix(pc,vec3(.33,.31,.28),step(.86,ph.r));
    pc*=.62+.76*fbm2(m*.35+ph.rg*90.); pc*=.9+.2*n3;
    float e=smoothstep(0.,.08,pb); c=mix(c*.40,pc,e); rough=mix(rough,.50,e); spec=mix(spec,.14,e); h+=sqrt(min(pb*1.6,1.))*2.8; }
  pb=pebbles(m+70.,16.,.20,ph);
  if(pb>0.){ vec3 pc=mix(vec3(.17,.16,.15),vec3(.26,.20,.14),step(.45,ph.g)); pc=mix(pc,vec3(.36,.34,.30),step(.86,ph.r)); pc=mix(pc,vec3(.14,.08,.055),step(.86,ph.g));
    pc*=.70+.6*n2d(m*.8+ph.rg*90.);
    float e=smoothstep(0.,.12,pb); c=mix(c*.45,pc,e); rough=mix(rough,.48,e); spec=mix(spec,.15,e); h+=sqrt(min(pb*1.6,1.))*1.25; }
  if(lod<.5){ pb=pebbles(m+140.,5.6,.16,ph);
    if(pb>0.){ vec3 pc=mix(vec3(.16,.15,.14),vec3(.30,.26,.20),ph.g); pc=mix(pc,vec3(.08,.075,.07),step(.74,ph.r));
      float e=smoothstep(0.,.2,pb); c=mix(c*.55,pc,e); rough=mix(rough,.5,e); spec=mix(spec,.12,e); h+=sqrt(min(pb*1.6,1.))*.45; } }
  float rt=rootsF(m,dps); c=mix(c,vec3(.34,.25,.15)*(.7+.6*n3),rt*.9); h+=rt*.7;
  float turf=smoothstep(9.,0.,dps); c=mix(c,vec3(.035,.045,.015)*(.6+.8*n3),turf*.8);
  alb=c; return h;
}
float stone(vec2 m,float dps,float lod,out vec3 alb,out float rough,out float spec){
  vec2 ra=R2*m, rb=mat2(.6,.8,-.8,.6)*m;
  float n=fbm(m*.020+3.); float sp=n2d(ra*2.3),sp2=n2d(rb*1.7+41.),sp3=fbm2(ra*.42+77.),sp4=n2d(rb*4.1);
  vec3 c=mix(vec3(.100,.106,.118),vec3(.205,.202,.196),n);
  c*=.72+.56*sp3;
  c=mix(c,vec3(.36,.35,.32),smoothstep(.60,.86,sp*.75+sp4*.25)*.55*(1.-lod*.7));
  c=mix(c,vec3(.028,.028,.034),smoothstep(.66,.88,sp2)*.62*(1.-lod*.7));
  float deep=smoothstep(700.,760.,dps);
  float bed=fbm2(vec2(m.x*.010+n*2.,m.y*.16));
  c=mix(c,c*vec3(.60,.64,.72)*(.75+.5*bed),deep);
  vec2 mw=m+(vec2(n2d(m*.03),n2d(m*.03+9.))-.5)*30.;
  vec2 g=floor(mw/92.),f=fract(mw/92.); float d1=9.,d2=9.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 o=vec2(float(i),float(j)); vec4 hh=hash42(g+o+7.); float d=length(o+hh.rg-f); if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d; }
  float crack=smoothstep(0.,.020,d2-d1);
  c*=mix(.36,1.,crack);
  float lich=smoothstep(.62,.74,fbm(m*.03+90.))*smoothstep(190.,90.,dps);
  c=mix(c,mix(vec3(.17,.20,.12),vec3(.30,.21,.07),step(.72,n2d(m*.02+5.)))*(.7+.6*sp),lich*.55);
  alb=c; rough=mix(.50,.88,lich); spec=mix(.20,.04,lich);
  return fbm(m*.03)*2.4+sp*.16+sp3*.7+bed*deep*1.0-(1.-crack)*1.1;
}
vec3 sky(vec2 w){
  float v=clamp(w.y/172.,-.5,1.);
  vec3 c=mix(vec3(.30,.50,.92),vec3(.80,.88,.98),smoothstep(-.1,.62,v))*1.15;
  float tl=.34+.22*fbm(vec2(w.x*.011,3.))+.05*sin(w.x*.05);
  float tree=smoothstep(tl,tl+.24,v);
  vec3 tc=mix(vec3(.035,.11,.035),vec3(.20,.34,.08),fbm(w*.022+5.))*1.1;
  c=mix(c,tc,tree);
  c=mix(c,vec3(.26,.42,.09)*1.25,smoothstep(.66,1.02,v));
  c+=vec3(1.,.95,.7)*bokeh(w,44.,1.)*.42*smoothstep(.22,.6,v);
  c+=vec3(.8,1.,.6)*bokeh(w+13.,23.,5.)*.20*smoothstep(.4,.8,v);
  c+=vec3(1.,.84,.58)*exp(-length(w-vec2(36.,30.))/70.)*1.3;
  // daisies and dandelion clocks, out of focus
  float gx=floor(w.x/31.);
  for(int i=-1;i<=1;i++){ vec4 hh=hash42(vec2(gx+float(i),77.)); if(hh.a>.62)continue;
    float fx=(gx+float(i)+.2+.6*hh.r)*31.; float fy=surf(fx)-mix(14.,40.,hh.g);
    float r=mix(3.2,5.4,hh.b); float d=length(w-vec2(fx,fy));
    float stem=smoothstep(1.3,.3,abs(w.x-fx-(w.y-fy)*.08))*step(fy,w.y);
    c=mix(c,vec3(.16,.30,.06),stem*.55);
    vec3 fc=hh.a<.30?mix(vec3(1.,.80,.12),vec3(1.2,1.2,1.15),smoothstep(r*.30,r*.46,d)):vec3(1.05,1.05,1.0);
    c=mix(c,fc*1.15,smoothstep(r+1.2,r-1.6,d)*(hh.a<.30?.95:.70));
  }
  return c;
}
`;

LOOKS[3]=LOOKS[0]
 .replace("const vec3 LDIR=vec3(-.3287,-.4183,-.8467);","const vec3 LDIR=vec3(-.6213,-.2806,-.7316);")
 .replace("const vec3 RIMDIR=vec3(.5108,-.6130,.6027); const vec3 RIM=vec3(1.,.90,.70)*1.5;","const vec3 RIMDIR=vec3(.6283,-.3040,.7162); const vec3 RIM=vec3(1.,.62,.26)*3.4;")
 .replace("const vec3 KEY=vec3(1.,.93,.80)*2.7;","const vec3 KEY=vec3(1.,.76,.48)*2.5;")
 .replace("const vec3 AMB_UP=vec3(.50,.62,.82)*.50;","const vec3 AMB_UP=vec3(.52,.56,.80)*.40;")
 .replace("const vec3 GRASS_A=vec3(.026,.070,.016), GRASS_B=vec3(.18,.30,.055);","const vec3 GRASS_A=vec3(.030,.055,.012), GRASS_B=vec3(.34,.34,.06);")
 .replace("vec3 c=mix(vec3(.30,.50,.92),vec3(.80,.88,.98),smoothstep(-.1,.62,v))*1.15;","vec3 c=mix(vec3(.30,.38,.66),vec3(1.,.74,.46),smoothstep(-.1,.62,v))*1.1;")
 .replace("vec3 tc=mix(vec3(.035,.11,.035),vec3(.20,.34,.08),fbm(w*.022+5.))*1.1;","vec3 tc=mix(vec3(.05,.07,.03),vec3(.36,.28,.07),fbm(w*.022+5.))*1.1;")
 .replace("c=mix(c,vec3(.26,.42,.09)*1.25,smoothstep(.66,1.02,v));","c=mix(c,vec3(.42,.34,.07)*1.25,smoothstep(.66,1.02,v));")
 .replace("c+=vec3(1.,.84,.58)*exp(-length(w-vec2(36.,30.))/70.)*1.3;","c+=vec3(1.,.66,.30)*exp(-length(w-vec2(330.,118.))/70.)*3.2;");

// ============ LOOK 1 : ICE SHELF (snow, firn, blue glacier ice) =====================
LOOKS[1]=`
const vec3 LDIR=vec3(-.4082,-.3535,-.8417);
const vec3 RIMDIR=vec3(.5571,-.3714,.7428); const vec3 RIM=vec3(1.,.80,.60)*1.5;
const vec3 KEY=vec3(1.,.88,.72)*1.75;
const vec3 AMB_UP=vec3(.42,.60,.95)*.62;
const vec3 AMB_DN=vec3(.46,.62,.84)*.40;
const vec3 FILL=vec3(.34,.50,.78)*.30;
const vec3 SSS=vec3(.10,.30,.55)*.30;
const vec3 WATER_ABS=vec3(.060,.014,.008);
const vec3 WATER_TINT=vec3(.02,.24,.30);
const vec3 HAZE=vec3(.85,.90,1.);
const vec3 CAVE_TINT=vec3(.50,.70,1.);
const vec3 GRASS_A=vec3(.5), GRASS_B=vec3(.9);
const float GRASS_DENS=0., GRASS_LEN=1.;
const vec3 DIRT=vec3(.85,.90,.98);
const vec3 FG_COL=vec3(.55,.66,.85);
const vec3 LAMP=vec3(1.,.60,.22)*6.;
const vec3 DOOR=vec3(.52,.07,.05);
const vec3 WOOD_A=vec3(.26,.22,.18), WOOD_B=vec3(.52,.47,.40);

float ground(vec2 m,float dps,float lod,out vec3 alb,out float rough,out float spec){
  float n1=fbm(m*.011),n2=fbm(m*.045+7.),n3=n2d(R2*m*1.3),n4=fbm(m*.2+13.);
  float d=dps+(n1-.5)*56.;
  float lay=sin(d*.21+n2*3.2)*.5+.5;
  float lay2=sin(d*.62+n2*5.+n1*9.)*.5+.5;
  vec3 snow=vec3(.56,.62,.72)*(.84+.16*lay)*(.90+.10*lay2);
  vec3 firn=mix(vec3(.30,.42,.60),vec3(.52,.63,.78),lay*.7+lay2*.3)*(.80+.40*n2);
  vec3 ice=mix(vec3(.016,.085,.200),vec3(.060,.250,.420),n2)*(.70+.6*n1);
  float tF=smoothstep(50.,140.,d),tI=smoothstep(270.,400.,d);
  vec3 c=mix(mix(snow,firn,tF),ice,tI);
  float dust=smoothstep(.90,.99,sin(d*.043+n1*4.)*.5+.5)*(1.-tI)*tF; c=mix(c,vec3(.30,.31,.33),dust*.45);
  float h=fbm(m*.013+2.)*2.4;
  float grain=1.-tI;
  c*=1.-.12*grain*n3; h+=grain*(n4*.75+n3*.12+lay*.25*tF);
  // ice: trapped bubble streaks, bright fractures, scalloped surface
  float bub=smoothstep(.52,.80,fbm(m*.035+40.))*(.55+.45*smoothstep(.45,.9,n2d(vec2(m.x*.9,m.y*.12)+n2*3.)));
  c=mix(c,vec3(.34,.58,.72),bub*.55*tI);
  vec2 c1=clods(m+(vec2(n2d(m*.02),n2d(m*.02+5.))-.5)*34.,96.);
  float fr=smoothstep(.016,0.,c1.x)*tI; c=mix(c,vec3(.55,.80,.95),fr*.8); h+=fr*.5;
  float fr2=smoothstep(.014,0.,clods(m+90.,31.).x)*tI*smoothstep(.55,.75,n1); c=mix(c,vec3(.40,.70,.85),fr2*.4);
  c*=mix(1.,.82+.36*c1.y,tI);
  h+=tI*(n2*1.5+n4*.3);
  rough=mix(.93,.16,tI); spec=mix(.03,.50,tI);
  c+=vec3(.55)*smoothstep(.93,.99,n2d(m*2.3+5.))*grain*(1.-lod);
  vec4 ph; float pb=pebbles(m+70.,27.,.09,ph);
  if(pb>0.){ vec3 pc=mix(vec3(.040,.044,.050),vec3(.115,.110,.105),ph.g)*(.7+.6*n3); float e=smoothstep(0.,.1,pb);
    c=mix(c*.6,pc,e); rough=mix(rough,.6,e); spec=mix(spec,.1,e); h+=sqrt(min(pb*1.6,1.))*1.7; }
  alb=c; return h;
}
float stone(vec2 m,float dps,float lod,out vec3 alb,out float rough,out float spec){
  vec2 ra=R2*m;
  float n=fbm(m*.022+3.),sp=n2d(ra*2.1),sp3=fbm2(ra*.4+77.);
  vec3 c=mix(vec3(.030,.034,.042),vec3(.085,.088,.095),n)*(.7+.6*sp3);
  c=mix(c,vec3(.16,.16,.17),smoothstep(.70,.9,sp)*.5*(1.-lod*.7));
  vec2 mw=m+(vec2(n2d(m*.03),n2d(m*.03+9.))-.5)*30.;
  vec2 cl=clods(mw,70.); float crack=smoothstep(0.,.022,cl.x); c*=mix(.4,1.,crack);
  float frost=smoothstep(.52,.70,fbm(m*.05+40.)+.12*sp)*smoothstep(740.,560.,dps);          // frost and rime
  c=mix(c,vec3(.55,.64,.74)*(.85+.3*sp),frost*.70);
  alb=c; rough=mix(.42,.9,frost); spec=mix(.28,.05,frost);
  return fbm(m*.03)*2.4+sp*.16+sp3*.9+frost*.6-(1.-crack)*1.1;
}
vec3 sky(vec2 w){
  float v=clamp(w.y/172.,-.5,1.);
  vec3 c=mix(vec3(.10,.24,.56),vec3(.50,.66,.90),smoothstep(-.2,.45,v));
  c=mix(c,vec3(1.,.80,.62),smoothstep(.30,.80,v)*.85);
  float tl=.50+.20*fbm(vec2(w.x*.009,3.))+.06*sin(w.x*.031);   // far ice cliffs, defocused
  float berg=smoothstep(tl,tl+.10,v);
  vec3 bc=mix(vec3(.46,.60,.84),vec3(.86,.90,.98),fbm(w*.018+5.));
  c=mix(c,bc,berg*.92);
  c=mix(c,vec3(.92,.95,1.)*1.05,smoothstep(.78,1.02,v));
  c+=vec3(1.,.97,.9)*bokeh(w,30.,1.)*.35*smoothstep(.45,.8,v);
  c+=vec3(.8,.9,1.)*bokeh(w+13.,15.,5.)*.22*smoothstep(.55,.9,v);
  c+=vec3(1.,.74,.48)*exp(-length(w-vec2(30.,96.))/60.)*1.5;
  return c;
}
`;

// ============ LOOK 2 : RED DESERT (cross-bedded sandstone, golden hour) =====================
LOOKS[2]=`
const vec3 LDIR=vec3(-.4650,-.3100,-.8293);
const vec3 RIMDIR=vec3(.5571,-.3714,.7428); const vec3 RIM=vec3(1.,.70,.40)*1.6;
const vec3 KEY=vec3(1.,.76,.48)*2.7;
const vec3 AMB_UP=vec3(.50,.52,.78)*.46;
const vec3 AMB_DN=vec3(.60,.30,.13)*.36;
const vec3 FILL=vec3(.46,.38,.36)*.36;
const vec3 SSS=vec3(0.);
const vec3 WATER_ABS=vec3(.030,.018,.030);
const vec3 WATER_TINT=vec3(.10,.16,.10);
const vec3 HAZE=vec3(1.,.80,.60);
const vec3 CAVE_TINT=vec3(.80,.74,.78);
const vec3 GRASS_A=vec3(.16,.11,.04), GRASS_B=vec3(.62,.48,.20);
const float GRASS_DENS=.42, GRASS_LEN=1.15;
const vec3 DIRT=vec3(.50,.24,.11);
const vec3 FG_COL=vec3(.42,.30,.12);
const vec3 LAMP=vec3(1.,.66,.30)*5.;
const vec3 DOOR=vec3(.05,.30,.30);
const vec3 WOOD_A=vec3(.26,.17,.10), WOOD_B=vec3(.56,.40,.24);

float ground(vec2 m,float dps,float lod,out vec3 alb,out float rough,out float spec){
  float n1=fbm(m*.011),n2=fbm(m*.045+7.),n3=n2d(R2*m*1.3),n4=fbm(m*.2+13.);
  float d=dps+(n1-.5)*46.;
  // cross-bedding: sets of tilted laminae, each set with its own dip
  float sv=(d+(fbm(vec2(m.x*.006,5.))-.5)*60.)/78.; float setId=floor(sv),sf=fract(sv);
  float hs=hash12(vec2(setId,3.)),hs2=hash12(vec2(setId,9.));
  float dip=(hs-.5)*.9;
  float lam=sin((m.y+m.x*dip)*(.75+.55*hs2)+n2*2.2)*.5+.5;
  float lam2=n2d(vec2((m.y+m.x*dip)*.33,hs*40.+m.x*.004));
  vec3 c=mix(vec3(.290,.098,.040),vec3(.440,.215,.090),lam);
  c=mix(c,vec3(.560,.380,.200),smoothstep(.62,.9,lam2)*.75);
  c=mix(c,vec3(.200,.070,.035),smoothstep(.30,.08,lam2)*.5);
  c*=.72+.56*n2; c*=.85+.3*hs;
  float edge=smoothstep(0.,.035,min(sf,1.-sf)); c*=mix(.50,1.,edge);
  float h=fbm(m*.013+2.)*2.4+lam*.55+edge*.5+n4*.5;
  // loose red sand on top
  float top=smoothstep(52.,10.,d);
  c=mix(c,vec3(.400,.160,.065)*(.85+.3*n3),top); h=mix(h,fbm(m*.013+2.)*2.4+n4*.9,top);
  c*=.84+.32*n3; h+=n3*.10;
  c+=vec3(.16,.10,.06)*smoothstep(.90,.99,n2d(m*2.1+5.))*(1.-lod);
  float pit=smoothstep(.80,.93,n2d(m*.5+70.)*n4*1.9); c*=1.-.5*pit; h-=pit*.5;   // weathering pits
  // pale calcrete nodules and dark pebbles
  vec4 ph; float pb=pebbles(m+70.,19.,.15,ph);
  if(pb>0.){ vec3 pc=mix(vec3(.50,.43,.32),vec3(.16,.09,.06),step(.62,ph.g))*(.7+.6*n2d(m*.8+ph.rg*90.));
    float e=smoothstep(0.,.12,pb); c=mix(c*.5,pc,e); h+=sqrt(min(pb*1.6,1.))*1.2; }
  if(lod<.5){ pb=pebbles(m+140.,6.,.12,ph);
    if(pb>0.){ vec3 pc=mix(vec3(.46,.36,.24),vec3(.12,.07,.05),step(.6,ph.r)); float e=smoothstep(0.,.2,pb); c=mix(c*.6,pc,e); h+=sqrt(min(pb*1.6,1.))*.42; } }
  // dry roots under the surface
  float dens=smoothstep(200.,6.,dps);
  vec2 q=m*vec2(.060,.017); q.x+=(fbm2(m*.016)-.5)*1.8;
  float rt=smoothstep(.005*dens+.002,.001,abs(n2d(q*3.1)-.5))*smoothstep(.42,.66,n2d(m*.022+11.)+dens*.3)*step(.001,dens);
  c=mix(c,vec3(.50,.40,.26),rt*.85); h+=rt*.6;
  rough=.95; spec=.02;
  alb=c; return h;
}
float stone(vec2 m,float dps,float lod,out vec3 alb,out float rough,out float spec){
  vec2 ra=R2*m;
  float n=fbm(m*.022+3.),sp=n2d(ra*2.1),sp3=fbm2(ra*.4+77.);
  float bed=fbm2(vec2(m.x*.012+n*1.5,m.y*.22));
  vec3 c=mix(vec3(.060,.030,.024),vec3(.150,.075,.050),bed)*(.7+.6*sp3);
  c=mix(c,vec3(.24,.13,.08),smoothstep(.72,.92,sp)*.5*(1.-lod*.7));
  vec2 mw=m+(vec2(n2d(m*.03),n2d(m*.03+9.))-.5)*26.;
  vec2 cl=clods(mw*vec2(1.,1.6),64.); float crack=smoothstep(0.,.022,cl.x); c*=mix(.4,1.,crack);
  float varn=smoothstep(.45,.70,fbm(m*.04+40.));     // desert varnish: dark and shiny
  c=mix(c,c*.55,varn);
  alb=c; rough=mix(.62,.34,varn); spec=mix(.10,.30,varn);
  return fbm(m*.03)*2.4+sp*.16+sp3*.8+bed*.9-(1.-crack)*1.1;
}
vec3 sky(vec2 w){
  float v=clamp(w.y/172.,-.5,1.);
  vec3 c=mix(vec3(.16,.26,.52),vec3(.56,.52,.62),smoothstep(-.2,.40,v));
  c=mix(c,vec3(1.,.62,.30)*1.25,smoothstep(.28,.74,v));
  float tl=.60+.12*fbm(vec2(w.x*.007,3.))+.05*sin(w.x*.021+1.);   // far dunes and thorn trees, defocused
  c=mix(c,vec3(.62,.30,.13)*1.05,smoothstep(tl,tl+.08,v));
  for(int i=0;i<3;i++){ vec2 tc=vec2(120.+150.*float(i)+30.*sin(float(i)*5.),(tl-.10)*172.); vec2 dv=(w-tc)/vec2(34.,9.); float cn=smoothstep(1.2,.5,length(dv)+.25*fbm(w*.08));
    float trunk=smoothstep(2.6,.8,abs(w.x-tc.x-4.))*step(tc.y,w.y)*step(w.y,tl*172.+6.);
    c=mix(c,vec3(.11,.09,.05),max(cn,trunk)*.72); }
  c=mix(c,vec3(.74,.40,.17)*1.1,smoothstep(.80,1.02,v));
  c+=vec3(1.,.80,.5)*bokeh(w,36.,1.)*.30*smoothstep(.4,.8,v);
  c+=vec3(1.,.70,.38)*exp(-length(w-vec2(64.,112.))/48.)*2.4;
  return c;
}
`;

// ---------------------------------------------------------------- shared scene code
const SCENE=`
float pool(vec2 q){ return uWater.w>.5 && q.x>uWater.x && q.x<uWater.y && q.y>uWater.z ? 1.:0.; }

// soft shadow of the terrain slab for a point inside it
float shadowT(vec3 P){
  float tmax=P.z/max(-LDIR.z,1e-3),t=1.4,res=1.;
  for(int i=0;i<18;i++){
    if(t>=tmax)break;
    float d=sdT(P.xy+LDIR.xy*t);
    if(d<.05)return 0.;
    res=min(res,4.2*d/t);
    t+=clamp(d*.9,.9,14.);
  }
  return clamp(res,0.,1.);
}
float sphShadow(vec3 ro,vec3 rd,vec3 ce,float ra,float k){
  vec3 oc=ro-ce; float b=dot(oc,rd),c=dot(oc,oc)-ra*ra,h=b*b-c;
  float d=-ra+sqrt(max(0.,ra*ra-h)),t=-b-sqrt(max(0.,h));
  return t<0.?1.:smoothstep(0.,1.,k*d/t);
}
float crShadow(vec3 P){
  float s=1.;
  for(int i=0;i<16;i++){ if(i>=uCrN)break;
    vec4 a=uCrA[i]; vec3 C=vec3(a.x,a.y-CR_SHC*a.w,a.z);
    if(abs(P.x-C.x)>70.||abs(P.y-C.y)>70.)continue;
    s*=mix(.30,1.,sphShadow(P,LDIR,C,CR_SHR*a.w,3.));
    vec3 dv=P-vec3(a.x,a.y-2.*a.w,a.z); s*=1.-.45*exp(-dot(dv,dv)/(60.*a.w*a.w));
  }
  return s;
}
vec3 lampGlow(vec3 P,vec3 N){
  if(uExit.w<.5)return vec3(0.);
  vec3 Lp=vec3(uExit.x,uExit.y-30.,DEPTH-7.); vec3 dv=Lp-P; float d2=dot(dv,dv);
  return LAMP*max(dot(N,normalize(dv)),0.)*.25/(1.+d2/260.);
}

// shade a terrain point.  kind: 0 front face, 1 cave wall, 2 back wall
vec3 shadeTerrain(vec2 q,float z,int kind,vec2 g,vec2 rd){
  vec4 t0=textureLod(uT0,q/LVL,0.),t1=textureLod(uT1,q/LVL,0.);
  float rk=(t1.r-.5)*32.; float isRock=smoothstep(.6,-.6,rk); float isWood=smoothstep(.35,.65,t1.g);
  float fresh=t0.a;
  vec2 m=kind==0?q:(kind==1?q+vec2(.83,.57)*z:q+vec2(53.,31.));
  float lod=kind==2?.85:(kind==1?.75:0.);
  float dps=q.y-surf(q.x);
  vec3 alb; float rough,spec; vec3 N; float hsh=1.,rockSh=1.;
  if(isWood>.5){
    // the builder's steps: split sticks laid side by side
    float si=floor((q.x-uStairs.x)/uStairs.z); float sfx=fract((q.x-uStairs.x)/uStairs.z);
    float hv=hash12(vec2(si,5.));
    float gr=n2d(vec2(m.x*.5+si*7.,m.y*2.2)),gr2=n2d(vec2(m.x*2.2,m.y*.5+si));
    alb=mix(WOOD_A,WOOD_B,gr*.6+hv*.4)*(.8+.4*gr2); rough=.75; spec=.04;
    float seam=smoothstep(0.,.10,min(sfx,1.-sfx)); alb*=mix(.35,1.,seam);
    N=kind==0?vec3(0,0,-1):vec3(g,0.);
    N=normalize(N+vec3((sfx-.5)*-.6*(kind==0?1.:0.),(gr-.5)*.4,0.));
    if(kind==0){ float s=sdN(q); N=normalize(N+vec3(g,0.)*smoothstep(-1.6,0.,s)*1.2); }
  } else {
    vec3 a1,a2,ax; float r1,r2,s1,s2,rx,sx;
    float e=.7,h0,hx,hy,hl;
    if(isRock>.5){
      h0=stone(m,dps,lod,a2,r2,s2); hx=stone(m+vec2(e,0),dps,lod,ax,rx,sx); hy=stone(m+vec2(0,e),dps,lod,ax,rx,sx); hl=stone(m+LDIR.xy*2.4,dps,lod,ax,rx,sx);
      alb=a2; rough=r2; spec=s2;
    } else {
      h0=ground(m,dps,lod,a1,r1,s1); hx=ground(m+vec2(e,0),dps,lod,ax,rx,sx); hy=ground(m+vec2(0,e),dps,lod,ax,rx,sx); hl=ground(m+LDIR.xy*2.4,dps,lod,ax,rx,sx);
      alb=a1; rough=r1; spec=s1;
      alb*=mix(1.,.55,smoothstep(6.,0.,rk));     // soil darkens where it meets stone
    }
    vec2 dh=vec2(hx-h0,hy-h0)/e*(isRock>.5?.85:.95)*(1.-lod*.75);
    hsh=1.-.70*smoothstep(.10,1.2,hl-h0)*(1.-lod);
    if(kind==1){
      vec3 P3=vec3(q,z);
      vec3 dn=vec3(n3d(P3*.30)-.5,n3d(P3*.30+11.)-.5,n3d(P3*.30+23.)-.5);
      N=normalize(vec3(g,0.)+dn*(isRock>.5?.35:.75));
    } else {
      N=normalize(vec3(-dh,-1.));
      // stones stand proud of the face: rounded rim + cast shadow
      const float er=.9;
      vec2 gr=vec2((textureLod(uT1,(q+vec2(er,0))/LVL,0.).r-textureLod(uT1,(q-vec2(er,0))/LVL,0.).r),(textureLod(uT1,(q+vec2(0,er))/LVL,0.).r-textureLod(uT1,(q-vec2(0,er))/LVL,0.).r));
      gr=gr/(length(gr)+1e-4);
      float rim=smoothstep(-5.5,0.,rk)*isRock;
      N=normalize(N+vec3(gr,0.)*rim*1.25);
      float rkl=(textureLod(uT1,(q+LDIR.xy*4.2)/LVL,0.).r-.5)*32.;
      rockSh=mix(1.,.38,smoothstep(1.2,-1.2,rkl)*(1.-isRock));
      if(kind==0){
        float s=sdN(q); float bev=smoothstep(isRock>.5?-4.5:-3.2,0.,s);
        N=normalize(N+vec3(g,0.)*bev*1.5);
      }
    }
  }
  if(kind!=0){ float fr=fresh*(1.-isRock)*(1.-isWood); alb*=mix(1.,.66,fr); alb*=mix(CAVE_TINT,vec3(1.),max(isRock,isWood)); }
  vec3 P=vec3(q,z);
  float sh=1.,ao=1.;
  if(kind==1){ sh=shadowT(P); ao=mix(1.,.42,z/DEPTH)*(.55+.45*clamp(sdT(q+g*11.)/11.,0.,1.)); }
  else if(kind==2){ sh=shadowT(P); ao=.30+.55*smoothstep(0.,34.,sdT(q)); }
  if(kind!=0)sh*=crShadow(P);
  sh*=rockSh;
  float ndl=max(dot(N,LDIR),0.);
  vec3 V=normalize(vec3(rd,1.));
  vec3 Hh=normalize(LDIR-V);
  float sp=pow(max(dot(N,Hh),0.),mix(90.,6.,rough))*spec*mix(6.,.6,rough);
  vec3 amb=mix(AMB_DN,AMB_UP,.5-.5*N.y)*(kind==0?1.:.85)+AMB_UP*.35*max(-N.z,0.);
  if(kind!=0)amb+=AMB_DN*.9+FILL*max(-N.z,0.)+FILL*.35;
  vec3 col=alb*(KEY*ndl*sh*hsh+amb*ao)+KEY*sp*sh*hsh;
  col+=alb*SSS*(kind==0?.55:1.)*(1.-isRock)*(1.-isWood);
  col+=alb*lampGlow(P,N)*(kind==0?0.:1.);
  return col;
}

// exit door set into the back wall
vec4 exitDoor(vec2 q,vec2 rd){
  if(uExit.w<.5)return vec4(0.);
  vec2 u=vec2(q.x-uExit.x,uExit.y-q.y);
  if(abs(u.x)>24.||u.y<-2.||u.y>56.)return vec4(0.);
  float hw=14.,hb=27.;
  float d=u.y<hb?abs(u.x)-hw:length(vec2(u.x,u.y-hb))-hw;
  d=max(d,-u.y);
  float frame=smoothstep(4.2,3.4,d)*step(0.,u.y);
  if(frame<=0.)return vec4(0.);
  vec3 N=vec3(0,0,-1); vec3 alb; float spec=.05; vec3 emis=vec3(0.);
  if(d>0.){
    float n=n2d(q*.6); float blk=smoothstep(.0,.08,abs(fract(atan(u.x,u.y-hb+10.)*1.9)-.5));
    alb=mix(vec3(.20,.19,.17),vec3(.34,.32,.28),n)*mix(.5,1.,blk); N=normalize(vec3((n-.5)*.6,(n2d(q*.6+9.)-.5)*.6,-1.));
  } else {
    float pl=fract(u.x/5.6+.5); float gap=smoothstep(0.,.10,min(pl,1.-pl));
    float gr=n2d(vec2(u.x*1.8,u.y*.22)+3.);
    alb=DOOR*(.62+.6*gr)*mix(.35,1.,gap);
    alb=mix(alb,alb*.5+vec3(.10,.07,.05),smoothstep(.62,.9,n2d(q*.5+70.))*.5);
    N=normalize(vec3((pl-.5)*-.35*(1.-gap),0.,-1.));
    float wr=length(u-vec2(0.,hb+1.));
    if(wr<5.4){ float gl=smoothstep(5.4,4.2,wr); float cross=smoothstep(.7,.45,min(abs(u.x),abs(u.y-hb-1.)));
      emis=LAMP*2.4*gl*(1.-cross*.9)*(.75+.25*n2d(q*1.3+uTime)); alb=mix(alb,vec3(.03),gl); }
    float bands=smoothstep(1.3,.9,abs(u.y-8.))+smoothstep(1.3,.9,abs(u.y-22.));
    alb=mix(alb,vec3(.045,.04,.04),clamp(bands,0.,1.)); spec=mix(spec,.3,clamp(bands,0.,1.));
    float kn=length(u-vec2(8.5,14.)); if(kn<1.7){ alb=vec3(.75,.55,.2); spec=1.; N=normalize(vec3((u-vec2(8.5,14.))*.5,-1.)); }
  }
  vec3 P=vec3(q,DEPTH-1.); float sh=shadowT(P)*crShadow(P);
  vec3 V=normalize(vec3(rd,1.)),Hh=normalize(LDIR-V);
  float ndl=max(dot(N,LDIR),0.);
  vec3 col=alb*(KEY*ndl*sh+(AMB_UP*.5+AMB_DN+FILL)*.55)+KEY*pow(max(dot(N,Hh),0.),40.)*spec*sh+emis;
  col+=alb*LAMP*.55/(1.+dot(u-vec2(0.,hb),u-vec2(0.,hb))/160.);
  return vec4(col,frame);
}

// grass blades for one depth layer
vec4 grassLayer(vec2 p,float seed,float blur,float dens){
  float sy=surf(p.x); float up=sy-p.y;
  if(up<-3.||up>56.||dens<=0.)return vec4(0.);
  const float cw=2.4; float gx=floor(p.x/cw); vec4 acc=vec4(0.);
  for(int i=-4;i<=4;i++){
    float cx=gx+float(i); vec4 hh=hash42(vec2(cx,seed));
    if(hh.a>dens)continue;
    float bx=(cx+hh.r)*cw; float by=surf(bx);
    float hb=mix(9.,40.,hh.g*hh.g)*GRASS_LEN; float t=(by-p.y)/hb;
    if(t<-.05||t>1.)continue;
    float lean=(hh.b-.5)*1.1+.12*sin(uTime*1.3+bx*.05);
    float xc=bx+lean*hb*t*t;
    float hw=(1.25*pow(max(1.-t,0.),.75)+.12)*(.7+.6*hh.r);
    float a=smoothstep(hw+blur,hw-.45-blur*.3,abs(p.x-xc))*smoothstep(-.05,.02,t);
    vec3 c=mix(GRASS_A,GRASS_B,pow(clamp(t,0.,1.),.8))*(.65+.7*hh.b);
    c*=.8+.5*smoothstep(.2,1.,t);
    float u=(p.x-xc)/max(hw,.05); c*=.70+.42*(1.-u*u);              // lit midrib, darker edges
    c=mix(c,c*vec3(1.35,1.08,.55),step(.80,hh.g)*.55);              // a few yellowed blades
    acc.rgb=mix(acc.rgb,c,a); acc.a=max(acc.a,a);
  }
  return acc;
}
`;

const MAIN=`
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; uv.y=1.-uv.y;
  vec2 w=uView.xy+uv*uView.zw;
  vec2 rd=(w-uCam.xy)/uCam.z;
  vec3 V=normalize(vec3(rd,1.));
  float s0=sdT(w); int kind=0; float z=0.; vec2 q=w; bool open=false;
  if(s0>=0.){
    float rl=length(rd)+1e-4; kind=2;
    for(int i=0;i<28;i++){
      float d=sdT(q);
      if(d<.12){kind=1;break;}
      z+=max(d*.92,.35)/rl;
      if(z>=DEPTH){z=DEPTH;break;}
      q=w+rd*z;
    }
    q=w+rd*z;
    if(kind==2) open=textureLod(uT0,q/LVL,0.).b>.5;
  }
  vec3 col; float zScene=z;
  if(uStudio.x>.5){
    // neutral sweep for cast close-ups: floor plane y = uStudio.y
    s0=1.; kind=2; open=false;
    float tz=(uStudio.y-w.y)/max(rd.y,1e-4);
    vec3 wall=STUDIO*(.55+.25*uv.y)*(KEY*.22+AMB_UP*1.1);
    if(rd.y>0.&&tz<900.){ vec3 Pf=vec3(w+rd*tz,tz); float sh=crShadow(Pf);
      vec3 a=STUDIO*(.92+.16*n2d(Pf.xz*.4));
      col=a*(KEY*max(-LDIR.y,0.)*sh+AMB_UP*1.1+FILL*.5); zScene=tz;
      col=mix(col,wall,smoothstep(120.,620.,tz)); }
    else { col=wall; zScene=1e4; }
    z=zScene;
  } else if(open){
    col=sky(q);
    for(int l=0;l<3;l++){ float zl=DEPTH*(1.-float(l)*.3); if(zl>z+.5)continue;
      vec4 g4=grassLayer(w+rd*zl,float(l)*13.+2.,.9-.3*float(l),.85*GRASS_DENS);
      vec3 gc=mix(g4.rgb*(KEY*.45+AMB_UP*1.3),HAZE*1.2,.42-.13*float(l));
      col=mix(col,gc,g4.a*.95);
    }
  } else {
    vec2 g=kind==0?gradT(w):gradT(q);
    col=shadeTerrain(q,z,kind,g,rd);
    if(kind==2){ vec4 dr=exitDoor(q,rd); col=mix(col,dr.rgb,dr.a); }
  }
  // ---- water
  float inPoolFront=(s0>=0.&&pool(w)>.5&&uStudio.x<.5)?1.:0.;
  if(uWater.w>.5 && uStudio.x<.5){
    float wy=uWater.z;
    if(s0>=0. && w.x>uWater.x-30. && w.x<uWater.y+30.){
      if(w.y>=wy){ // looking through the water in cross-section
        vec3 ab=exp(-WATER_ABS*z*2.4);
        float ca=n2d(q*.11+vec2(uTime*.4,0.))*n2d(q*.17-vec2(0.,uTime*.3)+7.);
        col*=1.+2.2*smoothstep(.22,.55,ca)*exp(-(q.y-wy)*.03);
        col=col*ab+WATER_TINT*(1.-ab)*(KEY*.10+AMB_UP*.5);
        col*=.92;
        col+=vec3(.9,1.,.95)*smoothstep(1.1,0.,abs(w.y-wy))*.5;
      } else {
        float tz=(wy-w.y)/max(rd.y,1e-4);
        if(tz<z && rd.y>0.){
          vec2 ps=w+rd*tz; if(sdT(vec2(ps.x,wy+1.5))>0.){
            vec2 rp=vec2(ps.x*.13,tz*.085)+vec2(uTime*.35,uTime*.12);
            vec3 Nw=normalize(vec3((n2d(rp*2.)-.5)*.35,-1.,(n2d(rp*2.+31.)-.5)*.35));
            float fres=.04+.96*pow(1.-max(dot(-V,Nw),0.),5.);
            vec3 R=reflect(V,Nw);
            float rip=fbm2(rp*1.3+9.);
            vec3 refl=mix(AMB_DN*.50,AMB_UP*1.25+KEY*.07,smoothstep(.38,.72,rip));
            float sun=pow(max(dot(R,LDIR),0.),160.);
            float depthW=max((z-tz),0.)*1.2+6.;
            vec3 ab=exp(-WATER_ABS*depthW*3.);
            vec3 under=col*ab+WATER_TINT*(1.-ab)*(KEY*.10+AMB_UP*.5);
            float shs=shadowT(vec3(ps,tz))*crShadow(vec3(ps,tz));
            col=mix(under*(.55+.45*shs),refl,clamp(fres*1.6+.10,0.,1.))+KEY*sun*5.*shs;
            zScene=tz;
          }
        }
      }
    }
  }
  vec4 cr=creatures(w,rd,zScene,inPoolFront);
  col=mix(col,cr.rgb,cr.a);
  vec4 ov=overlays(w,rd); col=mix(col,ov.rgb,ov.a);
  if(uStudio.x<.5){
    vec4 g4=grassLayer(w+rd*3.,71.,.55,.55*GRASS_DENS); vec3 gc=g4.rgb*(KEY*.55+AMB_UP*1.2);
    col=mix(col,gc,g4.a*.92*step(-1.5,sdT(w)));
    if(uView.z>400.)col=foreground(col,w);
  }
  fragColor=vec4(max(col,0.),1.);
}
`;

const SDFLIB=`
float sdEll(vec3 p,vec3 r){ float k0=length(p/r),k1=length(p/(r*r)); return k0*(k0-1.)/k1; }
float sdCap(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdCapT(vec3 p,vec3 a,vec3 b,float ra,float rb,out float t){ vec3 pa=p-a,ba=b-a; t=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*t)-mix(ra,rb,t); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
int gMat; vec3 gBody; vec3 gHead; float gAux; float gVar;   // set by crMap for the shader
`;

const CAST=[];
// ============ CAST 0 : rabbits ================================================
CAST[0]=`
const float CR_SHC=9.,CR_SHR=8.5;
const vec3 STUDIO=vec3(.30,.29,.27);
// material ids: 0 fur 1 pink skin 2 eye 3 white fluff 4 twig
float crMap(vec3 p,float pose,float ph){
  float pitch=0.,headP=0.,earA=-.45,hop=0.,fl=0.,hl=0.;
  vec2 piv=vec2(-5.,4.);
  float sw=sin(ph*6.2832);
  if(pose<.5){ pitch=.10+.10*sw; hop=1.6*abs(sw); fl=.5*sw; hl=-.5*sw; earA=-.55-.15*sw; }       // hop along
  else if(pose<1.5){ pitch=1.18; headP=-1.05; earA=.05; piv=vec2(-6.,3.); }                      // sentry
  else if(pose<2.5){ pitch=-.92; headP=.30; earA=-1.0; piv=vec2(0.,8.); fl=.8*sw; hl=.4; hop=4.; } // dig down
  else if(pose<3.5){ pitch=-.25; headP=.1; earA=.35; fl=.9; hl=-.9; }                            // fall
  else if(pose<4.5){ pitch=.95; headP=-.75; earA=-.2; hl=.5; piv=vec2(-4.,6.); }                 // glide
  else if(pose<5.5){ pitch=.80; headP=-.75; earA=-.15; piv=vec2(-6.,3.); }                       // build
  else { pitch=-.04; headP=.05; earA=-1.05; fl=1.1+.3*sw; }                                      // tunnel
  p.y-=hop;
  p.xy=rot(pitch)*(p.xy-piv)+piv;
  gBody=p;
  float zs=abs(p.z);
  float d=sdEll(p-vec3(-3.,8.6,0.),vec3(10.4,7.8,7.4));
  d=smin(d,sdEll(p-vec3(5.2,8.2,0.),vec3(7.2,6.4,6.1)),4.);
  int mat=0;
  vec3 q=p-vec3(-6.,5.6,sign(p.z)*5.1); q.xy=rot(hl*.5)*q.xy;
  d=smin(d,sdEll(q,vec3(5.6,5.2,3.1)),2.5);
  d=smin(d,sdCap(q,vec3(-2.6,-4.4,.3),vec3(4.6,-4.7,.5),1.45),1.2);
  vec3 f=p-vec3(7.2,5.2,sign(p.z)*3.4); f.xy=rot(-fl*.55)*f.xy;
  d=smin(d,sdCap(f,vec3(0.),vec3(1.6,-4.3,0.),1.65),1.6);
  float tl=length(p-vec3(-13.4,10.2,0.))-3.3;
  if(tl<d)mat=3; d=smin(d,tl,1.2);
  vec3 h=p-vec3(8.6,11.6,0.); h.xy=rot(headP)*h.xy; gHead=h;
  float hd=length(h-vec3(3.2,2.4,0.))-5.5;
  hd=smin(hd,sdEll(h-vec3(7.1,1.0,0.),vec3(3.3,2.7,2.9)),2.2);
  hd=smin(hd,sdEll(vec3(h.xy,zs)-vec3(4.2,.6,2.6),vec3(2.6,2.3,2.4)),1.5);
  if(hd<d&&mat==3)mat=0; d=smin(d,hd,2.6);
  vec3 e=vec3(h.xy,zs)-vec3(1.4,6.6,2.3); e.xy=rot(earA)*e.xy; e.yz=rot(-.14)*e.yz;
  float ear=sdEll(e-vec3(0.,6.6,0.),vec3(2.1,7.4,1.15));
  if(ear<d){ mat=(e.z>.42&&abs(e.x)<1.05&&e.y>2.6&&e.y<12.4&&earA>-.8)?1:0; }
  d=smin(d,ear,.9);
  float nose=length(h-vec3(10.25,1.5,0.))-.85; if(nose<d)mat=1; d=min(d,nose);
  float eye=length(vec3(h.xy,zs)-vec3(5.5,3.5,4.15))-1.22; if(eye<d)mat=2; d=min(d,eye);
  if(pose>4.5&&pose<5.5){
    float tw=sdCap(p,vec3(6.5,17.,3.6),vec3(25.,10.5,3.6),.95); if(tw<d)mat=4; d=min(d,tw);
    float pw=sdCap(p,vec3(8.,12.5,3.4),vec3(11.5,13.6,3.6),1.6); if(pw<d)mat=0; d=smin(d,pw,1.);
  }
  gMat=mat; gAux=0.;
  return d;
}
vec3 coat(float v,out vec3 belly){
  vec3 c;                                                   // a mixed litter
  if(v<.5){ c=vec3(.46,.32,.19); belly=vec3(.72,.66,.56); }          // sandy
  else if(v<1.5){ c=vec3(.30,.28,.27); belly=vec3(.64,.62,.60); }    // grey
  else if(v<2.5){ c=vec3(.70,.68,.65); belly=vec3(.78,.77,.75); }    // white
  else if(v<3.5){ c=vec3(.17,.105,.065); belly=vec3(.40,.30,.22); }  // chocolate
  else { c=(gBody.x>1.5&&gBody.x<8.2)?vec3(.72,.70,.67):vec3(.10,.085,.075); belly=vec3(.74,.72,.70); } // dutch
  return c;
}
`;
// ============ CAST 1 : penguin chicks ==========================================
CAST[1]=`
const float CR_SHC=11.,CR_SHR=8.5;
const vec3 STUDIO=vec3(.30,.33,.38);
// material ids: 0 down 1 dark beak/feet 2 eye 4 twig
float crMap(vec3 p,float pose,float ph){
  float sw=sin(ph*6.2832);
  float roll=.17*sw,pitch=0.,flap=.22,hop=0.; vec2 piv=vec2(0.,2.);
  if(pose<.5){ hop=.6*abs(sw); }                                             // waddle
  else if(pose<1.5){ flap=1.30; roll=0.; }                                   // sentry: flippers out
  else if(pose<2.5){ pitch=-1.0; flap=.75+.3*sw; roll=0.; piv=vec2(1.,8.); hop=3.; }  // dig
  else if(pose<3.5){ flap=1.5; pitch=-.15; roll=0.; }                        // fall
  else if(pose<4.5){ flap=1.0; pitch=.12; roll=0.; }                         // glide
  else if(pose<5.5){ pitch=-.22; flap=.6; roll=0.; }                         // build
  else { pitch=-1.25; flap=.4; roll=0.; piv=vec2(0.,8.); }                   // belly slide
  p.y-=hop;
  p.yz=rot(roll)*p.yz;
  p.xy=rot(pitch)*(p.xy-piv)+piv;
  gBody=p; gHead=p-vec3(1.2,20.6,0.);
  float zs=abs(p.z); int mat=0;
  float d=sdEll(p-vec3(0.,9.6,0.),vec3(7.3,9.7,7.1));
  d=smin(d,sdEll(p-vec3(1.6,7.4,0.),vec3(6.6,6.9,6.6)),3.);
  d=smin(d,length(gHead)-5.5,3.4);
  vec3 f=vec3(p.xy,zs)-vec3(0.,16.2,6.3); f.yz=rot(-flap)*f.yz;      // flippers hinge at the shoulder
  d=smin(d,sdEll(f-vec3(.4,-6.2,.2),vec3(2.7,6.6,1.05)),1.4);
  float tail=sdEll(p-vec3(-6.6,3.,0.),vec3(2.6,1.6,2.2)); d=smin(d,tail,1.5);
  float beak=sdEll(gHead-vec3(6.0,-.9,0.),vec3(2.9,1.25,1.35)); if(beak<d)mat=1; d=smin(d,beak,.5);
  float feet=sdEll(vec3(p.xy,zs)-vec3(2.6,.9,3.3),vec3(3.8,1.0,2.3)); if(feet<d)mat=1; d=min(d,feet);
  float eye=length(vec3(gHead.xy,zs)-vec3(3.6,1.1,3.7))-.95; if(eye<d)mat=2; d=min(d,eye);
  if(pose>4.5&&pose<5.5){ float tw=sdCap(p,vec3(5.,13.5,5.),vec3(20.,11.,5.),.95); if(tw<d)mat=4; d=min(d,tw); }
  gMat=mat; gAux=0.;
  return d;
}
vec3 coat(float v,out vec3 belly){
  vec3 c=vec3(.33,.35,.38)*(.88+.08*v); belly=vec3(.52,.54,.57);
  vec3 h=gHead;
  if(gBody.y>15.6){ // black cap and collar, white face mask
    float face=smoothstep(.5,1.9,abs(h.z))*smoothstep(1.15,.80,length((h.xy-vec2(1.7,.2))/vec2(3.9,3.1)));
    float blend=smoothstep(15.6,16.8,gBody.y);
    vec3 hc=mix(vec3(.022,.022,.026),vec3(.66,.66,.65),face);
    c=mix(c,hc,blend); belly=mix(belly,hc,blend);
  }
  return c;
}
`;
// ============ CAST 2 : meerkats ================================================
CAST[2]=`
const float CR_SHC=8.,CR_SHR=6.5;
const vec3 STUDIO=vec3(.34,.27,.21);
// material ids: 0 fur 1 dark nose 2 eye 4 twig
float crMap(vec3 p,float pose,float ph){
  float sw=sin(ph*6.2832);
  float pitch=0.,headP=0.,tailA=.25,fl=0.,hl=0.,hop=0.; vec2 piv=vec2(-7.,3.);
  if(pose<.5){ pitch=.04*sw; fl=.7*sw; hl=-.7*sw; hop=.5*abs(sw); tailA=.30+.1*sw; }            // trot
  else if(pose<1.5){ pitch=1.42; headP=-1.30; tailA=-1.25; fl=-.9; }                           // sentry
  else if(pose<2.5){ pitch=-.85; headP=.2; tailA=.9; piv=vec2(-1.,7.); fl=.9*sw; hop=3.; }     // dig
  else if(pose<3.5){ pitch=-.2; fl=1.; hl=-1.; tailA=.8; }                                     // fall
  else if(pose<4.5){ pitch=1.15; headP=-1.0; tailA=-.9; fl=-1.6; piv=vec2(-5.,6.); }           // glide
  else if(pose<5.5){ pitch=1.25; headP=-1.15; tailA=-1.2; fl=-1.2; }                           // build
  else { pitch=-.05; headP=.1; fl=1.2+.3*sw; tailA=.5; }                                       // tunnel
  p.y-=hop;
  p.xy=rot(pitch)*(p.xy-piv)+piv;
  gBody=p; float zs=abs(p.z); int mat=0; float t;
  float d=sdCapT(p,vec3(-7.5,7.4,0.),vec3(6.5,8.0,0.),4.5,3.9,t);
  d=smin(d,sdEll(p-vec3(-6.5,6.6,0.),vec3(5.2,4.9,4.6)),2.);
  vec3 f=vec3(p.xy,zs)-vec3(5.2,5.8,2.6); f.xy=rot(-fl*.5)*f.xy;
  d=smin(d,sdCapT(f,vec3(0.),vec3(.8,-5.0,0.),1.5,1.0,t),1.3);
  vec3 q=vec3(p.xy,zs)-vec3(-7.2,5.4,3.0); q.xy=rot(hl*.5)*q.xy;
  d=smin(d,sdEll(q-vec3(0.,-.6,0.),vec3(2.7,3.2,1.8)),1.4);
  d=smin(d,sdCap(q,vec3(-.6,-4.4,.2),vec3(2.8,-4.6,.3),1.0),1.);
  vec3 tp=p-vec3(-11.,7.4,0.); tp.xy=rot(-tailA)*tp.xy; float tt;
  float tl=sdCapT(tp,vec3(0.),vec3(-14.,0.,0.),1.5,.75,tt); float aux=0.;
  if(tl<d)aux=tt; d=smin(d,tl,1.2);
  vec3 h=p-vec3(8.2,9.4,0.); h.xy=rot(headP)*h.xy; gHead=h;
  float hd=length(h-vec3(3.,1.5,0.))-3.9;
  hd=smin(hd,sdCapT(h,vec3(4.6,1.0,0.),vec3(9.2,-.2,0.),2.5,1.15,t),1.6);
  if(hd<d)aux=0.; d=smin(d,hd,2.2);
  d=smin(d,sdCapT(p,vec3(5.,8.2,0.),vec3(10.,10.5,0.),3.6,3.2,t),1.5); // neck
  float ear=sdEll(vec3(h.xy,zs)-vec3(1.6,4.2,3.0),vec3(1.5,1.3,.8)); if(ear<d)mat=1; d=smin(d,ear,.5);
  float nose=length(h-vec3(10.2,-.3,0.))-.9; if(nose<d)mat=1; d=min(d,nose);
  float eye=length(vec3(h.xy,zs)-vec3(5.2,2.5,2.75))-.85; if(eye<d)mat=2; d=min(d,eye);
  if(pose>4.5&&pose<5.5){ float tw=sdCap(p,vec3(7.,15.,3.),vec3(24.,11.,3.),.9); if(tw<d)mat=4; d=min(d,tw); }
  gMat=mat; gAux=aux;
  return d;
}
vec3 coat(float v,out vec3 belly){
  vec3 c=mix(vec3(.36,.30,.23),vec3(.44,.37,.28),fract(v*.37)); belly=vec3(.70,.64,.52);
  vec3 b=gBody,h=gHead;
  float bands=smoothstep(.45,.9,sin(b.x*1.35)*.5+.5)*smoothstep(8.2,10.6,b.y)*step(b.x,5.5)*step(-11.,b.x);
  c=mix(c,c*.36,bands*.8);
  float eyeP=smoothstep(2.6,1.3,length(h.xy-vec2(5.0,2.2)))*smoothstep(.8,1.8,abs(h.z))*step(0.,h.x);
  c=mix(c,vec3(.045,.036,.03),eyeP); belly=mix(belly,vec3(.045,.036,.03),eyeP);
  if(gAux>.70){ c=vec3(.05,.04,.035); belly=c; }
  return c;
}
`;

// creature tracer shared by all casts
const CRTRACE=`
vec3 crNormal(vec3 p,float pose,float ph){
  const vec2 e=vec2(.12,-.12);
  return normalize(e.xyy*crMap(p+e.xyy,pose,ph)+e.yyx*crMap(p+e.yyx,pose,ph)+e.yxy*crMap(p+e.yxy,pose,ph)+e.xxx*crMap(p+e.xxx,pose,ph));
}
vec4 creatures(vec2 w,vec2 rd,float zScene,float underwater){
  vec3 O=vec3(w,0.),V=normalize(vec3(rd,1.));
  vec4 outc=vec4(0.); float zbest=zScene/V.z;
  for(int i=0;i<16;i++){ if(i>=uCrN)break;
    vec4 a=uCrA[i],b=uCrB[i]; float sc=a.w;
    vec3 C=vec3(a.x,a.y-13.*sc,a.z);
    vec3 oc=O-C; float bq=dot(oc,V),cq=dot(oc,oc)-pow(26.*sc,2.),hq=bq*bq-cq;
    if(hq<0.)continue;
    float t=max(-bq-sqrt(hq),0.),tEnd=min(-bq+sqrt(hq),zbest);
    if(t>=tEnd)continue;
    float md=1e9; bool hit=false; vec3 pl;
    for(int k=0;k<60;k++){
      vec3 P=O+V*t;
      pl=vec3((P.x-a.x)*b.x,a.y-P.y,P.z-a.z)/sc;
      float d=crMap(pl,b.y,b.z)*sc;
      md=min(md,d);
      if(d<.04){hit=true;break;}
      t+=d*.85; if(t>tEnd)break;
    }
    float fz=.55*sc;
    if(!hit&&md>fz)continue;
    vec3 bel; vec3 base=coat(b.w,bel); int mat=gMat;
    if(!hit){ // soft silhouette: back-lit fuzz
      float al=(1.-smoothstep(0.,fz,md))*.5;
      vec3 P=O+V*t; float sh=shadowT(vec3(P.xy,clamp(P.z,.5,DEPTH)));
      vec3 fc=mix(base,vec3(.8),.3)*(KEY*.40*sh+AMB_UP*.9+FILL*.5);
      outc.rgb=mix(outc.rgb,fc,al*(1.-outc.a)); outc.a=max(outc.a,al*.9);
      continue;
    }
    vec3 P=O+V*t;
    vec3 nl=crNormal(pl,b.y,b.z);
    vec3 N=normalize(vec3(nl.x*b.x,-nl.y,nl.z));
    base=mix(base,bel,smoothstep(.15,-.75,nl.y)*.75);          // counter-shading
    float fn=n3d(pl*vec3(1.1,2.6,2.6)+b.w*7.),fn2=n3d(pl*4.2);
    base*=.80+.30*fn+.14*fn2;
    N=normalize(N+(vec3(n3d(pl*3.1),n3d(pl*3.1+9.),n3d(pl*3.1+19.))-.5)*.55);
    vec3 colr;
    float sh=uStudio.x>.5?1.:shadowT(vec3(P.xy,clamp(P.z,.5,DEPTH)));
    float ao=clamp(.35+.65*crMap(pl+nl*2.2,b.y,b.z)/2.2,0.,1.);
    ao*=mix(.55,1.,smoothstep(0.,7.,pl.y));
    float ndl=dot(N,LDIR);
    vec3 amb=mix(AMB_DN*1.6,AMB_UP,.5-.5*N.y)+AMB_UP*.4*max(-N.z,0.)+AMB_DN*.6+FILL*.6*max(-N.z,0.);
    if(mat==0||mat==3){
      if(mat==3)base=mix(base,vec3(.80,.79,.77),.85);
      float wrap=clamp((ndl+.42)/1.42,0.,1.);
      colr=base*(KEY*.62*wrap*sh+amb*ao);
      float fres=pow(1.-max(dot(N,-V),0.),2.2);
      colr+=mix(base,vec3(1.),.5)*fres*(KEY*.20*clamp(ndl+.7,0.,1.)*sh+AMB_UP*.45)*ao;
    } else if(mat==1){
      vec3 pk=PINK; float wrap=clamp((ndl+.6)/1.6,0.,1.);
      colr=pk*(KEY*.7*wrap*sh+amb*ao)+KEY*pow(max(dot(reflect(V,N),LDIR),0.),24.)*PINK_SPEC*sh;
    } else if(mat==2){
      vec3 R=reflect(V,N);
      colr=vec3(.012,.010,.009)*(KEY*max(ndl,0.)*sh+amb)+KEY*pow(max(dot(R,LDIR),0.),60.)*1.6*sh
          +AMB_UP*1.4*smoothstep(.2,.9,-R.y)*.35;
    } else {
      vec3 tw=mix(WOOD_A,WOOD_B,.5)*(.7+.6*n3d(pl*vec3(3.,3.,.6)));
      colr=tw*(KEY*max(ndl,0.)*sh+amb*ao);
    }
    colr+=base*lampGlow(P,N);
    if(underwater>.5){ colr=colr*exp(-WATER_ABS*P.z*2.4)*.9; }
    outc=vec4(colr,1.); zbest=t;
  }
  return outc;
}
`;

// overlays: seed-head parachute, flying earth, foreground blur
const OVER=`
float lineD(vec2 p,vec2 a,vec2 b){ vec2 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
vec4 overlays(vec2 w,vec2 rd){
  vec4 o=vec4(0.);
  for(int i=0;i<16;i++){ if(i>=uCrN)break;
    vec4 a=uCrA[i],b=uCrB[i]; float sc=a.w;
    if(b.y>3.5&&b.y<4.5){ // seed-head parachute
      vec2 hand=proj(vec3(a.x+b.x*HAND.x*sc,a.y-HAND.y*sc,a.z));
      vec2 top=hand+vec2(b.x*1.5,-27.)*sc;
      if(abs(w.x-top.x)<34.*sc&&abs(w.y-top.y)<40.*sc){
        float st=lineD(w,hand,top);
        float al=smoothstep(.75*sc,.2*sc,st);
        vec3 c=vec3(.42,.34,.22)*(KEY*.5+AMB_UP);
        vec2 v=(w-top)/sc; float r=length(v); float ang=atan(v.x,-v.y);
        const float NB=46.; float span=2.05; float da=2.*span/NB;
        if(abs(ang)<span+.05&&r<21.){
          float ai=(floor((ang+span)/da)+.5)*da-span;
          float hh=hash12(vec2(floor((ang+span)/da),float(i)));
          float len=mix(15.5,19.,hh);
          float dp=r*abs(sin(ang-ai));
          float br=smoothstep(.30,.05,dp)*smoothstep(len,len-1.,r)*smoothstep(0.,1.5,r);
          vec2 tip=len*vec2(sin(ai),-cos(ai)); float tf=exp(-dot(v-tip,v-tip)/.9);
          float halo=exp(-pow(r-len*.92,2.)/14.)*.10;
          float ba=clamp(br*.85+tf*.9+halo,0.,1.);
          vec3 bc=vec3(.80,.79,.76)*(KEY*.42+AMB_UP*1.1);
          c=mix(c,bc,ba/max(al+ba,1e-3)); al=max(al,ba);
        }
        o.rgb=mix(o.rgb,c,al); o.a=max(o.a,al);
      }
    }
    if((b.y>1.5&&b.y<2.5)||b.y>5.5){ // loose earth thrown up by a digger
      vec2 c0=proj(vec3(a.x,a.y,a.z));
      if(abs(w.x-c0.x)<60.*sc&&abs(w.y-c0.y)<90.*sc){
        for(int k=0;k<26;k++){
          vec4 hh=hash42(vec2(float(k),float(i)*7.+3.));
          float ph=fract(hh.a+uTime*.9);
          vec2 vel=b.y>5.5?vec2(-b.x*(18.+30.*hh.r),-(10.+34.*hh.g)):vec2((hh.r-.5)*46.,-(30.+52.*hh.g));
          vec2 pp=c0+vec2(0.,b.y>5.5?-9.:-16.)*sc+vel*ph+vec2(0.,52.*ph*ph);
          float rr=mix(.7,2.1,hh.b*hh.b)*sc; vec2 dv=w-pp; dv=rot(hh.g*3.)*dv; dv.y*=.7;
          float al=smoothstep(rr,rr*.5,length(dv))*(1.-ph*.5);
          vec3 cc=DIRT*(.9+1.5*hh.b)*(KEY*.5+AMB_UP);
          o.rgb=mix(o.rgb,cc,al); o.a=max(o.a,al);
        }
        vec2 dc=w-(c0+vec2(0.,-22.*sc)); float puff=exp(-dot(dc,dc)/(260.*sc*sc))*.26*(.6+.8*n2d(w*.25+uTime));
        vec3 pc=DIRT*2.2*(KEY*.4+AMB_UP); o.rgb=mix(o.rgb,pc,puff*(1.-o.a)); o.a=max(o.a,puff);
      }
    }
  }
  return o;
}
vec3 foreground(vec3 col,vec2 w){
  // a soft, out-of-focus blade very close to the lens (top-left corner only)
  vec2 uv=(w-uView.xy)/uView.zw; uv.y*=uView.w/uView.z;
  float d=uv.x*1.15+uv.y*1.0-.10+.035*sin(uv.y*7.);
  float l1=smoothstep(.07,-.05,d);
  vec3 fg=FG_COL*(KEY*.5+AMB_UP)*(1.+.6*smoothstep(-.05,.07,d));
  return mix(col,fg,l1*.80);
}
`;

const POST=`#version 300 es
precision highp float; out vec4 fragColor;
uniform sampler2D uScene; uniform vec2 uOut; uniform float uSS; uniform float uExposure; uniform float uSeed; uniform vec3 uGrade;
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec2 uv=gl_FragCoord.xy/uOut;
  float base=log2(uSS);
  vec2 c=uv-.5; float r2=dot(c,c);
  vec2 off=c*r2*.0022;                              // faint lateral chromatic aberration
  vec3 col=vec3(textureLod(uScene,uv+off,base).r,textureLod(uScene,uv,base).g,textureLod(uScene,uv-off,base).b)*uExposure;
  vec3 bl=vec3(0.);
  bl+=max(textureLod(uScene,uv,base+2.).rgb*uExposure-1.0,0.)*.45;
  bl+=max(textureLod(uScene,uv,base+3.5).rgb*uExposure-.85,0.)*.40;
  bl+=max(textureLod(uScene,uv,base+5.).rgb*uExposure-.7,0.)*.30;
  bl+=textureLod(uScene,uv,base+6.5).rgb*uExposure*.045;
  col+=bl;
  col*=1.-.55*smoothstep(.12,.62,r2);          // vignette
  col=aces(col);
  col=pow(col,vec3(1./2.2));
  col=mix(col,col*col*(3.-2.*col),.28);
  float l=dot(col,vec3(.299,.587,.114));
  col=mix(vec3(l),col,uGrade.x);
  col*=mix(vec3(1.),vec3(1.03,1.,.95),uGrade.y);
  col+=(hash12(gl_FragCoord.xy+uSeed)-.5)*.030*(1.-l*.6); // grain
  fragColor=vec4(col,1.);
}`;

const CASTK=[
  `const vec3 PINK=vec3(.62,.37,.34); const float PINK_SPEC=.05; const vec2 HAND=vec2(5.,23.);`,
  `const vec3 PINK=vec3(.035,.035,.04); const float PINK_SPEC=.5; const vec2 HAND=vec2(4.,19.);`,
  `const vec3 PINK=vec3(.05,.04,.035); const float PINK_SPEC=.3; const vec2 HAND=vec2(5.,26.);`,
];

// ============ CAST 3 : wild rabbit, lifelike (volumetric fur) ====================
CAST[3]=`
const float CR_SHC=9.,CR_SHR=8.5;
const vec3 STUDIO=vec3(.30,.29,.27);
const float FUR_F=4.6;
vec3 gEar; float gStr,gPitch;
// (distance, fur length) union with blended fur length
vec2 sminT(vec2 a,vec2 b,float k){ float h=clamp(.5+.5*(b.x-a.x)/k,0.,1.); return vec2(mix(b.x,a.x,h)-k*h*(1.-h),mix(b.y,a.y,h)); }
void poseOf(float pose,float ph,out float pitch,out vec2 piv,out float headP,out float earA,out float fl,out float hl,out float hop,out float str){
  float sw=sin(ph*6.2832),cw=cos(ph*6.2832);
  pitch=0.;piv=vec2(-6.,4.);headP=0.;earA=-.28;fl=0.;hl=0.;hop=0.;str=0.;
  if(pose<.5){ float air=max(sw,0.); pitch=.05-.09*cw; hop=2.4*air; str=.55*air; fl=.85*sw; hl=-1.0*sw; earA=-.42-.30*air; headP=.06*cw; } // hop
  else if(pose<1.5){ pitch=1.10; headP=-1.0; earA=-.02; piv=vec2(-7.5,2.4); fl=-.8; hl=.3; }          // upright, alert
  else if(pose<2.5){ pitch=-.52; headP=.16; earA=-.95; piv=vec2(-4.,5.); fl=1.0+.5*sw; hl=.2; }        // digging
  else if(pose<3.5){ pitch=-.16; earA=.12; fl=1.2; hl=-1.2; str=1.; }                                   // falling
  else if(pose<4.5){ pitch=1.0; headP=-.8; earA=-.3; piv=vec2(-5.,6.); fl=-1.5; hl=.8; }                // hanging
  else if(pose<5.5){ pitch=.04; headP=-.06; earA=-.34; }                                                // carrying
  else { pitch=-.06; headP=.08; earA=-1.0; fl=1.3+.3*sw; }                                              // tunnelling
}
vec2 crMapF(vec3 p,float pose,float ph){
  float pitch,headP,earA,fl,hl,hop,str; vec2 piv;
  poseOf(pose,ph,pitch,piv,headP,earA,fl,hl,hop,str);
  p.y-=hop; p.xy=rot(pitch)*(p.xy-piv)+piv;
  gBody=p; gStr=str; gPitch=pitch; float zs=abs(p.z); float tf; int mat=0;
  // torso: haunch, barrel, chest
  vec2 d=vec2(sdEll(p-vec3(-6.2-str*1.2,8.9,0.),vec3(8.3,7.9,6.4)),1.7);
  d=sminT(d,vec2(sdEll(p-vec3(1.6,8.7,0.),vec3(7.8+str,6.4-str*.4,5.6)),1.6),4.5);
  d=sminT(d,vec2(sdEll(p-vec3(7.6+str,8.0,0.),vec3(5.2,5.3,4.6)),1.75),3.5);
  d=sminT(d,vec2(sdEll(vec3(p.xy,zs)-vec3(6.4+str,9.4,2.7),vec3(3.3,3.7,2.3)),1.6),2.0);    // shoulder
  // hind leg: thigh, hock and long foot
  vec3 q=vec3(p.xy,zs)-vec3(-7.4-str*1.2,6.4,4.6); q.xy=rot(hl*.6)*q.xy;
  d=sminT(d,vec2(sdEll(q-vec3(.6,-.6,0.),vec3(5.4,5.8,2.9)),1.3),1.3);
  d=sminT(d,vec2(sdCap(q,vec3(-1.4,-2.6,.3),vec3(-2.3,-4.9,.35),1.3),.6),.9);
  d=sminT(d,vec2(sdCapT(q,vec3(-2.2,-5.1,.3),vec3(5.6,-5.4,.6),1.35,1.0,tf),.42),1.2);
  // foreleg
  vec3 f=vec3(p.xy,zs)-vec3(8.6+str,5.6,2.9); f.xy=rot(-fl*.6)*f.xy;
  float fa=sdCapT(f,vec3(0.),vec3(.9,-3.9,.1),1.55,1.12,tf);
  fa=smin(fa,sdCapT(f,vec3(.9,-3.9,.1),vec3(2.9,-4.6,.2),1.08,.9,tf),.8);
  d=sminT(d,vec2(fa,.48),1.3);
  // scut
  d=sminT(d,vec2(length(p-vec3(-14.2-str*1.2,9.2,0.))-1.9,2.1),1.6);
  // neck and head
  d=sminT(d,vec2(sdCapT(p,vec3(10.+str,9.4,0.),vec3(13.4+str,12.0,0.),4.2,3.5,tf),1.45),2.6);
  vec3 h=p-vec3(13.2+str,12.4,0.); h.xy=rot(headP)*h.xy; gHead=h; float hz=abs(h.z);
  vec2 hd=vec2(sdEll(h-vec3(1.9,.9,0.),vec3(4.5,3.95,3.7)),.85);
  vec3 mz=h-vec3(5.4,-.7,0.); mz.xy=rot(.22)*mz.xy;
  hd=sminT(hd,vec2(sdEll(mz,vec3(3.5,2.5,2.35)),.40),2.2);
  hd=sminT(hd,vec2(sdEll(vec3(h.xy,hz)-vec3(2.9,-1.0,2.0),vec3(2.5,2.2,1.9)),1.0),1.4);
  hd=sminT(hd,vec2(sdEll(vec3(h.xy,hz)-vec3(3.1,2.7,2.5),vec3(1.8,.8,1.2)),.8),.9);          // brow
  d=sminT(d,hd,2.2);
  bool lop=gVar>4.5&&gVar<5.5;
  if(gVar>5.5&&gVar<6.5)d.y=max(d.y,3.3*smoothstep(4.2,1.2,h.x)*smoothstep(-7.5,-3.5,h.x));        // lionhead mane
  if(gVar>6.5&&gVar<7.5)d.y*=2.3;                                                                // angora wool
  // keep fur short around the eye and nose
  vec3 eyeC=vec3(3.0,1.5,3.12); float de=length((vec3(h.xy,hz)-eyeC)*vec3(1.,1.22,1.));
  d.y*=smoothstep(.75,1.7,de)*smoothstep(.5,2.0,length(h-vec3(8.45,-.55,0.)));
  // ears: thin, slightly cupped leaves
  vec3 e=vec3(h.xy,hz)-(lop?vec3(-.4,2.4,3.0):vec3(-.5,3.7,1.5)); e.xy=rot(lop?-2.95:earA)*e.xy; e.yz=rot(lop?.12:-.14)*e.yz;
  vec3 ec=e-vec3(0.,lop?5.4:4.9,0.); ec.xz=rot(.62)*ec.xz; ec.z-=.32*ec.x*ec.x; gEar=ec;
  float ear=sdEll(ec,lop?vec3(2.0,5.6,.5):vec3(1.6,5.0,.42));
  bool inner=ec.z>.09&&length(ec.xy/vec2(.82,3.9))<1.;
  if(ear<d.x)mat=inner?1:4;
  d=sminT(d,vec2(ear,inner?.06:.24),.7);
  float nose=sdEll(h-vec3(8.45,-.55,0.),vec3(.55,.72,.95)); if(nose<d.x){mat=3;d.y=0.;} d.x=smin(d.x,nose,.35);
  float eye=de-.86; if(eye<d.x){mat=2;d=vec2(eye,0.);}
  if(pose>4.5&&pose<5.5){ // a mouthful of dry stems
    float tw=sdCap(h,vec3(6.4,-1.4,-2.5),vec3(13.6,-.2,-4.5),.32); tw=min(tw,sdCap(h,vec3(6.6,-1.6,-1.),vec3(13.,-2.6,-5.2),.28)); tw=min(tw,sdCap(h,vec3(6.2,-1.2,-3.),vec3(12.2,1.4,-3.8),.26));
    if(tw<d.x){mat=5;d=vec2(tw,0.);}
  }
  gMat=mat; return d;
}
float crMap(vec3 p,float pose,float ph){ return crMapF(p,pose,ph).x; }
vec3 toHead(vec3 p,float pose,float ph){ float pitch,headP,earA,fl,hl,hop,str; vec2 piv; poseOf(pose,ph,pitch,piv,headP,earA,fl,hl,hop,str);
  p.y-=hop; p.xy=rot(pitch)*(p.xy-piv)+piv; vec3 h=p-vec3(13.2+str,12.4,0.); h.xy=rot(headP)*h.xy; return h; }
const vec3 WH_A=vec3(7.3,-1.2,1.4);
vec3 whEnd(int qi){ return qi==0?vec3(4.9,-.1,7.3):qi==1?vec3(5.5,-1.8,7.6):qi==2?vec3(6.2,-3.1,6.6):vec3(4.3,1.0,6.3); }
const vec3 EYE_COL=vec3(.016,.010,.007);
// colour of one hair at height h (0 root .. 1 tip).  sid: per-hair random
vec3 coatF(vec3 b,vec3 hd,vec3 nb,int mat,float h,float sid,float v,vec3 ear){
  vec3 base=vec3(.095,.090,.090),band=vec3(.34,.27,.175),tipD=vec3(.060,.052,.046),tipL=vec3(.42,.35,.25);
  if(v>.5&&v<1.5){ band*=.74; tipL*=.78; }
  else if(v>1.5&&v<2.5){ base=vec3(.11,.085,.06); band=vec3(.46,.31,.15); tipD=vec3(.20,.13,.07); tipL=vec3(.58,.46,.30); }
  else if(v>2.5&&v<3.5){ band=vec3(.035,.03,.028); tipL=vec3(.07,.06,.05); base=vec3(.02); }
  bool black=v>2.5&&v<3.5;
  vec3 tip=sid<.46?tipD:tipL;
  vec3 c=mix(base,band,smoothstep(.22,.48,h)); c=mix(c,tip,smoothstep(.70,.94,h));
  float flank=smoothstep(8.5,4.5,b.y)*step(b.x,9.); c=mix(c,mix(c,vec3(.36,.33,.29),.55),flank*.6);
  vec2 np=(b.xy-vec2(10.6+gStr,13.2))/vec2(2.2,2.0); if(!black)c=mix(c,vec3(.34,.17,.075)*(.5+.7*h),exp(-dot(np,np))*.60);
  vec3 white=black?c:vec3(.70,.68,.64)*(.50+.50*h);
  float vent=smoothstep(-.34,-.74,nb.y)*smoothstep(13.,9.,b.y);
  c=mix(c,white,vent);
  c=mix(c,mix(c,vec3(.36,.31,.25)*(.55+.45*h),.6),smoothstep(2.3,1.2,b.y));   // paler feet
  float tl=smoothstep(3.4,2.0,length(b-vec3(-14.2-gStr*1.2,9.2,0.)));
  c=mix(c,mix(white,tipD*1.6,smoothstep(9.7,10.7,b.y)),tl);
  float de=length((vec3(hd.xy,abs(hd.z))-vec3(3.0,1.5,3.12))*vec3(1.,1.22,1.));
  if(!black){
    c=mix(c,vec3(.34,.29,.22)*(.6+.4*h),smoothstep(1.9,1.35,de)*smoothstep(.95,1.2,de)*.55);   // faint pale eye ring
    c=mix(c,vec3(.04,.034,.03),smoothstep(1.12,.95,de)*.8);                                     // lid line
    c=mix(c,white,smoothstep(-1.4,-2.7,hd.y)*smoothstep(1.,4.,hd.x)*step(hd.x,9.)*.8); // pale chin
    c=mix(c,mix(c,vec3(.42,.36,.30),.5),smoothstep(5.,8.,hd.x)*step(hd.x,9.)*.6);
  }
  if(mat==4){ c=mix(vec3(.17,.135,.10),vec3(.29,.23,.165),h); if(v>1.5&&v<2.5)c*=vec3(1.5,1.3,1.1); if(black)c=vec3(.03);
    c=mix(c,vec3(.035,.03,.026),smoothstep(3.9,5.4,ear.y)); }
  vec3 wh=vec3(.72,.70,.67)*(.50+.50*h);
  if(v>3.5&&v<4.5){ // Dutch: black with a white blaze, collar and feet
    vec3 k=mix(vec3(.015),vec3(.05,.045,.04),h);
    float band=smoothstep(2.6,3.8,b.x)*smoothstep(11.6,10.4,b.x);
    float blaze=smoothstep(1.5,.9,abs(hd.z)-.24*max(hd.x-2.,0.))*smoothstep(1.2,3.2,hd.x);
    float feet=smoothstep(2.0,1.3,b.y)*step(b.x,0.);
    c=mix(k,wh,max(max(band,blaze),feet)); if(mat==4)c=k;
  } else if(v>4.5&&v<5.5){ // Holland lop: orange fawn
    vec3 o=mix(vec3(.12,.07,.04),vec3(.50,.27,.10),smoothstep(.2,.5,h)); o=mix(o,sid<.4?vec3(.26,.13,.06):vec3(.62,.42,.22),smoothstep(.7,.95,h));
    c=mix(o,vec3(.74,.66,.54)*(.5+.5*h),vent); if(mat==4)c=o*.62;
  } else if(v>5.5&&v<6.5){ // lionhead: tawny with a paler mane
    vec3 o=mix(vec3(.11,.08,.06),vec3(.40,.26,.13),smoothstep(.2,.5,h)); o=mix(o,sid<.4?vec3(.10,.07,.05):vec3(.56,.44,.28),smoothstep(.7,.95,h));
    float mane=smoothstep(4.2,1.2,hd.x)*smoothstep(-7.5,-3.5,hd.x); o=mix(o,vec3(.60,.48,.33)*(.45+.55*h),mane*.7);
    c=mix(o,wh,vent); if(mat==4)c=o*.7;
  } else if(v>6.5&&v<7.5){ c=vec3(.74,.73,.70)*(.42+.58*h); if(mat==4)c*=.92; }      // angora: white wool
  else if(v>7.5){ // Himalayan: white with dark points
    vec3 pt=mix(vec3(.03,.022,.018),vec3(.10,.07,.055),h);
    float pts=max(max(smoothstep(6.3,7.6,hd.x),smoothstep(2.4,1.5,b.y)),tl);
    c=mix(wh,pt,pts); if(mat==4)c=pt;
  }
  return c;
}
`;
CASTK[3]=`const vec3 PINK=vec3(.62,.37,.34); const float PINK_SPEC=.05; const vec2 HAND=vec2(7.,24.);`;


CAST[4]=`
const float CR_SHC=7.,CR_SHR=7.5;
const vec3 STUDIO=vec3(.30,.31,.34);
const float FUR_F=4.4;
vec3 gEar; float gStr,gPitch;
vec2 sminT(vec2 a,vec2 b,float k){ float h=clamp(.5+.5*(b.x-a.x)/k,0.,1.); return vec2(mix(b.x,a.x,h)-k*h*(1.-h),mix(b.y,a.y,h)); }
void poseOf(float pose,float ph,out float pitch,out vec2 piv,out float headP,out float earA,out float fl,out float hl,out float hop,out float str){
  float sw=sin(ph*6.2832);
  pitch=0.;piv=vec2(-5.,2.5);headP=0.;earA=0.;fl=0.;hl=0.;hop=0.;str=0.;
  if(pose<.5){ pitch=.03*sw; hop=.5*abs(sw); fl=.9*sw; hl=-.9*sw; }                 // scurry
  else if(pose<1.5){ pitch=1.02; headP=-.85; piv=vec2(-6.5,2.); fl=-.7; }           // upright
  else if(pose<2.5){ pitch=-.55; headP=.1; piv=vec2(-2.,4.); fl=1.+.5*sw; }         // dig
  else if(pose<3.5){ pitch=-.15; fl=1.2; hl=-1.2; }                                 // fall
  else if(pose<4.5){ pitch=.95; headP=-.7; piv=vec2(-4.,5.); fl=-1.5; hl=.7; }      // hang
  else if(pose<5.5){ pitch=.03; }                                                   // carry
  else { pitch=-.05; fl=1.3+.3*sw; }                                                // tunnel
}
vec3 toHead(vec3 p,float pose,float ph){ float pitch,headP,earA,fl,hl,hop,str; vec2 piv; poseOf(pose,ph,pitch,piv,headP,earA,fl,hl,hop,str);
  p.y-=hop; p.xy=rot(pitch)*(p.xy-piv)+piv; vec3 h=p-vec3(7.6,6.4,0.); h.xy=rot(headP)*h.xy; return h; }
const vec3 WH_A=vec3(6.6,-1.5,1.4);
vec3 whEnd(int qi){ return qi==0?vec3(4.6,-.3,6.8):qi==1?vec3(5.2,-2.0,7.0):qi==2?vec3(5.8,-3.2,6.0):vec3(4.0,.9,5.9); }
const vec3 EYE_COL=vec3(.012,.009,.008);
vec2 crMapF(vec3 p,float pose,float ph){
  float pitch,headP,earA,fl,hl,hop,str; vec2 piv;
  poseOf(pose,ph,pitch,piv,headP,earA,fl,hl,hop,str);
  p.y-=hop; p.xy=rot(pitch)*(p.xy-piv)+piv;
  gBody=p; gStr=0.; gPitch=pitch; float zs=abs(p.z); float tf; int mat=0;
  vec2 d=vec2(sdEll(p-vec3(-1.5,6.3,0.),vec3(10.2,6.3,6.2)),2.3);
  d=sminT(d,vec2(sdEll(p-vec3(-6.5,5.8,0.),vec3(5.8,5.6,5.6)),2.2),3.);
  vec3 q=vec3(p.xy,zs)-vec3(-5.6,2.6,3.6); q.xy=rot(hl*.5)*q.xy;
  d=sminT(d,vec2(sdCapT(q,vec3(0.,.4,0.),vec3(2.6,-1.75,.2),1.6,1.0,tf),.5),1.2);
  vec3 f=vec3(p.xy,zs)-vec3(5.6,2.8,3.1); f.xy=rot(-fl*.5)*f.xy;
  d=sminT(d,vec2(sdCapT(f,vec3(0.,.4,0.),vec3(2.2,-1.95,.2),1.4,.85,tf),.45),1.1);
  d=sminT(d,vec2(sdCapT(p,vec3(-11.2,4.6,0.),vec3(-13.4,4.0,0.),.9,.6,tf),.5),1.);
  vec3 h=p-vec3(7.6,6.4,0.); h.xy=rot(headP)*h.xy; gHead=h; float hz=abs(h.z);
  vec2 hd=vec2(sdEll(h-vec3(.8,.4,0.),vec3(5.4,5.0,4.9)),1.5);
  hd=sminT(hd,vec2(sdEll(h-vec3(4.9,-.9,0.),vec3(2.7,2.4,2.5)),.5),2.0);
  d=sminT(d,hd,3.2);
  vec3 eyeC=vec3(3.3,1.2,3.62); float de=length(vec3(h.xy,hz)-eyeC); vec3 noseC=vec3(7.3,-.9,0.);
  d.y*=smoothstep(.7,1.7,de)*smoothstep(.4,1.8,length(h-noseC));
  vec3 e=vec3(h.xy,hz)-vec3(-.7,2.5,4.55); e.xz=rot(-.5)*e.xz; gEar=e;
  float ear=sdEll(e,vec3(1.15,1.3,.42)); bool inner=e.z>.12&&length(e.xy)<.72;
  if(ear<d.x)mat=inner?1:4; d=sminT(d,vec2(ear,inner?.06:.55),.7);
  float nose=sdEll(h-noseC,vec3(.5,.6,.8)); if(nose<d.x){mat=3;d.y=0.;} d.x=smin(d.x,nose,.3);
  float eye=de-.84; if(eye<d.x){mat=2;d=vec2(eye,0.);}
  if(pose>4.5&&pose<5.5){ float tw=sdCap(h,vec3(5.4,-1.8,-2.),vec3(11.6,-.8,-4.),.3); tw=min(tw,sdCap(h,vec3(5.6,-2.,-1.),vec3(11.,-3.,-4.6),.26)); if(tw<d.x){mat=5;d=vec2(tw,0.);} }
  gMat=mat; return d;
}
float crMap(vec3 p,float pose,float ph){ return crMapF(p,pose,ph).x; }
// coat: dark saddle over head and shoulders, bright flanks, pale underside.  v picks the palette
vec3 coatF(vec3 b,vec3 hd,vec3 nb,int mat,float h,float sid,float v,vec3 ear){
  vec3 sad,fla,bel,tipc;
  if(v<.5){ sad=vec3(.024,.021,.019); fla=mix(vec3(.30,.13,.045),vec3(.44,.29,.11),smoothstep(-8.,1.,b.x)); bel=vec3(.58,.50,.34); tipc=vec3(.58,.43,.20); }   // natural: black cap, golden sides, rusty rump
  else if(v<1.5){ sad=vec3(.035,.028,.030); fla=vec3(.62,.19,.035); bel=vec3(.80,.50,.16); tipc=vec3(1.0,.62,.14); }    // ember
  else if(v<2.5){ sad=vec3(.36,.12,.17); fla=vec3(.72,.38,.42); bel=vec3(.82,.72,.66); tipc=vec3(.90,.66,.66); }        // rose
  else if(v<3.5){ sad=vec3(.060,.030,.105); fla=vec3(.30,.13,.40); bel=vec3(.62,.52,.70); tipc=vec3(.78,.66,.92); }     // plum
  else { sad=vec3(.40,.05,.20); fla=vec3(.80,.36,.07); bel=vec3(.86,.70,.42); tipc=vec3(1.0,.72,.30); }                 // sunset
  float top=smoothstep(7.6,10.4,b.y)*mix(.55,1.,smoothstep(-7.,5.,b.x));
  top=max(top,smoothstep(1.2,3.6,hd.y)*smoothstep(-5.,0.,hd.x));
  vec3 body=mix(fla,sad,top);
  if(v>3.5)body=mix(fla,sad,clamp(top*.6+smoothstep(-2.,9.,b.x)*.6,0.,1.));
  vec3 c=mix(body*.42,body,smoothstep(.15,.55,h));
  c=mix(c,mix(body,tipc,sid<.5?.75:.15),smoothstep(.72,.95,h));
  float vent=smoothstep(-.30,-.72,nb.y)*smoothstep(11.,7.,b.y);
  c=mix(c,bel*(.5+.5*h),vent);
  c=mix(c,mix(c,bel*(.55+.45*h),.55),smoothstep(2.0,1.0,b.y));
  c=mix(c,bel*(.55+.45*h)*.9,smoothstep(-1.2,-2.6,hd.y)*smoothstep(0.,3.,hd.x)*step(hd.x,8.)*.7);
  if(mat==4)c=mix(body*.5,body,h)*.9;
  return c;
}
`;
CASTK[4]=`const vec3 PINK=vec3(.62,.37,.34); const float PINK_SPEC=.05; const vec2 HAND=vec2(5.,16.);`;

// volumetric fur tracer for lifelike casts
const CRFUR=`
vec3 crNormalF(vec3 p,float pose,float ph){
  const vec2 e=vec2(.10,-.10);
  return normalize(e.xyy*crMapF(p+e.xyy,pose,ph).x+e.yyx*crMapF(p+e.yyx,pose,ph).x+e.yxy*crMapF(p+e.yxy,pose,ph).x+e.xxx*crMapF(p+e.xxx,pose,ph).x);
}
float segRay(vec3 ro,vec3 rd,vec3 a,vec3 b,out float tt){
  vec3 ab=b-a,ao=ro-a; float d1=dot(rd,ab),d2=dot(rd,ao),d3=dot(ab,ao),l=dot(ab,ab);
  float den=l-d1*d1; float sg=den>1e-5?clamp((d3-d1*d2)/den,0.,1.):0.;
  tt=max(d1*sg-d2,0.); return length(ro+rd*tt-(a+ab*sg))+sg*0.;
}
float selfShadow(vec3 pl,vec3 Ll,float pose,float ph){
  float t=.7,res=1.;
  for(int i=0;i<10;i++){ float d=crMapF(pl+Ll*t,pose,ph).x; res=min(res,5.*max(d,0.)/t); if(d<.02)break; t+=clamp(d,.4,2.6); if(t>18.)break; }
  return clamp(res,0.,1.);
}
float hairs(vec3 root,float h,out float sid){
  vec3 c=root*FUR_F*(1.+uStudio.z),ic=floor(c),fc=fract(c);
  vec3 rp=vec3(hash13(ic),hash13(ic+17.3),hash13(ic+31.7))*.6+.2;
  sid=hash13(ic+5.1); float len=.55+.45*hash13(ic+9.9);
  float r=mix(.44,.09,clamp(h/len,0.,1.));
  return h<len?smoothstep(r,r*.5,length(fc-rp)):0.;
}
vec4 creatures(vec2 w,vec2 rd,float zScene,float underwater){
  vec3 O=vec3(w,0.),V=normalize(vec3(rd,1.));
  vec4 outc=vec4(0.); float zbest=zScene/V.z;
  for(int i=0;i<16;i++){ if(i>=uCrN)break;
    vec4 a=uCrA[i],b=uCrB[i]; float sc=a.w; gVar=b.w;
    vec3 C=vec3(a.x,a.y-13.*sc,a.z);
    vec3 oc=O-C; float bq=dot(oc,V),cq=dot(oc,oc)-pow(27.*sc,2.),hq=bq*bq-cq;
    if(hq<0.)continue;
    float t=max(-bq-sqrt(hq),0.),tEnd=min(-bq+sqrt(hq),zbest);
    if(t>=tEnd)continue;
    // whiskers: thin lines tested analytically in head space
    float wA=0.,wT=1e9;
    { vec3 P1=O+V*t; vec3 l0=vec3((P1.x-a.x)*b.x,a.y-P1.y,P1.z-a.z)/sc; vec3 Vl0=vec3(V.x*b.x,-V.y,V.z);
      vec3 h0=toHead(l0,b.y,b.z),h1=toHead(l0+Vl0,b.y,b.z); vec3 hv=normalize(h1-h0);
      float pxl=uView.z/uRes.x/sc; float wr=max(.045,.75*pxl); float wk=.8*pow(.045/wr,.7);
      for(int q=0;q<8;q++){ float sgn=q<4?1.:-1.; int qi=q<4?q:q-4;
        vec3 e1=whEnd(qi);
        float tt; float dd=segRay(h0,hv,vec3(WH_A.xy,WH_A.z*sgn),vec3(e1.xy,e1.z*sgn),tt);
        float al=smoothstep(wr,wr*.35,dd)*wk; if(al>wA){wA=al;wT=t+tt*sc;} } }
    vec3 pl; vec2 m; bool inS=false;
    for(int k=0;k<56;k++){
      vec3 P=O+V*t; pl=vec3((P.x-a.x)*b.x,a.y-P.y,P.z-a.z)/sc;
      m=crMapF(pl,b.y,b.z); float d=(m.x-m.y)*sc;
      if(d<.02*sc){inS=true;break;}
      t+=d*.8; if(t>tEnd)break;
    }
    vec3 wCol=vec3(.62,.60,.55)*(KEY*.5+AMB_UP);
    if(!inS){ if(wA>.01&&wT<zbest){ outc.rgb=mix(outc.rgb,wCol,wA); outc.a=max(outc.a,wA); } continue; }
    float tHit=t;
    vec3 Ll=vec3(LDIR.x*b.x,-LDIR.y,LDIR.z),Vl=vec3(V.x*b.x,-V.y,V.z);
    vec3 P0=O+V*t; float sh=uStudio.x>.5?1.:shadowT(vec3(P0.xy,clamp(P0.z,.5,DEPTH)));
    vec3 acc=vec3(0.); float tr=1.; float ds=.10*sc/(1.+uStudio.z*.6); vec3 nl=vec3(0.,1.,0.); vec3 Nw=vec3(0.,0.,-1.);
    vec3 Rl=vec3(RIMDIR.x*b.x,-RIMDIR.y,RIMDIR.z); float ss=1.,ssr=1.,aoS=1.;
    for(int k=0;k<130;k++){
      vec3 P=O+V*t; pl=vec3((P.x-a.x)*b.x,a.y-P.y,P.z-a.z)/sc;
      m=crMapF(pl,b.y,b.z); int mat=gMat; vec3 bd=gBody,hd=gHead,ear=gEar; float s=m.x,T=m.y;
      if(s>T+.03){ t+=max((s-T)*sc*.8,ds); if(t>tEnd)break; continue; }
      if(k%5==0){ nl=crNormalF(pl,b.y,b.z); Nw=normalize(vec3(nl.x*b.x,-nl.y,nl.z)); }
      if(k%8==0){ ss=selfShadow(pl+nl*.3,Ll,b.y,b.z); ssr=selfShadow(pl+nl*.3,Rl,b.y,b.z); aoS=clamp(.25+.75*crMapF(pl+nl*2.6,b.y,b.z).x/2.6,0.,1.); m=crMapF(pl,b.y,b.z); }
      vec3 nb=vec3(rot(gPitch)*nl.xy,nl.z);
      float ao=mix(.50,1.,smoothstep(0.,7.,pl.y))*aoS;
      vec3 amb=mix(AMB_DN*1.5,AMB_UP,.5+.5*nl.y)+FILL*(.5+1.5*max(-Nw.z,0.))+AMB_DN*.5;   // soft fill from the camera side keeps animals readable underground
      float ndl=dot(nl,Ll);
      if(s<.02||T<.04){ // bare surface: eye, nose, inner ear, stems, or skin under the coat
        vec3 c;
        if(mat==2){ vec3 R=reflect(Vl,nl);
          c=(b.w>7.5?vec3(.26,.03,.035):EYE_COL)*(KEY*max(ndl,0.)*sh+amb)*smoothstep(.95,.2,nl.y)
           +KEY*pow(max(dot(R,Ll),0.),180.)*2.6*sh+AMB_UP*1.3*smoothstep(.15,.85,R.y)*.30; }
        else if(mat==3){ c=vec3(.30,.19,.17)*(KEY*.6*clamp(ndl*.5+.5,0.,1.)*sh+amb*ao); }
        else if(mat==1){ float back=clamp(-ndl+.25,0.,1.);
          c=vec3(.21,.155,.135)*mix(.45,1.,smoothstep(-4.,3.,ear.y))*(KEY*.6*clamp(ndl*.6+.4,0.,1.)*sh*mix(.4,1.,ss)+amb*ao)+vec3(.50,.15,.08)*KEY*.16*back*sh
           +vec3(.95,.30,.14)*RIM*.30*clamp(dot(-nl,Rl)*.6+.4,0.,1.)*sh; }
        else if(mat==5){ c=vec3(.50,.42,.24)*(.7+.6*n3d(pl*vec3(1.,4.,1.)))*(KEY*clamp(ndl*.5+.5,0.,1.)*sh+amb*ao); }
        else { c=coatF(bd,hd,nb,mat,0.,.5,b.w,ear)*(KEY*.3*clamp(ndl*.5+.5,0.,1.)*sh+amb*.5); }
        acc+=tr*c; tr=0.; break;
      }
      float h=clamp(s/(T*(.72+.56*n3d(pl*.42))),0.,1.);     // uneven, clumped lengths
      // hairs lie back along the body
      vec3 comb=vec3(rot(-gPitch)*vec2(-1.,-.22),0.); vec3 ct=normalize(comb-nl*dot(comb,nl)+1e-4);
      vec3 g=normalize(nl*.55+ct*.85);
      vec3 root=pl-g*(s/max(dot(g,nl),.35));
      float sid; float dens=max(hairs(root,h,sid),smoothstep(.46,.16,h));
      if(dens>.01){
        vec3 alb=coatF(bd,hd,nb,mat,h,sid,b.w,ear);
        float tl=dot(g,Ll),sinTL=sqrt(max(1.-tl*tl,0.));
        float wrap=clamp((ndl+.55)/1.55,0.,1.);
        float occ=mix(.26,1.,pow(h,.75));
        vec3 Hh=normalize(Ll-Vl); float th=dot(g,Hh); float spec=pow(sqrt(max(1.-th*th,0.)),52.)*.20*h;
        vec3 c=alb*(KEY*.82*mix(sinTL,1.,.35)*wrap*sh*occ*mix(.22,1.,ss)+amb*ao*mix(.45,1.,h));
        c+=KEY*spec*wrap*sh*ss*mix(alb,vec3(1.),.4)*2.2;
        // light from behind catches the tips of the coat
        float rimF=pow(1.-abs(dot(nl,Vl)),2.4)*clamp(dot(nl,Rl)*.6+.4,0.,1.);
        c+=RIM*mix(alb,vec3(1.),.30)*rimF*h*sh*mix(.25,1.,ssr);
        if(mat==4)c+=vec3(.9,.30,.14)*RIM*.10*clamp(dot(-nl,Rl),0.,1.)*sh;
        c+=alb*lampGlow(P,Nw);
        float al=dens*(1.-exp(-ds/sc*7.5));
        acc+=tr*al*c; tr*=1.-al; if(tr<.03)break;
      }
      t+=ds; if(t>tEnd)break;
    }
    float alpha=1.-tr;
    if(alpha<.01){ if(wA>.01&&wT<zbest){ outc.rgb=mix(outc.rgb,wCol,wA); outc.a=max(outc.a,wA); } continue; }
    vec3 colr=acc/max(alpha,1e-3);
    if(wA>.01&&wT<tHit+1.5*sc){ colr=mix(colr,wCol,wA); }
    if(underwater>.5)colr*=exp(-WATER_ABS*P0.z*2.4)*.9;
    outc.rgb=mix(outc.rgb,colr,alpha); outc.a=max(outc.a,alpha);
    if(alpha>.5)zbest=tHit;
  }
  return outc;
}
`;


window.Shaders={VERT,POST,
  scene(look,cast){ return HEAD+LOOKS[look]+SDFLIB+CASTK[cast]+CAST[cast]+SCENE+(cast>=3?CRFUR:CRTRACE)+OVER+MAIN; }};
})();
