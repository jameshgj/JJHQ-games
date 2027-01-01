/* Critter Escape sound: everything is synthesised at run time. No files, no globals but Sound.
   Sound.unlock()                 call inside a tap (again on later taps is fine)
   Sound.play(event,{id,pan,n})   id: lemming number (its own voice); n: step for 'build' and 'home'
   Sound.music('A'|'B'|'C'|null,{layer:'calm'|'busy'|'end'})
   Sound.setStyle(1|2|3)  Sound.ambience(bool)  Sound.mute(bool)  Sound.volume(0..1)
   'dig','tunnel','slant','glide' are one stroke each: call again for every stroke. */
/* Added for the game (nothing that changes what a sound is): hush(on) stops and restarts everything at once (the page hidden);
   quiet(on) fades the tune and the wind out or back within 0.3 s (pause), leaving the effects; music(null,{fade}); state(). */
var Sound = (function () {
  'use strict';
  var windBus, quieted = false;
  var ctx = null, fxBus, musicBus, master, noiseBuf, style = 1, vol = 0.8, muted = false;
  var tune = null, tuneName = null, wind = null, wantWind = false, timer = null;
  var runs = {}, last = {}, scaleName = 'A', ring = 1;   /* ring: how long struck notes sound */

  /* ---------- graph ---------- */
  function node(kind) { return ctx['create' + kind](); }
  function gain(v, to) { var g = node('Gain'); g.gain.value = v; if (to) g.connect(to); return g; }
  function filter(type, f, q, to) {
    var b = node('BiquadFilter'); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b;
  }
  function build(c) {
    ctx = c; tune = null; wind = null; runs = {}; last = {};
    var ceil = node('WaveShaper'), curve = new Float32Array(2049), i, x, a;
    for (i = 0; i < 2049; i++) {            /* straight to 0.5, then bends; never above 0.69 (-3.2 dBFS) */
      x = i / 1024 - 1; a = Math.abs(x);
      curve[i] = (x < 0 ? -1 : 1) * (a <= 0.5 ? a : 0.5 + 0.19 * Math.tanh((a - 0.5) / 0.19));
    }
    ceil.curve = curve; ceil.connect(ctx.destination);
    var comp = node('DynamicsCompressor');
    comp.threshold.value = -12; comp.knee.value = 6; comp.ratio.value = 12;
    comp.attack.value = 0.003; comp.release.value = 0.2; comp.connect(ceil);
    master = gain(muted ? 0 : vol * 0.8, comp);
    var lp = filter('lowpass', 6000, 0.5, master), hp = filter('highpass', 170, 0.6, lp);
    fxBus = gain(1, hp); musicBus = gain(quieted ? 0 : 0.75, hp); windBus = gain(quieted ? 0 : 1, fxBus);
    var n = Math.floor(ctx.sampleRate * 3), d;
    noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate); d = noiseBuf.getChannelData(0);
    for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    if (wantWind) startWind();
  }
  function unlock(offline) {
    try {
      if (offline) { build(offline); return; }
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        build(new AC());
        var s = node('BufferSource'); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start();
      }
      if (ctx.state !== 'running' && ctx.resume && !ctx.startRendering) ctx.resume();
    } catch (e) {}
  }

  /* ---------- building blocks ---------- */
  function env(out, t, a, dur, v) {
    var g = gain(0, out);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(v * 0.45 + 1e-4, t + a + (dur - a) * 0.6);
    g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    return g;
  }
  function osc(type, f, t, dur, to) {
    var o = node('Oscillator'); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to);
    o.start(t); o.stop(t + dur + 0.03); return o;
  }
  function vibrato(o, t, dur, rate, depth, after) {
    var l = node('Oscillator'), g = gain(0); l.frequency.value = rate;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(depth, t + (after || 0.08) + 0.05);
    l.connect(g); g.connect(o.frequency); l.start(t); l.stop(t + dur + 0.03);
  }
  function noise(out, t, dur, type, f0, f1, q, v, a) {
    var s = node('BufferSource'), f = filter(type, f0, q);
    s.buffer = noiseBuf; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    s.connect(f); f.connect(env(out, t, a || 0.01, dur, v));
    s.start(t, Math.random() * 2); s.stop(t + dur + 0.03);
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ---------- style 1: squeaks (gliding sine and triangle pips) ---------- */
  function pip(out, t, f0, f1, dur, v, type, wob) {
    var o = osc(type || 'sine', f0, t, dur, env(out, t, 0.012, dur, v));
    o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
    if (wob) vibrato(o, t, dur, 11, f1 * wob, 0.03);
  }

  /* ---------- style 2: little voices (buzzy source through two formants) ---------- */
  var VOWEL = { i: [420, 2700], e: [650, 2300], a: [1050, 1750], o: [650, 1100], u: [450, 950], m: [320, 1000] };
  /* syl: optional consonant (m p b h y w) then one or two vowels: 'mip' is 'mi', 'ya', 'o', 'wee' is 'wi' */
  function say(out, t, syl, f0, f1, dur, v) {
    var c = 'mpbhyw'.indexOf(syl[0]) >= 0 ? syl[0] : '', vs = syl.slice(c.length);
    var v1 = VOWEL[vs[0]], v2 = VOWEL[vs[1] || vs[0]], from = v1;
    if (c === 'm' || c === 'b') from = VOWEL.m;
    if (c === 'y') from = VOWEL.i;
    if (c === 'w') from = VOWEL.u;
    var g = env(out, t, c === 'm' ? 0.035 : 0.018, dur, v);
    var src = osc('sawtooth', f0, t, dur, gain(1));
    src.disconnect();
    src.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
    vibrato(src, t, dur, 7, f0 * 0.015, 0.1);
    [0, 1].forEach(function (k) {
      var f = filter('bandpass', from[k], k ? 9 : 4.5), lvl = gain(k ? 0.8 : 1, g);
      f.frequency.setValueAtTime(from[k], t);
      f.frequency.linearRampToValueAtTime(v1[k], t + (c ? 0.05 : 0.01));
      f.frequency.linearRampToValueAtTime(v2[k], t + dur * 0.85);
      src.connect(f); f.connect(lvl);
    });
    src.connect(filter('lowpass', f0 * 1.6, 0.5, gain(0.25, g)));        /* body */
    if (c === 'p' || c === 'h') noise(out, t, c === 'p' ? 0.025 : 0.07, 'bandpass', 1500, 1200, 1, v * 0.18, 0.004);
  }

  /* ---------- instruments (style 3 and the tunes) ---------- */
  function partials(out, t, f, dur, v, list, a) {
    dur *= ring;
    list.forEach(function (p) {
      if (f * p[0] < 6000) osc('sine', f * p[0], t, dur * p[2], env(out, t, a || 0.008, dur * p[2], v * p[1]));
    });
  }
  var INST = {
    box: function (o, t, m, d, v) { partials(o, t, hz(m), 1.3, v, [[1, 1, 1], [2, 0.22, 0.5], [3, 0.08, 0.25]], 0.006); },
    celesta: function (o, t, m, d, v) { partials(o, t, hz(m), 0.7, v, [[1, 1, 1], [4, 0.12, 0.25]], 0.01); },
    pad: function (o, t, m, d, v) { partials(o, t, hz(m), d + 0.3, v, [[1, 1, 1], [2, 0.12, 1]], 0.25); },
    kalimba: function (o, t, m, d, v) { partials(o, t, hz(m), 0.9, v, [[1, 1, 1], [3, 0.12, 0.2], [5.4, 0.1, 0.08]], 0.005); },
    marimba: function (o, t, m, d, v) { partials(o, t, hz(m), 0.5, v, [[1, 1, 1], [3.9, 0.15, 0.18]], 0.008); },
    pluck: function (o, t, m, d, v) {
      var f = filter('lowpass', Math.min(hz(m) * 6, 4000), 0.7, o);
      f.frequency.setValueAtTime(Math.min(hz(m) * 6, 4000), t); f.frequency.exponentialRampToValueAtTime(hz(m) * 1.3, t + 0.3);
      osc('triangle', hz(m), t, 0.6, env(f, t, 0.006, 0.6, v));
      osc('sawtooth', hz(m), t, 0.35, env(f, t, 0.006, 0.35, v * 0.25));
    },
    whistle: function (o, t, m, d, v) {
      var dur = d * 0.95 + 0.08, x = osc('sine', hz(m) * 0.98, t, dur, env(o, t, 0.05, dur, v));
      x.frequency.exponentialRampToValueAtTime(hz(m), t + 0.07); vibrato(x, t, dur, 5.2, hz(m) * 0.008, 0.18);
      osc('sine', hz(m) * 2, t, dur, env(o, t, 0.08, dur, v * 0.05));
      noise(o, t, Math.min(dur, 0.3), 'bandpass', hz(m) * 2, hz(m) * 2, 6, v * 0.12, 0.02);
    },
    wood: function (o, t, m, d, v) { partials(o, t, hz(m), 0.12, v, [[1, 1, 1], [2.7, 0.3, 0.4]], 0.003); },
    shake: function (o, t, m, d, v) { noise(o, t, 0.07, 'bandpass', 3200, 3000, 1.5, v, 0.015); },
    drum: function (o, t, m, d, v) {
      var x = osc('sine', 330, t, 0.14, env(o, t, 0.006, 0.14, v)); x.frequency.exponentialRampToValueAtTime(220, t + 0.1);
    }
  };

  /* ---------- events ---------- */
  var JOBS = ['job_guard', 'job_dig', 'job_tunnel', 'job_slant', 'job_glide', 'job_build'];
  var SCALES = { A: [72, [0, 2, 4, 7, 9]], B: [67, [0, 2, 4, 7, 9]], C: [74, [0, 3, 5, 7, 10]] };
  function deg(d) {
    var s = SCALES[scaleName]; return s[0] + 12 * Math.floor(d / 5) + s[1][((d % 5) + 5) % 5];
  }
  /* Contours shared by all styles, so a job is known by its shape:
     guard two level notes; dig steps down; tunnel three quick pushes; slant one long slide down;
     glide floats up and wavers; build three steps up. */
  var SQ = {   /* [start, from Hz, to Hz, length, level, wave, wobble] */
    out: [[0, 520, 1150, 0.13, 1], [0.11, 900, 1350, 0.1, 0.6]],
    job_guard: [[0, 560, 600, 0.11, 1, 'triangle'], [0.15, 560, 600, 0.14, 1, 'triangle']],
    job_dig: [[0, 1100, 850, 0.11, 1], [0.13, 760, 520, 0.16, 1]],
    job_tunnel: [[0, 700, 900, 0.07, 1], [0.09, 700, 900, 0.07, 1], [0.18, 700, 1000, 0.11, 1]],
    job_slant: [[0, 1250, 560, 0.3, 1, 'triangle']],
    job_glide: [[0, 650, 1200, 0.38, 1, 'sine', 0.05]],
    job_build: [[0, 600, 660, 0.09, 1], [0.11, 750, 830, 0.09, 1], [0.22, 950, 1060, 0.13, 1]],
    glide: [[0, 900, 1000, 0.6, 0.5, 'sine', 0.06]],
    fall: [[0, 1300, 480, 0.38, 1, 'sine', 0.04]],
    land: [[0.04, 500, 800, 0.1, 0.8]],
    land_hard: [[0.05, 650, 330, 0.12, 0.9, 'triangle'], [0.2, 480, 640, 0.1, 0.5]],
    turned: [[0, 900, 550, 0.09, 0.9, 'triangle'], [0.09, 550, 950, 0.13, 0.9, 'triangle']],
    guard_walk: [[0, 600, 900, 0.1, 1], [0.12, 800, 1200, 0.13, 1]],
    refused: [[0, 420, 390, 0.11, 1, 'triangle'], [0.15, 360, 320, 0.15, 1, 'triangle']],
    home: [[0, 800, 1000, 0.09, 0.9], [0.1, 1050, 1600, 0.16, 1]],
    pass: [[0, 660, 700, 0.11, 0.9], [0.13, 880, 930, 0.11, 0.9], [0.26, 1175, 1320, 0.3, 1, 'sine', 0.03]],
    lost: [[0, 700, 440, 0.34, 0.8, 'sine', 0.02]],
    toomany: [[0, 660, 600, 0.25, 0.9, 'triangle'], [0.3, 550, 500, 0.25, 0.9, 'triangle'], [0.6, 440, 370, 0.55, 0.9, 'triangle', 0.02]],
    stuck: [[0, 600, 560, 0.18, 0.9], [0.24, 520, 850, 0.3, 0.9]],
    win10: [[0, 660, 720, 0.1, 0.8], [0.13, 830, 900, 0.1, 0.8], [0.26, 990, 1070, 0.1, 0.8], [0.39, 1320, 1400, 0.2, 1], [0.62, 990, 1050, 0.1, 0.8], [0.75, 1320, 1760, 0.45, 1, 'sine', 0.04], [0.8, 830, 1100, 0.4, 0.5]],
    win8: [[0, 660, 720, 0.1, 0.8], [0.13, 830, 900, 0.1, 0.8], [0.26, 990, 1180, 0.36, 1, 'sine', 0.03]],
    button: [[0, 900, 1100, 0.055, 0.8]],
    play: [[0, 600, 1200, 0.16, 0.9]],
    pause: [[0, 1000, 550, 0.16, 0.9]],
    speed: [[0, 700, 1000, 0.07, 0.8], [0.08, 950, 1400, 0.09, 0.8]]
  };
  var LV = {   /* [start, syllable, from Hz, to Hz, length, level] */
    out: [[0, 'pa', 520, 760, 0.17, 1]],
    job_guard: [[0, 'ho', 440, 430, 0.13, 1], [0.17, 'ho', 440, 420, 0.17, 1]],
    job_dig: [[0, 'mi', 720, 640, 0.13, 1], [0.15, 'mo', 520, 440, 0.19, 1]],
    job_tunnel: [[0, 'pa', 560, 580, 0.09, 1], [0.11, 'pa', 560, 580, 0.09, 1], [0.22, 'pa', 560, 640, 0.13, 1]],
    job_slant: [[0, 'wiu', 850, 450, 0.34, 1]],
    job_glide: [[0, 'wi', 520, 920, 0.4, 1]],
    job_build: [[0, 'ba', 450, 470, 0.11, 1], [0.13, 'ba', 560, 590, 0.11, 1], [0.26, 'bi', 700, 760, 0.14, 1]],
    glide: [[0, 'u', 680, 720, 0.55, 0.45]],
    fall: [[0, 'wao', 900, 500, 0.4, 1]],
    land: [[0.05, 'hu', 520, 600, 0.12, 0.7]],
    land_hard: [[0.06, 'uo', 480, 370, 0.22, 0.9]],
    turned: [[0, 'o', 700, 520, 0.11, 0.9], [0.12, 'a', 520, 720, 0.14, 0.9]],
    guard_walk: [[0, 'o', 520, 560, 0.1, 0.9], [0.12, 'ei', 640, 860, 0.22, 1]],
    refused: [[0, 'u', 470, 450, 0.12, 0.9], [0.17, 'u', 400, 360, 0.16, 0.9]],
    home: [[0, 'ya', 620, 900, 0.24, 1]],
    pass: [[0, 'ya', 590, 600, 0.13, 0.9], [0.16, 'ya', 660, 680, 0.13, 0.9], [0.32, 'ei', 780, 880, 0.34, 1]],
    lost: [[0, 'o', 620, 450, 0.36, 0.75]],
    toomany: [[0, 'o', 590, 560, 0.28, 0.85], [0.34, 'o', 500, 470, 0.28, 0.85], [0.68, 'ou', 440, 350, 0.6, 0.85]],
    stuck: [[0, 'mm', 520, 500, 0.2, 1], [0.26, 'mu', 500, 760, 0.3, 1]],
    win10: [[0, 'ya', 520, 530, 0.14, 0.8], [0.17, 'ya', 660, 670, 0.14, 0.8], [0.34, 'ya', 780, 790, 0.14, 0.8], [0.51, 'wi', 880, 1040, 0.62, 1], [0.54, 'ya', 660, 780, 0.58, 0.6], [0.57, 'ei', 520, 590, 0.55, 0.5]],
    win8: [[0, 'ya', 520, 530, 0.14, 0.9], [0.17, 'ya', 660, 670, 0.14, 0.9], [0.34, 'ei', 700, 790, 0.4, 1]],
    button: [[0, 'mi', 760, 800, 0.075, 0.8]],
    play: [[0, 'ei', 560, 900, 0.22, 0.9]],
    pause: [[0, 'ou', 640, 440, 0.24, 0.9]],
    speed: [[0, 'pi', 650, 720, 0.07, 0.8], [0.09, 'pi', 850, 950, 0.09, 0.8]]
  };
  var MU = {   /* [start, scale step, instrument, level, length] */
    out: [[0, 0, 'kalimba', 0.8], [0.09, 3, 'kalimba', 1]],
    job_guard: [[0, 0, 'marimba', 1], [0.16, 0, 'marimba', 1]],
    job_dig: [[0, 4, 'kalimba', 1], [0.14, 0, 'marimba', 1]],
    job_tunnel: [[0, 2, 'marimba', 1], [0.09, 2, 'marimba', 1], [0.18, 2, 'marimba', 1]],
    job_slant: [[0, 6, 'pluck', 0.8], [0.06, 5, 'pluck', 0.8], [0.12, 3, 'pluck', 0.8], [0.18, 2, 'pluck', 0.9]],
    job_glide: [[0, 3, 'whistle', 0.8, 0.14], [0.12, 6, 'whistle', 0.9, 0.28]],
    job_build: [[0, 0, 'marimba', 1], [0.11, 2, 'marimba', 1], [0.22, 4, 'marimba', 1]],
    glide: [[0, 7, 'whistle', 0.3, 0.55]],
    fall: [[0, 8, 'celesta', 0.8], [0.08, 6, 'celesta', 0.8], [0.16, 5, 'celesta', 0.8], [0.24, 3, 'celesta', 0.8]],
    land: [[0.04, 0, 'marimba', 0.7]],
    land_hard: [[0.04, -3, 'marimba', 1], [0.18, -2, 'marimba', 0.6]],
    turned: [[0, 3, 'kalimba', 0.9], [0.1, 1, 'kalimba', 0.9]],
    guard_walk: [[0, 1, 'kalimba', 0.9], [0.11, 4, 'kalimba', 1]],
    refused: [[0, -2, 'marimba', 0.9], [0.14, -3, 'marimba', 0.9]],
    pass: [[0, 0, 'box', 0.8], [0.13, 2, 'box', 0.8], [0.26, 5, 'box', 1], [0.26, 3, 'celesta', 0.6]],
    lost: [[0, 2, 'whistle', 0.6, 0.18], [0.18, 0, 'whistle', 0.5, 0.26]],
    toomany: [[0, 4, 'celesta', 0.9], [0.32, 2, 'celesta', 0.9], [0.64, 0, 'celesta', 1], [0.64, -5, 'pad', 0.6, 0.6]],
    stuck: [[0, 1, 'kalimba', 0.9], [0.22, 0, 'kalimba', 0.9], [0.44, 3, 'kalimba', 1]],
    win10: [[0, 0, 'box', 0.8], [0.13, 2, 'box', 0.8], [0.26, 3, 'box', 0.8], [0.39, 5, 'box', 0.9], [0.52, 7, 'box', 0.9], [0.72, 10, 'box', 1], [0.72, 7, 'box', 0.6], [0.72, 0, 'pad', 0.5, 0.8], [0.72, 3, 'pad', 0.4, 0.8]],
    win8: [[0, 0, 'box', 0.8], [0.15, 2, 'box', 0.8], [0.3, 3, 'box', 0.9], [0.5, 5, 'box', 1]],
    button: [[0, 5, 'wood', 0.8]],
    play: [[0, 0, 'celesta', 0.8], [0.07, 3, 'celesta', 0.9]],
    pause: [[0, 3, 'celesta', 0.8], [0.07, 0, 'celesta', 0.9]],
    speed: [[0, 3, 'wood', 0.8], [0.08, 5, 'wood', 0.9]]
  };

  /* Level trims (dB) per style, set from offline measurement so the styles match in loudness. */
  var TRIM = [null,
    {out:3.1,job_guard:0.1,job_dig:-2.0,job_tunnel:-0.7,job_slant:0.9,job_glide:-1.4,job_build:-1.7,dig:4.9,tunnel:4.5,slant:4.4,build:3.5,glide:-2.8,fall:-1.7,land:1.8,land_hard:2.8,turned:1.7,guard_walk:-1.6,refused:-1.5,home:-2.1,pass:-1.7,lost:0.0,toomany:-0.8,stuck:-2.6,win10:-2.3,win8:-1.4,button:6.3,play:1.6,pause:-0.1,speed:-1.0},
    {out:8.4,job_guard:4.9,job_dig:0.2,job_tunnel:3.0,job_slant:3.2,job_glide:2.3,job_build:1.4,dig:4.9,tunnel:6.4,slant:6.7,build:12.7,glide:4.9,fall:-0.2,land:4.9,land_hard:-2.4,turned:3.1,guard_walk:-1.8,refused:-2.0,home:5.9,pass:2.2,lost:-1.3,toomany:0.3,stuck:0.5,win10:1.5,win8:0.2,button:8.4,play:0.7,pause:-4.9,speed:5.3},
    {out:-5.3,job_guard:-3.2,job_dig:-4.9,job_tunnel:-3.5,job_slant:-6.6,job_glide:-3.1,job_build:-3.6,dig:-1.5,tunnel:-1.1,slant:-1.8,build:-6.6,glide:-0.3,fall:-4.8,land:-2.0,land_hard:-4.3,turned:-5.0,guard_walk:-5.4,refused:-4.0,home:-4.1,pass:-4.6,lost:0.2,toomany:-3.7,stuck:-5.8,win10:-3.6,win8:-4.3,button:-0.9,play:-5.4,pause:-7.5,speed:-2.0}];

  var LONG = { pass: 1, toomany: 1, stuck: 1, win10: 1, win8: 1 };
  function cue(out, ev, t, jit, id, step) {
    ring = LONG[ev] ? 0.75 : 0.45;
    make(out, ev, t, jit, id, step);
    ring = 1;                                   /* the tunes ring in full */
  }
  function make(out, ev, t, jit, id, step) {
    var k = 0.22;
    if (ev === 'dig' || ev === 'tunnel' || ev === 'slant') { scoop(out, ev, t, jit, id); return true; }
    if (ev === 'build') { tok(out, t, jit, step); return true; }
    if (ev === 'land' || ev === 'land_hard')                  /* snow under the feet */
      noise(out, t, ev === 'land' ? 0.12 : 0.22, 'lowpass', ev === 'land' ? 1400 : 1000, 300, 0.7, ev === 'land' ? 0.16 : 0.34, 0.006);
    if (ev === 'lost') noise(out, t + 0.22, 0.34, 'bandpass', 1500, 500, 0.8, 0.14, 0.05);        /* the puff */
    if (style === 3 && ev === 'home') {                       /* each one home is a step higher */
      INST.box(out, t, deg(step % 10), 0.3, k); INST.celesta(out, t + 0.07, deg(step % 10 + 3), 0.3, k * 0.5); return true;
    }
    var list = (style === 1 ? SQ : style === 2 ? LV : MU)[ev];
    if (!list) return false;
    list.forEach(function (n) {
      var at = t + n[0] + (n[0] ? (Math.random() - 0.5) * 0.012 : 0);
      if (style === 1) pip(out, at, n[1] * jit, n[2] * jit, n[3], n[4] * k, n[5], n[6]);
      else if (style === 2) say(out, at, n[1], n[2] * jit, n[3] * jit, n[4], n[5] * k * 2);
      else INST[n[2]](out, at, deg(n[1]), n[4] || 0.3, n[3] * k);   /* stays in tune: no pitch jitter */
    });
    return true;
  }
  function scoop(out, ev, t, jit, id) {
    var up = ev === 'tunnel', a = up ? 500 : 1500, b = up ? 1600 : 450, len = ev === 'slant' ? 0.3 : 0.22;
    noise(out, t, len, 'bandpass', a * jit, b * jit, 1.4, 0.2, up ? 0.08 : 0.03);
    if (style === 1) pip(out, t + 0.04, (up ? 420 : 640) * jit, (up ? 640 : ev === 'slant' ? 360 : 430) * jit, 0.09, 0.07);
    else if (style === 2) say(out, t + 0.02, up ? 'hi' : ev === 'slant' ? 'he' : 'hu', 430 * jit, (up ? 500 : 390) * jit, 0.1, 0.12);
    else INST.marimba(out, t + 0.02, deg(up ? 2 : ev === 'slant' ? 1 : 0), 0.2, 0.09);
  }
  function tok(out, t, jit, step) {
    var s = step % 12;
    if (style === 3) { INST.marimba(out, t, deg(s - 2), 0.2, 0.24); INST.wood(out, t, deg(s + 3), 0.1, 0.08); return; }
    var f = 420 * Math.pow(2, s / 12) * (1 + (jit - 1) * 0.3);
    noise(out, t, 0.04, 'bandpass', 1800, 1500, 2, 0.12, 0.003);
    if (style === 1) pip(out, t, f * 1.5, f * 1.3, 0.1, 0.22, 'sine');
    else say(out, t, s % 2 ? 'pa' : 'po', f, f * 1.02, 0.1, 0.34);
  }

  var LOOPS = { dig: 1, tunnel: 1, slant: 1, glide: 1, build: 1 };
  function play(ev, opts) {
    try {
      if (!ctx || muted) return;
      var o = opts || {}, t = ctx.currentTime + 0.01, id = o.id | 0;
      if (!SQ[ev] && ev !== 'build' && ev !== 'dig' && ev !== 'tunnel' && ev !== 'slant') return;
      var key = ev + ':' + id;
      if (last[key] !== undefined && t - last[key] < 0.05) return;
      last[key] = t;
      var step = 0, r = ev === 'build' ? 'build' + id : ev;
      if (ev === 'build' || ev === 'home') {
        var run = runs[r];
        step = o.n !== undefined ? o.n | 0 : run && t - run.t < (ev === 'home' ? 8 : 3) ? run.n + 1 : 0;
        runs[r] = { n: step, t: t };
      }
      if (ev === 'play') delete runs.home;
      /* each lemming keeps its own slightly higher or lower voice, with a little chance on top */
      var jit = JOBS.indexOf(ev) >= 0 || ev === 'button' ? 1 : 1 + ((id * 3) % 7 - 3) * 0.022;
      jit *= 1 + (Math.random() - 0.5) * 0.05;
      var out = gain(Math.pow(10, (TRIM[style][ev] || 0) / 20)), dest = out;
      if (o.pan && ctx.createStereoPanner) {
        dest = node('StereoPanner'); dest.pan.value = Math.max(-1, Math.min(1, o.pan)) * 0.7; out.connect(dest);
      }
      dest.connect(fxBus);
      cue(out, ev, t, jit, id, step);
    } catch (e) {}
  }

  /* ---------- tunes ---------- */
  var CH = { C: 'C4 E4 G4', Am: 'A3 C4 E4', F: 'A3 C4 F4', G: 'G3 B3 D4', Em: 'G3 B3 E4', D: 'A3 D4 F#4', Dm: 'A3 D4 F4', Cd: 'G3 C4 E4', Gd: 'G3 B3 D4' };
  var TUNES = {
    A: { unit: 60 / 84, bar: 3, lead: 'box', leadV: 0.085,
      chords: 'C Am F G C Em F G Am Em F C F C G C',
      mel: 'E5:2 G5 | A5:2 E5 | F5 A5 C6 | B5:2 G5 | E5:2 G5 | G5:2 B5 | A5 G5 F5 | D5:3 | C6:2 A5 | B5:2 G5 | A5 C6 A5 | G5:3 | F5 A5 F5 | E5 G5 E5 | D5:2 B4 | C5:3',
      end: 'E5:.5 G5:.5 C6:2', endChord: 'C' },
    B: { unit: 60 / 100, bar: 4, lead: 'kalimba', leadV: 0.095,
      chords: 'G G C D G Em C D Em C G D C D G G',
      mel: 'D5 B4:.5 D5:.5 E5 D5 | G5:1.5 E5:.5 D5 - | E5 C5:.5 E5:.5 G5 E5 | F#5:1.5 E5:.5 D5 - | D5 B4:.5 D5:.5 E5 D5 | G5 B5:.5 A5:.5 G5 E5 | C5 E5 G5:.5 E5:.5 C5 | D5:2 -:2 | B4:.5 E5:.5 G5 F#5:.5 E5:.5 B4 | C5:.5 E5:.5 A5 G5:.5 E5:.5 C5 | B4:.5 D5:.5 G5 B5 G5 | A5:1.5 F#5:.5 D5 - | E5 G5:.5 E5:.5 C5 E5 | F#5 A5:.5 F#5:.5 D5 F#5 | G5 D5:.5 B4:.5 D5 B4 | G4:2 -:2',
      end: 'B4:.5 D5:.5 G5:2', endChord: 'G' },
    C: { unit: 60 / 168, bar: 6, lead: 'whistle', leadV: 0.07,
      chords: 'Dm Dm Cd Cd Dm Gd Dm Am F Cd Gd Am Dm Cd Am Dm',
      mel: 'A4:2 D5 E5:2 F5 | E5:3 D5:3 | G5:2 E5 C5:2 D5 | E5:5 - | A4:2 D5 E5:2 F5 | G5:2 A5 B5:2 G5 | A5:2 F5 D5:2 F5 | E5:5 - | F5:2 G5 A5:2 C6 | G5:3 E5:3 | D5:2 G5 B5:2 A5 | A5:5 - | F5:2 E5 D5:2 A4 | C5:2 D5 E5:2 G5 | E5:2 C5 A4:2 C5 | D5:5 -',
      end: 'A4 C5 D5:6', endChord: 'Dm' }
  };
  function midi(n) {
    var m = /^([A-G])(#?)(\d)$/.exec(n);
    return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) + 12 * (+m[3] + 1);
  }
  function line(str) {                       /* "C5:2 - E5 | ..." to [start, midi, length] */
    var t = 0, out = [];
    str.split(/\s+/).forEach(function (w) {
      if (w === '|') return;
      var p = w.split(':'), d = p[1] ? +p[1] : 1;
      if (p[0] !== '-') out.push([t, midi(p[0]), d]);
      t += d;
    });
    return { notes: out, length: t };
  }
  function score(name) {                     /* [start in units, layer 0 calm 1 busy, instrument, midi, length, level] */
    var T = TUNES[name], ev = [], mel = line(T.mel), bars = T.chords.split(' ');
    function add(t, l, i, m, d, v) { ev.push([t, l, i, m, d, v]); }
    mel.notes.forEach(function (n) { add(n[0], 0, T.lead, n[1], n[2], T.leadV); });
    bars.forEach(function (c, i) {
      var b = i * T.bar, ch = CH[c].split(' ').map(midi), root = midi({ Am: 'A3', F: 'F3', Em: 'E3', C: 'C4', Cd: 'C4', G: 'G3', Gd: 'G3', D: 'D4', Dm: 'D4' }[c]);
      if (name === 'A') {
        ch.forEach(function (m) { add(b, 0, 'pad', m, 3, 0.016); });
        [[1, ch[1]], [1.5, ch[2]], [2, ch[0] + 12], [2.5, ch[2]]].forEach(function (x) { add(b + x[0], 1, 'celesta', x[1] + 12, 0.5, 0.032); });
        add(b, 1, 'marimba', root, 1, 0.05);
      } else if (name === 'B') {
        add(b, 0, 'marimba', root, 1, 0.085); add(b + 2, 0, 'marimba', ch[0] === root ? ch[1] : ch[0], 1, 0.06);
        for (var k = 0; k < 4; k++) {
          add(b + k + 0.5, 1, 'marimba', ch[1] + 12, 0.5, 0.032); add(b + k + 0.5, 1, 'marimba', ch[2] + 12, 0.5, 0.028);
          add(b + k, 1, 'wood', k % 2 ? 79 : 74, 0.2, k % 2 ? 0.025 : 0.035); add(b + k + 0.5, 1, 'shake', 0, 0.2, 0.022);
        }
      } else {
        add(b, 0, 'pluck', root, 3, 0.085); add(b + 3, 0, 'pluck', ch[0], 3, 0.06);
        [ch[1], ch[2], ch[1] + 12, ch[2], ch[1]].forEach(function (m, j) { add(b + j + 1, 1, 'pluck', m, 1, 0.038); });
        add(b, 1, 'drum', 0, 1, 0.07); add(b + 3, 1, 'drum', 0, 1, 0.045); add(b + 5, 1, 'shake', 0, 1, 0.025);
      }
    });
    ev.sort(function (a, b) { return a[0] - b[0]; });
    return { ev: ev, length: bars.length * T.bar };
  }
  function sound(bus, T, e, t) { INST[e[2]](bus, t, e[3], e[4] * T.unit, e[5]); }
  function pump() {
    if (!tune) return;
    var offline = !!ctx.startRendering, now = ctx.currentTime;
    var until = offline ? ctx.length / ctx.sampleRate : now + 0.8;
    for (;;) {
      var e = tune.s.ev[tune.i], t = tune.start + e[0] * tune.T.unit;
      if (t >= until) break;
      if (t >= now - 0.05) sound(tune.buses[e[1]], tune.T, e, Math.max(t, now));   /* after a sleeping phone: skip */
      if (++tune.i >= tune.s.ev.length) { tune.i = 0; tune.start += tune.s.length * tune.T.unit; }
    }
  }
  function drop(fade) {
    if (!tune) return;
    var g = tune.out, t = ctx.currentTime;
    g.gain.setTargetAtTime(0, t, fade / 4);
    if (!ctx.startRendering) setTimeout(function () { try { g.disconnect(); } catch (e) {} }, fade * 1000 + 1200);
    tune = null; tuneName = null;
    if (timer) { clearInterval(timer); timer = null; }
  }
  function music(name, opts) {
    try {
      if (!ctx) return;
      var layer = (opts && opts.layer) || 'calm';
      if (layer === 'end') {                               /* closing phrase, then quiet */
        var n = TUNES[name] ? name : tuneName;
        drop(0.4);
        if (!n) return;
        var T = TUNES[n], out = gain(1, musicBus), t = ctx.currentTime + 0.3;
        line(T.end).notes.forEach(function (x) { INST[T.lead](out, t + x[0] * T.unit, x[1], x[2] * T.unit, T.leadV); });
        CH[T.endChord].split(' ').forEach(function (m) { INST.pad(out, t + T.unit, midi(m), 1.4, 0.03); });
        return;
      }
      if (!TUNES[name]) { if (!name) drop((opts && opts.fade) || 0.6); return; }
      scaleName = name;
      if (name !== tuneName) {
        drop(0.5);
        var o = gain(1, musicBus);
        tune = { T: TUNES[name], s: score(name), i: 0, start: ctx.currentTime + 0.1, out: o, buses: [gain(1, o), gain(0, o)] };
        tuneName = name;
      }
      var want = layer === 'busy' ? 1 : 0, b = tune.buses[1].gain;
      b.cancelScheduledValues(ctx.currentTime); b.setTargetAtTime(want, ctx.currentTime, 0.25);
      if (ctx.startRendering) b.setValueAtTime(want, ctx.currentTime);
      pump();
      if (!timer && !ctx.startRendering) timer = setInterval(function () { try { pump(); } catch (e) {} }, 150);
    } catch (e) {}
  }

  /* ---------- wind ---------- */
  function startWind() {
    var s = node('BufferSource'), g = gain(0, windBus), f = filter('bandpass', 480, 0.7, g);
    var lp = filter('lowpass', 1400, 0.5, f);
    s.buffer = noiseBuf; s.loop = true; s.connect(lp);
    var t = ctx.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.055, t + 1.2);
    var parts = [s];
    [[0.09, 170, f.frequency], [0.137, 0.022, g.gain]].forEach(function (x) {
      var l = node('Oscillator'), a = gain(x[1], x[2]); l.frequency.value = x[0]; l.connect(a); l.start(t); parts.push(l);
    });
    s.start(t);
    wind = { g: g, parts: parts };
  }
  function ambience(on) {
    try {
      wantWind = !!on;
      if (!ctx) return;
      if (on && !wind) startWind();
      else if (!on && wind) {
        var t = ctx.currentTime;
        wind.g.gain.cancelScheduledValues(t); wind.g.gain.setTargetAtTime(0, t, 0.15);
        wind.parts.forEach(function (p) { p.stop(t + 0.8); });
        wind = null;
      }
    } catch (e) {}
  }
  function level() { if (ctx) master.gain.setTargetAtTime(muted ? 0 : vol * 0.8, ctx.currentTime, 0.02); }

  function hush(on) { try { if (ctx && !ctx.startRendering) { if (on) ctx.suspend(); else ctx.resume(); } } catch (e) {} }
  function quiet(on) {
    try {
      quieted = !!on;
      if (!ctx) return;
      var t = ctx.currentTime;
      [[musicBus, 0.75], [windBus, 1]].forEach(function (x) { x[0].gain.cancelScheduledValues(t); x[0].gain.setTargetAtTime(quieted ? 0 : x[1], t, 0.06); });
    } catch (e) {}
  }

  return {
    hush: hush, quiet: quiet, state: function () { return ctx ? ctx.state : null; },
    unlock: unlock, play: play, music: music, ambience: ambience,
    setStyle: function (n) { if (n === 1 || n === 2 || n === 3) style = n; },
    mute: function (on) { muted = !!on; try { level(); } catch (e) {} },
    volume: function (v) { v = +v; if (v >= 0) { vol = Math.min(1, v); try { level(); } catch (e) {} } }
  };
})();
export {Sound};
