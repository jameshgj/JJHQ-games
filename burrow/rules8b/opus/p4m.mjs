// Claim 4 on made levels: rough walls, overhangs, cracks, ice, pools. Same reckoning as p4, plus the band afterwards.
import {N,O,make,clone,empty,lem,draw,DT,rng,any,ground,twig,wet,hardc} from './h.mjs';import {makeLevel} from './mk.mjs';
const [from,to,verb]=[+process.argv[2],+process.argv[3],process.argv[4]];
const H={},ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};const nG=(s)=>{let n=0;const g=s.grid;for(let c=0;c<g.solid.length;c++)if(g.solid[c]&&!g.stair[c])n++;return n;};
function natural(s,id){const c=clone(s);const b=c.lems.find(l=>l.id===id);const d0=b.dir;for(let t=0;t<2500;t++){const q=[b.x,b.y],o=twig(c,Math.floor(b.x),Math.floor(b.y+.5));N.step(c,1/60);if(!b.alive||b.state==='dead')return {how:'dead',x:q[0],y:q[1],on:o};if(b.dir!==d0)return {how:'turn',x:q[0],y:q[1],on:o};if(b.state==='fall')return {how:b.through?'through':'fall',x:q[0],y:q[1],on:o};}return {how:'long',x:b.x,y:b.y,on:false};}
export function look(s,x,y,dir){const W=s.level.size.w,i0=Math.floor(x);let wall=null,chest=null,floor=null,crack=0,soft=null;
  for(let d=1;d<=34;d++){const i=i0+dir*d;if(i<0||i>=W){wall??={d,side:true};chest??={d,side:true};break;}
    if(floor===null){let g=false,t=false;for(let k=0;k<=9;k++){if(ground(s,i,y+k))g=true;if(twig(s,i,y+k))t=true;}if(g)floor=d;else if(!t)crack++;}
    if(!wall){for(let k=1;k<=17;k++)if(ground(s,i,y-k)){wall={d,k,hard:hardc(s,i,y-k)};break;}}
    if(!chest&&ground(s,i,y-11))chest={d,hard:hardc(s,i,y-11)};
    if(!soft){let h=false,g=false;for(let k=1;k<=21;k++){if(hardc(s,i,y-k))h=true;else if(ground(s,i,y-k))g=true;}if(h)soft={d,hard:true};else if(g)soft={d,hard:false};}}
  let depth=0;if(soft&&!soft.hard)for(let d=soft.d;d<=soft.d+40;d++){const i=i0+dir*d;let h=i<2||i>W-3;for(let k=1;k<=21;k++)if(hardc(s,i,y-k))h=true;if(h)break;depth++;}
  return {wall,chest,floor,crack:floor===null?99:crack,soft,depth};}
