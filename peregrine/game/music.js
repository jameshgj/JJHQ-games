/* music.js: adaptive music for Starskull. Plain script, no imports; attaches window.Music.
 *
 * Each track is two stems of identical length: "base" (drums, bass, pulse, pads) and "top" (motif,
 * arpeggios, bells, risers, effects). Both always play in step; top + base = the approved mix.
 *
 *   source(base) -> passGain -> deck.xf -> deck.kill -> baseBus ------------------\
 *   source(top)  -> passGain -> deck.xf -> deck.kill -> topBus (intensity gain) ---+-> low-pass -> duck -> volume -> out
 *
 *   passGain: the 40 ms overlap between one loop pass and the next
 *   deck.xf:  the one-bar crossfade between tracks
 *   deck.kill: quick fade for stop()
 *
 * LOOPING. MP3 files can carry a few milliseconds of padding and browsers differ about removing it, so
 * neither gapless metadata nor source.loop is used. Every pass is a fresh pair of sources.
 * With s = where the first pass starts in the file, ls/le = loop start/end, X = 0.04 s, T0 = start time:
 *
 *   pass 0: starts at T0,     reads from s,      fades out over [T1 - X, T1],  where T1 = T0 + (le - s)
 *   pass 1: starts at T1 - X, reads from ls - X, fades in  over [T1 - X, T1],  so at T1 it reads exactly ls
 *                                                fades out over [T2 - X, T2],  where T2 = T1 + (le - ls)
 *   pass 2: starts at T2 - X, reads from ls - X, fades in  over [T2 - X, T2], ... and so on.
 *
 * Gains inside an overlap, with u going 0 to 1: outgoing cos(u*pi/2), incoming sin(u*pi/2).
 *   u=0: 1.00 and 0.00;  u=0.5: 0.71 and 0.71;  u=1: 0.00 and 1.00.  Squares always add to 1 (equal power).
 * Boundaries are computed from T0 (not by adding up timer ticks), so they never drift, and every
 * boundary is a whole number of bars after T0, so bar lines are simply T0 + n * bar.
 * Example, track b (bar 2.5 s, s=0, ls=20, le=40), T0=100: pass 0 runs 100 to 140; pass 1 starts 139.96
 * reading 19.96 and runs to 160; pass 2 starts 159.96 reading 19.96 and runs to 180.
 */
