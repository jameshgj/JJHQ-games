// what refuses the "hard" ones? bite() where it stands and at the wall
import fs from 'node:fs';import {NEW,load,hd,st,sol,draw} from './lib.mjs';
for(const [l,want] of [['home-before-dark',[4085,4104,4118,4130,4139,4165,4180]],['long-way-round',[3020]]]){const a=JSON.parse(fs.readFileSync('out/B2_'+l+'.json'));const L=load(l);const s=NEW.createGame(L.level,L.cells);
 for(const b of a)if(b.code==='hard'&&!b.c.startsWith('right')&&want.includes(b.seed)){const y=Math.floor(b.y);const cols=[];for(let i=1;i<8;i++){for(let k=1;k<=22;k++)if(hd(s,Math.floor(b.x)+b.dir*i,y-k))cols.push([i,k]);}
 console.log(l,b.seed,b.x,b.y,b.dir,'stair under it:',b.pic.length>0?st(s,Math.floor(b.x),y):'','ice/stone (cols ahead, rows above feet): rows',Math.min(...cols.map(c=>c[1])),'..',Math.max(...cols.map(c=>c[1])),'cells',cols.length);}
}
