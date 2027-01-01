// Rules alone, each level's own solution (demo.js) as tests/sim.mjs plays it: when is the pass mark reached, and when are only guards left?
import fs from 'node:fs';
import {createGame, step, give, release} from '/home/claude/work/critter/engine/rules.js';
import {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} from '/home/claude/work/critter/engine/replay.js';
const names = ['dig-down','stand-guard','soft-landing','turn-back','level1','up-and-over','hold-the-line','two-ways-down','long-way-round','home-before-dark'];
for (const name of names) {
  const dir = '/home/claude/work/critter/levels/' + name + '/';
  const level = JSON.parse(fs.readFileSync(dir + 'level.json', 'utf8')), cells = new Uint8Array(fs.readFileSync(dir + 'mask.bin'));
  const script = (await import(dir + 'demo.js')).default;
  const state = createGame(level, cells); state.script = {};
  const at = {passed: null, guardsOnly: null, first: null}; let guardsGiven = 0, firstLost = null;
  let now = 0, tap = null;
  for (let n = 0; n < 40000 && !state.over && state.time < 400; n++) {
    now += 1000 / 30;
    if (tap) { if (now - tap.at > TAP_AT.done) { if (tap.release) release(state, tap.b); else { if (at.first === null) at.first = state.time; give(state, tap.b, tap.job); if (tap.job === 'guard') guardsGiven++; } tap = null; } }
    else { const next = nextTap(state, script); if (next) tap = {...next, at: now}; }
    step(state, 1 / 30 * AUTO_SPEED * (tap ? TAP_SLOW : 1));
    if (state.passed && at.passed === null) at.passed = state.time;
    if (state.guardsOnly && at.guardsOnly === null) at.guardsOnly = state.time;
    if (state.passed && state.time > at.passed + 30 && state.guardsOnly) break;
  }
  console.log(name.padEnd(17), 'jobs', JSON.stringify(level.jobs), '| guards given', guardsGiven, '| first job at', at.first?.toFixed(1), 's | pass mark at', at.passed?.toFixed(2), '| only guards left at', at.guardsOnly?.toFixed(2) ?? '-', '| home', state.home);
}
