// Render harness: builds the level, compiles a look, renders in tiles to an HDR target, then post.
(function(){
const cv=document.getElementById('c');
const gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false,alpha:false});
gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');
const log=(...a)=>console.log(...a);
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const info=gl.getShaderInfoLog(s);const lines=src.split('\n');
    const m=[...info.matchAll(/0:(\d+)/g)].slice(0,6).map(x=>+x[1]);
    throw new Error('SHADER: '+info+'\n'+m.map(n=>n+': '+lines[n-1]).join('\n'));}
  return s;}
function prog(vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
  gl.bindAttribLocation(p,0,'aPos');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('LINK: '+gl.getProgramInfoLog(p));return p;}
const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

let level=null,tex0=null,tex1=null;const progs={};let postP=null;
function tex(data,w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
function ensureLevel(){ if(level)return; const t=performance.now(); level=LevelKit.build(); tex0=tex(level.t0,level.w,level.h); tex1=tex(level.t1,level.w,level.h); log('level built ms',Math.round(performance.now()-t)); }

// the frozen "moment" shown in the mock-ups: [x, yHint, pose, dir, variant, zJitter]
// pose: 0 hop 1 sentry 2 dig 3 fall 4 glide 5 build 6 tunnel
function moment(){
  const L=level.layout,st=L.stairs,f=(x,y)=>level.floorBelow(x,y);
  const stepTop=(i)=>st.y-i*st.rise-st.th;
  const c=[
    [44, 150,0, 1,0, 30,.10],
    [97, 208,3, 1,2, 26,.30],
    [150,262,0, 1,3, 22,.62],
    [196,270,0, 1,1, 30,.18],
    [232,272,0, 1,4, 24,.80],
    [328,300,2, 1,0, 26,.35],
    [262,372,3,-1,1, 26,.70],
    [318,480,0,-1,2, 28,.42],
    [246,486,0,-1,0, 22,.90],
    [196,484,0,-1,3, 30,.25],
    [128,628,4,-1,2, 26,.00],
    [132,826,0, 1,1, 28,.55],
    [180,828,1, 1,4, 24,.00],
    [st.x+4*st.run+7, stepTop(4)-6,0,1,0,26,.33],
    [st.x+10*st.run+9,stepTop(10)-6,5,1,3,26,.00],
    [372,820,0, 1,2, 28,.75],
  ];
  return c.map(a=>{const x=a[0];let y=a[1];const pose=a[2];
    if(pose!==3&&pose!==4&&pose!==2)y=f(x,y); if(pose===2)y=f(x,y);
    return {x,y,pose,dir:a[3],v:a[4],z:a[5],ph:a[6],s:(window.__crScale||1.18)};});
}
window.__moment=()=>{ensureLevel();return moment();};

async function render(o){
  ensureLevel();
  const look=o.look||0,cast=o.cast==null?look:o.cast,key=look+'_'+cast;
  window.__crScale=o.crScale||[1.2,1.12,1.42,1.2,1.3][cast];
  if(!progs[key]){const t=performance.now();progs[key]=prog(Shaders.VERT,Shaders.scene(look,cast));log('compiled',key,Math.round(performance.now()-t),'ms');}
  if(!postP)postP=prog(Shaders.VERT,Shaders.POST);
  const P=progs[key];
  const OW=o.w,OH=o.h,ss=o.ss||1,FW=OW*ss,FH=OH*ss;
  cv.width=OW;cv.height=OH;
  const ft=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ft);
  gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(FW,FH)))+1,gl.RGBA16F,FW,FH);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('fbo');
  gl.useProgram(P);const U=n=>gl.getUniformLocation(P,n);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex0);gl.uniform1i(U('uT0'),0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex1);gl.uniform1i(U('uT1'),1);
  gl.uniform2f(U('uRes'),FW,FH);
  const v=o.view||[0,0,480,1040];gl.uniform4f(U('uView'),v[0],v[1],v[2],v[3]);
  const cam=o.cam||[240,168,1500];gl.uniform3f(U('uCam'),cam[0],cam[1],cam[2]);
  gl.uniform1f(U('uTime'),o.time||0);
  let crs=o.critters||moment();
  if(o.snap)crs.forEach(c=>{c.y=level.floorBelow(c.x,c.y);});
  const A=new Float32Array(64),B=new Float32Array(64);
  crs.slice(0,16).forEach((c,i)=>{A.set([c.x,c.y,c.z,c.s],i*4);B.set([c.dir,c.pose,c.ph,c.v],i*4);});
  gl.uniform4fv(U('uCrA[0]'),A);gl.uniform4fv(U('uCrB[0]'),B);gl.uniform1i(U('uCrN'),Math.min(16,crs.length));
  const L=level.layout;
  gl.uniform4f(U('uWater'),L.water.x0,L.water.x1,L.water.y,o.studio?0:1);
  gl.uniform4f(U('uExit'),L.exit[0],level.floorBelow(L.exit[0],L.exit[1]-30),0,o.studio?0:1);
  const st=L.stairs;gl.uniform4f(U('uStairs'),st.x,st.y,st.run,st.rise);
  const stu=o.studio||[0,0,0,0];gl.uniform4f(U('uStudio'),stu[0],stu[1],stu[2],stu[3]);
  gl.viewport(0,0,FW,FH);gl.enable(gl.SCISSOR_TEST);
  const TS=o.tile||160;const t0=performance.now();
  for(let ty=0;ty<FH;ty+=TS)for(let tx=0;tx<FW;tx+=TS){gl.scissor(tx,ty,TS,TS);gl.drawArrays(gl.TRIANGLES,0,3);gl.finish();await new Promise(r=>setTimeout(r,0));}
  gl.disable(gl.SCISSOR_TEST);
  log('scene ms',Math.round(performance.now()-t0));
  gl.bindTexture(gl.TEXTURE_2D,ft);gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,OW,OH);gl.useProgram(postP);
  const UP=n=>gl.getUniformLocation(postP,n);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ft);gl.uniform1i(UP('uScene'),0);
  gl.uniform2f(UP('uOut'),OW,OH);gl.uniform1f(UP('uSS'),ss);gl.uniform1f(UP('uExposure'),o.exposure||1);gl.uniform1f(UP('uSeed'),o.seed||1);
  const gr=o.grade||[1.06,1,0];gl.uniform3f(UP('uGrade'),gr[0],gr[1],gr[2]);
  gl.drawArrays(gl.TRIANGLES,0,3);gl.finish();
  gl.deleteFramebuffer(fb);gl.deleteTexture(ft);
  return cv.toDataURL(o.jpeg?'image/jpeg':'image/png',o.jpeg||undefined);
}
window.__render=render;
// ---- tiny walk-about simulation for the motion preview (not the game logic) ----
let sim=null,simT=0,lastSpawn=0;
function simInit(){ ensureLevel(); window.__crScale=1.2; sim=moment().map(c=>({...c,vy:0})); simT=0; lastSpawn=0;
  // send the middle-gallery walkers right so nobody strolls into the long drop without a glider
  sim.forEach(c=>{ if(c.y>440&&c.y<540&&c.pose===0)c.dir=1; if(c.pose===3&&c.y>300&&c.y<420)c.dir=1; });
  return sim.length; }
