// All drawing, the camera, the HUD, input, the demo's ghost finger and film mode. The rules are in rules.js.
import * as rules from './rules.js';
import {STAIR, STEP_TIME, EXIT_TIME, TIP, JOB_KEYS, tip} from './rules.js';
import {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} from './replay.js';

const SPR = {w: 55, h: 68.75, feet: 0.86, fw: 256, fh: 320, cols: 8};       // one sprite frame in level units and in sheet pixels
// the sheet: 0 to 7 walk; single poses; four frames each of digging down, tunnelling ahead and laying a step; then leaving by the door, seen from behind
const FRAME = {guard: 8, fall: 9, fall2: 10, float: 11, climb: 12, front: 13, land: 14, wave: 15, dig: 16, tunnel: 20, build: 24, exitA: 28, exitB: 29, exitC: 30};
// each job: its name, and for the three that dig a small arrow showing which way (how many there are comes from the level)
const JOB_LOOK = {
  guard: ['Guard', ''], dig: ['Dig', 'M12 5v13M6.5 12.5L12 18l5.5-5.5'], tunnel: ['Tunnel', 'M5 12h13M12.5 6.5L18 12l-5.5 5.5'],
  slant: ['Slant', 'M7 7l10 10M17 9.5V17H9.5'], climb: ['Climb', 'M12 19V6M6.5 11.5L12 6l5.5 5.5'], glide: ['Glide', ''], build: ['Build', '']
};
const SAY = {pick: 'Now tap a lemming to give it the job.', none: 'None of that job left.'};
const FILM = /[?&]film=1/.test(location.search);

function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

// a box blur of an RGBA picture, LW by LH, returned as RGB: each sample becomes the average of those within r of it
function soften(src, LW, LH, r) {
  const a = new Float32Array(LW * LH * 3), out = new Uint8ClampedArray(LW * LH * 3);
  for (let j = 0; j < LH; j++) for (let k = 0; k < 3; k++) {
    let sum = 0, n = 0;
    for (let i = -r; i < LW; i++) {
      const add = i + r, sub = i - r - 1;
      if (add < LW) { sum += src[(j * LW + add) * 4 + k]; n++; }
      if (sub >= 0) { sum -= src[(j * LW + sub) * 4 + k]; n--; }
      if (i >= 0) a[(j * LW + i) * 3 + k] = sum / n;
    }
  }
  for (let i = 0; i < LW; i++) for (let k = 0; k < 3; k++) {
    let sum = 0, n = 0;
    for (let j = -r; j < LH; j++) {
      const add = j + r, sub = j - r - 1;
      if (add < LH) { sum += a[(add * LW + i) * 3 + k]; n++; }
      if (sub >= 0) { sum -= a[(sub * LW + i) * 3 + k]; n--; }
      if (j >= 0) out[(j * LW + i) * 3 + k] = sum / n;
    }
  }
  return out;
}

function load(src) {
  return new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('could not load ' + src)); im.src = src; });
}
async function fetchOk(src) {
  const r = await fetch(src);
  if (!r.ok) throw new Error('could not load ' + src);
  return r;
}

