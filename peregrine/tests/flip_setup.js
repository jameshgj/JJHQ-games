const G=window.__game;G.en.length=0;G.es.length=0;G.ev.length=0;G.auto=false;G.firing=true;G.hero.tx=3.5;G.hero.ty=6;window.__dodge=0;window.__tRun=0;
window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
window.__spawn({kind:'flip',x0:-3.5,y:172,hp:999,fire:99,amp:1.2,om:2.2});
