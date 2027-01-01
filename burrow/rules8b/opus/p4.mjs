// Claim 4. Random Tunnels on stairs. What is right is reckoned from the grid and from where the game itself walks the lemming with no job.
import {N,O,load,make,clone,empty,lem,draw,DT,rng,any,ground,twig,wet,hardc,hash} from './h.mjs';import {floors} from './places.mjs';
const [name,tries,seed,verb]=[process.argv[2],+process.argv[3]||300,+process.argv[4]||1,process.argv[5]];
const L=load(name,{build:20,tunnel:20});const rnd=rng(seed*104729+5);const base=make(N,L);const F=floors(base,{x0:12,x1:L.level.size.w-13});
const W=L.level.size.w;
const H={};const ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};
const gcells=(s)=>{let n=0;const g=s.grid;for(let c=0;c<g.solid.length;c++)if(g.solid[c]&&!g.stair[c])n++;return n;};
const tcells=(s)=>{let n=0;const g=s.grid;for(let c=0;c<g.solid.length;c++)if(g.stair[c])n++;return n;};
// walk the lemming with no job: where does it stop being a plain walker on the stair it is on (or is led on to)?
function natural(s,id){const c=clone(s);const b=c.lems.find(l=>l.id===id);const d0=b.dir;let p=[b.x,b.y],onSt=twig(c,Math.floor(b.x),Math.floor(b.y+.5)),path=[];
  for(let t=0;t<3000;t++){const q=[b.x,b.y],o=twig(c,Math.floor(b.x),Math.floor(b.y+.5));
    for(let h=0;h<1;h++)N.step(c,1/60);
    if(!b.alive||b.state==='dead')return {how:'dead',x:q[0],y:q[1],on:o};
    if(b.state==='exit')return {how:'home',x:q[0],y:q[1],on:o};
    if(b.dir!==d0)return {how:'turn',x:q[0],y:q[1],on:o};
    if(b.state==='fall')return {how:b.through?'through':'fall',x:q[0],y:q[1],on:o};
  }
  return {how:'long',x:b.x,y:b.y,on:false};}
// my own look ahead from (x,y): first ground at body height (y-1..y-17) within 30 columns beyond, whether soft, and the crack at the feet
export function look(s,x,y,dir){const i0=Math.floor(x);let wall=null,chest=null,floor=null,crack=0,soft=null;
  for(let d=1;d<=34;d++){const i=i0+dir*d;if(i<0||i>=W){wall??={d,side:true};chest??={d,side:true};break;}
    if(floor===null){let g=false,t=false;for(let k=0;k<=9;k++){if(ground(s,i,y+k))g=true;if(twig(s,i,y+k))t=true;}if(g)floor=d;else if(!t)crack++;}
    if(!wall){for(let k=1;k<=17;k++)if(ground(s,i,y-k)){wall={d,k,hard:hardc(s,i,y-k)};break;}}
    if(!chest&&ground(s,i,y-11))chest={d,hard:hardc(s,i,y-11)};
    if(!soft){let h=false,g=false;for(let k=1;k<=21;k++){if(hardc(s,i,y-k))h=true;else if(ground(s,i,y-k))g=true;}if(h)soft={d,hard:true};else if(g)soft={d,hard:false};}
  }
  return {wall,chest,floor,crack:floor===null?99:crack,soft};}
