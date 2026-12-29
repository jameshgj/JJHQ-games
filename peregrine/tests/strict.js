// A strict graphics chip, for tests: put in before the page's own scripts, it rewrites every shader so that what GLSL leaves undefined really gives NaN, as Apple's chips may.
// window.__strict = names to make strict (all of them by default), window.__strictOff = true turns it off.
(()=>{ const N='uintBitsToFloat(0x7FC00000u)',V=['float','vec2','vec3','vec4'],F={},c=(t,f)=>t==='float'?f(''):`${t}(${['x','y','z','w'].slice(0,+t[3]).map(k=>f('.'+k)).join(',')})`;
  const one=(n,test)=>V.map(t=>`${t} s_${n}(${t} a){ ${t} r=${n}(a); return ${c(t,k=>`(${test('a'+k)})?${N}:r${k}`)}; }`).join('\n');
  F.pow=V.map(t=>`${t} s_pow(${t} a,${t} b){ ${t} r=pow(abs(a),b); return ${c(t,k=>`(a${k}<0.||(a${k}==0.&&b${k}<=0.))?${N}:r${k}`)}; }`).join('\n');
  F.sqrt=one('sqrt',a=>a+'<0.');F.inversesqrt=one('inversesqrt',a=>a+'<=0.');F.log=one('log',a=>a+'<=0.');F.log2=one('log2',a=>a+'<=0.');F.acos=one('acos',a=>`abs(${a})>1.`);F.asin=one('asin',a=>`abs(${a})>1.`);
  F.atan=V.map(t=>`${t} s_atan(${t} a){ return atan(a); }`).join('\n')+`\nfloat s_atan(float y,float x){ return (x==0.&&y==0.)?${N}:atan(y,x); }`;
  F.normalize=V.slice(1).map(t=>`${t} s_normalize(${t} a){ return dot(a,a)==0.?${t}(${N}):normalize(a); }`).join('\n');
  F.smoothstep=V.map(t=>`${t} s_smoothstep(float a,float b,${t} x){ return a>=b?${t}(${N}):smoothstep(a,b,x); }`).join('\n');
  F.mod=V.map(t=>`${t} s_mod(${t} a,${t} b){ ${t} r=mod(a,b); return ${c(t,k=>`b${k}==0.?${N}:r${k}`)}; }`).join('\n')+V.slice(1).map(t=>`\n${t} s_mod(${t} a,float b){ return b==0.?${t}(${N}):mod(a,b); }`).join('');
  const P=WebGL2RenderingContext.prototype,old=P.shaderSource;
  P.shaderSource=function(s,src){ if(!window.__strictOff){ const ks=(window.__strict||Object.keys(F)).filter(k=>new RegExp('\\b'+k+'\\s*\\(').test(src));
      src=src.replace(/^#version 300 es\s*\n/,m=>m+'precision highp float; precision highp int;\n'+ks.map(k=>F[k]).join('\n')+'\n'+ks.map(k=>`#define ${k} s_${k}`).join('\n')+'\n'); }
    return old.call(this,s,src); }; })();
