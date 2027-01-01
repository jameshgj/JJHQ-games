export const P = {yR: 400, H: 23, xl: 12, pit: 56, rf: 66, xa: 154, xf: 156, xs: 184, xw: 218, xi: 228, x2: 356, x2b: 380, xr: 468, pitD: 60, Hp: 11, g: 510, groof: 445, roof: 292, tooth: [118, 130, 36], door: {x: 372, y: 510}, every: 1.2, sx: 288, dir: 1};
const M = {air: 0, snow: 1, ice: 3, stone: 11, water: 4};
export function build(q = {}) {
  const p = {...P, ...q}; p.iceTop = p.yR - p.H; p.F = p.iceTop + 30; p.pitY = p.F + p.pitD;
  const w = 480, h = 1040, c = new Uint8Array(w * h);
  const r = (m, x0, y0, x1, y1) => { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) c[j * w + i] = M[m]; };
  r('snow', 0, 250, w, h);
  r('air', p.xl, p.roof, p.xs, p.F); r('air', p.xl, p.F, p.rf, p.pitY);
  if (p.tooth) r('ice', p.tooth[0], p.roof - 5, p.tooth[1], p.F - p.tooth[2]);
  r('air', p.xw, p.roof, p.x2, p.yR);
  r('air', p.xf, p.F - 1, p.xs, p.g); r('air', p.xf, p.groof, p.xr, p.g); r('air', p.x2b, p.roof + 20, p.xr, p.g);
  r('ice', p.x2, p.roof - 12, p.x2b, p.yR + 35);
  r('ice', p.xs, p.iceTop, p.xi, p.yR + 12); r('ice', p.xa, p.iceTop, p.xs, p.iceTop + 12);
  r('ice', 0, p.roof, p.xl, p.pitY + 20); r('ice', p.xr, p.roof, w, p.g + 10);
  if (p.Hp) r('ice', p.pit, p.pitY - p.Hp, p.rf + 14, p.pitY + 12);
  const level = {size: {w, h}, seed: 1, text: {start: '', allHome: 'x'}, total: 10, need: 8, jobs: {guard: 1, build: 2, tunnel: 2}, spawn: {x: p.sx, y: p.yR, dir: p.dir, first: 0.6, every: p.every}, door: p.door};
  return {level, cells: c, p};
}