// startGame(name) fetches the level's files from levels/name/. A packed page, which may fetch nothing, hands them over instead:
//   opts.levels  the names of every level on the page, in order; with more than one, arrows beside the title step through them
//   opts.data    for each name {level, cells, script, sample}: level.json parsed, mask.bin as bytes, demo.js's list, and start.jpg as a
//                data: address (a page opened from disk may not read the pixels of a picture file). The pictures still load from their files.
export function startGame(levelName, opts = {}) {
  const canvas = document.getElementById('view'), ctx = canvas.getContext('2d'), stage = document.getElementById('stage');
  const $ = (id) => document.getElementById(id);
  const UI = {hint: $('hintText'), who: $('whoText'), home: $('cHome'), out: $('cOut'), time: $('cTime'), tray: $('tray'),
    finger: $('finger'), end: $('end'), endTitle: $('endTitle'), endText: $('endText'), pauseIcon: $('pauseIcon'), jobs: {}, n: {}};
  const IMG = {}, G = {};
  let level, cells, script, way, doorway, LW, LH, PX, layer, lctx, holes, hctx, scratch, sctx, dirty = null, filmNow = 0;
  const names = opts.levels ?? [levelName];
  let wanted = levelName, loads = 0, running = false, letGo = () => {}, fingers = () => 0;       // letGo forgets any finger or mouse held on the level; fingers counts them

  function nowMs() { return FILM ? filmNow : performance.now(); }

  // ---------------------------------------------------------------- the play area: what the menus leave free

  // In CSS pixels down the stage, measured from the real menus every time, so a turned or resized screen is measured again.
  // top: the foot of the counters. tray: the head of the job tray. talk: the head of the hint lines, which lie over the foot of the play area.
  function menus() {
    const chips = $('chips'), h = stage.clientHeight;
    return {h, w: stage.clientWidth, top: chips.offsetTop + chips.offsetHeight, tray: UI.tray.offsetTop, talk: $('talk').offsetTop};
  }
  // Where the middle of the view may be, in level units, at a scale of z canvas pixels to the unit. Up and down it may go past the level by the
  // height of the menus, so the top of the level can be brought below the top menus and its foot above the tray.
  function inside(x, y, z, dpr) {
    const m = menus(), vw = canvas.width / z, vh = canvas.height / z, u = dpr / z;
    return [Math.min(LW - vw / 2, Math.max(vw / 2, x)), Math.min(LH - vh / 2 + (m.h - m.tray) * u, Math.max(vh / 2 - m.top * u, y))];
  }

  // ---------------------------------------------------------------- drawing changes to the ground

  function showBuilt(x0, y0, x1, y1) {
    lctx.drawImage(IMG.built, x0 * PX, y0 * PX, (x1 - x0) * PX, (y1 - y0) * PX, x0 * PX, y0 * PX, (x1 - x0) * PX, (y1 - y0) * PX);
  }

  // The inside of a hole the player has made, away from the two places the level picture already knows. Shaded to match the path-traced
  // cavities, whose colours these are: in snow a pale blue-grey back wall with a lighter left face, in soil a dark brown one lit on its right;
  // tunnels darken toward a bright floor lip. Worked out cell by cell from the shape of the opening, then drawn smooth at picture scale.
  function paintHoles() {
    if (!dirty) return;
    const {solid, dug} = G.grid;
    const P = 30, i0 = Math.max(0, dirty[0] - P), j0 = Math.max(0, dirty[1] - P), i1 = Math.min(LW - 1, dirty[2] + P), j1 = Math.min(LH - 1, dirty[3] + P), w = i1 - i0 + 1, h = j1 - j0 + 1;
    dirty = null;
    const img = sctx.createImageData(w, h), d = img.data, pic = IMG.soft, R = 28;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const c = j * LW + i;
      if (!dug[c] || solid[c]) continue;
      let dl = 0, dr = 0, up = 0, dn = 0;
      while (dl < R && i - dl - 1 >= 0 && !solid[c - dl - 1]) dl++;
      while (dr < R && i + dr + 1 < LW && !solid[c + dr + 1]) dr++;
      while (up < R && j - up - 1 >= 0 && !solid[c - (up + 1) * LW]) up++;
      while (dn < R && j + dn + 1 < LH && !solid[c + (dn + 1) * LW]) dn++;
      const pr = pic[c * 3] / 255, pg = pic[c * 3 + 1] / 255, pb = pic[c * 3 + 2] / 255, soil = G.hasEarth ? G.grid.earth[c] === 1 : pr - pb > 0.10;
      const wide = dl + dr + 1, tall = up + dn + 1, sh = smooth(0.7, 1.4, tall / wide), t = dl / Math.max(1, wide - 1), v = up / Math.max(1, tall - 1);
      let r, g, b;
      if (!soil) {
        const m = (1 - 0.03 * t) * sh + (1 - 0.13 * v) * (1 - sh), lf = 0.62 * sh * (1 - smooth(0, 0.3, t));
        r = pr * 0.823 * m; g = pg * 0.861 * m; b = pb * 0.905 * m;
        r += (0.84 - r) * lf; g += (0.855 - g) * lf; b += (0.865 - b) * lf;
        if (dn <= 2) { const f = dn === 0 ? 0.9 : dn === 1 ? 0.6 : 0.28; r += (0.874 - r) * f; g += (0.886 - g) * f; b += (0.90 - b) * f; }
      } else {
        const m = (0.84 + 0.5 * smooth(0.5, 0.9, t)) * sh + (1 - 0.1 * v) * (1 - sh);
        r = Math.min(0.44, pr * 0.68) * m; g = Math.min(0.30, pg * 0.58) * m; b = Math.min(0.17, pb * 0.43) * m;
        if (dn <= 2) { const f = dn === 0 ? 0.8 : dn === 1 ? 0.5 : 0.22; r += (Math.min(0.62, pr * 1.02) - r) * f; g += (Math.min(0.45, pg * 0.96) - g) * f; b += (Math.min(0.30, pb * 0.9) - b) * f; }
      }
      const o = ((j - j0) * w + (i - i0)) * 4;
      d[o] = r * 255; d[o + 1] = g * 255; d[o + 2] = b * 255; d[o + 3] = 255;
    }
    sctx.clearRect(0, 0, scratch.width, scratch.height);
    sctx.putImageData(img, 0, 0);
    // only the middle of what was worked out is drawn, so its border blends with neighbours already there
    const m = 4, a0 = i0 + m, b0 = j0 + m, aw = w - 2 * m, bh = h - 2 * m;
    if (aw <= 0 || bh <= 0) return;
    // The box is snapped to whole picture pixels. On a fraction of a pixel the edge row is only partly cleared but wholly added to again
    // below, so it brightens each time the box passes, which left stripes down every fresh shaft.
    const X = Math.round(a0 * PX), Y = Math.round(b0 * PX), W = Math.round((a0 + aw) * PX) - X, H = Math.round((b0 + bh) * PX) - Y;
    hctx.save(); hctx.beginPath(); hctx.rect(X, Y, W, H); hctx.clip(); hctx.clearRect(X, Y, W, H); hctx.imageSmoothingQuality = 'high';
    // nine copies, each a fraction of a unit off and a ninth as strong, add up to the same picture with its edges softened: slopes come out smooth instead of stepped
    hctx.globalCompositeOperation = 'lighter'; hctx.globalAlpha = 1 / 9;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) hctx.drawImage(scratch, 0, 0, w, h, (i0 + dx * 0.62) * PX, (j0 + dy * 0.62) * PX, w * PX, h * PX);
    hctx.restore();
  }

  // a new step: the stair the picture knows shows its next slice; any other is drawn as a twig
  function drawStep({top, th, baked, q, i0, i1, j0}) {
    if (baked) {
      const P = level.stair.picture, x = level.stair.x;
      const xa = q === 0 ? P.x0 : x + q * STAIR.run, xb = q === STAIR.n - 1 ? P.x1 : x + (q + 1) * STAIR.run;
      showBuilt(xa, P.y0, xb, P.y1);
      if (q < STAIR.n - 1) for (let k = 0; k < 6; k++) { lctx.globalAlpha = 0.85 - k * 0.14; showBuilt(xb + k * 2, P.y0, xb + k * 2 + 2, P.y1); }     // a soft leading edge, so the pool under the stair does not change along a hard line
      lctx.globalAlpha = 1;
      return;
    }
    const X = i0 * PX, Y = top * PX, W = (i1 - i0 + 1) * PX, H = th * PX, tilt = ((i0 * 7 + j0 * 3) % 5 - 2) * 0.012, g = lctx.createLinearGradient(0, Y, 0, Y + H);
    g.addColorStop(0, '#b08a5e'); g.addColorStop(0.35, '#8a6540'); g.addColorStop(1, '#54381f');
    const pill = (x, y) => { lctx.beginPath(); if (lctx.roundRect) lctx.roundRect(x, y, W, H, H / 2); else lctx.rect(x, y, W, H); lctx.fill(); };
    lctx.save(); lctx.translate(X + W / 2, Y + H / 2); lctx.rotate(tilt); lctx.translate(-W / 2, -H / 2);
    lctx.fillStyle = 'rgba(30,24,22,.28)'; pill(1, 2.5);                                                    // its shadow
    lctx.fillStyle = g; pill(0, 0);
    lctx.fillStyle = 'rgba(232,206,160,.55)'; lctx.fillRect(H * 0.5, H * 0.14, W - H, Math.max(1, H * 0.13));       // the light along its top
    lctx.fillStyle = 'rgba(40,24,12,.5)'; lctx.beginPath(); lctx.ellipse(W * (0.3 + 0.4 * ((i0 * 13) % 7) / 7), H * 0.55, H * 0.16, H * 0.11, 0, 0, 7); lctx.fill(); lctx.restore();   // a knot
  }

  // ---------------------------------------------------------------- particles and clouds

  function puff(x, y, n, col, up) {
    for (let i = 0; i < n; i++) G.parts.push({x: x + (Math.random() - 0.5) * 8, y: y - Math.random() * 3, vx: (Math.random() - 0.5) * 34, vy: -up * (0.4 + Math.random()), t: 0, life: 0.5 + Math.random() * 0.4, r: 1 + Math.random() * 1.6, col});
  }
  // snow or soil at a spot: from the map where it says (bit 3), else from the level's snow line, else from the picture's colour
  const chips = (x, y) => (G.hasEarth || level.snowLineY === undefined ? soilAt(x, y) : y >= level.snowLineY) ? '120,86,56' : '245,248,255';

  // Losing one is gentle, and the cloud it goes in tells you what happened: powder where it came down on snow, a low spreading cloud of dust on dry earth,
  // a splash and a rising wisp of mist at the pool.  kind: 0 snow, 1 dust, 2 mist (the rows of puffs in the picture file)
  function poof(x, y, kind) {
    const R = Math.random;
    for (let i = 0; i < (kind === 2 ? 9 : 12); i++) {
      const mid = i < 3, a = i / 12 * 6.283 + R() * 0.5;
      let r = mid ? R() * 3 : 5 + R() * 5, v = mid ? 3 + R() * 5 : 17 + R() * 16, vx = Math.cos(a) * v, vy = Math.sin(a) * v * 0.8 - 6, life = (mid ? 0.55 : 0.8) + R() * 0.4, s0 = (mid ? 22 : 15) + R() * 6, s1 = (mid ? 40 : 32) + R() * 16, oy = Math.sin(a) * r * 0.85, lift = 3;
      if (kind === 1) { vx = Math.cos(a) * v * 1.5; vy = -Math.abs(Math.sin(a)) * v * 0.3 - 2; oy = -Math.abs(oy) * 0.5 + 7; life *= 1.45; s1 += 6; lift = 1.2; }          // dust rolls out along the ground and hangs
      if (kind === 2) { vx = Math.cos(a) * v * 0.45; vy = -(14 + R() * 22); oy = 6 - R() * 6; life *= 1.15; s0 -= 2; lift = 9; }                                     // mist goes up and thins
      G.clouds.push({x: x + Math.cos(a) * r, y: y + oy, vx, vy, t: -R() * 0.05, life, s0, s1, rot: R() * 6.283, vr: (R() - 0.5) * 1.2, k: i % 3, kind, lift});
    }
    if (kind === 0) for (let i = 0; i < 7; i++) G.parts.push({x: x + (R() - 0.5) * 22, y: y - R() * 10, vx: (R() - 0.5) * 14, vy: -10 - R() * 16, t: 0, life: 1.0 + R() * 0.6, r: 0.5 + R() * 0.6, col: '250,252,255', g: 26});      // a few flakes sift down
    if (kind === 1) for (let i = 0; i < 7; i++) G.parts.push({x: x + (R() - 0.5) * 14, y: y + 10, vx: (R() - 0.5) * 70, vy: -18 - R() * 34, t: 0, life: 0.5 + R() * 0.3, r: 0.5 + R() * 0.7, col: '128,96,66', g: 150});        // crumbs of earth hop
    if (kind === 2) for (let i = 0; i < 14; i++) { const a = -1.571 + (R() - 0.5) * 1.9, v = 38 + R() * 46; G.parts.push({x: x + (R() - 0.5) * 8, y: y + 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.55 + R() * 0.35, r: 0.5 + R() * 0.8, col: '216,238,246', g: 190}); }   // a crown of drops
  }
  function soilAt(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    if (i < 0 || j < 0 || i >= LW || j >= LH) return false;
    if (G.hasEarth) return G.grid.earth[j * LW + i] === 1;
    const c = (j * LW + i) * 3;
    return IMG.soft[c] - IMG.soft[c + 2] > 26;
  }
  function waterTop(x, y) {
    let j = y - 2;
    while (j > y - 40 && rules.isWater(G, x, j - 1)) j--;
    return j;
  }
  function moveEffects(dt) {
    for (const p of G.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 120) * dt; }
    G.parts = G.parts.filter((p) => p.t < p.life);
    for (const c of G.clouds) {
      c.t += dt;
      if (c.t > 0) { const drag = Math.exp(-2.6 * dt); c.vx *= drag; c.vy = c.vy * drag - c.lift * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt; }
    }
    G.clouds = G.clouds.filter((c) => c.t < c.life);
    for (const r of G.rings) r.t += dt;
    G.rings = G.rings.filter((r) => r.t < 0.9);
  }

  // ---------------------------------------------------------------- what the rules report

  const ON = {
    say: () => hud(),
    spawn: ({lem}) => { lem.ph = Math.random(); },
    woodCleared: ({i, j}) => lctx.clearRect(i * PX - 1, j * PX - 1, PX + 2, PX + 2),
    dug: ({i0, j0, i1, j1, baked}) => {
      if (baked) { showBuilt(level.shaft.x0, j0 - 3, level.shaft.x1, j1 + 3); return; }
      if (!dirty) dirty = [i0, j0, i1, j1];
      else dirty = [Math.min(dirty[0], i0), Math.min(dirty[1], j0), Math.max(dirty[2], i1), Math.max(dirty[3], j1)];
    },
    digging: ({lem, dt}) => { if (Math.random() < dt * 14) puff(lem.x, lem.y - 4, 1, chips(lem.x, lem.y), 50); },
    tunnelling: ({lem, fx, dt}) => { if (Math.random() < dt * 12) puff(fx, lem.y - 10, 1, chips(fx, G.hasEarth ? lem.y - 10 : lem.y), 40); },
    shaftThrough: ({y}) => showBuilt(level.shaft.x0, y - 6, level.shaft.belowX1, y + 60),
    landed: ({lem, drop}) => { if (drop > 40) puff(lem.x, lem.y, 6, G.hasEarth ? chips(lem.x, lem.y + 2) : '245,248,255', 20); },
    step: drawStep,
    stepPlaced: ({lem}) => puff(lem.x + lem.dir * 4, lem.y, 2, '150,120,84', 14),
    lost: ({x, y, how}) => {
      poof(x, y - 14, how === 'water' ? 2 : (soilAt(x, y + 3) ? 1 : 0));
      if (how === 'water') for (let k = 0; k < 3; k++) G.rings.push({x, y: level.waterRingY ?? waterTop(x, y), t: -k * 0.2});
    },
    over: ({won}) => {
      UI.endTitle.textContent = won ? 'Level complete' : 'Not enough made it';
      UI.endText.textContent = G.home + ' of ' + level.total + ' are home. This level asks for ' + level.need + '.' + (won ? '' : (level.text.lostHint ?? ''));
      $('endAgain').textContent = G.auto ? 'Play it yourself' : (won ? 'Play again' : 'Try again');
      UI.end.style.display = 'grid'; G.endAt = nowMs(); hud();
    }
  };
  const emit = (type, data) => ON[type](data);

  // ---------------------------------------------------------------- the game, as the page runs it

  const overview = () => ({x: level.camera?.overview?.x ?? LW / 2, y: level.camera?.overview?.y ?? LH / 2, z: 1});

  function makeTray() {
    JOB_KEYS.forEach((key, k) => {
      const [name, arrow] = JOB_LOOK[key], b = document.createElement('button');
      b.className = 'job'; b.setAttribute('aria-label', name);
      b.innerHTML = '<span class="pic" style="background-position:' + (-42 * k) + 'px 0">' + (arrow ? '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + arrow + '"/></svg>' : '') + '</span><b>' + name + '</b><i></i>';
      b.addEventListener('click', () => { touched(); pickJob(key); });
      UI.tray.appendChild(b); UI.jobs[key] = b; UI.n[key] = b.querySelector('i');
    });
  }

  function reset(auto) {
    dirty = null;
    hctx.clearRect(0, 0, holes.width, holes.height);
    lctx.clearRect(0, 0, layer.width, layer.height);
    rules.createGame(level, cells, emit, G);
    Object.assign(G, {paused: false, speed: 1, sel: -1, parts: [], clouds: [], rings: [], auto: auto, lastTouch: -1e9, script: {}, tap: null, zoomed: false, camHold: 0, wide: false, given: null,
      cam: overview(), camTo: overview()});
    UI.end.style.display = 'none'; G.speed = $('fast').classList.contains('on') ? 2.5 : 1; $('zoom').classList.toggle('on', !!auto);
    UI.pauseIcon.setAttribute('d', 'M9 6v12M15 6v12'); $('pause').setAttribute('aria-label', 'Pause'); hud();
  }
  function say(t) { rules.say(G, t); }
  function give(b, job) {
    const ok = rules.give(G, b, job);
    if (ok) G.given = {id: b.id, at: nowMs()};
    return ok;
  }
  function hud() {
    UI.home.textContent = 'Home ' + G.home + ' of ' + level.total; UI.out.textContent = 'Out ' + G.lems.filter((b) => b.alive).length;
    const s = Math.floor(G.time);
    UI.time.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    for (const k of JOB_KEYS) { UI.n[k].textContent = G.counts[k]; UI.jobs[k].classList.toggle('sel', G.job === k); UI.jobs[k].classList.toggle('none', G.counts[k] <= 0); }
    UI.hint.textContent = G.say; UI.who.textContent = G.auto ? 'Playing itself. Tap a job to take over.' : 'You are playing. Tap here to watch the demo.'; UI.who.disabled = G.auto;
  }
  function pickJob(k) {
    const b = UI.jobs[k];
    b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 140);
    if (G.counts[k] <= 0) { say(k === 'climb' ? tip(level, 'climb') : SAY.none); return; }
    G.job = G.job === k ? null : k; G.armedAt = nowMs(); say(G.job ? tip(level, k) + ' ' + SAY.pick : level.text.start);
  }

  function step(dtReal) {
    if (G.paused || G.over) return;
    // time slows while a job is being handed out
    const dt = dtReal * G.speed * (G.auto ? AUTO_SPEED : 1) * (G.tap ? TAP_SLOW : (G.job && !G.auto && nowMs() - G.armedAt < 5000 ? 0.35 : 1));
    rules.step(G, dt);
    moveEffects(dt);
    if (!G.auto && !G.over && !G.nudged && G.home === 0 && G.time - G.lastJob > 75) { G.nudged = true; say('Nothing moving forward? The round arrow at the top starts the level again.'); }
    if (Math.floor(G.time * 2) !== Math.floor((G.time - dt) * 2)) hud();
  }

  // ---------------------------------------------------------------- one frame

  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - (frame.last || now)) / 1000); frame.last = now; tick(now, dt); }
  function tick(now, dt) {
    autoplay(now); step(dt); follow(now, dt);
    const dpr = Math.min(2, window.devicePixelRatio || 1), cw = stage.clientWidth, ch = stage.clientHeight, w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    // the camera eases toward where it should look.  At zoom 1 the whole level fills the stage
    const c = G.cam, to = G.camTo, k = Math.min(1, dt * 3.2);
    c.x += (to.x - c.x) * k; c.y += (to.y - c.y) * k; c.z += (to.z - c.z) * k;
    const fit = Math.max(w / LW, h / LH), z = fit * c.z, vw = w / z, vh = h / z, [cx, cy] = inside(c.x, c.y, z, dpr);
    G.view = {z, x0: cx - vw / 2, y0: cy - vh / 2, dpr, fit};
    draw(z);
    clearHints();
  }

  // ---------------------------------------------------------------- keeping the action out from under the menus

  // The middle of the view, moved as little as it can be from (x, y) so that the lemmings in `list` (most wanted first) are in the play area,
  // above the hint lines. One that cannot be fitted in beside those before it is passed over.
  function frameOn(list, x, y, z, dpr) {
    const m = menus(), s = z / dpr;                                              // s: CSS pixels to the level unit
    const foot = m.talk - m.top >= 100 * s ? m.talk : m.tray;                    // a screen on its side has no room to spare above the hints
    // Where some cannot be fitted in, the view leans their way as far as the others allow, so that they stay on the screen if they can.
    const fit = (now, ats, before, after, p, q, size) => {
      let lo = -1e9, hi = 1e9, lean = 0;
      for (const [at, more] of ats) {
        const a = at + after + more - (q - size / 2) / s, b = at - before + (size / 2 - p) / s;
        if (a <= b && Math.max(lo, a) <= Math.min(hi, b)) { lo = Math.max(lo, a); hi = Math.min(hi, b); }
        else if (!lean) lean = a > hi ? 1 : -1;
      }
      const slack = Math.max(0, Math.min(24, (hi - lo) / 4)), want = lean > 0 ? hi : lean < 0 ? lo : now;
      return Math.min(hi - slack, Math.max(lo + slack, want));
    };
    const [x0, y0] = inside(x, y, z, dpr);
    // a lemming stands from about 50 units above its feet; the extra below is room for it to move while the view catches up
    return inside(fit(x0, list.map((b) => [b.x, 0]), 30, 30, 0, m.w, m.w), fit(y0, list.map((b) => [b.y, b.state === 'fall' && !b.gliding ? 70 : 0]), 54, 28, m.top, foot, m.h), z, dpr);
  }

  // those out and not yet home, most wanted first: the one just given a job, then the furthest along (lowest down, then nearest the door), then guards
  function action(now) {
    const given = G.given && now - G.given.at < 4000 ? G.given.id : -1;
    const rank = (b) => b.id === given ? 3e4 : (b.state === 'guard' ? 0 : 2e4) + b.y - Math.abs(b.x - level.door.x) / 1000;
    return G.lems.filter((b) => b.alive && b.state !== 'dead').sort((a, b) => rank(b) - rank(a));
  }

  // glide the view the camera is heading for toward a new middle: eased, and never faster than `max` CSS pixels a second
  function glideTo(x, y, dt, max, s) {
    const to = G.camTo, most = max * dt / s, ease = Math.min(1, dt * 2.5), by = (d) => Math.max(-most, Math.min(most, d * ease));
    to.x += by(x - to.x); to.y += by(y - to.y);
  }

  // While you are playing and have not dragged or pinched lately, the view keeps the lemmings out from under the menus.
  function follow(now, dt) {
    if (G.auto || G.paused || G.over || !G.view || now < G.camHold || fingers() > 0) return;
    const list = action(now);
    if (!list.length) return;
    const {dpr, fit} = G.view, z = fit * G.camTo.z, [x0, y0] = inside(G.camTo.x, G.camTo.y, z, dpr);
    G.camTo.x = x0; G.camTo.y = y0;
    const [x, y] = frameOn(list, x0, y0, z, dpr);
    glideTo(x, y, dt, (G.job ? 110 : 190) * Math.max(1, G.speed), z / dpr);
  }

  // A hint line with a lemming under it fades nearly away. The one that is also a button lets the tap through to the lemming then.
  function clearHints() {
    const v = G.view, c = canvas.getBoundingClientRect(), s = v.z / v.dpr;
    const at = G.lems.filter((b) => b.alive).map((b) => [c.left + (b.x - v.x0) * s, c.top + (b.y - v.y0) * s]);
    for (const [el, near] of [[UI.who, Math.max(20 * s, 30)], [UI.hint, 0]]) {
      const r = el.getBoundingClientRect();
      el.classList.toggle('under', at.some(([x, y]) => x + 12 * s > r.left - near && x - 12 * s < r.right + near && y > r.top - near && y - 40 * s < r.bottom + near));
    }
  }

  function draw(z) {
    ctx.setTransform(z, 0, 0, z, -G.view.x0 * z, -G.view.y0 * z); ctx.imageSmoothingQuality = 'high';
    paintHoles();
    // past the top or foot of the level, behind the menus, its edge row is carried on
    const y1 = G.view.y0 + canvas.height / z, iw = IMG.start.naturalWidth, ih = IMG.start.naturalHeight;
    if (G.view.y0 < 0) ctx.drawImage(IMG.start, 0, 0, iw, 1, 0, G.view.y0 - 1, LW, 2 - G.view.y0);
    if (y1 > LH) ctx.drawImage(IMG.start, 0, ih - 1, iw, 1, 0, LH - 1, LW, y1 - LH + 2);
    ctx.drawImage(IMG.start, 0, 0, LW, LH); ctx.drawImage(holes, 0, 0, LW, LH); ctx.drawImage(layer, 0, 0, LW, LH);
    drawDoor();
    for (const b of G.lems.filter((b) => b.alive).sort((a, b) => a.lane - b.lane)) drawLemming(b);
    drawEffects();
  }

  function drawDoor() {
    if (!level.doorPicture) { drawPlainDoor(); return; }
    if (!(G.door > 0.01)) return;
    const D = level.doorPicture, a = Math.min(1, G.door * 2), o = Math.max(0, G.door * 2 - 1);
    ctx.globalAlpha = a; ctx.drawImage(IMG.door, 0, 0, D.tw, D.th, D.x, D.y, D.w, D.h);
    if (o > 0) { ctx.globalAlpha = o; ctx.drawImage(IMG.door, D.tw, 0, D.tw, D.th, D.x, D.y, D.w, D.h); }
    ctx.globalAlpha = 1;
  }

  // an arched outline standing on the sill: half-width hw, straight sides up to `spring`
  function arch(cx, sill, spring, hw) {
    ctx.beginPath(); ctx.moveTo(cx - hw, sill); ctx.lineTo(cx - hw, spring); ctx.arc(cx, spring, hw, Math.PI, 0); ctx.lineTo(cx + hw, sill); ctx.closePath();
  }

  // A level with no painted door gets a small red one in the wall: shapes, with the wood and the warm light cut from the door tiles.
  // Closed at G.door 0, ajar at a half, open at 1, hinged on the left.
  function drawPlainDoor() {
    const D = doorway, cx = D.cx, sill = D.sill, spring = D.arch, hw = D.r;
    const a = Math.min(1, G.door * 2), o = Math.max(0, G.door * 2 - 1);
    ctx.save();
    ctx.fillStyle = 'rgba(20,14,12,.28)'; arch(cx + 1.2, sill + 1, spring + 0.6, hw + 3.4); ctx.fill();          // shadow on the wall
    ctx.fillStyle = '#4a3426'; arch(cx, sill + 0.5, spring, hw + 2.8); ctx.fill();                              // the frame
    ctx.strokeStyle = 'rgba(214,178,132,.75)'; ctx.lineWidth = 0.7; arch(cx, sill + 0.5, spring, hw + 2.4); ctx.stroke();
    ctx.fillStyle = '#23150e'; arch(cx, sill, spring, hw); ctx.fill();                                          // the dark inside
    if (a > 0) {
      ctx.save(); arch(cx, sill, spring, hw); ctx.clip(); ctx.globalAlpha = a;
      ctx.drawImage(IMG.door, 314, 66, 16, 26, cx - hw, spring - hw, hw * 2, sill - spring + hw); ctx.restore();
    }
    const w = hw * 2 * (1 - 0.45 * a - 0.33 * o), x0 = cx - hw;                                                  // what we see of the leaf as it swings
    ctx.save(); arch(cx, sill, spring, hw); ctx.clip();
    ctx.translate(x0, 0); ctx.scale(w / (hw * 2), 1); ctx.translate(-x0, 0);
    arch(cx, sill, spring, hw); ctx.clip();
    ctx.fillStyle = '#b8372c'; ctx.fillRect(cx - hw, spring - hw, hw * 2, sill - spring + hw);
    ctx.drawImage(IMG.door, 84, 74, 28, 22, cx - hw, spring - hw, hw * 2, sill - spring + hw);
    ctx.strokeStyle = 'rgba(70,14,10,.55)'; ctx.lineWidth = 0.6; ctx.beginPath();
    for (const k of [-0.34, 0.34]) { ctx.moveTo(cx + k * hw, sill); ctx.lineTo(cx + k * hw, spring - hw); }        // planks
    ctx.stroke();
    ctx.fillStyle = 'rgba(30,8,6,' + (0.3 * o).toFixed(3) + ')'; ctx.fillRect(cx - hw, spring - hw, hw * 2, sill - spring + hw);
    ctx.fillStyle = '#f0c45a'; ctx.beginPath(); ctx.arc(cx + hw * 0.56, sill - (sill - spring) * 0.55, 1.4, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#8d8176'; ctx.fillRect(cx - hw - 3.5, sill, hw * 2 + 7, 2.2);                              // the step
    ctx.restore();
  }

  // only what shows through the doorway
  function clipToDoorway() {
    const D = doorway;
    ctx.beginPath(); ctx.moveTo(D.x0, D.sill);
    for (let k = 0; k <= 10; k++) { const x = D.x0 + (D.x1 - D.x0) * k / 10; ctx.lineTo(x, D.arch - Math.sqrt(Math.max(0, D.r * D.r - (x - D.cx) * (x - D.cx)))); }
    ctx.lineTo(D.x1, D.sill); ctx.closePath(); ctx.clip();
  }

  function drawLemming(b) {
    let fade = b.state === 'dead' ? 1 - smooth(0.1, 0.32, b.t) : 1, sc = (0.96 + 0.06 * b.lane) * (b.state === 'dead' ? 1 + 0.1 * smooth(0, 0.08, b.t) - 0.5 * smooth(0.1, 0.34, b.t) : 1), xx = b.x, yy = b.y - b.lane * 1.5, f, rot = 0, bob = 0, face = b.dir, inside = false;
    if (b.state === 'walk') f = b.turn > 0 ? FRAME.front : (b.land > 0 ? FRAME.land : Math.floor(b.ph * 8) % 8);
    else if (b.state === 'fall') { f = b.gliding ? FRAME.float : (Math.floor(b.t / 0.14) % 2 ? FRAME.fall2 : FRAME.fall); rot = b.gliding ? Math.sin(G.time * 2.2 + b.id) * 0.07 : 0; }
    else if (b.state === 'dig') { f = FRAME.dig + Math.floor(b.t * 9) % 4; bob = Math.sin(b.t * 18) * 0.5; }
    else if (b.state === 'tunnel' || b.state === 'slant') { f = FRAME.tunnel + Math.floor(b.t * 9) % 4; bob = Math.sin(b.t * 18) * 0.4; if (b.state === 'slant') rot = 0.3 * b.dir; }
    else if (b.state === 'build') { const u = Math.min(0.999, b.t / STEP_TIME); f = FRAME.build + (u < 0.2 ? 3 : u < 0.55 ? 0 : u < 0.8 ? 1 : 2); }      // straighten up, carry, lower, set down
    else if (b.state === 'guard') f = FRAME.guard;
    else if (b.state === 'exit') {
      if (b.t < b.wave) { f = FRAME.wave; face = 1; bob = -Math.abs(Math.sin(b.t * 9)) * 1.2; }                                                   // the one who makes up the number says goodbye
      else {                                                                                                                                      // up to the sill and through: smaller as it goes back, then into the light
        const W = way, u = b.t - b.wave, q = Math.min(1, Math.max(0, (u - 0.14) / (EXIT_TIME - 0.14))), e = smooth(0, 0.85, q);
        f = u < 0.14 ? FRAME.exitA : (Math.floor(u / 0.11) % 2 ? FRAME.exitB : FRAME.exitC);
        xx += (W.x - xx) * e; yy += (W.y - yy) * e; sc *= 1 + (W.s - 1) * e; inside = q > 0.62; fade = inside ? 1 - (q - 0.62) / 0.38 : 1; bob = -Math.abs(Math.sin(u * 14)) * 0.8 * (1 - e);
      }
    } else f = FRAME.fall;
    if (b.state !== 'fall' && b.state !== 'dead' && !inside) { ctx.fillStyle = 'rgba(38,56,92,' + (0.22 * fade).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(xx + 1.5, yy + 0.6, 9.5 * sc, 2.4 * sc, 0, 0, 7); ctx.fill(); }
    if (G.sel === b.id && b.state !== 'exit') { ctx.strokeStyle = '#F4C152'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(b.x, yy - 0.5, 13, 4.2, 0, 0, 7); ctx.stroke(); }
    ctx.save(); ctx.globalAlpha = Math.max(0, fade);
    if (inside) clipToDoorway();                                   // past the sill
    ctx.translate(xx, yy + bob); ctx.rotate(rot); ctx.scale(face * sc, sc);
    ctx.drawImage(IMG.lem, (f % SPR.cols) * SPR.fw + 0.5, Math.floor(f / SPR.cols) * SPR.fh + 0.5, SPR.fw - 1, SPR.fh - 1, -SPR.w / 2, -SPR.h * SPR.feet, SPR.w, SPR.h); ctx.restore();
    if (b.state === 'guard' || b.state === 'build') drawBadge(b, yy);
  }

  function drawBadge(b, yy) {
    ctx.fillStyle = 'rgba(20,16,12,.82)'; ctx.beginPath(); ctx.arc(b.x, yy - 38, 5.2, 0, 7); ctx.fill(); ctx.strokeStyle = '#F4C152'; ctx.lineWidth = 0.9; ctx.beginPath();
    if (b.state === 'guard') { ctx.arc(b.x, yy - 38, 2.9, 0, 7); ctx.moveTo(b.x - 1.6, yy - 38); ctx.lineTo(b.x + 1.6, yy - 38); }
    else { ctx.moveTo(b.x - 2.6, yy - 36); ctx.lineTo(b.x - 0.9, yy - 36); ctx.lineTo(b.x - 0.9, yy - 38); ctx.lineTo(b.x + 0.9, yy - 38); ctx.lineTo(b.x + 0.9, yy - 40); ctx.lineTo(b.x + 2.6, yy - 40); }
    ctx.stroke();
  }

  function drawEffects() {
    for (const r of G.rings) if (r.t > 0) { const u = r.t / 0.9; ctx.strokeStyle = 'rgba(225,242,246,' + (0.7 * (1 - u)).toFixed(3) + ')'; ctx.lineWidth = 1.1 - 0.5 * u; ctx.beginPath(); ctx.ellipse(r.x, r.y, 4 + 20 * u, 1.2 + 4.2 * u, 0, 0, 7); ctx.stroke(); }
    for (const c of G.clouds) {
      if (c.t <= 0) continue;
      const u = c.t / c.life, e = 1 - (1 - u) * (1 - u), sz = c.s0 + (c.s1 - c.s0) * e, al = 0.96 * smooth(0, 0.07, u) * Math.pow(1 - u, 1.25), P = 160;
      const row = c.kind * 2 * P, mist = c.kind === 2;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.globalAlpha = al * (mist ? 0.3 : c.kind === 0 ? 0.6 : 0.42); ctx.drawImage(IMG.puff, c.k * P, row + P, P, P, -sz / 2 + 1.2, -sz / 2 + 1.8, sz, sz);       // its darker copy, a little down and to the right
      ctx.globalAlpha = al; ctx.drawImage(IMG.puff, c.k * P, row, P, P, -sz / 2, -sz / 2, sz, sz); ctx.restore();
    }
    for (const p of G.parts) { ctx.fillStyle = 'rgba(' + p.col + ',' + (0.9 * (1 - p.t / p.life)).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  }

  // ---------------------------------------------------------------- playing itself, and taking over

  function toScreen(x, y) { const v = G.view; return [(x - v.x0) * v.z / v.dpr, (y - v.y0) * v.z / v.dpr]; }
  function autoplay(now) {
    if (G.over) { if (G.auto && now - G.endAt > 5000) reset(true); UI.finger.style.opacity = 0; return; }
    const f = UI.finger;
    if (!G.auto || G.paused || !G.view) { f.style.opacity = 0; return; }
    // where to look: the one digging or building, else whoever is furthest along
    const lowY = level.camera?.lowY ?? level.door.y - 42, lowLead = level.camera?.lowLead ?? 0;
    let focus = null, best = -1e9;
    for (const b of G.lems) {
      if (!b.alive) continue;
      const s = (b.state === 'dig' || b.state === 'build' ? 5000 : 0) + (b.glide ? 2000 : 0) + b.y + (b.y > lowY ? b.x : 0) - (b.state === 'guard' ? 9000 : 0);
      if (s > best) { best = s; focus = b; }
    }
    if (G.tap) focus = G.tap.b;                                                  // whoever is being tapped is what is being shown
    const {dpr, fit} = G.view, m = menus();
    if (now < G.camHold) { /* you are moving the view yourself */ }
    else if (!focus || G.wide || (!G.tap && G.time < 3.2)) {
      const o = overview(), [x, y] = frameOn(action(now), o.x, o.y, fit, dpr);
      G.camTo = {x, y, z: 1};
    } else {        // close in, on the middle of the play area
      const z = fit * 2.05, [x, y] = inside(focus.x + (focus.y > lowY ? lowLead : 0), focus.y - 30 + (m.h - m.tray - m.top) / 2 * dpr / z, z, dpr);
      G.camTo = {x, y, z: 2.05};
    }
    // a tap in progress: first the job button, then the lemming
    if (G.tap) {
      const t = now - G.tap.at, b = G.tap.b, r = UI.jobs[G.tap.job].getBoundingClientRect(), s = stage.getBoundingClientRect();
      const onButton = t > TAP_AT.press && t < TAP_AT.release;
      let px, py;
      if (t < TAP_AT.release) { px = r.left - s.left + r.width / 2; py = r.top - s.top + r.height / 2; if (t > TAP_AT.press && G.job !== G.tap.job) { G.job = G.tap.job; say(tip(level, G.tap.job)); } }
      else [px, py] = toScreen(b.x, b.y - 14);
      f.style.opacity = 1; f.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)' + (onButton || t > TAP_AT.again ? ' scale(.8)' : ''); f.classList.toggle('down', onButton || t > TAP_AT.again);
      if (t > TAP_AT.done) { G.sel = b.id; give(b, G.tap.job); G.job = null; G.tap = null; hud(); }
      return;
    }
    f.style.opacity = 0;
    const next = nextTap(G, script);
    if (next) G.tap = {...next, at: now};
  }
  /* taking over keeps the view you were watching */
  function touched() {
    G.lastTouch = nowMs();
    if (!G.auto) return;
    G.auto = false; G.tap = null; G.job = null; G.zoomed = G.cam.z > 1.02; G.camTo = {x: G.cam.x, y: G.cam.y, z: G.cam.z}; $('zoom').classList.toggle('on', G.zoomed); hud();
  }

  // ---------------------------------------------------------------- pointer, wheel and buttons

  // Put the level point (wx, wy) under the screen point (px, py) at zoom zc: what a pinch or the wheel asks for.
  function zoomAt(px, py, zc, wx, wy) {
    const v = G.view, r = canvas.getBoundingClientRect(), Z = v.fit * zc, vw = canvas.width / Z, vh = canvas.height / Z;
    const [cx, cy] = inside(wx - (px - r.left) * v.dpr / Z + vw / 2, wy - (py - r.top) * v.dpr / Z + vh / 2, Z, v.dpr);
    G.cam.z = G.camTo.z = zc; G.cam.x = G.camTo.x = cx; G.cam.y = G.camTo.y = cy;
    G.zoomed = zc > 1.02; G.camHold = nowMs() + 5000; if (!G.auto) $('zoom').classList.toggle('on', G.zoomed);
  }
  function levelPoint(px, py) { const v = G.view, r = canvas.getBoundingClientRect(); return [v.x0 + (px - r.left) * v.dpr / v.z, v.y0 + (py - r.top) * v.dpr / v.z]; }

  function listen() {
    const pts = new Map();
    let drag = null, pinch = null;
    letGo = () => { pts.clear(); drag = null; pinch = null; };
    fingers = () => pts.size;
    canvas.addEventListener('pointerdown', (e) => {
      if (!G.view) return;
      canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x: e.clientX, y: e.clientY}); if (!G.auto) touched();
      if (pts.size === 2) { const [a, b] = [...pts.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, [wx, wy] = levelPoint(mx, my); pinch = {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: G.cam.z, wx, wy}; drag = null; }
      else if (pts.size === 1) drag = {x: e.clientX, y: e.clientY, cx: G.view.x0 + canvas.width / G.view.z / 2, cy: G.view.y0 + canvas.height / G.view.z / 2, moved: false};
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId) || !G.view) return;
      pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if (pinch && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1; zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, Math.min(3.2, Math.max(1, pinch.z * d / pinch.d)), pinch.wx, pinch.wy); return; }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 8) drag.moved = true;
      if (drag.moved) { const u = G.view.dpr / G.view.z, [x, y] = inside(drag.cx - dx * u, drag.cy - dy * u, G.view.z, G.view.dpr); G.cam.x = G.camTo.x = x; G.cam.y = G.camTo.y = y; G.camHold = nowMs() + 5000; }
    });
    canvas.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; drag = null; });
    canvas.addEventListener('pointerup', (e) => {
      pts.delete(e.pointerId);
      if (pinch) { if (pts.size < 2) pinch = null; drag = null; return; }
      const d = drag;
      drag = null;
      if (!d || d.moved || !G.view || G.over || G.auto) return;
      const [x, y] = levelPoint(e.clientX, e.clientY), v = G.view;
      let best = null, bd = 1e9;
      for (const b of G.lems) { if (!b.alive) continue; const dd = Math.hypot(b.x - x, (b.y - 14) - y); if (dd < bd) { bd = dd; best = b; } }
      if (!best || bd > Math.max(20, 30 * v.dpr / v.z)) return;
      G.sel = best.id;
      if (G.job) { if (!give(best, G.job)) say('That one cannot take the job right now.'); }
      else say('Chosen. Pick a job for it.');
      hud();
    });
    canvas.addEventListener('wheel', (e) => { if (!G.view) return; e.preventDefault(); const [wx, wy] = levelPoint(e.clientX, e.clientY); zoomAt(e.clientX, e.clientY, Math.min(3.2, Math.max(1, G.cam.z * Math.exp(-e.deltaY * 0.0015))), wx, wy); }, {passive: false});
    $('pause').addEventListener('click', () => { G.paused = !G.paused; UI.pauseIcon.setAttribute('d', G.paused ? 'M8 5l11 7-11 7z' : 'M9 6v12M15 6v12'); $('pause').setAttribute('aria-label', G.paused ? 'Play' : 'Pause'); });
    $('fast').addEventListener('click', (e) => { G.speed = G.speed > 1 ? 1 : 2.5; e.currentTarget.classList.toggle('on', G.speed > 1); });
    $('zoom').addEventListener('click', (e) => {
      if (G.auto) { G.wide = !G.wide; G.camHold = 0; e.currentTarget.classList.toggle('on', !G.wide); return; }
      touched(); G.zoomed = !G.zoomed;
      const b = G.lems.find((x) => x.id === G.sel && x.alive) || G.lems.find((x) => x.alive);
      if (G.zoomed && b) G.given = {id: b.id, at: nowMs()};
      G.camTo = G.zoomed ? {x: b ? b.x : level.camera.overview.x, y: b ? b.y - 30 : level.camera.noLemmingY, z: 2.05} : overview();
      e.currentTarget.classList.toggle('on', G.zoomed);
    });
    $('endAgain').addEventListener('click', () => { G.lastTouch = nowMs(); reset(false); });
    $('endWatch').addEventListener('click', () => reset(true));
    $('again').addEventListener('click', () => { G.lastTouch = nowMs(); reset(false); });
    UI.who.addEventListener('click', () => { if (!G.auto) reset(true); });
  }

  // ---------------------------------------------------------------- start

  // Everything one level needs, read before anything on screen is touched.
  async function read(name) {
    const dir = 'levels/' + name + '/', packed = opts.data?.[name];
    const level = packed ? packed.level : await (await fetchOk(dir + 'level.json')).json();
    const demoAt = '../' + dir + 'demo.js';       // held in a name so that the packer's bundler does not sweep every level's demo in
    // a painted level has a second picture to reveal the shaft and the stair from; a flat one has neither
    const painted = level.shaft || level.stair?.picture;
    const [pictures, cells, script, sample] = await Promise.all([
      // the door tiles: the level's own, named by doorPicture.src and kept in its folder, else the shared ones
      Promise.all([dir + 'start.jpg', 'assets/lem.webp', level.doorPicture?.src ? dir + level.doorPicture.src : 'assets/door.webp', 'assets/puff.webp', ...(painted ? [dir + 'built.jpg'] : [])].map(load)),
      packed ? packed.cells : fetchOk(dir + 'mask.bin').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
      packed ? packed.script : import(demoAt).then((m) => m.default),
      packed?.sample ? load(packed.sample) : null
    ]);
    return {level, cells, script, pictures, sample};
  }

  function setUp(got) {
    ({level, cells, script} = got);
    LW = level.size.w; LH = level.size.h; PX = level.pictureWidth / LW;       // picture pixels per level unit
    const sill = level.door.y - 2;
    doorway = level.doorway ?? {x0: level.door.x - 9, x1: level.door.x + 9, sill, arch: sill - 18, cx: level.door.x, r: 9};
    way = level.wayIn ?? {x: level.door.x, y: sill, s: 0.62};
    [IMG.start, IMG.lem, IMG.door, IMG.puff, IMG.built] = got.pictures;
    document.title = level.text.title ?? 'Critter Escape: ' + level.text.name;
    canvas.setAttribute('aria-label', level.text.label ?? level.text.name + ': a cutaway of the ground with small lemmings walking through it');
    // the arrows leave less room, so the game's own name is dropped from the line above the level's
    document.querySelector('#title small').textContent = names.length > 1 ? level.text.kicker.replace(/^Critter Escape · /, '') : level.text.kicker;
    document.querySelector('#title b').textContent = level.text.name;
    layer = document.createElement('canvas'); layer.width = IMG.start.naturalWidth; layer.height = IMG.start.naturalHeight; lctx = layer.getContext('2d');
    holes = document.createElement('canvas'); holes.width = layer.width; holes.height = layer.height; hctx = holes.getContext('2d');
    scratch = document.createElement('canvas'); scratch.width = LW; scratch.height = LH; sctx = scratch.getContext('2d', {willReadFrequently: true});
    // the level picture at one sample per unit, softened: the colour of the ground a hole is cut into
    const mc = document.createElement('canvas'); mc.width = LW; mc.height = LH; const mx = mc.getContext('2d', {willReadFrequently: true});
    mx.imageSmoothingQuality = 'high'; mx.drawImage(got.sample ?? IMG.start, 0, 0, LW, LH); IMG.soft = soften(mx.getImageData(0, 0, LW, LH).data, LW, LH, 3);
  }

  // Load a level and begin it from nothing. If another is asked for while this one loads, this one is dropped.
  async function open(name, auto) {
    const mine = ++loads;
    wanted = name;
    try {
      const got = await read(name);
      if (mine !== loads) return;
      setUp(got);
      letGo(); UI.finger.style.opacity = 0; UI.finger.classList.remove('down'); $('fail').style.display = 'none';
      for (const k of Object.keys(G)) delete G[k];
      reset(auto);
    } catch (err) {
      if (mine !== loads) return;
      const f = $('fail');
      f.textContent = 'The demo could not start: ' + err.message; f.style.display = 'grid';
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { G.paused = true; UI.pauseIcon.setAttribute('d', 'M8 5l11 7-11 7z'); say('Paused, because this device asks for less motion. Press play to watch.'); }
    if (running) return;
    running = true;
    window.claude?.hot?.snapshot?.(() => ({auto: G.auto}));
    if (FILM) window.__film = (dt) => { filmNow += dt * 1000; tick(filmNow, dt); };
    else requestAnimationFrame(frame);
  }

  // the two small arrows beside the title: a testing aid for a page that holds several levels
  function makeSwitcher() {
    if (names.length < 2) return;
    $('title').classList.add('many');
    for (const [id, by] of [['prev', -1], ['next', 1]]) $(id).addEventListener('click', () => {
      const name = names[(names.indexOf(wanted) + by + names.length) % names.length];
      try { const u = new URL(location.href); u.searchParams.set('level', name); u.hash = ''; history.replaceState(null, '', u); } catch { /* some hosts keep the address to themselves */ }
      open(name, true);
    });
  }

  makeTray();
  listen();
  makeSwitcher();
  window.__demo = G; window.__step = step; window.__give = give; window.__reset = reset;      // lets a test step the game by hand
  const start = (saved) => open(wanted, saved && saved.auto === false ? false : true);
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
