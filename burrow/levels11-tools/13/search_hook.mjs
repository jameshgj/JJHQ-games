// Looks for winning plans without using demo.js: random plans plus hill climbing.
// The best plan is kept for every (set of jobs, place the leading survivor reached), so a plan that got
// somewhere new is built on even if it cost lives.
import {playPlan, createTrace, DT, SAMPLE, BELOW, AHEAD} from '/home/claude/work/critter/tests/lib/run.mjs';
import {JOB_KEYS} from '/home/claude/work/critter/engine/rules.js';

export const jobSet = (plan) => JOB_KEYS
  .map((j) => [j, plan.filter((a) => a.job === j).length])
  .filter(([, c]) => c).map(([j, c]) => (c > 1 ? j + ' x' + c : j)).join(' + ') || 'nothing';

export function search(level, cells, sims, random, limit) {
  const jobs = JOB_KEYS.filter((j) => (level.jobs[j] ?? 0) > 0);
  const trace = createTrace(level, limit);
  const archive = new Map();               // job set @ place -> {plan, score, ts, ti, tf}
  const wins = new Map();                  // job set -> shortest winning plan seen
  let done = 0, winningRuns = 0, mostHome = 0, top = [];
  const int = (n) => Math.floor(random() * n);

  function run(plan) {
    done++;
    const r = playPlan(level, cells, plan, limit, trace);
    if (r.home > mostHome) mostHome = r.home;
    if (r.won) { winningRuns++; (globalThis.WINS ||= []).push(r.used.map((a) => ({...a}))); }
    return r;
  }

  // Keep a run if it is the best so far for its set of jobs and place.
  function keep(r) {
    const key = jobSet(r.used) + ' @' + r.place, old = archive.get(key);
    if (old && old.score >= r.score) return;
    archive.set(key, {plan: r.used, score: r.score,
      ts: trace.step.slice(0, trace.n), ti: trace.id.slice(0, trace.n), tf: trace.flags.slice(0, trace.n)});
  }

  // Drop actions one at a time while the plan still wins.
  function shrink(r) {
    for (let i = r.used.length - 1; i >= 0 && done < sims; i--) {
      if (i >= r.used.length) continue;
      const t = run(r.used.filter((_, k) => k !== i));
      if (t.won) { keep(t); r = t; }
    }
    return r;
  }

  function record(r) {
    keep(r);
    if (!r.won) return;
    const old = wins.get(jobSet(r.used));
    if (old) { if (r.time < old.time) wins.set(jobSet(r.used), r); return; }
    wins.set(jobSet(r.used), r);
    const small = shrink(r);
    if (!wins.has(jobSet(small.used))) wins.set(jobSet(small.used), small);
  }

  const room = (plan, job) => plan.filter((a) => a.job === job).length < level.jobs[job];

  // A (moment, lemming) from the parent's run, so the lemming is out, alive and walking.
  function moment(p, job) {
    if (!p.ts.length) return null;
    const want = job === 'dig' || job === 'slant' ? BELOW : job === 'tunnel' ? AHEAD : 0;
    let s = int(p.ts.length);
    if (want && random() < 0.9) for (let t = 0; t < 30 && !(p.tf[s] & want); t++) s = int(p.ts.length);
    return {k: Math.max(0, p.ts[s] + int(SAMPLE) - (SAMPLE >> 1)), id: p.ti[s], job};
  }

  function add(plan, p) {
    const free = jobs.filter((j) => room(plan, j));
    if (!free.length) return;
    const a = moment(p, free[int(free.length)]);
    if (a) plan.push(a);
  }

  // Glide for the first few lemmings that can take it: one action at a time rarely finds this.
  function gliders(plan, p) {
    const want = 1 + int(level.jobs.glide ?? 0), seen = new Set();
    for (let i = plan.length - 1; i >= 0; i--) if (plan[i].job === 'glide') plan.splice(i, 1);
    const late = random() < 0.5 ? 0 : int(Math.ceil(12 / DT));
    for (let s = 0; s < p.ts.length && seen.size < Math.min(want, level.jobs.glide ?? 0); s++) {
      if (p.ts[s] < late || seen.has(p.ti[s])) continue;
      seen.add(p.ti[s]);
      plan.push({k: p.ts[s], id: p.ti[s], job: 'glide'});
    }
  }

  function mutate(p) {
    const plan = p.plan.map((a) => ({...a}));
    for (let m = 1 + (random() < 0.4 ? 1 + int(2) : 0); m > 0; m--) {
      const r = random(), i = int(plan.length);
      if (r < 0.34 || !plan.length) add(plan, p);
      else if (r < 0.40) gliders(plan, p);
      else if (r < 0.52) plan.splice(i, 1);
      else if (r < 0.72) {                                     // nudge the time
        const span = [0.1, 0.5, 2, 8][int(4)] / DT;
        plan[i].k = Math.max(0, plan[i].k + Math.round((random() * 2 - 1) * span));
      } else if (r < 0.80) plan[i].id = int(level.total);      // another lemming
      else {                                                   // move to another walking moment, maybe another job
        let job = plan[i].job;
        if (random() < 0.3) {
          const free = jobs.filter((j) => room(plan, j));
          if (free.length) job = free[int(free.length)];
        }
        const a = moment(p, job);
        if (a) plan[i] = a;
      }
    }
    return plan.sort((a, b) => a.k - b.k);
  }

  // the empty plan gives the first walking moments to draw from
  if (sims > 0) record(run([]));
  const root = [...archive.values()][0];
  for (let turn = 0; done < sims; turn++) {
    if (turn % 100 === 0) top = [...archive.values()].sort((a, b) => b.score - a.score).slice(0, 24);
    const r = random();
    let parent = root;
    if (r > 0.10) {
      if (r < 0.60) parent = top[int(top.length)];
      else { const all = [...archive.values()]; parent = all[int(all.length)]; }
    }
    record(run(mutate(parent)));
  }
  const list = [...wins.values()].sort((a, b) => a.used.length - b.used.length || a.time - b.time);
  return {sims: done, winningRuns, mostHome, wins: list};
}
