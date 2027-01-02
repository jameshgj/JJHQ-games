// claim g: slips of my own. Each prints its end.
import {game, word, walk, where, inHole} from './bot.mjs';
const say = (n, o) => { const r = game({max: 330, ...o}); console.log(`${n}: ${word(r)}${r.home < 10 ? ' | ' + (r.left.slice(0, 70) || 'deaths ' + r.deaths.map((d) => d.t).slice(0, 3)) : ''}`); return r; };
const once = (f) => { let d = false; return (s, a) => { if (!d) d = f(s, a) || false; }; };
const by = (id, job, t, fit = () => true) => once((s, a) => { const b = s.lems[id]; return s.time >= t && b && walk(b) && fit(b) && a.give(b, job); });
say('1  Glide to the second, not the first; #2 digs', {glideId: 1, digId: 2, digX: 185});
say('2  scout builds again as soon as the first stair is done', {extra: once((s, a) => a.st.built && s.time > a.st.built + 9 && walk(s.lems[0]) && a.give(s.lems[0], 'build'))});
for (const d of [1, 2, 3, 4, 5, 6, 8]) say(`3  Tunnel ${d} s after the scout's Build, before all else`, {noTunnel: true, extra: once((s, a) => { if (!a.st.built || s.time < a.st.built + d) return false; const b = s.lems.find((q) => walk(q) && inHole(q) && q.dir > 0 && q.turn <= 0); return b && a.give(b, 'tunnel'); })});
say('4  scout runs into the hollow; the first of the band is the Guard in the frame it lands', {early: true, guard: false, extra: once((s, a) => { const b = s.lems.find((q) => q.id && walk(q) && where(q) === 'last' && q.dir > 0); return b && a.give(b, 'guard'); })});
for (const x of [214, 220, 260, 320]) say(`5  the same, Guard to the first of the band at x ${x}`, {early: true, guard: false, extra: once((s, a) => { const b = s.lems.find((q) => q.id && walk(q) && where(q) === 'last' && q.dir > 0 && q.x >= x); return b && a.give(b, 'guard'); })});
say('6  Guard to the scout 1 s too early, in the low room at x 200', {extra: once((s, a) => { const b = s.lems[0]; return b && walk(b) && where(b) === 'room' && b.y > 610 && b.dir > 0 && b.x >= 200 && a.give(b, 'guard'); })});
say('7  Dig opens the gallery, Slant lets the pit out', {floorJob: 'dig', noTunnel: true, extra: once((s, a) => { if (!a.st.guardAt) return false; const b = s.lems.find((q) => walk(q) && inHole(q) && q.dir > 0 && q.turn <= 0); return b && a.give(b, 'slant'); })});
say('8  Slant, not Dig, by #1 on the patch at x 200', {pit: false, extra: by(1, 'slant', 5, (b) => b.x >= 200)});
say('9  Slant by #1, and Dig by #2 into its floor 1.5 s later', {pit: false, floorJob: 'dig', extra: (s, a) => { const S = a.S ??= {}; if (!S.s) { const b = s.lems[1]; if (b && walk(b) && b.x >= 200) S.s = a.give(b, 'slant') && s.time; } else if (!S.d && s.time > S.s + 1.5) { const b = s.lems[2]; if (walk(b) && b.y > 292) S.d = a.give(b, 'dig'); } }});
say('10 spare Build in the tunnel out of the pit', {extra: once((s, a) => { const b = s.lems.find((q) => walk(q) && inHole(q) && q.x > 230 && q.dir > 0); return b && a.give(b, 'build'); })});
say('11 spare Build on the ledge under the roof', {extra: once((s, a) => { const b = s.lems.find((q) => walk(q) && where(q) === 'ledge' && q.x > 300 && s.time > 50); return b && a.give(b, 'build'); })});
say('12 Glide only when the scout is already falling off the ledge', {glideX: 1e9, extra: once((s, a) => { const b = s.lems[0]; return b && b.state === 'fall' && b.y > 500 && a.give(b, 'glide'); })});
say('13 Guard sent walking while three are still to come', {extra: once((s, a) => { const g = s.lems.find((b) => b.alive && b.state === 'guard'); return g && s.home >= 4 && a.rel(g); })});
say('14 Dig by #1 on the patch, the spare Dig by the scout at the same gallery hole after the Slant', {extra: by(0, 'dig', 42, (b) => where(b) === 'room')});
