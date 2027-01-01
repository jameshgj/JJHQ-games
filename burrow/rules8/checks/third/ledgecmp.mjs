import {NEW} from './rc/lib.mjs';import {follow,makeRoom} from './rc/P.mjs';import {make,judge} from './M.mjs';const LG=await import('./brk/ledge/engine/rules.js'),FF=await import('./brk/face_first/engine/rules.js');const T={};let n=0,sh=0;
for(let q=0;q<9000;q++){const m=q%3?make():makeRoom();if(!m)continue;n++;const a=follow(NEW,m.s,m.b,1/30),b=follow(LG,m.s,m.b,1/30);if(a.ok!==b.ok){const r=a.ok?a:b,j=judge(m,r);const k=(a.ok?'mend refuses ':'mend takes ')+(j?.open?'opened':r.g);T[k]=(T[k]||0)+1;}
 const c=follow(FF,m.s,m.b,1/30);if(!a.ok&&c.ok&&!c.ret&&m.note.startsWith('lip')&&sh++<8)console.log('first-ground takes, snap6 refuses:',m.note,'cells',c.g);}
console.log(n,T);
