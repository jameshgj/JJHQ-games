import {R, level, cells, play, T, F, A, B, L, RL, S, FT} from './lib.mjs';
const demo = (await import('/home/claude/work/critter/levels/both-sides/demo.js')).default;
let t = performance.now(); for (let i = 0; i < 20; i++) R.createGame(level, cells); console.log('create ms', (performance.now() - t) / 20);
t = performance.now(); for (let i = 0; i < 50; i++) play(demo); console.log('demo game ms', (performance.now() - t) / 50);