(function () {
  'use strict';

  var OVERLAP = 0.04;              // seconds of equal-power overlap between passes
  var LOOKAHEAD = 2.0;             // schedule this far ahead (timers can be slowed to 1 s)
  var TICK_MS = 200;
  var PADDING = 1105 / 44100;      // MP3 encoder + decoder delay, if the browser leaves it in
  var SECTIONS = {                 // game moment -> track and starting intensity
    open:   { id: 'c', level: 0.35 },
    canyon: { id: 'b', level: 0.6 },
    fight:  { id: 'a', level: 1.0, skipIntro: true },
    boss:   { id: 'd', level: 0.5 }
  };
  var BOSS_LEVELS = [0.5, 0.75, 1.0];   // phases 0, 1, 2 (same numbering as the game)

  var ctx = null, baseBus, topBus, lowpass, duckGain, volGain, timer = null;
  var base = '', manifest = null, loading = null;
  var bytes = {}, buffers = {};    // per track: promises of fetched files and of decoded audio
  var wanted = null;               // the latest request, {id, skipIntro}
  var decks = [];                  // playing or queued tracks, oldest first
  var level = 1, volume = 0.8, muted = false, muffled = false, paused = false;

  function quiet() {}

  function fetchOk(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + url); return r; });
  }

  function load(baseUrl) {
    base = baseUrl ? String(baseUrl).replace(/\/?$/, '/') : '';
    loading = fetchOk(base + 'music.json')
      .then(function (r) { return r.json(); })
      .then(function (m) { manifest = m; startWanted(); return true; })
      .catch(function () { manifest = null; return false; });
    return loading;
  }

  function fetchTrack(id) {
    if (!bytes[id]) {
      var f = manifest.tracks[id].files;
      bytes[id] = Promise.all([f.base, f.top].map(function (name) {
        return fetchOk(base + name).then(function (r) { return r.arrayBuffer(); });
      }));
      bytes[id].catch(function () { delete bytes[id]; });      // let a later call try again
    }
    return bytes[id];
  }

  function decode(data) {          // callback form: works on old and new Safari
    return new Promise(function (ok, fail) {
      var p = ctx.decodeAudioData(data.slice(0), ok, fail);
      if (p && p.catch) p.catch(quiet);
    });
  }

  /* Fetch a track, and decode it if audio is unlocked. Resolves to the buffers, or null. */
  function preload(id) {
    return Promise.resolve(loading).then(function () {
      if (!manifest || !manifest.tracks[id]) return null;
      if (!ctx) return fetchTrack(id).then(function () { return null; });
      if (!buffers[id]) {
        buffers[id] = fetchTrack(id)
          .then(function (d) { return Promise.all(d.map(decode)); })
          .then(function (b) { return { base: b[0], top: b[1] }; });
        buffers[id].catch(function () { delete buffers[id]; });
      }
      return buffers[id];
    }).catch(function () { return null; });
  }

  /* Call from inside a tap or click. Safe to call again and again. */
  function unlock() {
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        baseBus = ctx.createGain(); topBus = ctx.createGain();
        lowpass = ctx.createBiquadFilter(); lowpass.type = 'lowpass'; lowpass.Q.value = -3;   // dB: no bump
        duckGain = ctx.createGain(); volGain = ctx.createGain();
        baseBus.connect(lowpass); topBus.connect(lowpass);
        lowpass.connect(duckGain); duckGain.connect(volGain); volGain.connect(ctx.destination);
        topBus.gain.value = Math.sin(level * Math.PI / 2);
        lowpass.frequency.value = cutoff();
        volGain.gain.value = muted ? 0 : volume;
        timer = setInterval(tick, TICK_MS);
      }
      if (ctx.state !== 'running' && !paused) ctx.resume().catch(quiet);
      var s = ctx.createBufferSource();                       // iOS wants a sound started in the gesture
      s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0);
      startWanted();
      return true;
    } catch (e) { return false; }
  }

  /* Equal-power ramp on a gain parameter, as short straight pieces (safer in Safari than value curves). */
  function fade(param, t, dur, up) {
    param.setValueAtTime(up ? 0 : 1, t);
    for (var i = 1; i <= 8; i++) {
      var u = i / 8 * Math.PI / 2;
      param.linearRampToValueAtTime(up ? Math.sin(u) : Math.max(0, Math.cos(u)), t + dur * i / 8);
    }
  }

  function makeDeck(id, buf, start, skipIntro) {
    var m = manifest.tracks[id];
    var total = m.totalBars * m.barSeconds;
    var deck = {
      id: id, buf: buf, t0: start, bar: m.barSeconds,
      from: skipIntro ? m.fullStart : 0, ls: m.loopStart, le: m.loopEnd,
      pad: buf.base.duration - total > 0.02 ? PADDING : 0,   // untrimmed decoder padding shifts all reads
      pass: 0, fadeEnd: start, endAt: Infinity, live: [], stems: {}
    };
    ['base', 'top'].forEach(function (part) {
      var xf = ctx.createGain(), kill = ctx.createGain();
      xf.connect(kill); kill.connect(part === 'base' ? baseBus : topBus);
      deck.stems[part] = { xf: xf, kill: kill };
    });
    return deck;
  }

  /* Bar-line time at which pass n hands over to pass n + 1. */
  function boundary(deck, n) {
    return deck.t0 + (deck.le - deck.from) + n * (deck.le - deck.ls);
  }

  function schedulePass(deck) {
    var n = deck.pass++;
    var t1 = boundary(deck, n);                                   // this pass ends here
    var when = n === 0 ? deck.t0 : boundary(deck, n - 1) - OVERLAP;
    var offset = (n === 0 ? deck.from : deck.ls - OVERLAP) + deck.pad;
    var late = ctx.currentTime - when;
    if (late > 0) {                                               // timer was stalled: join in the right place
      if (ctx.currentTime >= t1 - OVERLAP - 0.01) return;         // too late for this pass at all
      when += late; offset += late;
    }
    ['base', 'top'].forEach(function (part) {
      var src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = deck.buf[part];
      src.passEnd = t1 + 0.01;
      g.gain.value = 0;
      if (late > 0) { g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(1, when + 0.02); }
      else fade(g.gain, when, OVERLAP, true);
      var out = Math.max(t1 - OVERLAP, when + OVERLAP + 0.001);
      fade(g.gain, out, t1 - out, false);
      src.connect(g); g.connect(deck.stems[part].xf);
      src.start(when, offset);
      src.stop(Math.min(src.passEnd, deck.endAt));
      deck.live.push(src);
      src.onended = function () {
        g.disconnect();
        var i = deck.live.indexOf(src); if (i >= 0) deck.live.splice(i, 1);
      };
    });
  }

  function tick() {
    if (!ctx) return;
    try {
      var now = ctx.currentTime;
      for (var i = decks.length - 1; i >= 0; i--) {
        var d = decks[i];
        if (now > d.endAt + 0.1) { drop(d); decks.splice(i, 1); continue; }
        while (true) {
          var when = d.pass === 0 ? d.t0 : boundary(d, d.pass - 1) - OVERLAP;
          if (when > now + LOOKAHEAD || when >= d.endAt) break;
          schedulePass(d);
        }
      }
    } catch (e) { /* music must never break the game */ }
  }

  function drop(deck) {
    deck.live.forEach(function (s) { try { s.stop(); } catch (e) {} });
    ['base', 'top'].forEach(function (p) { deck.stems[p].xf.disconnect(); deck.stems[p].kill.disconnect(); });
  }

  /* Cancel a queued track that has not started yet, and let the one before it carry on. */
  function cancelQueued() {
    var last = decks[decks.length - 1];
    if (!last || last.t0 <= ctx.currentTime + 0.02) return;
    decks.pop(); drop(last);
    var prev = decks[decks.length - 1];
    if (!prev) return;
    prev.endAt = Infinity;                           // passes not yet scheduled will be again
    ['base', 'top'].forEach(function (p) {
      prev.stems[p].xf.gain.cancelScheduledValues(last.t0 + 0.001);    // forget the fade-out
    });
    prev.live.forEach(function (s) { try { s.stop(s.passEnd); } catch (e) {} });   // and the early stop
  }

  function begin(req, buf) {
    var newest = decks[decks.length - 1];
    if (newest && newest.id === req.id) return;      // already playing or queued
    cancelQueued();
    var cur = decks[decks.length - 1];
    if (cur && cur.id === req.id) return;
    var now = ctx.currentTime, start = now + 0.06, dur = 0;
    if (cur) {                                       // next bar line of the current track
      var earliest = Math.max(now + 0.12, cur.fadeEnd);
      start = cur.t0 + Math.ceil((earliest - cur.t0) / cur.bar - 1e-6) * cur.bar;
      dur = cur.bar;                                 // crossfade lasts one bar
      cur.endAt = start + dur;
      ['base', 'top'].forEach(function (p) { fade(cur.stems[p].xf.gain, start, dur, false); });
      cur.live.forEach(function (s) { try { s.stop(cur.endAt); } catch (e) {} });
    }
    var next = makeDeck(req.id, buf, start, req.skipIntro);
    if (dur) {
      next.fadeEnd = start + dur;
      ['base', 'top'].forEach(function (p) {
        next.stems[p].xf.gain.value = 0;
        fade(next.stems[p].xf.gain, start, dur, true);
      });
    }
    decks.push(next);
    tick();
  }

  function startWanted() {
    var req = wanted;
    if (!req || !ctx || !manifest) return;
    preload(req.id).then(function (buf) {
      if (buf && wanted === req) { try { begin(req, buf); } catch (e) {} }
    });
  }

  function play(id, opts) {
    var skip = !!(opts && opts.skipIntro);
    if (wanted && wanted.id === id) { if (!decks.length) startWanted(); return; }
    wanted = { id: id, skipIntro: skip };
    startWanted();
  }

  function stop(seconds) {
    wanted = null;
    if (!ctx) return;
    var now = ctx.currentTime, secs = seconds === undefined ? 0.6 : seconds;
    decks.forEach(function (d) {
      d.endAt = now + secs + 0.02;
      ['base', 'top'].forEach(function (p) {
        d.stems[p].kill.gain.setTargetAtTime(0, now, Math.max(0.01, secs / 4));
      });
      d.live.forEach(function (s) { try { s.stop(d.endAt); } catch (e) {} });
    });
    // these decks are finished: keep them apart so a new play() starts at once, without waiting for a bar
    var old = decks; decks = [];
    setTimeout(function () { old.forEach(drop); }, (secs + 0.2) * 1000);
  }

  function cutoff() {              // 900 Hz when calm, fully open when hot
    var f = 900 * Math.pow(20, level);
    return muffled ? Math.min(f, 650) : f;
  }

  function glide(param, v, tau) {
    param.cancelScheduledValues(ctx.currentTime);
    param.setTargetAtTime(v, ctx.currentTime, tau);
  }

  function intensity(v) {
    level = Math.max(0, Math.min(1, +v || 0));
    if (!ctx) return;
    glide(topBus.gain, Math.sin(level * Math.PI / 2), 0.16);     // about 95% of the way in half a second
    glide(lowpass.frequency, cutoff(), 0.16);
  }

  function muffle(on) { muffled = !!on; intensity(level); }       // low hull

  function section(name) {
    var s = SECTIONS[name];
    if (!s) return;
    intensity(s.level);
    play(s.id, { skipIntro: s.skipIntro });
  }

  function bossPhase(n) {
    intensity(BOSS_LEVELS[Math.max(0, Math.min(2, n | 0))]);
  }

  function duck(seconds) {
    if (!ctx) return;
    var now = ctx.currentTime;
    glide(duckGain.gain, 0.35, 0.02);
    duckGain.gain.setTargetAtTime(1, now + Math.max(0.1, seconds || 0.5), 0.25);
  }

  function applyVolume() { if (ctx) glide(volGain.gain, muted ? 0 : volume, 0.03); }

  window.Music = {
    unlock: unlock,
    load: load,
    preload: preload,
    play: play,
    stop: stop,
    section: section,
    bossPhase: bossPhase,
    intensity: intensity,
    muffle: muffle,
    duck: duck,
    volume: function (v) { volume = Math.max(0, Math.min(1, +v || 0)); applyVolume(); },
    mute: function (b) { muted = !!b; applyVolume(); },
    pause: function (p) {          // freezes the music in place; this module has its own AudioContext
      paused = !!p;
      if (ctx) (paused ? ctx.suspend() : ctx.resume()).catch(quiet);
    }
  };
})();
