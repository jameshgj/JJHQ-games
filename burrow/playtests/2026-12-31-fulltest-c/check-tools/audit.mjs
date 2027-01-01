// my own checks on the observer's notes: what the random test itself does not ask. node audit.mjs o_*.txt
import fs from 'node:fs'; import path from 'node:path';
const G = '/home/claude/work/critter/levels', dirs = ['dig-down', 'stand-guard', 'soft-landing', 'turn-back', 'level1', 'up-and-over', 'hold-the-line', 'two-ways-down', 'long-way-round', 'home-before-dark'];
const LV = dirs.map((d) => JSON.parse(fs.readFileSync(path.join(G, d, 'level.json'), 'utf8'))), NAME = LV.map((l) => l.text.name);
const WORD = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'], KEYS = ['guard', 'dig', 'tunnel', 'slant', 'climb', 'glide', 'build'];
const T = {games: 0, results: {}, ev: {}, evDemo: {}, cards: {}, cardsDemo: {}, jobs: {}, ok: {}, bad: [], answers: {}, played: 0, demoTime: 0, lost: {}, lines: {}, taps: 0};
const inc = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n; };
const good = (k) => inc(T.ok, k), bad = (f, n, k, t) => { inc(T.ok, k + ' WRONG'); T.bad.push(f + ' step ' + n + ' ' + k + ': ' + t); };
const SL = /^\s+== (.+?) t=([\d.]+) (\d)x( PAUSED)?( DEMO)? \| card (\S+)(?: \(cards since: ([^)]*)\))? \| home (\d+) lost (\d+) out (\d+) spawned (\d+)( PASSED)?( STUCK)?( HOPELESS)?( GUARDSONLY)?(?: OVER\((.*?)\))? \| say "(.*?)" shown (.*?) \| g(\d+) d(\d+) t(\d+) s(\d+) c(\d+) l(\d+) b(\d+) \| ?(.*)$/;
for (const f of process.argv.slice(2)) {
  const L = fs.readFileSync(f, 'utf8').split('\n'), F = path.basename(f); T.games++;
  let cur = null, prev = null, steps = [], waiting = 0, asked = null;
  for (const l of L) { let m;
    if ((m = /^\s*(\d+) (.*?)(?:\s+\(t=([\d.]+)\))?$/.exec(l)) && !/^\s+(->|==|\+\+|::)/.test(l) && !/^\d+ distinct/.test(l)) { cur = {n: +m[1], label: m[2], states: []}; steps.push(cur); }
    else if ((m = /^\s+-> on (\S+): (\S+) (\S*) ?\|/.exec(l))) Object.assign(cur, {on: m[1], kind: m[2], id: m[3]});
    else if ((m = /^\s+-> burst answered: (.*?) \| downs/.exec(l))) cur.burst = m[1].split(' ');
    else if ((m = SL.exec(l))) { cur.states.push({name: m[1], t: +m[2], speed: +m[3], paused: !!m[4], demo: !!m[5], card: m[6], since: (m[7] ?? '').split('>').filter(Boolean), home: +m[8], lost: +m[9], out: +m[10], spawned: +m[11], passed: !!m[12], stuck: !!m[13], hopeless: !!m[14], guardsOnly: !!m[15], over: m[16] ?? null, say: m[17], counts: Object.fromEntries(KEYS.map((k, i) => [k, +m[19 + i]])), lems: m[26].split(' ').filter(Boolean).map((z) => { const q = /^(\d+):(\w+)(\+g)?(?:>(\w+))?@(-?\d+),(-?\d+)([RL])$/.exec(z); return {id: +q[1], state: q[2], glide: !!q[3], aim: q[4], x: +q[5], y: +q[6], dir: q[7]}; }), ev: [], lines: []}); }
    else if ((m = /^\s+\+\+ chosen (\S+)(?: for ([\d.]+) s)?, job (\S+?)( UNDER)? \| events (.*?) \| lines (.*)$/.exec(l))) { const s = cur.states.at(-1); s.chosen = m[1] === '-' ? null : +m[1]; s.chosenFor = m[2] ? +m[2] : null; s.under = !!m[4]; s.ev = m[5] === '-' ? [] : m[5].split(' '); s.lines = m[6] === '-' ? [] : [...m[6].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((z) => z[1]); }
    else if ((m = /^game \d+, \S+, \S+: (.*), (\d+) distinct/.exec(l))) inc(T.results, m[1]);
  }
  let chosenSince = null;
  for (const st of steps) {
    if (st.kind) inc(T.answers, st.kind); if (st.on === 'level') T.taps++;
    for (const s of st.states) {
      const lv = LV[NAME.indexOf(s.name)], full = Object.fromEntries(KEYS.map((k) => [k, lv.jobs[k] ?? 0])), demo = s.demo || (prev?.demo && s.card !== 'start' && !/Play|again/i.test(st.label));
      const fresh = s.t === 0 && s.spawned === 0 && s.home === 0 && s.lost === 0 && KEYS.every((k) => s.counts[k] === full[k]) && s.speed === 1;
      for (const e of s.ev) inc(demo ? T.evDemo : T.ev, e.replace(/:\d+/, '').replace(/@.*/, '').replace(/^landed\((\d+)(g?)\)/, (z, d, g) => 'landed' + (g ? ' with a glider' : +d > 175 ? ' over 175 WITHOUT A GLIDER' : '')));
      for (const c of s.since) inc(demo ? T.cardsDemo : T.cards, c); for (const w of s.lines) inc(T.lines, w);
      if (prev && !s.demo && !prev.demo && s.name === prev.name && s.t >= prev.t) { T.played += s.t - prev.t; } if (s.demo && prev?.demo && s.t >= prev.t) T.demoTime += s.t - prev.t;
      if (prev) {
        const b = st.label, pc = prev.card, i = NAME.indexOf(prev.name);
        if (/#cardA of the (stuck|hopeless) card|Start again on the card/.test(b)) fresh && s.name === prev.name ? good('"Start again" on the stuck or too-many-lost card begins the level again') : bad(F, st.n, 'start again', JSON.stringify(s).slice(0, 200));
        if (/#endAgain/.test(b)) fresh && s.name === prev.name ? good('"Play again" begins the level again') : bad(F, st.n, 'play again', s.name + ' ' + s.t);
        if (/#endNext/.test(b) && st.states.indexOf(s) === 0) { const last = st.states.at(-1); last.name === NAME[i + 1] ? good('"Next level" opens the next level') : bad(F, st.n, 'next level', prev.name + ' -> ' + last.name); }
        if (/^tap #(prev|next)/.test(b)) { if (s.card === 'leave') { asked = b.includes('prev') ? 'prev' : 'next'; good('a level arrow asks first'); } else if (!prev.demo && pc !== 'leave') s.name === NAME[(i + (b.includes('prev') ? 9 : 1)) % 10] ? good('a level arrow opens the right level') : bad(F, st.n, 'level arrow', prev.name + ' -> ' + s.name); }
        if (/^tap #again|#again$/.test(b)) { if (s.card === 'leave') { asked = 'again'; good('the round arrow asks first'); } else if (pc !== 'leave' && pc !== 'start') fresh ? good('the round arrow begins the level again') : bad(F, st.n, 'again', s.name + ' ' + s.t); }
        if (/#homePause/.test(b) && s.card === 'leave') asked = 'home';
        if (pc === 'leave' && st.on === 'cardA') { if (asked === 'again') fresh && s.name === prev.name ? good('"Leave" after the round arrow begins the level again') : bad(F, st.n, 'leave (again)', s.name + ' ' + s.t); else if (asked === 'prev' || asked === 'next') s.name === NAME[(i + (asked === 'prev' ? 9 : 1)) % 10] ? good('"Leave" after a level arrow opens the right level') : bad(F, st.n, 'leave (arrow)', prev.name + ' -> ' + s.name); else if (asked === 'home') good('"Leave" after All games'); }
        if (pc === 'leave' && (st.on === 'cardB')) s.t === prev.t && s.name === prev.name && JSON.stringify(s.lems) === JSON.stringify(prev.lems) && s.card !== 'leave' ? good('"Keep playing" keeps the very same game') : bad(F, st.n, 'keep playing', s.t + ' ' + prev.t);
        // a standing guard holds the band: nobody walks from one side of it to the other at its height while it stands
        if (s.name === prev.name && s.t > prev.t) for (const g of prev.lems.filter((z) => z.state === 'guard')) {
          const g2 = s.lems.find((z) => z.id === g.id && z.state === 'guard' && Math.abs(z.x - g.x) < 1); if (!g2 || s.ev.some((e) => e.startsWith('released:' + g.id + '@') || e.startsWith('released:' + g.id + '('))) continue;
          for (const w of prev.lems.filter((z) => z.state === 'walk' && !z.aim && Math.abs(z.y - g.y) < 12 && Math.abs(z.x - g.x) < 60)) { const w2 = s.lems.find((z) => z.id === w.id && z.state === 'walk' && Math.abs(z.y - g.y) < 12); if (!w2) continue; if (Math.sign(w.x - g.x) * Math.sign(w2.x - g.x) < 0 && Math.abs(w.x - g.x) > 3 && Math.abs(w2.x - g.x) > 3) bad(F, st.n, 'guard passed', 'lemming ' + w.id + ' ' + w.x + ' -> ' + w2.x + ' past guard ' + g.id + ' at ' + g.x + ',' + g.y + ', ' + prev.t + ' to ' + s.t); else good('a walker near a standing guard is still on its own side'); }
        }
        // when the rules emit a thing, the player is told
        if (!demo) for (const e of s.ev) {
          const when = (k) => s.ev.find((z) => z.startsWith(k))?.split('@')[1];
          if (/^passed/.test(e) && when('over') === when('passed')) good('(the pass mark was reached by the last one out: the end card, no line)');
          else if (/^passed/.test(e) && when('guardsOnly') === when('passed')) good('(the pass mark left only guards out: the guard line is said instead of the pass line)');
          else if (/^passed/.test(e)) s.lines.some((w) => w === WORD[lv.need] + ' are home. Bring the rest in.') ? good('the pass line is said') : bad(F, st.n, 'pass line', JSON.stringify(s.lines) + ' ' + s.ev.join(' '));
          if (/^digStopped/.test(e)) s.lines.some((w) => w === (/edge/.test(e) ? 'That is the edge of the level.' : 'Ice and stone cannot be dug.')) || s.say === (/edge/.test(e) ? 'That is the edge of the level.' : 'Ice and stone cannot be dug.') ? good('a dig that stops says why') : bad(F, st.n, 'dig stopped', e + ' ' + JSON.stringify(s.lines));
          if (/^stuck/.test(e)) s.since.some((c) => c === 'stuck' || c === 'hopeless') || ['stuck', 'hopeless'].includes(prev.card) ? good('stuck: the card came') : bad(F, st.n, 'stuck card', s.since.join());
          if (/^hopeless/.test(e)) s.since.includes('hopeless') || s.since.includes('end') || s.since.includes('leave') ? good('too many lost: the card came') : bad(F, st.n, 'hopeless card', s.since.join());
          if (/^guardsOnly/.test(e)) s.lines.some((w) => /^Only your guard/.test(w)) || /^Only your guard/.test(s.say) || s.since.includes('stuck') ? good('only guards left: it is said') : bad(F, st.n, 'guards only', JSON.stringify(s.lines));
          if (/^landed\((\d+)\)/.test(e) && +/\((\d+)/.exec(e)[1] > 176) bad(F, st.n, 'fatal fall survived', e);
        }
      }
      if (s.chosenFor !== undefined && s.chosenFor !== null) s.chosenFor <= 6.05 ? good('a choice never lasts more than 6 seconds') : bad(F, st.n, 'choice', s.chosenFor + ' s');
      if (s.say && !s.demo && s.say !== '') { T.said = (T.said ?? 0) + 1; if (s.under) { T.under = (T.under ?? 0) + 1; (T.underAt ??= []).push(F + ' step ' + st.n + ' "' + s.say + '"' + (st.kind ? ' (just answered ' + st.kind + ')' : '')); } }
      waiting += s.lines.filter((w) => /^Waiting\?/.test(w)).length;
      if (/^tap/.test(st.label) && st.kind === 'give' && prev) for (const k of KEYS) if (s.counts[k] === prev.counts[k] - 1) inc(T.jobs, k);
      if (st.burst && prev && s.t === prev.t) for (const k of KEYS) if (s.counts[k] < prev.counts[k]) inc(T.jobs, k, prev.counts[k] - s.counts[k]);
      prev = s;
    }
  }
  waiting <= 1 ? good('"Waiting?" at most once in a visit') : bad(F, 0, 'waiting', waiting + ' times');
}
console.log('games ' + T.games, JSON.stringify(T.results)); console.log('game seconds played ' + T.played.toFixed(0) + ', watched in the demo ' + T.demoTime.toFixed(0));
console.log('first answers', JSON.stringify(T.answers)); console.log('jobs given (bursts too)', JSON.stringify(T.jobs)); console.log('cards that came up in play', JSON.stringify(T.cards), ' in the demo', JSON.stringify(T.cardsDemo));
console.log('events in play', JSON.stringify(T.ev)); console.log('events in the demo', JSON.stringify(T.evDemo)); console.log('lines', JSON.stringify(T.lines, null, 1));
console.log('looks with words on the line ' + (T.said ?? 0) + ', of them faded because a lemming is under it ' + (T.under ?? 0)); if (process.env.UNDER) console.log((T.underAt ?? []).join('\n'));
console.log('MY CHECKS'); for (const [k, n] of Object.entries(T.ok).sort()) console.log('  ' + String(n).padStart(5) + '  ' + k); console.log(T.bad.slice(0, 40).join('\n') || 'nothing wrong');
