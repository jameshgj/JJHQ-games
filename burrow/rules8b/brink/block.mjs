// ------------------------------------------------------------------ R2: the foot of a stair joins the ground its builder stands on
{
  // A bank that ends at x = 160 (mirrored for heading -1), a gap 60 wide over water or a deep pit, and a far bank.
  // rounded: the last two columns of the bank are a unit lower. roof: boxes of [x0, y0, x1, y1], given as for heading 1.
  const chasm = (dir, {water = true, rounded = false, roof = [], ground = null} = {}) => {
    const w = 320, h = 400, cells = new Uint8Array(w * h);
    const fill = (x0, y0, x1, y1, v) => {
      for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) cells[j * w + (dir > 0 ? i : w - 1 - i)] = v;
    };
    if (ground) for (let i = 0; i < w; i++) fill(i, ground(i), i + 1, h, 1);
    else {
      fill(0, 100, 160, h, 1); fill(220, 100, w, h, 1);
      if (water) fill(160, 150, 220, h - 10, 4);
      fill(160, h - 10, 220, h, 3);
      if (rounded) fill(158, 100, 160, 101, 0);
    }
    fill(0, 0, 4, 100, 3); fill(w - 4, 0, w, 100, 3);
    for (const [x0, y0, x1, y1] of roof) fill(x0, y0, x1, y1, 3);
    const level = {size: {w, h}, total: 8, need: 1, jobs: {guard: 0, dig: 0, tunnel: 0, slant: 0, climb: 0, glide: 0, build: 4},
      spawn: {x: 40, y: 100, dir: 1, first: 0, every: 1}, backLimit: -14, door: {x: 9999, y: 0}, text: {start: '', allHome: ''}};
    const s = createGame(level, cells);
    s.spawned = level.total; s.home = level.need;
    s.steps = [];
    s.emit = (type, d) => { if (type === 'step') s.steps.push(d); };
    return s;
  };
  // where the builder stands, t units back from the edge of the bank, and the height of the ground there
  const stand = (s, dir, x) => { let y = 90; while (!isSolid(s, x, y + 0.5)) y++; return put(s, x, dir, y); };
  const finishStair = (s, b) => until(s, () => b.state !== 'build', 20);
  // columns with nothing solid at the stair's foot, from the builder's own on for 20
  const holes = (s, x, y, dir) => [...Array(20).keys()].map((k) => Math.floor(x) + dir * k)
    .filter((i) => ![-3, -2, -1, 0, 1].some((k) => isSolid(s, i + 0.5, y + k + 0.5)));
  const cellsOf = (s) => [...s.grid.stair.keys()].filter((c) => s.grid.stair[c]);
  // the first piece as it was before the foot was looked at: from 3 ahead of the feet, 14 long, wherever no ground is
  const oldFirst = (s, x, y, dir) => {
    const a = x + dir * 3, z = a + dir * 14, out = [];
    for (let j = y - 3; j <= y + 1; j++)
      for (let i = Math.floor(Math.min(a, z)); i <= Math.floor(Math.max(a, z)); i++)
        if (!isGround(s, i + 0.5, j + 0.5)) out.push(j * s.level.size.w + i);
    return out;
  };
  const firstPiece = (s, b) => {
    const want = oldFirst(s, b.x, b.y, b.dir);
    if (!give(s, b, 'build')) return {want, got: []};
    until(s, () => s.steps.length, 3);
    return {want, got: cellsOf(s), d: s.steps[0]};
  };
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

  for (const dir of [1, -1]) for (const water of [true, false]) for (const rounded of [false, true]) {
    const what = 'heading ' + dir + ' at a ' + (rounded ? 'rounded' : 'sharp') + ' brink over ' + (water ? 'water' : 'a pit');
    let open = 0, lost = 0, short = 0, refused = 0;
    for (let k = 0; k < 60; k++) {
      const x = dir > 0 ? 154 + k / 10 : 160 + k / 10;                  // every tenth of the last 6 units of the bank
      const s = chasm(dir, {water, rounded}), b = stand(s, dir, x), y = b.y;
      if (!give(s, b, 'build')) { refused++; continue; }
      finishStair(s, b);
      open += holes(s, x, y, dir).length > 0;
      const three = [30, 40, 50].map((back) => stand(s, dir, x - dir * back));
      run(s, 14);
      lost += s.lost;
      short += three.filter((f) => !(f.alive && (dir > 0 ? f.x > 225 : f.x < 95) && f.y === 100)).length;
    }
    check(open === 0 && refused === 0, 'R2 ' + what + ': no empty column between the bank and the stair, ' + open + ' of 60 starts had one (' + refused + ' refused)');
    check(lost === 0 && short === 0, 'R2 ' + what + ': three who follow walk on, lost ' + lost + ', not over ' + short);
  }
  for (const dir of [1, -1]) {
    const way = ' heading ' + dir;
    const at = (back) => dir > 0 ? 160 - back : 160 + back;              // `back` units short of the edge
    for (const rounded of [false, true]) {
      let other = 0;
      // (on the rounded bank only from 5 back: nearer, the builder itself stands on the lower columns)
      for (const back of [3, 3.1, 3.5, 4, 5, 6.3, 10, 30]) {
        const s = chasm(dir, {rounded}), b = stand(s, dir, at(back)), x = b.x, y = b.y;
        const {want, got, d} = firstPiece(s, b);
        other += !(same(want, got) && d.x0 === x + dir * 3 && d.len === dir * 14 && d.top === y - 3 + 4.2 - 4.2);
      }
      check(other === 0, 'R2 begun 3 units or more back' + way + (rounded ? ' on a rounded bank' : '') + ': the first piece is as it was, ' + other + ' differ');
    }
    {   // written out: 10 back, columns 153 to 167 (mirrored 152 to 166), rows 97 to 99, and rows 100, 101 where the bank is not
      const s = chasm(dir), b = stand(s, dir, at(10)), {got} = firstPiece(s, b);
      const m = (i) => dir > 0 ? i : 319 - i, x0 = dir > 0 ? 153 : 152, x1 = dir > 0 ? 167 : 166;
      const want = [];
      for (let j = 97; j <= 101; j++) for (let i = x0; i <= x1; i++) if (j < 100 || (dir > 0 ? i >= 160 : i <= 159)) want.push(j * 320 + i);
      check(same(want, got), 'R2 10 back' + way + ': the first piece is columns ' + x0 + ' to ' + x1 + ', got ' + got.length + ' cells of ' + want.length);
    }
    {   // half a unit short of the edge: one longer piece, back to the column next to the builder's, far end where it was
      const s = chasm(dir), x = dir > 0 ? 159.5 : 160.5, b = stand(s, dir, x), {got, d} = firstPiece(s, b);
      const x0 = dir > 0 ? 160 : 143, x1 = dir > 0 ? 176 : 159;
      const want = [];
      for (let j = 97; j <= 101; j++) for (let i = x0; i <= x1; i++) want.push(j * 320 + i);
      check(same(want, got) && s.steps.length === 1 && d.i0 === x0 && d.i1 === x1 && b.x === x + dir * 11 && b.y === 97,
        'R2 half a unit short' + way + ': one piece from column ' + x0 + ' to ' + x1 + ', got ' + (d ? d.i0 + ' to ' + d.i1 : 'none') + ', builder at ' + b.x);
    }
    {   // the gap is a ford: floor 5 below the bank, under water. Whoever follows would walk into it, not fall
      const s = chasm(dir, {water: false});
      for (let j = 100; j < 140; j++) for (let i = 160; i < 220; i++) {
        const c = j * 320 + (dir > 0 ? i : 319 - i);
        s.grid.solid[c] = j < 105 ? 0 : 1; s.grid.water[c] = j < 105 ? 1 : 0;
      }
      const b = stand(s, dir, at(0.5));
      give(s, b, 'build');
      finishStair(s, b);
      const f = stand(s, dir, at(20));
      run(s, 14);
      check(f.alive && s.lost === 0, 'R2 a brink above a shallow pool' + way + ': the follower does not walk into the water, lost ' + s.lost);
    }
    {   // a second Build at the very end of a stair over water
      let open = 0, wet = 0, tried = 0;
      for (let k = 0; k < 30; k++) {
        const s = chasm(dir, {water: true}), x = dir > 0 ? 40 : 280;
        for (let j = 100; j < 400; j++) for (let i = 60; i < 260; i++) {        // the bank ends at 60, water to 260
          const c = j * 320 + (dir > 0 ? i : 319 - i);
          s.grid.solid[c] = j >= 390 ? 1 : 0; s.grid.water[c] = j >= 150 && j < 390 ? 1 : 0;
        }
        const first = stand(s, dir, x);
        give(s, first, 'build');
        finishStair(s, first);
        first.alive = false;
        const cols = cellsOf(s).map((c) => c % 320), tip = dir > 0 ? Math.max(...cols) + 1 : Math.min(...cols);
        const at2 = tip - dir * (3 - k / 10) - (dir > 0 ? 0 : 0.05);       // each tenth of the stair's last 3 units
        let y = 30; while (!isSolid(s, at2, y + 0.5)) y++;
        const b = put(s, at2, dir, y);
        if (!give(s, b, 'build')) continue;
        tried++;
        finishStair(s, b);
        open += holes(s, at2, y, dir).length > 0;
        // a follower from the bank, up the first stair and on to the second
        b.alive = false;
        const f = stand(s, dir, x - dir * 8);
        let past = false;
        until(s, () => { if ((f.x - (tip + dir * 30)) * dir > 0) past = true; return past || f.state === 'dead'; }, 20);
        wet += !past;
      }
      check(tried === 30 && open === 0, 'R2 a second stair from the end of a stair' + way + ' joins it: ' + open + ' of ' + tried + ' left a hole');
      check(tried === 30 && wet === 0, 'R2 and a walker goes up both' + way + ': ' + wet + ' did not');
    }
    // a roof over the brink, over the two columns the piece must reach back over and no others
    const low = (rows, what, stale) => {
      const s = chasm(dir, {roof: [[160, rows[0], 162, rows[1]]]}), b = stand(s, dir, at(0.5)), n = s.counts.build, was = solidSum(s);
      if (stale) b.baked = true;                          // as one is left that has dug the pictured shaft
      const ok = give(s, b, 'build');
      run(s, 2);
      check(!ok && s.refusal.code === 'noRoom' && s.counts.build === n && b.state === 'walk' && solidSum(s) === was,
        'R2 ' + what + way + ': refused and kept, got ' + (ok ? 'taken' : s.refusal.code));
    };
    low([40, 80], 'a low roof over the brink', false);
    low([80, 83], 'a thin ledge at head height over the brink', false);
    low([80, 83], 'the same ledge, for a lemming that has used the pictured shaft', true);
    {
      const s = chasm(dir, {roof: [[160, 40, 162, 79]]}), b = stand(s, dir, at(0.5)), y = b.y;
      const ok = give(s, b, 'build');
      finishStair(s, b);
      check(ok && holes(s, at(0.5), y, dir).length === 0, 'R2 a roof over the brink with just room under it' + way + ': taken and joined');
    }
    // slopes that whoever follows does not fall on: the first piece is as it was
    for (const [name, ground, back] of [
      ['a slope down of 4 a column', (i) => Math.min(300, 100 + 4 * Math.max(0, i - 159)), 0.5],
      ['a slope down of 9 a column', (i) => Math.min(300, 100 + 9 * Math.max(0, i - 159)), 0.5],
      ['a curb 5 high going up', (i) => i < 160 ? 100 : 95, 0.5],
      ['a slope down and up again', (i) => 100 + Math.max(0, 16 - 4 * Math.abs(i - 163)), 0.5]]) {
      const s = chasm(dir, {ground}), b = stand(s, dir, at(back));
      const f = stand(s, dir, at(back + 12));
      const {want, got, d} = firstPiece(s, b);
      finishStair(s, b);
      run(s, 4);
      check(same(want, got) && d.len === dir * 14 && f.alive && s.lost === 0,
        'R2 ' + name + way + ': the first piece is as it was (' + got.length + ' cells of ' + want.length + ') and nobody falls');
    }
  }
}

