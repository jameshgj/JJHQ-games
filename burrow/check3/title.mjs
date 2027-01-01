import {launch,open,SIZES,step} from '/home/claude/work/out/p25/reg/lib.mjs';
const env=await launch('/home/claude/work/out/preview_ten');
for(const size of SIZES)for(const n of ['hold-the-line','two-ways-down','home-before-dark','stand-guard']){const p=await open(env,size,'qa=1&level='+n);await step(p,0.5);
 const r=await p.evaluate(()=>{const b=document.querySelector('#title b'),r=document.createRange();r.selectNodeContents(b);const q=r.getBoundingClientRect();return {text:b.textContent,l:Math.round(q.left),r:Math.round(q.right),t:Math.round(q.top),b:Math.round(q.bottom),btn:[...document.querySelectorAll('header button, #prev,#next,#pause,#again,#fast,#zoom')].map(e=>{const x=e.getBoundingClientRect();return e.id+':'+[x.left,x.right,x.top,x.bottom].map(Math.round).join('/')}).filter((v,i,a)=>a.indexOf(v)===i)}});console.log(size.join('x'),JSON.stringify(r));
 if(n==='two-ways-down')await p.screenshot({path:'top_'+size[0]+'.png',clip:{x:0,y:0,width:size[0],height:90}});if(n==='hold-the-line'&&size[0]===390)await p.screenshot({path:'l7_390.png'});await p.done();}
await env.close();process.exit(0);