let made=0,stairs=0;
while(made<tries){
  const [i,j]=F[Math.floor(rnd()*F.length)];const dir=rnd()<0.5?1:-1;const x=i+rnd();
  const s=empty(N,L,[lem(0,x,j,dir)]);const b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/30);
  if(s.ev.steps.length<2)continue;stairs++;
  const P=s.ev.steps;
  for(let m=0;m<4&&made<tries;m++){ // four random places on this stair, or up to 20 before its foot
    const before=rnd()<0.15;let q,y,px;
    if(before){px=x-dir*rnd()*20;y=null;for(let r=-9;r<=9&&y===null;r++)if(any(s,Math.floor(px),j+r)&&!any(s,Math.floor(px),j+r-1))y=j+r;if(y===null)continue;}
    else{const p=P[Math.floor(rnd()*P.length)];px=p.i0+rnd()*(p.i1-p.i0+1);y=null;for(let r=p.j0-12;r<=p.j0+5;r++)if(twig(s,Math.floor(px),r)&&!any(s,Math.floor(px),r-1)){y=r;break;}if(y===null)continue;}
    // room for a body?
    let room=true;for(let r=1;r<=17;r++)if(ground(s,Math.floor(px),y-r))room=false;if(!room)continue;
    made++;
    const c=clone(s);c.lems=[lem(1,px,y,dir)];const t=c.lems[0];
    const nat=natural(c,1),lk=look(c,nat.x,Math.floor(nat.y),dir);const g0=gcells(c),t0=tcells(c),n0=c.counts.tunnel;
    const T0=performance.now();const ok=N.give(c,t,'tunnel');const ms=performance.now()-T0;
    const gnd=!nat.on&&nat.how==='turn';const leads=nat.on&&nat.how!=='home'&&nat.how!=='dead'&&lk.chest&&!lk.chest.side&&lk.chest.d<=24&&lk.crack<=14&&lk.floor!==null;
    const canCut=leads&&!lk.chest.hard&&lk.soft&&!lk.soft.hard;const skin=canCut&&(()=>{let n=0;const i0=Math.floor(nat.x);for(let d=lk.soft.d;d<lk.soft.d+12;d++){for(let k=1;k<=21;k++)if(hardc(c,i0+dir*d,Math.floor(nat.y)-k))return n;n++;}return 99;})();
    const here=[name,'stair from',x.toFixed(2)+','+j,'dir',dir,'pieces',P.length,'| given at',px.toFixed(2)+','+y,before?'(before the stair)':'','| alone it would',nat.how,'at',nat.x.toFixed(1)+','+nat.y,nat.on?'on stair':'on ground','chest',JSON.stringify(lk.chest),'floor',lk.floor,'crack',lk.crack,'first',JSON.stringify(lk.soft)].join(' ');
    if(ms>20)put('SLOW',ms.toFixed(1)+' ms '+here);
    if(!ok){const code=c.refusal.code;
      if(canCut)put('REFUSED('+code+') though a soft wall is there',here);else if(gnd&&lk.chest&&!lk.chest.hard&&!lk.chest.side&&lk.chest.d<=8&&lk.soft&&!lk.soft.hard)put('REFUSED('+code+') though on from the stair it meets a soft wall',here);else if(leads)put('refused '+code+', hard wall',here);else if(nat.on&&nat.how!=='dead'&&lk.chest&&!lk.chest.side&&lk.chest.d<=24&&!lk.chest.hard)put('Refused '+code+': soft wall within 24 at chest height, but '+(lk.floor===null?'no floor within 34':'the crack is '+(lk.crack<=20?'15 to 20':'over 20')),here);else put('refused '+code+', no wall the stair leads to',here);continue;}
    // follow it
    const aim=t.aim?{x:t.aim.x,y:t.aim.y}:null;let st=null,n=0;
    while(n++<4000&&(t.aim||t.state==='tunnel'||n<3)){const was=t.state;N.step(c,1/60);if(st===null&&t.state==='tunnel')st={x:t.x,y:t.y};if(!t.alive||t.state==='dead')break;}
    const dug=g0-gcells(c),back=c.counts.tunnel===n0;const tw=c.ev.steps.length-P.length;
    const cls=back?'taken, given back':dug<120?'SPENT, only '+(dug<40?'<40':'<120')+' cells'+(skin<12?' (skin '+skin+' before ice)':''):canCut?'tunnelled, as it should':gnd?'tunnelled at a wall on the ground beyond':'TUNNELLED, though I see no wall';
    put(cls,here+' | aim '+JSON.stringify(aim)+' started '+JSON.stringify(st)+' dug '+dug+' twigs '+tw+' stair cells '+t0+'->'+tcells(c)+' end '+t.state+'@'+t.x.toFixed(1)+','+t.y+' say '+c.say);
    if(!back&&st&&nat.on&&(Math.abs(st.x-nat.x)>3||Math.abs(st.y-nat.y)>1))put('started elsewhere than where walking ends',here+' started '+JSON.stringify(st)+' dug '+dug);
  }
}
console.log(name,'seed',seed,'stairs',stairs,'tunnels tried',made,JSON.stringify(H,null,1));
for(const k in ex)if(/^[A-Z]|started|given back/.test(k)||verb==='all'){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,+process.argv[6]||5))console.log('   ',e);}
