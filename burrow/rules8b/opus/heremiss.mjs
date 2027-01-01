// The line at the border: a lemming on a stair close to the side's wall with somebody in the way (or its stair leading nowhere else). Refused: with which words, now? And what did the Tunnel do before?
import {N,O,load,make,clone,empty,lem,any,ground,twig} from './h.mjs';
for(const [name,y0,lip] of [['long-way-round',360,54],['home-before-dark',300,54]]){const L=load(name,{build:9,tunnel:9,guard:9});const H={};const put=(k)=>{H[k]=(H[k]||0)+1;};let ex='';
  for(let X=lip+0.3;X<=120;X+=1.1){const s=empty(N,L,[lem(0,X,y0,-1)]);const b=s.lems[0];for(let r=-9;r<=9;r++)if(any(s,Math.floor(X),y0+r)&&!any(s,Math.floor(X),y0+r-1)){b.y=y0+r;break;}if(!N.give(s,b,'build'))continue;let k=0;while(b.state==='build'&&k++<1500)N.step(s,1/20);
    if(!twig(s,Math.floor(b.x),b.y))continue;if(!N.give(s,b,'guard'))continue;                // the builder stands guard at the top
    for(let d=1;d<=40;d+=1.5){const px=b.x+d;let y=null;for(let r=b.y-2;r<=b.y+20;r++)if(twig(s,Math.floor(px),r)&&!any(s,Math.floor(px),r-1)){y=r;break;}if(y===null)continue;const r=[];for(const R of [N,O]){const c=clone(s);const q=lem(1,px,y,-1);c.lems.push(q);const ok=R.give(c,q,'tunnel');r.push(ok?'taken':c.refusal.text);}put('before: '+r[1]+' | now: '+r[0]);if(r[1]==='taken'&&!ex)ex=X.toFixed(1)+' guard '+b.x.toFixed(1)+','+b.y+' tapped '+px.toFixed(1)+','+y;}}
  console.log(name,JSON.stringify(H,null,1),ex);}
