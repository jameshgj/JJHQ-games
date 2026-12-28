// Peregrine HUD for mock-ups, drawn on a 2D canvas over the frame (the game will use DOM).
// Thin white instrument lines, small caps, real numbers the kids can learn from.
window.__hud=function(x,W,H,h,api){
  const k=W/390,F=h.font||'Inter';
  const font=(w,s)=>`${w} ${Math.round(s*k)}px ${F}, system-ui, sans-serif`;
  x.textBaseline='alphabetic';
  const ink=(a)=>`rgba(255,255,255,${a})`;
  const sh=()=>{x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=6*k;x.shadowOffsetY=1*k;};
  sh();
  // --- top: score, place, pause ---
  const top=(h.safeTop==null?54:h.safeTop)*k;
  x.fillStyle=ink(.62);x.font=font(600,9.5);x.textAlign='left';
  x.letterSpacing=(1.6*k)+'px';x.fillText('SCORE',18*k,top);
  x.fillStyle=ink(.96);x.font=font(600,21);x.letterSpacing=(0.5*k)+'px';
  x.fillText(String(h.score||0).replace(/\B(?=(\d{3})+(?!\d))/g,','),18*k,top+24*k);
  // pause
  const bx=W-34*k,by=top+6*k;x.strokeStyle=ink(.8);x.lineWidth=1.4*k;x.beginPath();x.arc(bx,by,15*k,0,7);x.stroke();
  x.fillStyle=ink(.92);x.fillRect(bx-5*k,by-6*k,3.2*k,12*k);x.fillRect(bx+1.8*k,by-6*k,3.2*k,12*k);
  // --- field note: a real fact pinned to a real thing in the scene ---
  (h.notes||[]).forEach(n=>{ const p=n.dir?api.dir(n.dir[0],n.dir[1]):api.project(n.pos);
    const ox=(n.dx||34)*k,oy=(n.dy||22)*k;x.strokeStyle=ink(.7);x.lineWidth=1*k;
    x.beginPath();x.arc(p[0],p[1],(n.r||16)*k,0,7);x.stroke();
    const a=Math.atan2(oy,ox),r=(n.r||16)*k;x.beginPath();x.moveTo(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r);x.lineTo(p[0]+ox,p[1]+oy);x.lineTo(p[0]+ox+(ox>0?1:-1)*10*k,p[1]+oy);x.stroke();
    x.textAlign=ox>0?'left':'right';const tx=p[0]+ox+(ox>0?1:-1)*14*k;
    x.fillStyle=ink(.95);x.font=font(600,10.5);x.letterSpacing=(1.8*k)+'px';x.fillText(n.title.toUpperCase(),tx,p[1]+oy+3.5*k);
    x.fillStyle=ink(.66);x.font=font(500,9.5);x.letterSpacing=(0.6*k)+'px';x.fillText(n.text,tx,p[1]+oy+17*k); });
  // --- bottom: hull, flight data ---
  const bot=H-(h.safeBottom==null?34:h.safeBottom)*k;
  x.textAlign='left';x.fillStyle=ink(.62);x.font=font(600,9.5);x.letterSpacing=(1.6*k)+'px';x.fillText('HULL',18*k,bot-16*k);
  const n=h.hullMax||6;for(let i=0;i<n;i++){ const on=i<(h.hull==null?n:h.hull);x.fillStyle=on?ink(.94):ink(.22);
    x.beginPath();const sx=18*k+i*17*k;x.roundRect(sx,bot-10*k,13*k,6*k,1.5*k);x.fill(); }
  x.textAlign='right';
  const rows=h.data||[];rows.forEach((r,i)=>{ const yy=bot-4*k-(rows.length-1-i)*16*k;
    x.fillStyle=ink(.6);x.font=font(600,9.5);x.letterSpacing=(1.6*k)+'px';x.fillText(r[0],W-18*k-58*k,yy);
    x.fillStyle=ink(.95);x.font=font(600,13);x.letterSpacing=(0.4*k)+'px';x.fillText(r[1],W-18*k,yy); });
  // place and progress along the level, bottom centre
  x.textAlign='center';x.fillStyle=ink(.92);x.font=font(600,10);x.letterSpacing=(2.2*k)+'px';
  x.fillText((h.place||'').toUpperCase(),W/2,bot-16*k);
  const pw=86*k,px=W/2-pw/2,py=bot-7*k;x.strokeStyle=ink(.32);x.lineWidth=1*k;x.beginPath();x.moveTo(px,py);x.lineTo(px+pw,py);x.stroke();
  x.strokeStyle=ink(.95);x.lineWidth=2*k;x.beginPath();x.moveTo(px,py);x.lineTo(px+pw*(h.progress||0),py);x.stroke();
  x.shadowColor='transparent';
};
