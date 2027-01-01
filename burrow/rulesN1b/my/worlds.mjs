// Real floors of Levels 7, 9, 10 (read off the masks) from which walkers set out, and where the first one is told to Build.
import {world, load, rng} from './lib.mjs';
// ICE=<seed>: in every world four random patches of the ground about the stair's way are turned to ice, or to snow (made-up ground, real shapes)
const ICE = process.env.ICE, shuffle = (cells, w, bx, dir, y, k) => { const r = rng(+ICE * 100003 + k), c = cells.slice(); for (let n = 0; n < 4; n++) { const pw = 4 + Math.floor(r() * 34), ph = 2 + Math.floor(r() * 26), px = Math.floor(bx + dir * (r() * 165 - 15)) - (dir < 0 ? pw : 0), py = Math.floor(y - 70 + r() * 78), v = r() < .7 ? 3 : 1; for (let j = py; j < py + ph; j++) for (let i = Math.max(0, px); i < Math.min(w, px + pw); i++) if (c[j * w + i] & 1) c[j * w + i] = v; } return c; };
const floors = {
  'hold-the-line': [{n: 'shelf', x0: 70, x1: 352, y: 430}, {n: 'door side', x0: 424, x1: 455, y: 430}],
  'long-way-round': [{n: 'shelf', x0: 62, x1: 236, y: 350}, {n: 'over the pool', x0: 300, x1: 352, y: 350}, {n: 'top of the ice', x0: 345, x1: 388, y: 290}, {n: 'east room', x0: 315, x1: 455, y: 455},
    {n: 'west room', x0: 95, x1: 136, y: 460}, {n: 'door room', x0: 175, x1: 330, y: 600}],
  'home-before-dark': [{n: 'shelf', x0: 62, x1: 236, y: 290}, {n: 'over the pool', x0: 312, x1: 455, y: 290}, {n: 'west room', x0: 105, x1: 280, y: 430}, {n: 'east room', x0: 322, x1: 460, y: 430},
    {n: 'third floor', x0: 105, x1: 280, y: 565}, {n: 'door room', x0: 50, x1: 300, y: 710}]};
export function floorsOf(name) { return floors[name]; }
export function floorY(name, x, y) { const {level, cells} = load(name), w = level.size.w; let j = y; while (!(cells[j * w + Math.floor(x)] & 1)) j++; return j; }
// every world: a band of `total` set down at the floor's far side from the build, walking towards it
export function* worlds(name, stepX = 7, total = 6) {
  let k = 0;
  for (const f of floors[name]) for (const dir of [1, -1]) for (let bx = f.x0 + 4; bx <= f.x1 - 4; bx += stepX) {
    const sx = dir > 0 ? Math.max(f.x0 + 2, bx - 30) : Math.min(f.x1 - 2, bx + 30);
    const y = floorY(name, sx, f.y);
    yield {tag: `${name}/${f.n}/${dir > 0 ? 'right' : 'left'}/${bx}`, bx, dir, W: world(name, {spawn: {x: sx, y, dir, first: 0.1, every: 0.9}, total, cells: ICE ? shuffle(load(name).cells, 480, bx, dir, y, k++) : undefined})};
  }
}
