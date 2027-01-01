// Three thumbs for the battles (../game/TOPDOWN.md, TB13), run inside the page.  __thumb(kind, seed) gives a function to call once before every step of the game.
// They see only what __topSee() shows of the picture, and they move the ship as a finger does: by so many px at a time, at no more than a top speed.
//   still    never moves.
//   casual   sees everything 0.33 s late; aims up to 5 m to one side of where it means to (a new error every 0.8 s); moves at most 300 px/s (on a 390 picture);
//            goes after the nearest craft ahead, without leading it; shoots at a rock ahead and steps round it at the last; fetches a capsule when nothing presses;
//            DODGES, but only the 7 in 10 bolts, craft and marks that it notices, and only when they are under 0.8 s away.
//   skilled  sees 0.15 s late; aims within 1.2 m; moves at most 700 px/s; leads a moving craft; takes the flight with guns first; DODGES every bolt and craft 1.2 s ahead, and keeps out of a marked lane; fetches a capsule when it is near.
window.__thumb=(kind,seed)=>{
  const K={casual:{late:.33,err:5,speed:300,notice:.7,warn:.8,lead:0,every:.8},skilled:{late:.15,err:1.2,speed:700,notice:1,warn:1.2,lead:1,every:.5}}[kind];
  if(!K)return ()=>{};
  let a=(seed*2654435761)>>>0;const rnd=()=>{a=Math.imul(a^a>>>15,a|1)+0x6D2B79F5|0;let t=Math.imul(a^a>>>7,61|a);return((t^t>>>14)>>>0)/4294967296;};
  const hist=[],seen=new Map(),noticed=k=>{if(!seen.has(k))seen.set(k,rnd()<K.notice);return seen.get(k);};
  let t=0,err=0,next=0,held=null,bn=0;const tag=new WeakMap();
  return dt=>{ t+=dt;const now=__topSee();if(now.over)return;hist.push([t,now]);while(hist.length>1&&hist[1][0]<=t-K.late)hist.shift();const v=hist[0][1],me=now.ship,late=t-hist[0][0];
    if(t>=next){next=t+K.every*(.7+.6*rnd());err=(rnd()*2-1)*K.err;}
    const half=Math.max(12,v.room-12),mid=v.mid;
    // what to shoot: the craft ahead that is nearest to us, and not far to the side; the one already chosen is kept while it is there
    const ahead=v.foes.filter(f=>f.y>me.y+22&&f.h<20&&Math.abs(f.u-mid)<v.room+8);
    const cost=f=>f.y-me.y+Math.abs(f.u-me.u)*2.5-(K.lead&&f.role!=='drone'?90:0)-(f.id===held?50:0);
    let f=ahead.sort((p,q)=>cost(p)-cost(q))[0];held=f?f.id:null;
    let tu=mid,ty=0;
    if(f){ const fly=(f.y-me.y)/420;tu=f.u+K.lead*f.vu*(late+fly); }
    const rk=v.rock;
    if(rk&&rk.y-me.y<520&&(!f||f.y>rk.y))tu=rk.u;
    // a capsule, if nothing presses
    const cap=v.caps.filter(c=>c.y<me.y+(K.lead?70:190)&&c.y>me.y-30).sort((p,q)=>p.y-q.y)[0],near=v.foes.some(q=>q.y-me.y<120&&q.y>me.y-10);
    if(cap&&!near){tu=cap.u;ty=Math.max(-10,Math.min(60,cap.y-30));}
    tu+=err;
    if(rk&&rk.y-me.y<170&&rk.y>me.y-20&&Math.abs(tu-rk.u)<rk.half+9)tu=rk.u+(me.u<rk.u?-1:1)*(rk.half+11);
    // dodging: what will cross the ship's row near where the ship is (or is going), soon
    const danger=[];
    // (a bolt is a danger within half the ship's span, its own width and a little drift: 10 m; a thing about to arrive is not stepped across)
    for(const b of v.bolts){ if(b.vy>=0)continue;const T=(b.y-me.y)/-b.vy-late;if(T<-.05||T>K.warn)continue;if(!noticed('b'+Math.round(b.vu*100)+':'+Math.round(b.vy*10)))continue;danger.push([b.u+b.vu*(T+late),10,T]); }
    // and what comes from behind: the mark on the bottom edge shows its lane, and then the craft itself, until it is well past
    for(const m of v.marks)if(m.edge==='bottom'&&noticed('m'+Math.round(m.u)))danger.push([m.u,10,.5]);
    for(const q of v.foes){ if(q.h<=14&&q.vy>0&&q.y<me.y+25&&q.y>me.y-90&&noticed('f'+q.id))danger.push([q.u,q.half*.6+7,.3]); }
    for(const q of v.foes){ if(q.h>14&&!q.ram||q.vy>=0)continue;const T=(q.y-me.y)/-q.vy-late;if(T<-.1||T>K.warn)continue;if(!noticed('f'+q.id))continue;danger.push([q.u+q.vu*(T+late),q.half*.6+7,T]); }
    if(danger.some(d=>Math.abs(tu-d[0])<d[1]+1||Math.abs(me.u-d[0])<d[1]+1||(me.u-d[0])*(tu-d[0])<0&&d[2]<.6)){
      let best=null,bv=1e9;for(let x=mid-half;x<=mid+half;x+=1.5){ let c=Math.abs(x-tu)*.4+Math.abs(x-me.u)*.6;
        // (a standing rock that is nearly here is no way out of a bolt's way: not into it, and not across its face)
        if(rk&&rk.y-me.y<170&&rk.y>me.y-20&&(Math.abs(x-rk.u)<rk.half+7||(me.u-rk.u)*(x-rk.u)<0))c+=1e4;for(const d of danger){const o=d[1]+2-Math.abs(x-d[0]);if(o>0)c+=40+o*8;if((me.u-d[0])*(x-d[0])<0&&(Math.abs(me.u-d[0])>=d[1]?d[2]<.6:d[2]<.35&&Math.abs(me.u-d[0])>2))c+=60;}if(c<bv){bv=c;best=x;} }
      tu=best; }
    tu=Math.max(mid-half,Math.min(mid+half,tu));
    const step=K.speed*now.W/390*dt,k=1-Math.exp(-dt/.09);let dx=(tu-me.u)*now.ppm.x*k,dy=-(ty-me.y)*now.ppm.y*k;const d=Math.hypot(dx,dy);if(d>step){dx*=step/d;dy*=step/d;}
    __game.hero.pxX+=dx;__game.hero.pxY+=dy; }; };