let stairs=0,tun=0;
for(let seed=from;seed<to;seed++){const L=makeLevel(seed);const rnd=rng(seed*31+7);const base=make(N,L);
  for(let t=0;t<3;t++){const bx=L.X-15-rnd()*125;if(bx<14)continue;let y=null;for(let j=150;j<330;j++)if(any(base,Math.floor(bx),j)&&!any(base,Math.floor(bx),j-1)){let room=true;for(let k=1;k<=17;k++)if(ground(base,Math.floor(bx),j-k))room=false;if(room)y=j;}if(y===null||y>315)continue;
    const s=empty(N,L,[lem(0,bx,y,1)]);const b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/30);if(!s.ev.steps.length)continue;stairs++;
    const P=s.ev.steps;const spots=[[b.x,b.y]];for(let m=0;m<2;m++){const p=P[Math.floor(rnd()*P.length)];const px=p.i0+rnd()*(p.i1-p.i0+1);let yy=null;for(let r=p.j0-12;r<=p.j0+5;r++)if(twig(s,Math.floor(px),r)&&!any(s,Math.floor(px),r-1)){yy=r;break;}if(yy!==null)spots.push([px,yy]);}
    for(const [px,py] of spots){let room=true;for(let r=1;r<=17;r++)if(ground(s,Math.floor(px),py-r))room=false;if(!room)continue;tun++;
      const c=clone(s);c.lems=[lem(1,px,py,1)];const q=c.lems[0];const nat=natural(c,1),lk=look(c,nat.x,Math.floor(nat.y),1);const g0=nG(c),n0=c.counts.tunnel;
      const leads=nat.on&&nat.how!=='dead'&&lk.chest&&!lk.chest.side&&lk.chest.d<=24&&lk.crack<=14&&lk.floor!==null;const can=leads&&!lk.chest.hard&&lk.soft&&!lk.soft.hard&&lk.depth>=8;
      const at='seed '+seed+' build '+bx.toFixed(2)+','+y+' given at '+px.toFixed(2)+','+py+' alone '+nat.how+' '+nat.x.toFixed(1)+','+nat.y+(nat.on?' on stair':' on ground')+' chest '+JSON.stringify(lk.chest)+' floor '+lk.floor+' crack '+lk.crack+' first '+JSON.stringify(lk.soft)+' soft for '+lk.depth+' columns';
      const T0=performance.now();const ok=N.give(c,q,'tunnel');const ms=performance.now()-T0;if(ms>12)put('SLOW over 12 ms',ms.toFixed(1)+' '+at);
      if(!ok){put(can?'REFUSED('+c.refusal.code+') though a soft wall is there':leads?'refused '+c.refusal.code+', hard wall':'refused '+c.refusal.code+', none',at);continue;}
      const aim=q.aim?{...q.aim}:null;let st=null,n=0;while(n++<5000&&(q.aim||q.state==='tunnel'||n<3)){N.step(c,1/60);if(!st&&q.state==='tunnel')st={x:q.x,y:q.y};if(!q.alive||q.state==='dead')break;}
      const dug=g0-nG(c),back=c.counts.tunnel===n0,tw=c.ev.steps.slice(P.length);
      const txt=at+' | aim '+(aim?aim.x.toFixed(1)+','+aim.y:'-')+' started '+(st?st.x.toFixed(1)+','+st.y:'-')+' dug '+dug+' twigs '+JSON.stringify(tw.map(z=>[z.i0,z.i1,z.j0]))+' end '+q.state+'@'+q.x.toFixed(1)+','+q.y+' say '+c.say;
      put(back?'TAKEN, GIVEN BACK'+(tw.length?' and its twig stays':''):dug<120&&lk.depth<8?'spent on a skin of snow before ice ('+(dug<40?'under 40':'40 to 119')+' cells)':dug<40?'SPENT on under 40 cells':dug<120?'SPENT on 40 to 119 cells':can?'tunnelled, as it should':nat.on?'TUNNELLED, though I see no wall':'tunnelled beyond the stair',txt);
      if(tw.length>1)put('MORE THAN ONE TWIG',txt);
      // twig on ground?
      // the band afterwards, from the builder's place
      if(!back&&nat.on){const c2=c;c2.lems=[q];let bad=new Set();for(let f=0;f<2;f++){const e=clone(c2);const w=lem(7,bx,y,1,{v:24*(0.93+0.14*rnd())});e.lems=[w];const t0=e.time;let was='walk',ins=null,cross=false;const dt=[1/60,1/30,1/10][f%3];let lastx=[];
        while(e.time<t0+60&&w.alive&&w.state!=='dead'){N.step(e,dt);if(w.state==='fall'&&was!=='fall'&&w.dir===1&&!cross&&!(w.through&&dug<120)){for(const z of tw)if(w.x>=z.i0-2&&w.x<=z.i1+2&&Math.abs(w.y-z.j0)<14)bad.add('FALLS AT THE '+(w.through?'TWIG(through) ':'TWIG ')+w.x.toFixed(1)+','+w.y);if(!bad.size&&w.x<(st?st.x:0)+30&&w.x>=P[0].i0&&Math.abs(w.y-(st?st.y:0))<20)bad.add('FALLS NEAR THE STAIR\'S END '+w.x.toFixed(1)+','+w.y.toFixed(1)+(w.through?' through':''));}
          if(st&&w.x>st.x+18)cross=true;was=w.state;if(ground(e,Math.floor(w.x),Math.floor(w.y-2))&&ground(e,Math.floor(w.x),Math.floor(w.y-11))){ins??=e.time;if(e.time-ins>0.6)bad.add('INSIDE GROUND '+w.x.toFixed(1)+','+w.y);}else ins=null;if(e.time>t0+40)lastx.push(w.x);}
        if(lastx.length>50&&w.state==='walk'&&Math.max(...lastx)-Math.min(...lastx)<14)bad.add('STUCK IN '+(Math.max(...lastx)-Math.min(...lastx)).toFixed(0)+' UNITS at '+w.x.toFixed(0)+','+w.y);
        if(!cross&&dug>400&&w.alive&&w.state!=='dead'&&![...bad].length)put('the band does not get into the tunnel',txt);}
        for(const e of bad)put(e.split(' ').slice(0,3).join(' '),txt+' || '+e);}
    }}}
console.log('made levels',from,to,'stairs',stairs,'tunnels',tun,JSON.stringify(H,null,1));
for(const k in ex)if(/^[A-Z]|does not get/.test(k)){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,+verb||5))console.log('   ',e);}
