import {game, word} from './bot.mjs';
let t = Date.now(); let r = game(); console.log(word(r), r.t, 's', r.told.join(' | '), r.deaths.length, 'ms', Date.now() - t);
t = Date.now(); r = game({floorJob: 'dig'}); console.log(word(r), r.t, 's', r.told.join(' | '), 'ms', Date.now() - t);
r = game({guard: false, early: true}); console.log('no guard:', word(r), r.left);
for (const fps of [20, 30, 60]) { r = game({fps}); console.log(fps, word(r), r.t); }
// (b): nobody lost in the first 3.5 s; all taps only from 8.6 s on
r = game({noBot: true, max: 40}); console.log('(b) no taps: first loss', r.deaths[0], 'of', r.deaths.length);
for (const t0 of [8.6, 9, 9.3, 9.6, 10, 11, 12, 13]) for (const digId of [1, 2, 3]) { r = game({t0, digId, digX: 180}); if (r.home) console.log('(b) first tap not before', t0, 'dig by #' + digId, word(r), r.told.slice(0, 2).join(' | ')); }
