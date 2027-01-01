// made rooms without stairs: outcome morning -> snap6, tunnel/dig/slant
import {NEW,OLD,clone} from './rc/lib.mjs';import {follow,kind,makeRoom} from './rc/P.mjs';import {make,judge} from './M.mjs';
const T={};const ex={};let n=0;
const js=(R,m,job)=>{const s=clone(m.s),b=s.lems.find(l=>l.id===m.b.id),n=s.counts[job],base=s.grid.solid.slice();if(!R.give(s,b,job))return 'refused '+s.refusal.code;let k=0;while(k++<2500&&b.alive&&(b.aim||b.state===job))R.step(s,1/30);let g=0;for(let c=0;c<base.length;c++)if(base[c]&&!s.grid.solid[c])g++;return (s.counts[job]===n?'given back ':'spent ')+g;};
for(let q=0;q<12000;q++){let m=make();if(!m||m.s.grid.stair.some(v=>v))continue;n++;const cl=R=>{const r=follow(R,m.s,m.b,1/30);if(!r.ok)return ['refused '+r.code,r];const j=judge(m,r);return [r.ret?'given back':!r.g?'SPENT0':r.stop?'stopped ice/edge':j.open?'opened':r.g<190?'sliver':r.g<400?'190-399':'400+',r];};
 const [o,ro]=cl(OLD),[w,rw]=cl(NEW);const k='tunnel '+(o===w?(ro.g===rw.g?'same':o+' same class, other cells'):o+' -> '+w);T[k]=(T[k]||0)+1;if(!k.endsWith('same'))ex[k]??=m.note+' cells '+(ro.g??'')+'->'+(rw.g??'');
 if(n%3===0)for(const job of ['dig','slant']){const a=js(OLD,m,job),b=js(NEW,m,job);const kk=job+' '+(a===b?'same':a.replace(/\d+/,'')+'->'+b.replace(/\d+/,''));T[kk]=(T[kk]||0)+1;if(a!==b)ex[kk]??=m.note+' '+a+' -> '+b;}}
console.log(n,T,ex);
