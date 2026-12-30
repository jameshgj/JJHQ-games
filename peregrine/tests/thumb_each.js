// A person's thumb flying a list of places: window.__way = [[metres along, metres right of the canyon's middle, height], ...], window.__edge = [[from, to, side], ...], window.__rest = [[from, to], ...] (thumb held still).
// It lags, it trembles by a pixel or two, it reports whole pixels, and it reaches the game as real pointer events.  Filmed at 30 frames a second it moves twice a frame.
const G=__game,h=G.hero,T=__terrain,s=T.TS(),cv=document.getElementById('gl'),M=window.__th||(window.__th={x:200,y:560,vx:0,vy:0,t:0,down:0});
const W=__way;let i=0;while(i<W.length-2&&s>W[i+1][0])i++;const a=W[i],b=W[i+1],u=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0]))),e=u*u*(3-2*u),still=(window.__rest||[]).some(r=>s>r[0]&&s<r[1]);
const wx=T.canyonAt(s+20).c+a[1]+(b[1]-a[1])*e,wa=a[2]+(b[2]-a[2])*e,g=.16*390/innerWidth*(innerWidth/cv.clientWidth);
const send=(type,x,y)=>{const p=G.paused;G.paused=false;cv.dispatchEvent(new PointerEvent(type,{pointerId:5,pointerType:'touch',clientX:Math.round(x),clientY:Math.round(y),bubbles:true,cancelable:true}));G.paused=p;};
if(!M.down){send('pointerdown',M.x,M.y);M.down=1;}
for(let k=0;k<2;k++){ M.t+=1/60;const dx=still?0:(wx-h.tx)/g*7,dy=still?0:-(wa-h.ta)/(g*.9)*7,q=1-Math.exp(-1/60/.07),c=v=>Math.max(-700,Math.min(700,v));M.vx+=(c(dx)-M.vx)*q;M.vy+=(c(dy)-M.vy)*q;M.x+=M.vx/60;M.y+=M.vy/60;
  const tr=p=>.8*Math.sin(6.283*8.7*M.t+p)+.6*Math.sin(6.283*11.3*M.t+2*p);send('pointermove',M.x+tr(1),M.y+tr(2.3)); }
G.edge=0;for(const r of window.__edge||[])if(s>r[0]&&s<r[1])G.edge=r[2];
return Math.round(s)%36<3?[Math.round(s),+(h.x-T.canyonAt(s).c).toFixed(1),+h.a.toFixed(1),+(h.gap||0).toFixed(1),Math.round(h.roll),+(h.hit||0).toFixed(1),Object.values(G.parts).join(''),h.alive]:undefined;
