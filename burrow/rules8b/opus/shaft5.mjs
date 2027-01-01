// First Snow's deadly second shaft (x 101 to 146): a stair left over it from the second gallery and a Tunnel at its top. Does a band of five then turn round in the pocket instead of falling? Rules now, before my report, this morning.
import {N,load,make,empty,lem,any,ground} from './h.mjs';
const S=[['now',N],['before',await import('/home/claude/work/out/rules8/game_after/engine/rules.js')],['this morning',await import('/home/claude/work/out/rules8/game_before2/engine/rules.js')]];
const L=load('level1',{build:2,tunnel:1});
for(const [tag,R] of S){const H={};for(let X=147;X<=235;X+=1){const s=empty(R,L,[lem(0,X+0.5,510,-1)]);const b=s.lems[0];let y=null;for(let r=480;r<=530;r++)if(any(s,X,r)&&!any(s,X,r-1)){let room=true;for(let q=1;q<=17;q++)if(ground(s,X,r-q))room=false;if(room){y=r;break;}}if(y===null)continue;b.y=y;if(!R.give(s,b,'build')){H['no build']=(H['no build']||0)+1;continue;}let k=0;while(b.state==='build'&&k++<1500)R.step(s,1/20);
    const ok=R.give(s,b,'tunnel'),why=ok?'taken':'refused '+s.refusal.code;const t0=s.time;let n=0;for(let q=1;q<=5;q++)s.lems.push(lem(q,X+0.5+q*6,y,-1));while(s.time<t0+45&&!s.over)R.step(s,1/30);const dead=s.ev.lost.length;const k2='tunnel '+why+', lost '+(dead===0?'none':dead<6?'some':'all six');H[k2]=(H[k2]||0)+1;}
  console.log(tag,JSON.stringify(H));}
