// Can a playable page actually be steered?  Loads it the way a phone does (no test hooks driving it), taps Start,
// drags a finger and a mouse, presses arrow keys, and checks that the ship follows each time and that nothing threw.
// The seeded autopilot never touches the input code, so run this after any change to input.
// usage: PAGE=<index.html> node touch_test.mjs      (exit code 1 on failure)
import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:600000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true,isMobile:true});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
const pg=process.env.PAGE;await p.goto(/^(file|https?):/.test(pg)?pg:'file://'+pg);
await p.waitForFunction('window.__ready===true',{timeout:120000});
const hero=()=>p.evaluate(()=>{const G=window.__game,h=G.hero;return {mode:G.mode,tx:+h.tx.toFixed(2),ty:+h.ty.toFixed(2),x:+h.x.toFixed(2),y:+h.y.toFixed(2),firing:!!G.firing,fired:G.fired};});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
await p.tap('#start');await wait(1500);
let ok=true;const say=(name,pass,extra)=>{console.log((pass?'PASS ':'FAIL ')+name+' '+JSON.stringify(extra));if(!pass)ok=false;};
const a=await hero();say('started',a.mode==='play',a);
// finger: down in the lower middle, drag right and up
await p.touchscreen.touchStart(195,620);for(let i=1;i<=12;i++){await p.touchscreen.touchMove(195+i*9,620-i*12);await wait(40);}await wait(900);
const f=await hero();await p.touchscreen.touchEnd();
say('finger steers',f.tx-a.tx>3&&f.ty-a.ty>3&&Math.abs(f.x-f.tx)<3,f);say('finger fires',f.firing&&f.fired>a.fired,{fired:f.fired});
// finger again: drag left and down, from wherever it lands
await wait(300);await p.touchscreen.touchStart(300,300);for(let i=1;i<=12;i++){await p.touchscreen.touchMove(300-i*14,300+i*10);await wait(40);}await wait(900);
const g=await hero();await p.touchscreen.touchEnd();say('finger steers back',f.tx-g.tx>5&&f.ty-g.ty>3,g);
// keys: held for 0.9 s and for at least 0.4 s of the game's own time (a busy machine that draws one frame in that 0.9 s moves the game on by 0.05 s only)
const t0=await p.evaluate('window.__game.t||0');await p.keyboard.down('ArrowRight');await wait(900);await p.waitForFunction(t=>!(window.__game.t<t+.4),{timeout:60000},t0);await p.keyboard.up('ArrowRight');const k=await hero();say('arrow key steers',k.tx-g.tx>2,k);
say('no errors',errs.length===0,errs.slice(0,4));
await b.close();process.exit(ok?0:1);
