// The rules every effect of game/sfx.js must meet, on the renders of sfx_measure.mjs. Exit code 1 on any broken rule or error.
//   node peregrine/tests/sfx_test.mjs
import {open,render,renderAll,measure,WANT} from './sfx_measure.mjs';
let bad=0;const want=(ok,what)=>{console.log((ok?'ok    ':'FAIL  ')+what);if(!ok)bad++;},f=v=>v.toFixed(1);
const s=await open(),page=s.page;
try{
  const all=await renderAll(page),M=n=>all[n].m;
  want(Object.keys(WANT).every(n=>all[n])&&Object.keys(all).length===Object.keys(WANT).length,'every named effect is there, and no other');
  for(const [n,{m}] of Object.entries(all)){
    const say=[];if(!(1-m.lo>=.7))say.push('above 150 Hz only '+f((1-m.lo)*100)+'%');if(!(m.peak<=-3))say.push('peak '+f(m.peak));if(m.full)say.push(m.full+' samples at full scale');
    if(!(Math.abs(m.len/WANT[n]-1)<=.3))say.push('length '+m.len.toFixed(3)+' for '+WANT[n]);
    want(!say.length,n+': energy above 150 Hz, peak, length'+(say.length?' -> '+say.join('; '):''));
  }
  const near=(n,db)=>want(Math.abs(M(n).rms-db)<=1.5,`${n} RMS ${f(M(n).rms)} dBFS, about ${db}`);
  near('gun',-24);near('kill_small',-16);near('kill_big',-12);near('ship_lost',-12);near('enemy_warn',-15);near('warn_ground',-15);
  want(M('hit').rms>M('gun').rms&&M('hit').rms-M('gun').rms<=4,'hit a little above gun: '+f(M('hit').rms));
  want(Object.keys(all).every(n=>n==='gun'||M(n).rms>M('gun').rms),'gun is the quietest');
  want(Object.keys(all).every(n=>n==='kill_big'||n==='ship_lost'||M(n).rms<Math.min(M('kill_big').rms,M('ship_lost').rms)-1),'kill_big and ship_lost are the loudest');
  for(const n of ['enemy_warn','warn_ground'])want(M(n).warn>.5,`${n}: ${f(M(n).warn*100)}% of energy between 500 Hz and 3 kHz`);

  // chain: higher as n grows
  let last=0,rising=true,cs=[];for(let n=2;n<=6;n++){const c=measure(await render(page,[['chain',{n,jitter:false}]],.6)).centroid;cs.push(Math.round(c));rising=rising&&c>last;last=c;}
  want(rising,'chain rises with n: centroids '+cs.join(', '));
  // missile_mark: each call a step higher, up to four
  cs=[];last=0;const mk=[];for(let k=0;k<5;k++)mk.push(['missile_mark',{when:k*.3,jitter:false}]);const mx=await render(page,mk,1.6);
  for(let k=0;k<5;k++)cs.push(Math.round(measure(mx.slice(k*14400,(k+1)*14400)).centroid));
  want(cs[0]<cs[1]&&cs[1]<cs[2]&&cs[2]<cs[3]&&Math.abs(cs[4]-cs[3])<30,'missile_mark steps up to four: centroids '+cs.join(', '));

  // the pile-up: eight guns a second, a big kill, and pink noise for the music
  const mix=[];for(let i=0;i<16;i++)mix.push(['gun',{when:i*.125}]);mix.push(['kill_big',{when:.5}]);
  let m=measure(await render(page,mix,2,-16));want(m.full===0&&m.peak<0,`guns, kill_big and music noise: peak ${f(m.peak)} dBFS, ${m.full} samples at full scale`);
  // much worse than the game can make: every effect at once, twice over
  const pile=[];for(const n of Object.keys(all))pile.push([n,{}],[n,{pan:.6}]);
  m=measure(await render(page,pile,1.5,-16));want(m.full===0&&m.peak<0,`every effect at once: peak ${f(m.peak)} dBFS, ${m.full} samples at full scale`);
  m=measure(await render(page,[['kill_big',{pan:1}]],1.2));want(m.full===0,'panned hard: no full scale');

  // nodes: counted both by the module and, independently, on the context itself
  const nodes=await page.evaluate(async()=>{const count=async(calls,pan)=>{const ac=new OfflineAudioContext(2,48000,48000);let made=0,off=0;
      for(const k of ['createGain','createBufferSource','createStereoPanner','createWaveShaper','createBiquadFilter','createOscillator']){const real=ac[k].bind(ac);
        ac[k]=(...a)=>{const n=real(...a);made++;const d=n.disconnect.bind(n);let gone=false;n.disconnect=(...x)=>{if(!gone){gone=true;off++;}d(...x);};return n;};}
      Sfx.init(ac,ac.destination);const fixed=made,before=Sfx.stats().live;for(let i=0;i<calls;i++)Sfx.play('gun',pan?{pan:.3}:{});const live=made-fixed-off,own=Sfx.stats().live-before;
      await ac.startRendering();await new Promise(r=>setTimeout(r,200));return {live,own,after:made-fixed-off,made:made-fixed,ownAfter:Sfx.stats().live,voices:Sfx.stats().voices};};
    return {a:await count(20),b:await count(500),p:await count(500,true)};});
  want(nodes.b.live<=nodes.a.live&&nodes.b.own<=nodes.a.own,`live nodes after 500 gun calls ${nodes.b.live}, after 20 ${nodes.a.live} (module's count ${nodes.b.own}, ${nodes.a.own}); panned 500: ${nodes.p.live}`);
  want(nodes.b.after===0&&nodes.p.after===0&&nodes.p.voices===0&&nodes.p.ownAfter===0,`all released once they have ended: ${nodes.b.after}, ${nodes.p.after} left of ${nodes.b.made}, ${nodes.p.made} made`);

  // it never throws at the game, and it can be silenced
  const safe=await page.evaluate(()=>[Sfx.play('nothing'),Sfx.play('gun',{gain:'x',pan:9,rate:-1})]);
  want(safe[0]===false&&safe[1]===true,'an unknown name is ignored; odd options are tolerated');
  await page.evaluate(()=>Sfx.mute(true));m=measure(await render(page,[['kill_big',{}]],1));want(m.peak<-90,'mute silences it');await page.evaluate(()=>Sfx.mute(false));
  const cost=await page.evaluate(()=>{const ac=new OfflineAudioContext(2,48000,48000);let t=performance.now();Sfx.init(ac,ac.destination);const init=performance.now()-t;t=performance.now();for(let i=0;i<1000;i++)Sfx.play('gun');return {init,call:(performance.now()-t)/1000};});
  want(cost.init<1500&&cost.call<1,`cost on this machine: init ${cost.init.toFixed(0)} ms, a gun call ${cost.call.toFixed(3)} ms`);
}catch(e){want(false,'thrown: '+e.stack);}
want(!s.errors.length,'no page errors'+(s.errors.length?': '+s.errors.join('; '):''));
await s.close();console.log(bad?'# '+bad+' failed':'# all ok');process.exit(bad?1:0);
