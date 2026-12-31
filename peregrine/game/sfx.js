/* sfx.js: Peregrine's sound effects. Plain script, no imports, no samples, no network; attaches window.Sfx.
 *
 *   Sfx.init(audioContext, destinationNode)     once, with a context that exists (make it in a tap)
 *   Sfx.play(name, {gain 0..1, pan -1..1, rate, n, when, jitter:false})
 *   Sfx.names, Sfx.mute(on), Sfx.input (the master chain's way in), Sfx.stats()
 *
 * HOW IT WORKS. Each effect is synthesised once, in init, from oscillators, seeded noise, filters and envelopes, as
 * plain arithmetic into an AudioBuffer, and levelled there to an exact loudness with a ceiling of -3.2 dBFS. A call
 * then costs one source and one gain (and a panner if panned), however rich the sound is.
 *
 *   source -> gain -> [panner] -> input (x 1/4) -> soft limiter -> out (mute) -> destination
 *
 * The limiter is a fixed curve, not a DynamicsCompressor (that adds make-up gain of its own): it is straight up to
 * -3 dBFS, so one effect passes untouched, and bends a pile-up so that it never reaches full scale.
 *
 * A phone speaker plays almost nothing below about 150 Hz, so every effect is high-passed there.
 */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var CEIL = 0.69;                    // no buffer goes above this: -3.2 dBFS
  var KNEE = 0.708;                   // the limiter is straight up to here: -3 dBFS
  var MAX_VOICES = 24;                // of all effects together
  var JITTER = 0.04;                  // random pitch, so that repeats do not tire the ear

  /* rms: loudness over the effect's own length, dBFS.  len: seconds until 40 dB below its peak.
     voices: most copies sounding at once (the oldest is cut).  variants: separate takes, used in turn. */
  var DEF = {
    gun:            { rms: -24,   len: 0.05,  voices: 3, variants: 4 },
    hit:            { rms: -22,   len: 0.06,  voices: 4, variants: 3 },
    kill_small:     { rms: -16,   len: 0.35,  voices: 4, variants: 2 },
    kill_big:       { rms: -12,   len: 0.70,  voices: 2 },
    chain:          { rms: -17,   len: 0.36,  voices: 2 },
    enemy_warn:     { rms: -15,   len: 0.28,  voices: 2 },
    enemy_bolt:     { rms: -19,   len: 0.20,  voices: 4, variants: 2 },
    bolt_pass:      { rms: -19,   len: 0.30,  voices: 3, variants: 2 },
    shield_hit:     { rms: -15,   len: 0.30,  voices: 2 },
    hull_hit:       { rms: -14,   len: 0.40,  voices: 2 },
    lock:           { rms: -20,   len: 0.08,  voices: 2 },
    missile_mark:   { rms: -20,   len: 0.05,  voices: 4 },
    missile_launch: { rms: -16,   len: 0.50,  voices: 3 },
    pickup:         { rms: -17,   len: 0.40,  voices: 2 },
    warn_ground:    { rms: -15,   len: 0.36,  voices: 1 },
    gap_warn:       { rms: -18,   len: 0.36,  voices: 1 },
    flyby:          { rms: -18,   len: 0.40,  voices: 2, variants: 2 },
    ship_lost:      { rms: -12,   len: 1.20,  voices: 1 },
    ui_tap:         { rms: -22,   len: 0.03,  voices: 2 }
  };
  var NAMES = Object.keys(DEF);

  // ------------------------------------------------------------------ synthesis: everything is added into a Float32Array
  var sr = 48000, seed = 1;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  /* Envelope: straight attack a, hold h, then an exponential fall that is 40 dB down after d more seconds. */
  function env(t, a, h, d) {
    if (t < a) return t / a;
    if (t < a + h) return 1;
    return Math.pow(10, -2 * (t - a - h) / d);
  }

  /* A frequency that slides from f0 to f1 over d seconds (equal ratios in equal times) and then stays. */
  function glide(f0, f1, t, d) { return f0 === f1 ? f0 : f0 * Math.pow(f1 / f0, Math.min(1, t / d)); }

  function blep(p, dp) {              // takes the harsh aliasing off the steps of a square or saw
    if (p < dp) { p /= dp; return p + p - p * p - 1; }
    if (p > 1 - dp) { p = (p - 1) / dp; return p * p + p + p + 1; }
    return 0;
  }

  /* o: {type sine|square|saw|tri, f0, f1, sweep, at, a, h, d, amp, trem (Hz), depth} */
  function osc(x, o) {
    var at = Math.round((o.at || 0) * sr), a = o.a || 0.001, h = o.h || 0, d = o.d, p = 0;
    var n = Math.min(x.length - at, Math.ceil((a + h + d * 1.5) * sr)), sweep = o.sweep || (a + h + d);
    for (var i = 0; i < n; i++) {
      var t = i / sr, f = glide(o.f0, o.f1 || o.f0, t, sweep), dp = f / sr, v;
      p += dp; if (p >= 1) p -= 1;
      if (o.type === 'square') v = (p < 0.5 ? 1 : -1) + blep(p, dp) - blep((p + 0.5) % 1, dp);
      else if (o.type === 'saw') v = 2 * p - 1 - blep(p, dp);
      else if (o.type === 'tri') v = 1 - 4 * Math.abs(p - 0.5);
      else v = Math.sin(TAU * p);
      var g = env(t, a, h, d) * o.amp;
      if (o.trem) g *= 1 - (o.depth || 0.5) * (0.5 - 0.5 * Math.cos(TAU * o.trem * t));
      x[at + i] += v * g;
    }
  }

  /* A second-order filter (the usual "cookbook" one) whose frequency may change as it runs. */
  function Biquad() { this.x1 = this.x2 = this.y1 = this.y2 = 0; }
  Biquad.prototype.set = function (type, f, q) {
    var w = TAU * Math.min(f, sr * 0.45) / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al, b0, b1, b2;
    if (type === 'lp') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; }
    else if (type === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -(1 + c); }
    else { b0 = al; b1 = 0; b2 = -al; }                       // band-pass, peak of 1
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = -2 * c / a0; this.a2 = (1 - al) / a0;
  };
  Biquad.prototype.run = function (v) {
    var y = this.b0 * v + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = v; this.y2 = this.y1; this.y1 = y;
    return y;
  };

  /* o: {type lp|hp|bp, f0, f1, sweep, q, at, a, h, d, amp} */
  function noise(x, o) {
    var at = Math.round((o.at || 0) * sr), a = o.a || 0.001, h = o.h || 0, d = o.d, fl = new Biquad();
    var n = Math.min(x.length - at, Math.ceil((a + h + d * 1.5) * sr)), sweep = o.sweep || (a + h + d);
    for (var i = 0; i < n; i++) {
      var t = i / sr;
      if (i % 32 === 0) fl.set(o.type || 'bp', glide(o.f0, o.f1 || o.f0, t, sweep), o.q || 0.8);
      x[at + i] += fl.run(rnd() * 2 - 1) * env(t, a, h, d) * o.amp;
    }
  }

  /* Short random ticks: debris, sparks, a crunch. */
  function crackle(x, at, span, count, f0, f1, amp) {
    for (var i = 0; i < count; i++) {
      var u = (i + rnd() * 0.8) / count;
      noise(x, { type: 'bp', f0: f0 + rnd() * (f1 - f0), q: 2.5, at: at + u * span, d: 0.008 + rnd() * 0.018, amp: amp * (1 - 0.65 * u) * (0.5 + rnd() * 0.5) });
    }
  }

  /* One beep with flat top and soft edges. */
  function beep(x, at, dur, f, amp, type) {
    osc(x, { type: type || 'square', f0: f, at: at, a: 0.006, h: dur - 0.02, d: 0.03, amp: amp });
    osc(x, { type: 'sine', f0: f, at: at, a: 0.006, h: dur - 0.02, d: 0.03, amp: amp });
  }

  var MAKE = {
    gun: function (x) {                                       // punchy click with a body at 400 to 190 Hz
      osc(x, { type: 'tri', f0: 420, f1: 190, sweep: 0.04, a: 0.001, h: 0.008, d: 0.04, amp: 0.8 });
      osc(x, { type: 'square', f0: 900, f1: 300, sweep: 0.035, d: 0.03, amp: 0.22 });
      noise(x, { type: 'bp', f0: 2600, f1: 1500, q: 0.8, d: 0.014, amp: 1.3 });
    },
    hit: function (x) {                                       // metal tick: partials that do not agree
      noise(x, { type: 'hp', f0: 2500, q: 0.7, d: 0.012, amp: 0.7 });
      osc(x, { f0: 2150, d: 0.055, amp: 0.45 });
      osc(x, { f0: 3170, d: 0.045, amp: 0.3 });
      osc(x, { type: 'tri', f0: 1680, f1: 1500, d: 0.05, amp: 0.25 });
    },
    kill_small: function (x) {                                // crack, burst, a tone falling 400 to 150
      noise(x, { type: 'hp', f0: 1800, d: 0.035, amp: 1.0 });
      noise(x, { type: 'lp', f0: 5000, f1: 450, sweep: 0.3, q: 0.8, h: 0.03, d: 0.28, amp: 0.75 });
      osc(x, { type: 'saw', f0: 400, f1: 150, sweep: 0.28, a: 0.003, h: 0.05, d: 0.3, amp: 0.38 });
      osc(x, { f0: 400, f1: 150, sweep: 0.28, a: 0.003, h: 0.05, d: 0.3, amp: 0.45 });
      crackle(x, 0.07, 0.2, 6, 1200, 3500, 0.5);
    },
    kill_big: function (x) {                                  // body at 250 to 150, then debris
      noise(x, { type: 'hp', f0: 1200, d: 0.05, amp: 1.0 });
      noise(x, { type: 'lp', f0: 4200, f1: 350, sweep: 0.55, q: 0.8, a: 0.003, h: 0.12, d: 0.55, amp: 0.8 });
      osc(x, { f0: 250, f1: 150, sweep: 0.4, a: 0.004, h: 0.14, d: 0.5, amp: 0.8 });
      osc(x, { type: 'saw', f0: 190, f1: 155, sweep: 0.5, a: 0.004, h: 0.1, d: 0.5, amp: 0.3 });
      noise(x, { type: 'bp', f0: 220, f1: 170, q: 1.4, a: 0.01, h: 0.12, d: 0.5, amp: 1.1 });
      noise(x, { type: 'lp', f0: 2500, f1: 600, at: 0.09, a: 0.01, h: 0.02, d: 0.25, amp: 0.5 });   // a second blow
      crackle(x, 0.18, 0.48, 16, 900, 4000, 0.7);
    },
    chain: function (x, v, n) {                               // three rising notes; the whole set is higher as n grows
      var base = 523.25 * Math.pow(2, (n - 2) * 2 / 12), steps = [1, 1.26, 1.5];
      for (var i = 0; i < 3; i++) {
        var f = base * steps[i], at = i * 0.11, h = i === 2 ? 0.045 : 0.06;
        osc(x, { type: 'tri', f0: f, at: at, a: 0.004, h: h, d: 0.1, amp: 0.6 });
        osc(x, { f0: f * 2, at: at, a: 0.004, h: h * 0.6, d: 0.09, amp: 0.25 });
      }
    },
    enemy_warn: function (x) { beep(x, 0, 0.1, 900, 0.45); beep(x, 0.17, 0.1, 900, 0.45); },
    enemy_bolt: function (x) {                                // downward zap, rougher than our gun
      osc(x, { type: 'saw', f0: 1300, f1: 260, sweep: 0.17, a: 0.003, h: 0.05, d: 0.16, amp: 0.5 });
      osc(x, { type: 'square', f0: 660, f1: 180, sweep: 0.17, a: 0.003, h: 0.05, d: 0.16, amp: 0.2 });
      noise(x, { type: 'bp', f0: 3000, f1: 700, q: 1.5, d: 0.08, amp: 0.4 });
    },
    bolt_pass: function (x) {                                 // whoosh that falls as it goes by
      noise(x, { type: 'bp', f0: 3400, f1: 520, sweep: 0.27, q: 2.2, a: 0.09, h: 0.03, d: 0.2, amp: 1.4 });
      osc(x, { type: 'tri', f0: 1100, f1: 330, sweep: 0.27, a: 0.1, h: 0.02, d: 0.18, amp: 0.2 });
    },
    shield_hit: function (x) {                                // electric thud with shimmer
      osc(x, { f0: 320, f1: 170, sweep: 0.1, a: 0.002, h: 0.02, d: 0.14, amp: 0.8 });
      osc(x, { type: 'square', f0: 220, f1: 180, d: 0.1, amp: 0.2 });
      osc(x, { f0: 880, a: 0.003, h: 0.03, d: 0.3, amp: 0.5, trem: 32, depth: 0.8 });
      osc(x, { f0: 1320, f1: 1290, a: 0.003, h: 0.03, d: 0.3, amp: 0.4, trem: 27, depth: 0.8 });
      osc(x, { f0: 2640, a: 0.003, d: 0.22, amp: 0.18, trem: 41, depth: 0.9 });
      noise(x, { type: 'bp', f0: 2400, f1: 900, q: 2, d: 0.1, amp: 0.5 });
    },
    hull_hit: function (x) {                                  // crunch
      noise(x, { type: 'bp', f0: 750, f1: 350, q: 0.9, a: 0.002, h: 0.07, d: 0.3, amp: 1.3 });
      osc(x, { type: 'square', f0: 217, f1: 165, a: 0.002, h: 0.03, d: 0.25, amp: 0.35 });
      osc(x, { type: 'square', f0: 341, f1: 280, a: 0.002, h: 0.02, d: 0.2, amp: 0.25 });
      noise(x, { type: 'hp', f0: 1800, d: 0.03, amp: 0.7 });
      crackle(x, 0.02, 0.22, 10, 700, 2800, 1.1);
    },
    lock: function (x) {                                      // soft blip
      osc(x, { f0: 1200, a: 0.01, h: 0.035, d: 0.045, amp: 0.6 });
      osc(x, { f0: 2400, a: 0.01, h: 0.02, d: 0.04, amp: 0.08 });
    },
    missile_mark: function (x) {                              // tick; play() raises it a step at each mark
      osc(x, { type: 'tri', f0: 1000, a: 0.002, h: 0.012, d: 0.04, amp: 0.6 });
      osc(x, { f0: 2000, d: 0.025, amp: 0.2 });
    },
    missile_launch: function (x) {                            // rising whoosh over a short kick
      noise(x, { type: 'bp', f0: 350, f1: 3200, sweep: 0.45, q: 1.6, a: 0.12, h: 0.14, d: 0.3, amp: 1.4 });
      osc(x, { type: 'saw', f0: 180, f1: 620, sweep: 0.45, a: 0.08, h: 0.14, d: 0.28, amp: 0.2 });
      noise(x, { type: 'lp', f0: 1800, f1: 500, d: 0.09, amp: 0.55 });
    },
    pickup: function (x) {                                    // bright rising chime
      [880, 1108.7, 1318.5, 1760].forEach(function (f, i) {
        osc(x, { type: 'tri', f0: f, at: i * 0.065, a: 0.004, h: 0.02, d: i === 3 ? 0.21 : 0.13, amp: 0.45 });
        osc(x, { f0: f * 3, at: i * 0.065, a: 0.002, d: 0.08, amp: 0.08 });
      });
    },
    warn_ground: function (x) { beep(x, 0, 0.14, 600, 0.4); beep(x, 0.21, 0.14, 600, 0.4); },
    gap_warn: function (x) {                                  // one soft double tone, down
      osc(x, { f0: 780, a: 0.015, h: 0.09, d: 0.08, amp: 0.6 });
      osc(x, { f0: 585, at: 0.16, a: 0.015, h: 0.09, d: 0.14, amp: 0.6 });
      osc(x, { type: 'tri', f0: 1170, at: 0.16, a: 0.015, h: 0.06, d: 0.1, amp: 0.1 });
    },
    flyby: function (x) {                                     // a craft going past: swell, then a falling whoosh
      noise(x, { type: 'bp', f0: 2400, f1: 380, sweep: 0.36, q: 1.3, a: 0.15, h: 0.04, d: 0.24, amp: 1.3 });
      osc(x, { type: 'saw', f0: 520, f1: 190, sweep: 0.34, a: 0.15, h: 0.03, d: 0.22, amp: 0.16 });
      osc(x, { type: 'saw', f0: 531, f1: 195, sweep: 0.34, a: 0.15, h: 0.03, d: 0.22, amp: 0.16 });
    },
    ship_lost: function (x) {                                 // the ship breaks up
      noise(x, { type: 'hp', f0: 1500, d: 0.07, amp: 1.0 });
      noise(x, { type: 'lp', f0: 4000, f1: 280, sweep: 1.0, a: 0.003, h: 0.25, d: 0.9, amp: 0.8 });
      osc(x, { type: 'saw', f0: 520, f1: 155, sweep: 1.0, a: 0.01, h: 0.3, d: 0.85, amp: 0.32 });
      osc(x, { f0: 260, f1: 160, sweep: 0.8, a: 0.004, h: 0.2, d: 0.8, amp: 0.55 });
      noise(x, { type: 'lp', f0: 2600, f1: 500, at: 0.28, a: 0.008, h: 0.05, d: 0.35, amp: 0.65 });
      noise(x, { type: 'lp', f0: 1800, f1: 400, at: 0.6, a: 0.008, h: 0.04, d: 0.35, amp: 0.45 });
      crackle(x, 0.1, 1.0, 34, 600, 3800, 0.75);
    },
    ui_tap: function (x) {
      osc(x, { f0: 1500, f1: 1100, d: 0.028, amp: 0.6 });
      noise(x, { type: 'bp', f0: 3000, q: 1, d: 0.008, amp: 0.5 });
    }
  };

  // ------------------------------------------------------------------ levelling
  function soft(v) {                  // straight to half the ceiling, then bends; never reaches it
    var k = CEIL * 0.5, m = Math.abs(v);
    return m <= k ? v : (v < 0 ? -1 : 1) * (k + (CEIL - k) * Math.tanh((m - k) / (CEIL - k)));
  }

  /* Samples from the start until the level (peak over 2 ms) has last been within 40 dB of the loudest. */
  function lengthOf(x) {
    var w = Math.max(1, Math.round(sr * 0.002)), peaks = [], top = 0, i, j;
    for (i = 0; i < x.length; i += w) {
      var m = 0;
      for (j = i; j < i + w && j < x.length; j++) if (Math.abs(x[j]) > m) m = Math.abs(x[j]);
      peaks.push(m); if (m > top) top = m;
    }
    for (i = peaks.length - 1; i > 0 && peaks[i] < top * 0.01; i--) {}
    return Math.min(x.length, (i + 1) * w);
  }

  /* High-pass for the phone speaker, then the gain that gives the wanted loudness after the soft ceiling. */
  function level(x, rmsDb) {
    var a = new Biquad(), b = new Biquad(), i, peak = 0;
    a.set('hp', 150, 0.54); b.set('hp', 150, 1.31);           // together a fourth-order Butterworth
    for (i = 0; i < x.length; i++) { x[i] = b.run(a.run(x[i])); if (Math.abs(x[i]) > peak) peak = Math.abs(x[i]); }
    var fade = Math.round(sr * 0.003);
    for (i = 0; i < fade; i++) x[x.length - 1 - i] *= i / fade;
    var want = Math.pow(10, rmsDb / 20), lo = 0.02 / peak, hi = 60 / peak, y = new Float32Array(x.length), g = 1;
    for (var k = 0; k < 14; k++) {
      g = Math.sqrt(lo * hi);
      for (i = 0; i < x.length; i++) y[i] = soft(x[i] * g);
      var n = lengthOf(y), s = 0;
      for (i = 0; i < n; i++) s += y[i] * y[i];
      if (Math.sqrt(s / n) > want) hi = g; else lo = g;
    }
    return y;
  }

  function render(name, variant, n) {
    var def = DEF[name], x = new Float32Array(Math.ceil(sr * (def.len * 1.5 + 0.02)));
    seed = 1000 + NAMES.indexOf(name) * 97 + variant * 13 + (n || 0) * 7;
    MAKE[name](x, variant, n);
    var y = level(x, def.rms), b = ctx.createBuffer(1, y.length, sr);
    b.getChannelData(0).set(y);
    return b;
  }

  // ------------------------------------------------------------------ playing
  var ctx = null, input = null, out = null, muted = false;
  var bank = {}, voices = [], turn = {}, marks = 0, markAt = -9;
  var made = 0, freed = 0;            // nodes made and released by play()

  function curve() {                  // the limiter: the shaper sees x/4, so this covers sums up to 4
    var c = new Float32Array(8193);
    for (var i = 0; i < c.length; i++) {
      var v = (i / 4096 - 1) * 4, m = Math.abs(v);
      if (m > KNEE) m = KNEE + (0.98 - KNEE) * Math.tanh((m - KNEE) / (0.98 - KNEE));
      c[i] = v < 0 ? -m : m;
    }
    return c;
  }

  function init(audioContext, destinationNode) {
    if (!audioContext) return false;
    if (ctx === audioContext) return true;
    try {
      voices.slice().forEach(cut);
      ctx = audioContext; sr = ctx.sampleRate; bank = {};
      input = ctx.createGain(); input.gain.value = 0.25;      // the curve below expects a quarter
      var shaper = ctx.createWaveShaper(); shaper.curve = curve();
      out = ctx.createGain(); out.gain.value = muted ? 0 : 1;
      input.connect(shaper); shaper.connect(out); out.connect(destinationNode || ctx.destination);
      api.input = input;
      NAMES.forEach(function (name) {
        var list = bank[name] = [], i;
        if (name === 'chain') for (i = 2; i <= 6; i++) list.push(render(name, 0, i));
        else for (i = 0; i < (DEF[name].variants || 1); i++) list.push(render(name, i));
      });
      return true;
    } catch (e) { ctx = null; return false; }
  }

  function release(v) {
    var i = voices.indexOf(v);
    if (i < 0) return;
    voices.splice(i, 1);
    v.src.onended = null;
    v.nodes.forEach(function (node) { try { node.disconnect(); } catch (e) {} freed++; });
  }

  function cut(v) { try { v.src.stop(); } catch (e) {} release(v); }

  /* Release what is over (in case an "ended" event was missed), then make room for one more. */
  function room(name, when) {
    var now = ctx.currentTime, i;
    for (i = voices.length - 1; i >= 0; i--) if (voices[i].end + 0.1 < now) release(voices[i]);
    var same = voices.filter(function (v) { return v.name === name && v.start <= when && v.end > when; });
    while (same.length >= DEF[name].voices) cut(same.shift());
    var all = voices.filter(function (v) { return v.start <= when && v.end > when; });
    while (all.length >= MAX_VOICES) cut(all.shift());
  }

  function play(name, opts) {
    if (!ctx || !DEF[name] || !bank[name]) return false;      // a sound must never break the game
    try {
      var o = opts || {}, when = Math.max(ctx.currentTime, o.when || 0), list = bank[name], buf, rate = o.rate > 0 ? o.rate : 1;
      var gain = o.gain === undefined ? 1 : Math.max(0, Math.min(1, +o.gain || 0));
      var pan = Math.max(-1, Math.min(1, +o.pan || 0));
      if (name === 'chain') buf = list[Math.max(2, Math.min(6, Math.round(o.n || 2))) - 2];
      else { turn[name] = ((turn[name] || 0) + 1) % list.length; buf = list[turn[name]]; }
      if (name === 'missile_mark') {          // a step higher at each mark, up to four; starts again after a pause
        if (o.n) marks = o.n; else marks = when - markAt > 2 ? 1 : marks + 1;
        marks = Math.max(1, Math.min(4, marks)); markAt = when;
        rate *= Math.pow(2, (marks - 1) * 2 / 12);
      }
      if (name === 'missile_launch') markAt = -9;
      if (o.jitter !== false) rate *= 1 + (Math.random() * 2 - 1) * JITTER;
      room(name, when);
      var src = ctx.createBufferSource(), g = ctx.createGain(), nodes = [src, g], last = g;
      made += 2;
      src.buffer = buf; src.playbackRate.value = rate; src.connect(g);
      if (pan && ctx.createStereoPanner) {
        var p = ctx.createStereoPanner(), a = (pan + 1) * Math.PI / 4;
        p.pan.value = pan;                    // make up the panner's loss, without either side passing the unpanned level
        gain *= Math.min(Math.SQRT2, 1 / Math.max(Math.cos(a), Math.sin(a)));
        g.connect(p); last = p; nodes.push(p); made++;
      }
      g.gain.value = gain;
      last.connect(api.input);
      var v = { name: name, src: src, nodes: nodes, start: when, end: when + buf.duration / rate };
      voices.push(v);
      src.onended = function () { release(v); };
      src.start(when);
      return true;
    } catch (e) { return false; }
  }

  var api = {
    init: init,
    play: play,
    names: NAMES,
    input: null,
    mute: function (on) { muted = !!on; if (out) out.gain.value = muted ? 0 : 1; },
    stats: function () { return { made: made, released: freed, live: made - freed, voices: voices.length }; }
  };
  window.Sfx = api;
})();
