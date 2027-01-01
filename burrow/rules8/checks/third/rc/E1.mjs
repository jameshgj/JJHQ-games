// plain ground, no stair at all: a wall `th` thick between the walker and a shaft/pit `wd` wide, more snow beyond
import {NEW,OLD,S2,draw} from './lib.mjs';import {room,put,follow,kind} from './P.mjs';
export function shaft(dir,th,wd,down=60,hit=22){const s=room();const w=320,mx=i=>dir>0?i:w-1-i;const f=150;
 for(let i=f;i<317;i++)for(let j=30;j<120;j++)s.grid.solid[j*w+mx(i)]=1;
 for(let i=f+th;i<f+th+wd;i++)for(let j=30;j<120+down;j++)s.grid.solid[j*w+mx(i)]=0;
 return {s,b:put(s,dir>0?f-hit:w-f+hit,dir,120)};}
if(process.argv[1].endsWith('E1.mjs')){
for(const wd of [8,13,16,23,30]){console.log('shaft',wd,'wide; wall thickness: this morning / snap2 / snap3 (ground cells)');for(const th of [2,4,6,8,9,10,11,12,14,20]){const a=[];for(const R of [OLD,S2,NEW]){const m=shaft(1,th,wd);const r=follow(R,m.s,m.b,1/60);a.push(r.ok?(r.thru||r.g>=th*21?'through ':'')+kind(r)+' '+r.g+' ends '+r.end:'REFUSED '+r.code);}console.log('  ',th,a.join(' / '));}}
// a real shaft: Dig by the rules
for(const [tag,R] of [['this morning',OLD],['snap3',NEW]])for(const d of [8,10,12,14,16,20]){const s=room();s.grid.solid.fill(0,150*320,200*320);for(let j=110;j<120;j++);
 const w=320;for(let i=0;i<w;i++)for(let j=60;j<120;j++)if(i>140)s.grid.solid[j*w+i]=1; // block 60 high, top at 60
 const g=put(s,150+d-0+6.5-3,1,60);R.give(s,g,'dig');let k=0;while(g.state!=='walk'&&k++<3000)R.step(s,1/60);s.lems=[];const b=put(s,120,1,120);const r=follow(R,s,b,1/60);if(tag==='snap3'&&d===10)console.log(draw(s,115,190,100,124,[b]));console.log(tag,'dug shaft centre',(150+d+3.5),r.ok?kind(r)+' '+r.g:r.code);}
}