function simStep(dt){
  const f=(x,y)=>level.floorBelow(x,y);
  for(const c of sim){
    if(c.pose===0){
      c.ph=(c.ph+dt*2.3)%1;
      const nx=c.x+c.dir*44*dt; let turn=level.isSolid(nx+c.dir*13,c.y-11)||nx<8||nx>472;
      for(const o of sim){ if(o.pose===1&&Math.sign(o.x-c.x)===c.dir&&Math.abs(o.x-c.x)<17&&Math.abs(o.y-c.y)<12)turn=true; }
      if(turn)c.dir=-c.dir; else c.x=nx;
      const fy=f(c.x,c.y-12);
      if(fy-c.y>9){c.pose=3;c.vy=30;} else c.y=fy;
      if(Math.abs(c.x-level.layout.exit[0])<5&&c.y>790)c.gone=true;
    } else if(c.pose===3){
      c.vy=Math.min(c.vy+520*dt,175); c.y+=c.vy*dt; const fy=f(c.x,c.y-8); if(c.y>=fy){c.y=fy;c.pose=0;c.ph=0;}
    } else if(c.pose===4){
      c.y+=38*dt; c.x+=Math.sin(simT*1.7)*3*dt; const fy=f(c.x,c.y-8); if(c.y>=fy){c.y=fy;c.pose=0;}
    } else if(c.pose===2||c.pose===6){ c.ph=(c.ph+dt*3.2)%1; }
  }
  sim=sim.filter(c=>!c.gone);
  simT+=dt;
  if(sim.length<16&&simT-lastSpawn>1.5){ lastSpawn=simT; const x=6; sim.push({x,y:f(x,120),pose:0,dir:1,v:Math.floor(Math.random()*5),z:24+Math.random()*6,ph:0,s:1.2,vy:0}); }
}
window.__simInit=simInit;
window.__simFrame=async(o)=>{ simStep(o.dt); const a=2*Math.PI*simT/o.period;
  return render({...o,critters:sim,time:simT,cam:[240+15*Math.sin(a),168+5*Math.cos(a),1500],jpeg:.92}); };
window.__ready=true;
})();
