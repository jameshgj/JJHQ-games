// T2, T3: which levels a test runs over: those the build holds, read from its own index.html, in the page's order. With no packed build
// (the served source) those of the list, engine/levels.js, that have a folder with a level and its solution.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {LEVELS} from '../../engine/levels.js';

const GAME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const LISTED = LEVELS;

export function levelsIn(build) {
  let page = '';
  try { page = fs.readFileSync(path.join(build, 'index.html'), 'utf8'); } catch { /* no build there: the caller says so */ }
  const packed = /\bnames = (\[[^\]]*\]);/.exec(page);
  if (packed) return JSON.parse(packed[1]);
  return LEVELS.filter((n) => ['level.json', 'demo.js'].every((f) => fs.existsSync(path.join(GAME, 'levels', n, f))));
}
// "Level N": the number in the level's own kicker
export const numberOf = (level) => +/Level (\d+)/i.exec(level.text.kicker)[1];
// T1: the jobs a level's bar holds, in the bar's order
export const barOf = (level) => ['guard', 'dig', 'tunnel', 'slant', 'glide', 'build'].filter((k) => (level.jobs[k] ?? 0) > 0);
