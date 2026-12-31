import {createRequire} from 'module';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const b = await (puppeteer.default ?? puppeteer).launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true}); const e=[]; p.on('pageerror',x=>e.push(x.message));
await p.goto('file:///home/claude/work/out/sound/board/index.html'); await p.click('[data-t="B"][data-l="busy"]'); await new Promise(r=>setTimeout(r,800));
console.log('errors',e,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
await p.screenshot({path:'board_360.png'}); await b.close();
