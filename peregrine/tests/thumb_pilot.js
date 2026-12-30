// A person flying the whole level, for tests and film.  __pilot(seed) makes one; call its step() before every 1/60 s of game time.
// It sees the game a fifth of a second late, decides like a player (round rock, on edge through the gaps, a hard break when warned, the aiming ring laid on whatever is in front),
// opt.casual makes the other one: a third of a second late, pointing up to 8 degrees off where it means to (a new error about once a second), and never on edge, so it goes round or over the gaps.  opt.noaim: never turns toward a scout.
// It flies low, at cruising height (opt.high: at 19 m, as until 29 December), and climbs only for what it aims at and for the gaps.
// and its hand lags, overshoots, trembles by a pixel or two and reports whole pixels, as real pointer events.  It never touches the ship's own numbers.
// opt.bend (on by itself in the deep canyon): it sees that the canyon turns and plans along the bend, not along a straight line (needed where the floor is six wingspans across), leaves alone what is still high over the walls, and does not chase a scout into a wall.  opt.alt: metres above the floor it likes to fly (19 when left out).
window.__pilot=(seed,opt)=>{ opt=Object.assign({bend:__terrain.DEEP&&__terrain.DEEP.on?1:0},opt);const G=__game,h=G.hero,T=__terrain,F=__foes,cv=document.getElementById('gl');let a=seed|0;
  const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},ph=[0,1,2,3,4].map(()=>rnd()*6.28),skill=.85+.3*rnd();
  const M={x:200,y:560,vx:0,vy:0,t:0,down:0,edge:0},seen=[],g0=.16*390/cv.clientWidth;let g=g0;const late=opt.casual?21:13,miss=opt.miss==null?(opt.casual?8:0):opt.miss;let ea=0,eb=0,nextErr=0;let home=0,side=0,warnAt=null,nextHome=0,plan=0,lane=0,over=0;
  const send=(type,id,x,y)=>{const p=G.paused;G.paused=false;cv.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:Math.round(x),clientY:Math.round(y),bubbles:true,cancelable:true}));G.paused=p;};
  const base=()=>h.z-h.a,rise=(x,s,l)=>{let m=-99;for(let d=0;d<=(l||130);d+=10)for(const o of [-6,0,6]){const f=T.relief(x+o,s+d);if(f>m)m=f;}return m;},turn=(s,to)=>opt.bend?T.canyonAt(to).c-T.canyonAt(s).c:0,blocked=(x,z,s0,s1)=>{const m=opt.bend?s0+49:0;for(let s=s0;s<=s1;s+=7){const b=turn(m,s);for(const o of [-11,-5.5,0,5.5,11])if(T.trkH(x+b+o,s)>1.5&&T.floorH(x+b+o,s)>z-3.5)return true;}return false;};
  return {M,step(){ M.t+=1/60;const s=T.TS(),y=h.yaw*.01745,p=h.pitch*.01745;
    seen.push({x:h.x,z:h.z,fx:Math.tan(y),fz:Math.tan(p)/Math.cos(y),s,warn:G.fo.some(e=>e.warn),foes:G.fo.map(e=>({e,x:e.x,s:e.s,z:e.z}))});if(seen.length>late)seen.shift();const v=seen[0],r=opt.rest;                                 // v: what it saw 0.2 s ago
    if(miss&&M.t>nextErr){nextErr=M.t+.8+.7*rnd();const q=rnd()*6.2832,m=miss*Math.sqrt(rnd());ea=Math.tan(m*Math.cos(q)*.01745);eb=Math.tan(m*Math.sin(q)*.01745);}
    if(!M.down){send('pointerdown',5,M.x,M.y);M.down=1;}
    if(M.t>nextHome){nextHome=M.t+1.2+1.8*rnd();home=(rnd()*2-1)*(opt.bend?Math.min(13,T.canyonAt(s+60).w-15):13);}
    let wx=T.canyonAt(s+45).c+home,wz=opt.alt?Math.max(base()+opt.alt+.8*Math.sin(M.t*.6+ph[0]),rise(h.x,s,70)+opt.alt-.5):opt.high?Math.max(base()+19+5*Math.sin(M.t*.6+ph[0]),rise(h.x,s)+13):base()+5.5+1.2*Math.sin(M.t*.6+ph[0]),k=5,edge=0;const gate=!opt.casual&&T.GATES.find(q=>s>q.s-270&&s<q.s+q.len/2+8);
    // what is in front: the nearest scout it can see
    let tg=null;for(const f of v.foes){ const d=f.s-v.s;if(d<28||d>(opt.far||215)||f.e.hp<=0||Math.abs(f.x-v.x)>.45*d+12||opt.bend&&f.z-v.z>.3*d+10)continue;if(!tg||d<tg.s-v.s)tg=f; }
    if(gate){ if(!opt.bend||s>gate.s-170)wx=gate.x;k=6;wz=M.edge?h.z:base()+20;if(s>gate.s-gate.len/2-68)edge=gate.side; }
    else if(v.warn&&!opt.steady){ if(warnAt===null){warnAt=M.t;const c=T.canyonAt(s+50),j=opt.bend?22:32,L=blocked(h.x-j,h.z,s,s+130),R=blocked(h.x+j,h.z,s,s+130);side=L!==R?(L?1:-1):h.x>c.c?-1:1;}wx=h.x+side*24;if(opt.bend){const c=T.canyonAt(s+45),m=c.w-11;wx=Math.max(c.c-m,Math.min(c.c+m,wx));}k=9;wz=h.z; }
    else { warnAt=null;const AM=window.__aim&&__aim.on()?__aim:null;if(tg&&!opt.noaim&&AM){                                                         // round 5: put the aim mark on it.  The mark moves 1/k times as far as the ship, so this says where the ship must go for the mark to cover the scout
        const d=tg.s-v.s,f=AM.AT.far/d,K=1/AM.AT.k,c=T.canyonAt(s).c,L=AM.T().x-(h.tx-c)*K,den=K-1+f;k=opt.k||(opt.casual?6:9);wx=((tg.x+ea*d)*f-L+c*K)/den;wz=base()+((tg.z+eb*d-base())*f-5+5*K)/den;wz=Math.max(wz,base()+4);const q=T.canyonAt(s+45),m=q.w-11;wx=Math.max(q.c-m,Math.min(q.c+m,wx)); }
      else if(tg&&!opt.noaim){ const d=tg.s-v.s,nw=opt.nw==null?.2:opt.nw,ex=tg.x-(v.x+v.fx*d*nw)+ea*d,ez=tg.z-(v.z+v.fz*d*nw)+eb*d;k=opt.k||2*skill;wx=opt.rel?h.tx+ex:h.x+ex;wz=h.z+ez;wz=Math.max(wz,opt.high?rise(h.x,s)+10:base()+4);if(opt.bend){const c=T.canyonAt(s+45),m=c.w-11;wx=Math.max(c.c-m,Math.min(c.c+m,wx));} } }
    // rock ahead: the nearest clear way to where it wants to go (it looks 170 m ahead)
    if(!gate&&--plan<=0){ plan=6;lane=0;if(opt.high||opt.alt){const z=Math.min(h.z,wz);if(blocked(wx,z,s-4,s+170)){ let best=null;for(let o=2;o<80&&best===null;o+=3)for(const sg of [1,-1])if(best===null&&Math.abs(wx+sg*o)<148&&!blocked(wx+sg*o,z,s-4,s+170))best=sg*o;lane=best===null?T.canyonAt(s+(opt.bend?45:90)).c-wx:best; }}
      else { let bc=1e9;over=0;for(const up of [0,6,12,20,30])for(let o=0;o<72;o+=4)for(const sg of o?[1,-1]:[1]){ const X=wx+sg*o,c=o*.5+Math.abs(X-h.x)*.25+up*1.2;if(c>=bc||Math.abs(X)>148||blocked(X,wz+up,s-4,s+150))continue;      // low down there is not always a way round: it weighs going round against going over, and does not cut across rock close by
          const near=Math.abs(X-h.x)>12&&blocked((X+h.x)/2,Math.max(h.z,wz+up),s,s+45);if(near&&c+25>=bc)continue;bc=c+(near?25:0);lane=sg*o;over=up; } } }
    if(!gate&&!opt.high&&!opt.alt)wz+=over;
    if(!gate)wx+=lane;if(lane)k=Math.max(k,6);
    if(edge!==M.edge){ if(M.edge)send('pointerup',6,0,0);if(edge)send('pointerdown',6,cv.clientWidth*(edge<0?.15:.85),700);M.edge=edge; }
    const A5=window.__aim&&__aim.on()?__aim.gain():null,alt=wz-(h.z-h.a),q=1-Math.exp(-1/60/.07),mx=opt.high||k===9?750:480,c=u=>Math.max(-mx,Math.min(mx,u)),sp=Math.max(0,Math.min(1,(Math.hypot(M.vx,M.vy)*390/cv.clientWidth-260)/540));if(!opt.high)g=g0*(1+.69*sp*sp*(3-2*sp));      // it has learnt that a fast drag reaches further
    if(A5){M.vx+=(c((wx-h.tx)/A5[0]*k)-M.vx)*q;M.vy+=(c(-(alt-h.ta)/A5[1]*k)-M.vy)*q;}else{
    M.vx+=(c((wx-h.tx)/g*k)-M.vx)*q;M.vy+=(c(-(alt-h.ta)/(g*.9)*k)-M.vy)*q;}M.x+=M.vx/60;M.y+=M.vy/60;
    const tr=(j)=>(.75+.45*Math.sin(M.t*1.3+ph[j]))*(.8*Math.sin(6.283*8.7*M.t+ph[j+1])+.6*Math.sin(6.283*11.3*M.t+ph[j+2]));send('pointermove',5,M.x+tr(1),M.y+tr(2)); } }; };
