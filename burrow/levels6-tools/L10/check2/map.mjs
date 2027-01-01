// 4: a lone lemming set down at every half unit of every floor, both ways, and given one Dig: refused / through (where it lands, drop) / WASTED (stops on ice, Dig spent).
import {R,F,fresh,isS} from './lib2.mjs';
const floors=[[300,56,235],[300,276,461],[440,316,461],[440,100,285],[574,100,285]];
for(const [y0,xa,xb] of floors)for(const d of [1,-1]){let p='',o=[],x0;for(let x=xa;x<=xb;x+=.5){const s=fresh();s.nextSpawn=1e9;s.lems.push({id:0,x,y:y0,dir:d,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,through:false,alive:true,lane:0,v:24,aim:null});
  const l=s.lems[0];let y=y0+12;while(y>y0-22&&isS(s,x,y-.5))y--;while(!isS(s,x,y+.5))y++;l.y=y;let k;const c0=s.counts.dig;
  if(!R.give(s,l,'dig'))k='refused-'+s.refusal.code;else{let t=0;while(t<40&&(l.state!=='walk'||l.aim)&&l.alive){R.step(s,F);t+=F;}const dr=s.falls.at(-1);k=!l.alive||s.lost?'DEAD':s.counts.dig===c0?'given back':l.y<y0+50?'WASTED':'through to '+(l.y>650?'door floor':Math.round(l.y/10)*10);}
  if(k!==p){o.push('x'+x+' '+k);p=k;}}console.log('floor',y0,d>0?'right':'left',o.join(' | '));}
