// Shared picture finishing for the studio's WebGL2 games: HDR target, anti-aliasing, motion blur from camera travel, soft glow, film tone and grade, guards against bad numbers,
// recovery from a lost context, timing.  One plain script, no imports, nothing fetched; it may be pasted into a packed page.  One global: Post.
//   const post=Post.create(gl,{near:1});  post.resize(cssW,cssH);  each frame: if(post.begin()){ draw the scene; post.end({view,proj,eye,time}); }
// README.md beside this file says how to wire it in and what the scene must write.  The shaders and the stages are Peregrine's (peregrine/game/engine.js), unchanged unless a comment says CHANGED.
(function(){
'use strict';

// ---- shader text ----
// What GLSL leaves undefined (a power of a negative number, a zero vector made unit length, a smoothstep run backwards ...) is a harmless number on a desktop and NaN on Apple's chips, and one NaN
// in the scene becomes a black block, because each smaller copy made for the glow spreads it.  So: use these helpers, end every shader that draws the scene in keep(), and read the scene
// only through keep().  The test looks at the number's bits, because a compiler set for speed may delete isnan().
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
// CHANGED from Peregrine: its ENV_FS in three pieces, so that the middle one, vec3 look(vec3 d) (the light that comes from direction d) with its own uniforms, belongs to the game.  The rest is as it was.
// uPass 0 draws the surroundings, 1 blurs them for rough surfaces (GGX), 2 gathers them for soft light.  Leave the Sun out of look() if it is lit directly.  h21 and vn (noise) may be used by look().
const ENV_HEAD=FS_HEAD+`
uniform int uPass,uFace; uniform float uSize,uRough; uniform samplerCube uSrc; out vec4 fragColor;
float h21(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y); }
`,ENV_MAIN=`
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
// Film finish: bloom from mips, ACES, grade, grain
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
// For drawing a solid into the shadow sheet (CRAFT_SHADOW reads it): gl_Position=shadowPlace(world position), with an empty fragment shader
const SHADOW_PLACE=`uniform mat3 uSMb; uniform vec4 uSMat;
vec4 shadowPlace(vec3 w){ vec3 q=uSMb*(w-uSMat.xyz)/max(uSMat.w,1e-3); return vec4(q.xy,-q.z,1.); }
`,NO_COLOUR=`#version 300 es
`+PREC+`void main(){}`;

// Switches that have no uniform in Peregrine's finish are made by changing its text when they are used; with nothing switched off the text is Peregrine's, letter for letter.
const swap=(s,a,b)=>{const r=s.replace(a,b);if(r===s)throw new Error('post.js: a switch no longer fits the shader: '+a);return r;};
function finishText(off){ let s=POST_FS;
  if(off.has('tone'))s=swap(s,/vec3 aces\(vec3 x\)\{[^}]*\}/,'vec3 aces(vec3 x){ return clamp(x,0.,1.); }');                      // straight line, then display gamma
  if(off.has('grade'))s=swap(s,'vec3 grade(vec3 c,vec3 g){','vec3 grade(vec3 c,vec3 g){ if(g.x>-1e9) return c;');
  if(off.has('grain'))s=swap(s,'*.030*','*0.*');
  if(off.has('lens'))s=swap(swap(s,'c*(1.-.55*smoothstep(.12,.62,r2))','c'),'c*r2*.0022','c*0.');                                   // darker corners and the slight colour fringe
  return s; }
const unguard=s=>s.replace(/float keep1\([^}]*\}/,'float keep1(float x,float top){ return x; }');

// ---- the self-contained stages: each takes textures, numbers and matrices, and knows nothing of this game or its scene.  Written to be lifted into a shared module ----
function Stages(gl,prog){
  const P={blur:prog(TRI_VS,BLUR_FS),post:prog(TRI_VS,POST_FS)},vao=gl.createVertexArray(),b=gl.createBuffer();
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
  // CHANGED: the sky is the caller's.  o: sky (GLSL text with vec3 look(vec3 d)), set(u,gl) (puts that text's uniforms in place), hdr.  Gives two small cubes for ENV_LOOK: spec (blurrier in each level) and soft; top goes into uEnvTop
  const skies=new Map(),sky=s=>{let p=skies.get(s);if(!p)skies.set(s,p=prog(TRI_VS,ENV_HEAD+s+ENV_MAIN));return p;};
  function surroundings(o){ const n=64,lv=5,fmt=o.hdr?gl.RGBA16F:gl.RGBA8,src=cube(n,7,fmt),spec=cube(n,lv,fmt),soft=cube(8,1,fmt),f=gl.createFramebuffer(),u=use(sky(o.sky),f,n,n);
    if(o.set)o.set(u,gl);
    const run=(t,m,l,pass,rough)=>{gl.uniform1i(u.uPass,pass);gl.uniform1f(u.uSize,m);gl.uniform1f(u.uRough,rough);gl.viewport(0,0,m,m);
      for(let i=0;i<6;i++){gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,t,l);gl.uniform1i(u.uFace,i);gl.drawArrays(gl.TRIANGLES,0,3);}};
    gl.uniform1i(u.uSrc,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_CUBE_MAP,soft);run(src,n,0,0,0);                       // (another cube stands in while the source is being drawn)
    gl.bindTexture(gl.TEXTURE_CUBE_MAP,src);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    for(let l=0;l<lv;l++)run(spec,n>>l,l,1,Math.max(.06,l/(lv-1)));
    run(soft,8,0,2,1);gl.deleteTexture(src);gl.deleteFramebuffer(f);gl.bindVertexArray(null);return {spec,soft,top:lv-1}; }
  return {target,resolve,motionBlur,bloom,finish,surroundings,sky,programs:P};
}

// How far the camera travelled while the shutter was open, in the game's own time, so a clip filmed at any rate has the blur of the game.  A jump (a cut, a restart, a stall) gives none; time standing still keeps the last.
// o: seconds (the shutter, .009), jump (metres between two frames that count as a cut, 40).  Returns (eye, time, strength) => [x,y,z], for motionBlur's move
function shutter(o){ o=o||{};const open=o.seconds||.009,far=o.jump||40,was=[0,0,0],move=[0,0,0];let t0=null;
  return (e,t,k)=>{ const dt=t0===null?9:t-t0;if(dt!==0){const d=[e[0]-was[0],e[1]-was[1],e[2]-was[2]],ok=dt>0&&dt<=.12&&Math.hypot(d[0],d[1],d[2])<far,q=ok?(k==null?1:k)*open/dt:0;
      for(let i=0;i<3;i++){move[i]=ok?d[i]*q:0;was[i]=e[i];}t0=t;}return move; }; }

// ---- quality: what each level switches ----
const LEVELS={low:{ms:0,blur:0},medium:{ms:2,blur:6},high:{ms:4,blur:12}};
const PARTS=['hdr','msaa','edge','blur','glow','tone','grade','grain','lens','guard'];

// o: canvas (gl.canvas), near (metres: what the scene's alpha is measured in), quality, off (names from PARTS), megapixels (.84), maxScale (2.2), shutter and jump (see shutter()), clear ([0,0,0,0]),
//    onLost(), onRestored(post) (make your own programs, buffers and textures again here), now() (another clock for the wall timing)
function create(gl,o){
  o=o||{};if(!gl||!gl.texStorage2D)throw new Error('Post needs a WebGL2 context.');
  const canvas=o.canvas||gl.canvas,near=o.near||1,F={},OFF=new Set(),travel=shutter({seconds:o.shutter,jump:o.jump}),now=o.now||(()=>performance.now());
  let EXT,X,hdr,progs,level='high',tune=LEVELS.high,mp=o.megapixels||.84,W=0,H=0,css=null,msaa=0,dirty=true,lost=false,seed=1,report={};
  const setOff=n=>{OFF.clear();for(const k of n||[])if(k){if(!PARTS.includes(k))throw new Error('Post has no part called '+k+'. Parts: '+PARTS.join(', '));OFF.add(k);}};setOff(o.off);

  function shader(type,src){ const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error('SHADER: '+gl.getShaderInfoLog(s));return s; }
  // two shader texts -> a program whose .u holds its uniforms' places.  A game may use it too: then the guard switch reaches its shaders as well
  function program(vs,fs){ if(OFF.has('guard'))fs=unguard(fs);const p=gl.createProgram(),a=shader(gl.VERTEX_SHADER,vs),b=shader(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);gl.deleteShader(a);gl.deleteShader(b);
    p.u={};if(gl.isContextLost())return p;if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('LINK: '+gl.getProgramInfoLog(p));
    const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);p.u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}return p; }
  function build(){ for(const k in F)delete F[k];EXT={f:!!gl.getExtension('EXT_color_buffer_float'),h:!!gl.getExtension('EXT_color_buffer_half_float')};progs=new Map();X=Stages(gl,program);tick.reset(true);dirty=true;choose(); }
  // the blur and finish programs for the parts that are on; each set is made once and kept
  function choose(){ const get=(k,f)=>{let p=progs.get(k);if(!p)progs.set(k,p=f());return p;},g=OFF.has('guard')?'!':'',key=['tone','grade','grain','lens'].filter(k=>OFF.has(k)).join();
    if(!progs.size){progs.set(g+'blur',X.programs.blur);if(!key)progs.set(g+'post',X.programs.post);}
    X.programs.blur=get(g+'blur',()=>program(TRI_VS,BLUR_FS));X.programs.post=get(g+'post'+key,()=>program(TRI_VS,finishText(OFF))); }

  // ---- the targets.  HDR falls back to 8-bit where float targets are missing.  Drawn multisampled where the device can, then resolved into a plain texture ----
  const whole=()=>gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  function target(w,h){
    for(const k in F){const q=F[k];gl.deleteFramebuffer(q.f);q.t&&gl.deleteTexture(q.t);q.c&&gl.deleteRenderbuffer(q.c);q.d&&gl.deleteRenderbuffer(q.d);delete F[k];}
    dirty=false;msaa=0;hdr=o.hdr!==false&&!OFF.has('hdr')&&(EXT.f||EXT.h);const want=OFF.has('msaa')?0:tune.ms;
    while(gl.getError()&&!gl.isContextLost());
    const depth=(q,n)=>{q.d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,q.d);n?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,q.d);};
    let fmt=hdr?gl.RGBA16F:gl.RGBA8;F.flat=X.target(w,h,fmt,false);
    if(hdr&&!whole()){hdr=false;gl.deleteFramebuffer(F.flat.f);gl.deleteTexture(F.flat.t);fmt=gl.RGBA8;F.flat=X.target(w,h,fmt,false);}
    if(!whole())throw new Error('Could not create a render target.');
    if(want){ const can=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)||[]).filter(n=>n>=2).sort((a,b)=>a-b),n=can.filter(q=>q<=want).pop()||0;                              // a device that offers only 4 samples uses the edge filter at medium
      if(n){ const q=F.ms={f:gl.createFramebuffer(),c:gl.createRenderbuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,q.f);gl.bindRenderbuffer(gl.RENDERBUFFER,q.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,fmt,w,h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,q.c);depth(q,n);let ok=whole();
        if(ok){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,q.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,F.flat.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);ok=!gl.getError();}
        if(ok)msaa=n;else{gl.deleteFramebuffer(q.f);gl.deleteRenderbuffer(q.c);gl.deleteRenderbuffer(q.d);delete F.ms;} } }
    if(!msaa){gl.bindFramebuffer(gl.FRAMEBUFFER,F.flat.f);depth(F.flat,0);}
    F.blur=X.target(w,h,fmt,true);if(!whole())throw new Error('Could not create a render target.');                                    // always there: with the blur off it takes the clean copy
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    report={colour:hdr?'RGBA16F':'RGBA8',extension:EXT.f?'float':EXT.h?'half_float':'none',samples:msaa,offered:Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)||[]).join('/')||'0'};
    let e;while((e=gl.getError())&&!gl.isContextLost())report.setupError='0x'+e.toString(16);
  }
  // Size in CSS pixels; scale = picture pixels to one of them.  Left out, it is the screen's own, held to the pixel budget
  function resize(cssW,cssH,scale){ css=[cssW,cssH,scale];const k=scale||Math.min(o.maxScale||2.2,window.devicePixelRatio||1,Math.sqrt(mp*1e6/(cssW*cssH))),w=Math.max(64,Math.round(cssW*k)),h=Math.max(64,Math.round(cssH*k));
    if(w!==W||h!==H||canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;W=w;H=h;dirty=true;}return k; }
  function setQuality(q,megapixels){ const n=LEVELS[q]?q:'high';if(n!==level){level=n;tune=LEVELS[n];dirty=true;}if(megapixels){mp=megapixels;if(css)resize(css[0],css[1],css[2]);} }

  // ---- timing.  'chip': the chip's own timer (EXT_disjoint_timer_query_webgl2); 'wall': the chip is made to finish after every stage, which slows the frame.
  // Phones and Apple's chips put off drawing the scene until it is read, so its cost can show up under resolve: trust the sum, and leave parts out in turn for the cost of one ----
  const tick={mode:'',ext:null,open:null,wait:[],sum:{},n:{},t:0,one:null,
    reset(fresh){ if(fresh){this.ext=null;this.one=null;this.wait=[];}this.open=null;this.sum={};this.n={};if(this.mode)this.start(this.asked); },
    start(asked){ this.asked=asked;this.ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');this.mode=asked==='wall'||!this.ext?'wall':'chip'; },
    settle(){ if(!this.one){this.one=X.target(1,1,gl.RGBA8,false);}gl.bindFramebuffer(gl.FRAMEBUFFER,this.one.f);gl.finish();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)); },
    add(k,ms){ this.sum[k]=(this.sum[k]||0)+ms;this.n[k]=(this.n[k]||0)+1; },
    mark(k){ if(!this.mode)return;                                                                       // ends the stage that is open and starts k (null: only ends)
      if(this.mode==='chip'){ if(this.open)gl.endQuery(this.ext.TIME_ELAPSED_EXT);this.open=null;if(k){const q=gl.createQuery();gl.beginQuery(this.ext.TIME_ELAPSED_EXT,q);this.open=k;this.wait.push([k,q]);} }
      else { this.settle();const t=now();if(this.open)this.add(this.open,t-this.t);this.open=k;this.t=now(); } },
    collect(){ if(this.mode!=='chip'||this.open)return;if(gl.getParameter(this.ext.GPU_DISJOINT_EXT)){this.wait.forEach(w=>gl.deleteQuery(w[1]));this.wait=[];return;}
      while(this.wait.length&&gl.getQueryParameter(this.wait[0][1],gl.QUERY_RESULT_AVAILABLE)){const [k,q]=this.wait.shift();this.add(k,gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);gl.deleteQuery(q);} } };
  // on: true, 'wall' (never the chip's timer) or false.  Then times() gives the mean ms of each stage since: scene, resolve, blur, glow (the small copies; adding them back is in finish), finish
  function timing(on){ if(tick.mode==='chip'&&!gl.isContextLost()){tick.mark(null);tick.wait.forEach(w=>gl.deleteQuery(w[1]));tick.wait=[];}tick.mode='';tick.reset();if(on)tick.start(on);return tick.mode; }
  function times(){ if(lost)return null;tick.collect();const r={clock:tick.mode||'off'};for(const k in tick.sum)r[k]=tick.sum[k]/tick.n[k];return r; }

  // ---- one frame ----
  const calm=()=>{for(const c of [gl.SCISSOR_TEST,gl.CULL_FACE,gl.STENCIL_TEST,gl.BLEND,gl.POLYGON_OFFSET_FILL])gl.disable(c);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.bindSampler(0,null);};        // whatever a game left switched on
  function bind(){ gl.bindFramebuffer(gl.FRAMEBUFFER,(F.ms||F.flat).f);gl.viewport(0,0,W,H); }                // back to the scene target, after a game drew into one of its own
  // Clears and hands over the scene target, depth test on, blending off.  false: the context is lost, draw nothing
  function begin(){ if(lost||gl.isContextLost())return false;if(!W)resize(canvas.clientWidth||canvas.width,canvas.clientHeight||canvas.height);if(dirty)target(W,H);tick.collect();tick.mark('scene');
    calm();bind();const c=o.clear||[0,0,0,0];gl.clearColor(c[0],c[1],c[2],c[3]);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);return true; }
  // the camera in the form the blur wants, from an ordinary view and projection matrix (column-major, looking down -z, not off-centre)
  function camera(V,P){ const VP=new Float32Array(16),R=[V[0],V[4],V[8]],U=[V[1],V[5],V[9]],B=[V[2],V[6],V[10]];
    for(let c=0;c<3;c++)for(let r=0;r<4;r++)VP[c*4+r]=P[r]*R[c]+P[4+r]*U[c]+P[8+r]*B[c];for(let r=0;r<4;r++)VP[12+r]=P[12+r];return {R,U,F:B.map(v=>-v),tan:[1/P[0],1/P[5]],VP}; }
  const NOCAM={R:[1,0,0],U:[0,1,0],F:[0,0,-1],tan:[1,1],VP:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])},ZERO=[0,0,0];
  // f: exposure (1), grade ([saturation, warmth, 0]: [1,0,0]), seed (of the grain; left out, it moves by itself), and for the blur: view and proj (or camera: {R,U,F,tan,VP}), eye and time in seconds (or move: metres while the shutter was open),
  //    blur (strength, 1), maxBlur (share of the height, .03).  With no camera there is no motion blur.  into: a framebuffer other than the screen
  function end(f){ f=f||{};if(lost||gl.isContextLost()||!F.flat)return false;calm();
    if(F.ms){tick.mark('resolve');X.resolve(F.ms.f,F.flat.f,W,H);}
    const c=f.camera||(f.view&&f.proj?camera(f.view,f.proj):null),move=f.move||(f.eye&&f.time!=null?travel(f.eye,f.time,f.blur):ZERO),taps=c&&!OFF.has('blur')?tune.blur:0,k=c||NOCAM;
    tick.mark('blur');X.motionBlur(F.blur.f,{scene:F.flat.t,w:W,h:H,near,R:k.R,U:k.U,F:k.F,tan:k.tan,VP:k.VP,move,max:H*(f.maxBlur||.03),taps});                                               // with no taps: the clean copy that the glow is made from
    if(!OFF.has('glow')){tick.mark('glow');X.bloom(F.blur.t);}
    tick.mark('finish');X.finish(f.into||null,{scene:F.blur.t,w:W,h:H,exposure:f.exposure==null?1:f.exposure,glow:!OFF.has('glow'),edge:msaa||OFF.has('edge')?0:1,seed:f.seed!=null?f.seed:(seed=(seed*7+3)%977),grade:f.grade||[1,0,0]});
    tick.mark(null);return true; }

  // ---- for tests: the HDR picture of the last frame as floats ('scene', after the resolve, or 'blur', after the motion blur), and how many of its pixels hold a number that is not finite ----
  function read(which){ gl.bindFramebuffer(gl.READ_FRAMEBUFFER,F[which==='blur'?'blur':'flat'].f);const a=new Float32Array(W*H*4);if(hdr)gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,a);else{const b=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b);for(let i=0;i<b.length;i++)a[i]=b[i]/255;}
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);return {w:W,h:H,a}; }
  function badPixels(which){ const a=read(which).a;let n=0;for(let i=0;i<a.length;i+=4)if(!(isFinite(a[i])&&isFinite(a[i+1])&&isFinite(a[i+2])&&isFinite(a[i+3])))n++;return n; }

  // ---- true shadows of up to four solids that move, on anything that calls craftShadow() (CRAFT_SHADOW): Peregrine's outlines, with the drawing of each solid left to the game ----
  function shadows(size,soft){ const n=size||512,C=new Float32Array(16),B=new Float32Array(9);let count=0;
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n*2,n*2);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);const ok=whole();gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    return {
      // before begin().  sun: unit vector to it.  eye: where craftShadow's points are measured from.  list: {at:[x,y,z], r: radius that holds it, draw(u)}.  p: the game's program with SHADOW_PLACE in its vertex shader
      draw(p,sun,eye,list){ const d=sun,L=Math.hypot(d[0],d[1]),r=L>1e-4?[d[1]/L,-d[0]/L,0]:[1,0,0],up=[r[1]*d[2]-r[2]*d[1],r[2]*d[0]-r[0]*d[2],r[0]*d[1]-r[1]*d[0]];count=0;                     // CHANGED: a sun exactly overhead has a direction too
        for(let i=0;i<3;i++){B[i*3]=r[i];B[i*3+1]=up[i];B[i*3+2]=d[i];}if(!ok||lost)return;
        calm();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,n*2,n*2);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);gl.useProgram(p);gl.uniformMatrix3fv(p.u.uSMb,false,B);
        for(const q of list.slice(0,4)){ const R=q.r*1.03;gl.viewport((count&1)*n,(count>>1)*n,n,n);gl.uniform4f(p.u.uSMat,q.at[0],q.at[1],q.at[2],R);q.draw(p.u);C.set([q.at[0]-eye[0],q.at[1]-eye[1],q.at[2]-eye[2],R],count*4);count++; }
        gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null); },
      use(u,unit){ gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u.uSM,unit);gl.uniform1i(u.uSMn,count);gl.uniform4fv(u.uSMc,C);gl.uniformMatrix3fv(u.uSMb,false,B);gl.uniform2f(u.uSMq,1/n,soft===false?0:1); } }; }

  // ---- a lost context.  Without preventDefault the browser never gives it back; when it does, everything on the chip is gone, so all of it is made again here and then by the game ----
  const onLost=e=>{ e.preventDefault();lost=true;o.onLost&&o.onLost(); },onBack=()=>{ try{lost=false;build();o.onRestored&&o.onRestored(post);}catch(err){ if(gl.isContextLost())lost=true;else throw err; } };        // lost again meanwhile: the next return starts over
  canvas.addEventListener('webglcontextlost',onLost);canvas.addEventListener('webglcontextrestored',onBack);

  const post={gl,resize,quality:setQuality,begin,bind,end,timing,times,read,badPixels,program,shadows,camera,
    off(names){ setOff(names);choose();dirty=true; },                                                      // the parts to leave out from now on; off([]) puts all back
    surroundings(q){ calm();return X.surroundings(Object.assign({hdr:!!(EXT.f||EXT.h)&&o.hdr!==false&&!OFF.has('hdr')},q)); },
    // Peregrine's pacing, wired to this picture's level and size.  p: fixed, cost and the other fields of pacer()
    pacer(p){ p=Object.assign({},p);const also=p.apply;p.gl=()=>gl;p.apply=s=>{setQuality(s.level,s.mp);also&&also(s);};const r=pacer(p);setQuality(r.st.level,r.st.mp);return r; },
    dispose(){ canvas.removeEventListener('webglcontextlost',onLost);canvas.removeEventListener('webglcontextrestored',onBack);for(const k in F){const q=F[k];gl.deleteFramebuffer(q.f);q.t&&gl.deleteTexture(q.t);q.c&&gl.deleteRenderbuffer(q.c);q.d&&gl.deleteRenderbuffer(q.d);delete F[k];} },
    get stages(){return X;},get lost(){return lost;},get size(){return [W,H];},get info(){return Object.assign({level,blur:OFF.has('blur')?0:tune.blur,megapixels:mp,off:[...OFF]},report);} };
  if(o.quality)setQuality(o.quality);build();return post;
}

// ---- pacing: the one place that decides how much is drawn.  Behind the title screen it times the game's own scene on this device, picks a level and a size, and leaves them alone.
// During play it may make one step down, in size only (a new level would make the chip build its programs again, which is itself a stutter); between plays it may drop one level.  It never goes up.
// o: {gl, apply(settings), fixed: a level from the address, or ''}.  Settings: {level, mp: millions of pixels, hud: device pixels to one for the HUD}
// CHANGED: o.cost, o.budget, o.top, o.least and o.start may replace Peregrine's numbers.  Do give your own cost: these were measured on Peregrine's scene.
function pacer(o){
  // Milliseconds a frame on the Apple M2 measured in #gpucheck&bench: fixed part + part per million pixels, the wait for the chip included.  Another device is taken to be k times that.
  const COST=o.cost||{high:[1.49,2.5],medium:[1.5,1.9],low:[1.3,1.42]},BUDGET=o.budget||9,TOP=o.top||1.3,LEAST=o.least||{high:.62,medium:.50,low:.33},START=o.start||.84,DOWN={high:'medium',medium:'low',low:'low'};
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

// '#off=blur+glow' (or with commas) and '#q=low' in a page's address, for checks on real hardware
const fromAddress=h=>{h=h==null?location.hash:h;return {off:((/off=([\w,+]+)/.exec(h)||['',''])[1]).split(/[,+]/).filter(Boolean),quality:(/q=(low|medium|high)/.exec(h)||[])[1]};};
window.Post={create,Stages,pacer,shutter,fromAddress,PARTS,LEVELS,GLSL:{SAFE,PREC,HEAD:FS_HEAD,TRI_VS,ENV_LOOK,SHADOW:CRAFT_SHADOW,SHADOW_PLACE,NO_COLOUR,BLUR_FS,POST_FS}};
})();
