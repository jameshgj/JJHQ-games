import {createRequire} from 'module'; import fs from 'fs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const b = await (puppeteer.default ?? puppeteer).launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox'], protocolTimeout:900000});
const p = await b.newPage(); await p.setContent('<p>');
const code = fs.readFileSync('sound.js','utf8'); await p.addScriptTag({content:code});
const EV = ['out','job_guard','job_dig','job_tunnel','job_slant','job_glide','job_build','dig','tunnel','slant','build','glide','fall','land','land_hard','turned','guard_walk','refused','home','pass','lost','toomany','stuck','win10','win8','button','play','pause','speed'];
async function render(name, secs, body) {
  const b64 = await p.evaluate(async (secs, body) => {
    const c = new OfflineAudioContext(1, Math.ceil(44100*secs), 44100);
    Sound.ambience(false); Sound.music(null); Sound.unlock(c); new Function('c', body)(c);
    const d = (await c.startRendering()).getChannelData(0);
    const u = new Uint8Array(d.buffer); let s=''; for (let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
    return btoa(s);
  }, secs, body);
  fs.writeFileSync('raw/'+name+'.f32', Buffer.from(b64,'base64'));
}
fs.mkdirSync('raw',{recursive:true});
const what = process.argv[2] || 'all';
for (const s of [1,2,3]) for (const e of EV) await render(`fx_${s}_${e}`, 2.2, `Sound.setStyle(${s}); Sound.music(null); Sound.play('${e}',{id:2,n:0})`);
if (what==='all') {
  for (const [n,len] of [['A',48*60/84],['B',64*60/100],['C',96*60/168]]) {
    for (const l of ['calm','busy']) await render(`tune_${n}_${l}`, len+0.1, `Sound.music('${n}',{layer:'${l}'})`);
    await render(`tune_${n}_end`, 5, `Sound.music('${n}',{layer:'end'})`);
    await render(`tune_${n}_twice`, len*2+0.1, `Sound.music('${n}',{layer:'busy'})`);
  }
  await render('wind', 12, `Sound.ambience(true)`);
  for (const s of [1,2,3]) await render(`stress_${s}`, 4, `Sound.volume(1); Sound.setStyle(${s}); Sound.ambience(true); Sound.music('B',{layer:'busy'});
    for (let i=0;i<10;i++) for (const e of ['out','home','build','dig','fall','land_hard','pass','win10']) Sound.play(e,{id:i,n:i}); Sound.volume(0.8)`);
}
await b.close(); console.log('rendered');
