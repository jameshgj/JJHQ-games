// Old and new at the same random places on stairs: where was the old one right and the new one refuses or goes far away?
import {N,O,load,make,clone,empty,lem,draw,DT,rng,any,ground,twig,wet,hardc} from './h.mjs';import {floors} from './places.mjs';
const [name,tries,seed]=[process.argv[2],+process.argv[3]||300,+process.argv[4]||1];
const L=load(name,{build:20,tunnel:20});const rnd=rng(seed*6700417+5);const base=make(N,L);const F=floors(base,{x0:12,x1:L.level.size.w-13});
const H={},ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};const nG=(s)=>{let n=0;const g=s.grid;for(let c=0;c<g.solid.length;c++)if(g.solid[c]&&!g.stair[c])n++;return n;};
function go(R,s,x,y,dir){const c=clone(s);c.lems=[lem(1,x,y,dir)];const b=c.lems[0];const n0=c.counts.tunnel,g0=nG(c),e0=c.ev.steps.length;const ok=R.give(c,b,'tunnel');if(!ok)return {ok,why:c.refusal.code};let k=0,st=null;while(k++<5000&&(b.aim||b.state==='tunnel'||k<2)){R.step(c,1/30);if(!st&&b.state==='tunnel')st=[b.x,b.y];if(!b.alive||b.state==='dead')break;}return {ok,dug:g0-nG(c),back:c.counts.tunnel===n0,st,end:[+b.x.toFixed(1),b.y,b.state],twigs:c.ev.steps.length-e0,c};}
let made=0;
while(made<tries){const [i,j]=F[Math.floor(rnd()*F.length)];const dir=rnd()<0.5?1:-1;const x=i+rnd();const s=empty(N,L,[lem(0,x,j,dir)]);let b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/30);if(s.ev.steps.length<2)continue;
  const two=rnd()<0.35;if(two){ // a second stair: from somewhere near, either way, perhaps across the first
    const fx=x+(rnd()-0.5)*160;let y=null;for(let r=-12;r<=12;r++)if(any(s,Math.floor(fx),j+r)&&!any(s,Math.floor(fx),j+r-1)){y=j+r;break;}if(y!==null&&rnd()<0.6){s.lems=[lem(0,fx,y,rnd()<0.5?1:-1)];b=s.lems[0];if(N.give(s,b,'build')){k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/30);}}
    else{b=s.lems[0];b.dir=rnd()<0.5?dir:-dir;if(N.give(s,b,'build')){k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/30);}}}
  const P=s.ev.steps;
  for(let m=0;m<5&&made<tries;m++){const p=P[Math.floor(rnd()*P.length)];const px=p.i0+rnd()*(p.i1-p.i0+1);let y=null;for(let r=p.j0-12;r<=p.j0+5;r++)if(twig(s,Math.floor(px),r)&&!any(s,Math.floor(px),r-1)){y=r;break;}if(y===null)continue;let room=true;for(let r=1;r<=17;r++)if(ground(s,Math.floor(px),y-r))room=false;if(!room)continue;
    const d2=rnd()<0.75?dir:-dir;made++;
    const a=go(N,s,px,y,d2),o=go(O,s,px,y,d2);const at=[name,'given at',px.toFixed(2)+','+y,'dir',d2,two?'two stairs':'one stair','from',x.toFixed(2)+','+j,dir].join(' ');
    const q=(r)=>!r.ok?'refused '+r.why:r.back?'given back':r.dug<120?'sliver':'full';
    put((two?'two stairs: ':'')+'old '+q(o)+' -> new '+q(a),at);
    const txt=at+' | new '+JSON.stringify({...a,c:0})+' | old '+JSON.stringify({...o,c:0});
    if(q(o)==='full'&&q(a)!=='full')put('OLD RIGHT, NEW NOT',txt);
    if(q(a)==='sliver')put('NEW SLIVER',txt);if(q(a)==='given back')put('NEW GIVEN BACK',txt);
    if(a.twigs>1)put('NEW MORE THAN ONE TWIG',txt);
    if(a.ok&&a.st&&!a.back){let near=false;for(let d=1;d<=24;d++)if(ground(s,Math.floor(px)+d2*d,y-11)){near=!hardc(s,Math.floor(px)+d2*d,y-11);break;}const far=Math.abs(a.st[0]-px);if(near&&far>30)put('A SOFT WALL RIGHT AHEAD, YET IT WALKS '+(far>60?'over 60':'over 30'),txt);if(Math.abs(a.st[1]-y)>45)put('STARTS MORE THAN 45 HIGHER OR LOWER',txt);}
  }}
console.log(name,'seed',seed,'tried',made,JSON.stringify(H));for(const k in ex)if(/^[A-Z]/.test(k)){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,+process.argv[5]||4))console.log('   ',e);}
