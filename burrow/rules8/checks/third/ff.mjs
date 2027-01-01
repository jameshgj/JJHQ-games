import {NEW,OLD,draw} from './rc/lib.mjs';import {follow,kind,makeRoom,makeReal,setLevel} from './rc/P.mjs';import {make,judge} from './M.mjs';
const FF=await import('./brk/face_first/engine/rules.js');const T={};let sh=0,n=0;
const t=(m,src)=>{n++;const a=follow(NEW,m.s,m.b,1/30),b=follow(FF,m.s,m.b,1/30);if(a.ok===b.ok)return;const r=a.ok?a:b,j=judge(m,r);const k=src+(a.ok?' only snap6 takes: ':' only first-ground takes: ')+(j?.open?'opened':r.g<190?'sliver':'190+');T[k]=(T[k]||0)+1;if(sh<3&&!m.s.grid.stair.some(v=>v)){sh++;console.log(k,m.note,r.g,'\n'+draw(r.s,Math.floor(Math.min(m.b.x,r.x))-8,Math.floor(Math.max(m.b.x,r.x))+28,Math.floor(r.y)-23,Math.floor(r.y)+13,[m.b],r.base).split('\n').filter((_,i)=>i%3==0).join('\n'));}};
for(let q=0;q<6000;q++){const m=make();if(m)t(m,'my rooms');}for(let q=0;q<3000;q++){const m=makeRoom();if(m)t(m,'its rooms');}
for(const l of ['level1','long-way-round','home-before-dark','turn-back']){setLevel(l);for(let q=0;q<500;q++){const m=makeReal();if(m)t(m,l);}}
console.log(n,T);
