// The packed page in headless Chrome at 390 by 844: Level 6 with two Tunnels (the twig), Level 7 with a Build at the brink. Old and new packs, same steps.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import http from 'node:http';
const puppeteer=createRequire('/home/claude/work/x.js')('puppeteer-core');const P='/home/claude/work/out/rules8/opus';
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.bin':'application/octet-stream'};
function serve(dir){const s=http.createServer((q,r)=>{let f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith(path.sep))f+='index.html';if(!f.startsWith(dir)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':TYPES[path.extname(f)]??'application/octet-stream','content-length':fs.statSync(f).size});fs.createReadStream(f).pipe(r);});return new Promise(ok=>s.listen(0,'127.0.0.1',()=>ok({s,url:'http://127.0.0.1:'+s.address().port+'/index.html'})));}
const which=process.argv[2]||'all';const out=P+'/look/scratch/';fs.mkdirSync(out,{recursive:true});
const browser=await (puppeteer.default??puppeteer).launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox'],protocolTimeout:900000});
const errors=[];
async function open(tag,level){const srv=await serve(P+(tag==='new'?'/pack':'/pack_old'));const ctx=await browser.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
  p.on('pageerror',e=>errors.push(tag+' '+level+' PAGE ERROR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.|favicon|ERR_/.test(m.text()+(m.location().url||'')))errors.push(tag+' '+level+' console '+m.text());});
  await p.setRequestInterception(true);p.on('request',r=>(/^(data|blob):/.test(r.url())||r.url().startsWith(srv.url.replace('index.html',''))?r.continue():r.abort()));
  await p.goto(srv.url+'?qa=1&level='+level,{waitUntil:'load'});await p.waitForFunction('window.__demo&&window.__demo.view&&window.__demo.level&&(!window.__demo.loading||window.__demo.loading.level==="here")',{timeout:120000,polling:100});
  await p.evaluate(()=>document.getElementById('cardA').click());await p.evaluate(()=>window.__qaStep(0.05));
  p.shut=async()=>{await ctx.close();srv.s.close();srv.s.closeAllConnections?.();};return p;}
// run until the condition (a function body of G, L0) or the time is out
const until=(p,body,max=120)=>p.evaluate((body,max)=>{const f=new Function('G',(window.__herd||'')+body);const G=window.__demo;for(let t=0;t<max;t+=1/30){if(f(G))return {ok:true,t:+G.time.toFixed(2)};window.__qaStep(1/30);}return {ok:false,t:+G.time.toFixed(2)};},body,max);
// zoomed in on a level point, a clip of the canvas around it
async function shot(p,name,wx,wy,z=3.2,w=330,h=260){await p.evaluate((wx,wy,z)=>{const c=document.getElementById('view'),G=window.__demo;for(let k=0;k<3;k++){const v=G.view,r=c.getBoundingClientRect();const zc=G.cam.z;const X=r.left+(wx-v.x0)*v.z/v.dpr,Y=r.top+(wy-v.y0)*v.z/v.dpr;c.dispatchEvent(new WheelEvent('wheel',{clientX:X,clientY:Y,deltaY:-Math.log(z/zc)/0.0015,bubbles:true,cancelable:true}));window.__qaStep(0);}},wx,wy,z);
  const at=await p.evaluate((wx,wy)=>{const c=document.getElementById('view'),v=window.__demo.view,r=c.getBoundingClientRect();return [r.left+(wx-v.x0)*v.z/v.dpr,r.top+(wy-v.y0)*v.z/v.dpr,v.z/v.dpr];},wx,wy);
  const x=Math.max(0,Math.min(390-w,at[0]-w/2)),y=Math.max(0,Math.min(844-h,at[1]-h/2));await p.screenshot({path:out+name+'.png',clip:{x,y,width:w,height:h}});return at;}
const whole=async(p,name)=>{await p.evaluate(()=>{const z=document.getElementById('zoom');const G=window.__demo;if(G.zoomed){z.click();}for(let k=0;k<8;k++)window.__qaStep(0);});await p.screenshot({path:out+name+'.png'});};
const info=(p)=>p.evaluate(()=>{const G=window.__demo;return {t:+G.time.toFixed(1),home:G.home,lost:G.lost,say:G.say,counts:G.counts,lems:G.lems.filter(b=>b.alive).map(b=>b.id+':'+b.state+(b.aim?'>'+b.aim.job:'')+'@'+b.x.toFixed(1)+','+b.y)};});
if(which==='all'||which==='six')for(const tag of ['old','new']){const X=+(process.argv[3]||150.5);
  for(const where of ['top','midway']){const p=await open(tag,'up-and-over');const name='six_'+where+'_'+tag;
    await p.evaluate((X)=>{window.__demo.counts.tunnel=2;window.__herd='for(const b of G.lems)if(b.id>0&&b.alive&&b.state==="walk"&&!b.aim&&b.dir>0&&b.y===560&&b.x>'+(X+3)+'&&b.x<'+(X+30)+')b.dir=-1;';},X);
    await until(p,'return G.lems[0]&&G.lems[0].x>='+(X-1));
    console.log(name,'build',await p.evaluate((X)=>{const G=window.__demo,b=G.lems[0];b.x=X;b.dir=-1;const ok=window.__give(b,'build');window.__qaStep(0);return ok;},X));
    await until(p,'return G.lems[0].state!=="build"');
    const end=await p.evaluate(()=>{const b=window.__demo.lems[0];return [b.x,b.y];});
    const P0=[end[0]-12,end[1]-2];
    await shot(p,name+'_0stair',...P0);
    let g;
    if(where==='top')g=await p.evaluate(()=>{const G=window.__demo,b=G.lems[0];const ok=window.__give(b,'tunnel');const o={ok,say:G.say,refusal:G.refusal&&G.refusal.text,aim:b.aim&&[b.aim.x,b.aim.y],at:[b.x,b.y]};window.__qaStep(0);return o;});
    else {// a follower walking up the stair, about half way
      await until(p,'const q=G.lems.find(b=>b.id>0&&b.alive&&b.state==="walk"&&b.dir<0&&b.y<548&&b.y>=538);if(q){G.q=q.id;return true;}return false;',60);
      g=await p.evaluate(()=>{const G=window.__demo,b=G.lems.find(l=>l.id===G.q);if(!b)return 'nobody';const ok=window.__give(b,'tunnel');const o={id:b.id,ok,say:G.say,refusal:G.refusal&&G.refusal.text,aim:b.aim&&[b.aim.x,b.aim.y],at:[b.x,b.y]};window.__qaStep(0);return o;});}
    console.log(name,'tunnel',JSON.stringify(g));
    await until(p,'return G.lems.some(b=>b.state==="tunnel")',8);
    await shot(p,name+'_1begun',...P0);
    await until(p,'return false',1.2);await shot(p,name+'_2at_work',...P0);
    console.log(name,JSON.stringify(await info(p)));
    // the whole band is turned to the left and sent up the stair
    await until(p,'return G.lems.filter(b=>b.alive&&b.x<'+(end[0]+4)+'&&b.x>'+(end[0]-46)+'&&Math.abs(b.y-'+end[1]+')<4).length>=3',45);
    await shot(p,name+'_3band',...P0);console.log(name,JSON.stringify(await info(p)));
    await whole(p,name+'_4whole');await p.shut();}}
if(which==='all'||which==='seven')for(const tag of ['old','new']){const p=await open(tag,'hold-the-line');const name='seven_'+tag;const X=+(process.argv[4]||357.5);
  await until(p,'return G.lems[0]&&G.lems[0].x>='+(X-0.9));
  console.log(name,'build',await p.evaluate((X)=>{const G=window.__demo,b=G.lems[0];b.x=X;const ok=window.__give(b,'build');window.__qaStep(0);return [ok,b.x,b.y,G.say];},X));
  await until(p,'return G.lems[0].q>=2||G.lems[0].state!=="build"',10);await shot(p,name+'_0foot',362,436);
  await until(p,'const g=G.lems.find(b=>b.alive&&b.state==="walk"&&b.dir<0&&b.x<=180&&b.x>140);if(g&&!G.g){G.g=true;window.__give(g,"guard");}return G.lems.some(b=>b.id!==0&&b.alive&&b.state==="walk"&&b.dir>0&&b.x>350&&b.x<366)&&G.lems[0].state!=="build"',60);
  await shot(p,name+'_1first',362,436);console.log(name,JSON.stringify(await info(p)));
  await until(p,'return false',0.5);await shot(p,name+'_2then',362,436);
  await until(p,'return G.lems.filter(b=>b.alive&&b.x>355&&b.x<405&&b.state==="walk").length>=3||G.lost>2',40);await shot(p,name+'_3band',378,430);console.log(name,JSON.stringify(await info(p)));
  await until(p,'return false',20);await whole(p,name+'_4whole');console.log(name,'20 s later',JSON.stringify(await info(p)));await p.shut();}
console.log('page errors',JSON.stringify(errors));await browser.close();process.exit(0);
