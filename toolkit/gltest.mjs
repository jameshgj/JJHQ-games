import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl']});
const p = await b.newPage();
await p.setContent('<canvas id=c width=64 height=64></canvas>');
const r = await p.evaluate(()=>{const c=document.getElementById('c');const gl=c.getContext('webgl2');if(!gl)return 'no webgl2';const d=gl.getExtension('WEBGL_debug_renderer_info');return [gl.getParameter(gl.VERSION),d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):'', gl.getParameter(gl.MAX_TEXTURE_SIZE), !!gl.getExtension('EXT_color_buffer_float'), !!gl.getExtension('OES_texture_float_linear')].join(' | ')});
console.log(r);
await b.close();
