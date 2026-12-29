#!/usr/bin/env python3
"""Starskull music sketches: four original loops, synthesized with numpy/scipy only.
Run: python3 music_sketch.py   (renders WAV + MP3 to /home/claude/work/audio and prints checks)
Loops are exact whole bars; reverb, delay and note tails wrap round to the start.

A "Neon run"       A natural minor, 126 BPM, 20 bars. Chords (1 bar each): Am F C G.
                   Motif (2 bars, 8th-note pickup feel): E5 A5 G5 E5 | F5 E5 C5,
                   answered over C G by E5 G5 E5 C5 | D5 B4 D5.
                   Bars 1-4 intro, 5-6 filter sweep, 7-20 full.
B "Canyon tension" D Dorian (B natural is the raised colour), 96 BPM, 16 bars.
                   Chords (2 bars each): Dm(add9) G/D C(add9)/D G/D.
                   Motif: A4 D5 E5 B4 (bell). Full from bar 6.
C "Vacuum"         E natural minor, 75 BPM, 12 bars.
                   Chords (2 bars each): Em9 Cmaj7 Am9 Em9 Cmaj7 Bm7.
                   Motif: B4 F#5 E5 G4. Full from bar 5.
D "Skull"          C with flat 2 and flat 5 (C Db Eb F Gb G Ab Bb), 70 BPM half-time, 8 bars.
                   Low fifths: C  Gb(over C)  C  Db | Eb  Gb  Ab  Db. Motif: C4 Db4 Gb4 C4,
                   answered by Gb4 F4 Db4 C4. Full from bar 2.
Each sketch is built as two buses, base and top; "stems" writes them as game files (see render_stems).
Phone mix: high-pass at 45 Hz, bass harmonics, kick knock, leads lifted 2.5 dB.
"""
import os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
OUT = '/home/claude/work/audio'
NAMES = dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Fs=6, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11)
rng = np.random.default_rng(7)

def midi(n):
    return 12 * (int(n[-1]) + 1) + NAMES[n[:-1]]

def hz(n):
    return 440.0 * 2 ** ((midi(n) - 69) / 12)

# ---------- oscillators, envelopes, filters ----------
def osc(kind, f, n, phase=0.0, vib=0.0):
    t = np.arange(n) / SR
    fr = np.full(n, float(f))
    if vib:
        fr *= 1 + vib * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .18) * 4, 0, 1)
    dt = fr / SR
    p = (phase + np.cumsum(dt)) % 1.0
    if kind == 'sine':
        return np.sin(2 * np.pi * p)
    def blep(q):
        y = np.zeros(n)
        a = q < dt; x = q[a] / dt[a]; y[a] = x + x - x * x - 1
        b = q > 1 - dt; x = (q[b] - 1) / dt[b]; y[b] = x * x + x + x + 1
        return y
    saw = 2 * p - 1 - blep(p)
    if kind == 'saw':
        return saw
    p2 = (p + .5) % 1.0
    return saw - (2 * p2 - 1 - blep(p2))   # square

def adsr(n_gate, a, d, s, r):
    A, D, R = max(1, int(a * SR)), max(1, int(d * SR)), max(1, int(r * SR))
    env = np.concatenate([np.linspace(0, 1, A, False), np.linspace(1, s, D, False)])
    if len(env) < n_gate:
        env = np.concatenate([env, np.full(n_gate - len(env), s)])
    env = env[:n_gate]
    return np.concatenate([env, env[-1] * np.linspace(1, 0, R) ** 2])

def biquad(kind, fc, q):
    w = 2 * np.pi * min(fc, SR * .45) / SR
    al = np.sin(w) / (2 * q); c = np.cos(w)
    if kind == 'lp':
        b = np.array([(1 - c) / 2, 1 - c, (1 - c) / 2])
    elif kind == 'hp':
        b = np.array([(1 + c) / 2, -(1 + c), (1 + c) / 2])
    else:
        b = np.array([al, 0, -al])
    a = np.array([1 + al, -2 * c, 1 - al])
    return b / a[0], a / a[0]

def filt(x, kind, fc, q=.707):
    b, a = biquad(kind, fc, q)
    return signal.lfilter(b, a, x, axis=0)

def sweep(x, cutoff, q=.9, block=256):
    """Resonant low-pass; cutoff is an array (per sample), updated per block."""
    y = np.empty_like(x); zi = np.zeros((2,) + x.shape[1:])
    for i in range(0, len(x), block):
        b, a = biquad('lp', cutoff[i], q)
        y[i:i + block], zi = signal.lfilter(b, a, x[i:i + block], axis=0, zi=zi)
    return y

# ---------- song / sequencer ----------
class Song:
    def __init__(self, bpm, bars, scale):
        self.spb = 60 * SR / bpm
        self.bar = int(round(self.spb * 4)); self.bars = bars
        self.N = self.bar * bars
        self.scale = {NAMES[s] for s in scale}
        self.bus = {}

    def at(self, bar, beat=0.0):
        return int(round(bar * self.bar + beat * self.spb))

    def add(self, bus, start, x, gain=1.0, pan=0.0):
        """Mix into a stereo bus, wrapping past the end so the loop is seamless."""
        b = self.bus.get(bus)
        if b is None:
            b = self.bus[bus] = np.zeros((self.N, 2), np.float32)     # float32 keeps memory under 600 MB
        if bus in ('lead', 'arp', 'bell', 'glass', 'horn'):
            gain *= 1.33                                    # +2.5 dB over the low end
        if x.ndim == 1:
            th = (pan + 1) * np.pi / 4
            x = np.stack([x * np.cos(th), x * np.sin(th)], 1)
        idx = (start + np.arange(len(x))) % self.N
        np.add.at(b, idx, x * gain)

    def note(self, bus, name, bar, beat, beats, kind='saw', gain=.2, pan=0.0,
             env=(.005, .1, .7, .1), lp=None, q=.8, detune=(0,), vib=0.0, spread=0.0):
        assert midi(name) % 12 in self.scale, f'{name} is outside the scale'
        e = adsr(int(beats * self.spb), *env); n = len(e)
        for i, cents in enumerate(detune):
            x = osc(kind, hz(name) * 2 ** (cents / 1200), n, rng.random(), vib) * e
            if lp:
                x = filt(x, 'lp', lp, q)
            if bus in ('bass', 'ost', 'low'):
                x = np.tanh(2.6 * x) / 1.6
                up = osc('square', hz(name) * 2, n, rng.random()) * e
                x = x + .3 * filt(up, 'lp', 900)
                if hz(name) < 100:                          # two octaves up for the very low notes
                    x = x + .22 * filt(osc('saw', hz(name) * 4, n, rng.random()) * e, 'lp', 1200)
            p = pan + (spread * (2 * i / (len(detune) - 1) - 1) if len(detune) > 1 else 0)
            self.add(bus, self.at(bar, beat), x, gain / np.sqrt(len(detune)), p)

# ---------- drums and effects ----------
def kick(f0=120, f1=45, dur=.34, click=.25, knock=.45):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / .035)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * .32))
    x[:200] += click * rng.standard_normal(200) * np.linspace(1, 0, 200)
    x = np.tanh(1.8 * x) / 1.2                                   # harmonics a phone can play
    tap = np.sin(2 * np.pi * 1900 * t) + .7 * filt(rng.standard_normal(n), 'bp', 2500, 1.2)
    x += knock * tap * np.exp(-t / .006) * np.clip(t / .0005, 0, 1)
    return x * np.clip((n - np.arange(n)) / 400, 0, 1)

def snare(dur=.26, tone=190):
    n = int(dur * SR); t = np.arange(n) / SR
    nz = filt(rng.standard_normal(n), 'bp', 2200, .7) * np.exp(-t / .07)
    hi = filt(rng.standard_normal(n), 'hp', 3500) * np.exp(-t / .05) * .35
    body = np.sin(2 * np.pi * tone * t) * np.exp(-t / .05)
    return (nz * 1.3 + hi + body * .6) * np.clip((n - np.arange(n)) / 300, 0, 1)

def hat(dur=.05, fc=7000):
    n = int(dur * SR); t = np.arange(n) / SR
    return filt(rng.standard_normal(n), 'hp', fc) * np.exp(-t / (dur / 3)) * np.clip(t / .001, 0, 1)

def riser(n, lo=500, hi=9000):
    x = filt(rng.standard_normal(n), 'hp', 300)
    return sweep(x, np.geomspace(lo, hi, n), 2.0) * np.linspace(0, 1, n) ** 2

def reverb(x, secs, lp=6000, pre=.02):
    """Stereo convolution with decaying noise, circular so tails wrap into the loop.
    x may be a tuple of arrays: all go through the SAME impulse, so stems still add up."""
    xs = x if isinstance(x, tuple) else (x,)
    x = xs[0]
    n = int(secs * SR); t = np.arange(n) / SR
    outs = [np.empty_like(v) for v in xs]
    for ch in range(2):
        ir = rng.standard_normal(n) * 10 ** (-3 * t / secs)
        ir = filt(ir, 'lp', lp); ir[:int(pre * SR)] = 0
        ir /= np.sqrt(np.sum(ir ** 2))
        ir = np.pad(ir, (0, max(0, len(x) - n)))[:len(x)]
        IR = np.fft.rfft(ir)
        for v, out in zip(xs, outs):
            out[:, ch] = np.fft.irfft(np.fft.rfft(v[:, ch]) * IR, len(x))
    return tuple(outs) if len(outs) > 1 else outs[0]

def pingpong(x, samples, fb=.45, taps=5):
    out = np.zeros_like(x); y = x
    for _ in range(taps):
        y = np.roll(y[:, ::-1], samples, axis=0) * fb
        out += y
    return out

def pump(song, start_bar, depth=.65):
    """Side-chain style dip on every beat from start_bar on."""
    g = np.ones(song.N)
    i = np.arange(song.at(start_bar), song.N)
    ph = (i % song.spb) / song.spb
    g[i] = 1 - depth * np.exp(-ph * 4.5) * np.clip(ph * 40, 0, 1)
    return g[:, None]

# ---------- sketches ----------
def neon_run():
    s = Song(126, 20, 'A B C D E F G'.split())
    prog = [('A', ['A3', 'C4', 'E4', 'A4']), ('F', ['F3', 'A3', 'C4', 'F4']),
            ('C', ['G3', 'C4', 'E4', 'G4']), ('G', ['G3', 'B3', 'D4', 'G4'])]
    motif = [[(0, 'E5', 1.5), (1.5, 'A5', .5), (2, 'G5', 1), (3, 'E5', 1)],
             [(0, 'F5', 1.5), (1.5, 'E5', .5), (2, 'C5', 1.9)],
             [(0, 'E5', 1.5), (1.5, 'G5', .5), (2, 'E5', 1), (3, 'C5', 1)],
             [(0, 'D5', 1.5), (1.5, 'B4', .5), (2, 'D5', 1.9)]]
    for bar in range(20):
        root, ch = prog[bar % 4]; full = bar >= 6
        for n in ch:
            s.note('pad', n, bar, 0, 4, gain=.11, env=(.05, .3, .8, .25), lp=2400,
                   detune=(-11, 0, 11), spread=.8)
        arp = [ch[i] for i in (0, 1, 2, 3, 2, 1, 2, 3)] * 2
        for i, n in enumerate(arp):
            up = n[:-1] + str(int(n[-1]) + 1)
            s.note('arp', up, bar, i / 4, .2, 'square', gain=.075 if full else .06,
                   pan=.5 * np.sin(i * 1.3 + bar), env=(.002, .09, .15, .07), lp=6500, q=1.4)
        if bar >= 4:
            for i in range(8):
                octv = '2' if i % 2 else '1'
                if i % 2 or full:
                    s.note('bass', root + octv, bar, i / 2, .42, 'saw', gain=.27 if i % 2 else .16,
                           env=(.003, .12, .5, .05), lp=900, q=1.3)
        for b in range(4):
            if full or bar < 4 and b % 2 == 0 or bar == 4:
                s.add('drums', s.at(bar, b), kick(), .8 if full else .45)
            if full and b % 2:
                s.add('drums', s.at(bar, b), snare(), .34)
            if bar >= 2:
                s.add('drums', s.at(bar, b + .5), hat(.11 if full else .05), .2 if full else .1, pan=.25)
            if full:
                for k in (.25, .75):
                    s.add('drums', s.at(bar, b + k), hat(.04, 9000), .09, pan=-.3)
        if full:
            phrase = motif[bar % 4]                                      # melody follows its chord
            for beat, n, d in phrase:
                s.note('lead', n, bar, beat, d * .95, 'saw', gain=.17, env=(.02, .15, .75, .14),
                       lp=5200, q=1.1, detune=(-7, 7), vib=.006, spread=.25)
    # snare roll, riser and crash into the full section
    for i in range(16):
        s.add('drums', s.at(5, i / 4), snare(.14), .06 + .016 * i)
    n = s.at(6) - s.at(4)
    s.add('fx', s.at(4), riser(n), .14, -.1)
    s.add('fx', s.at(6), hat(1.6, 4500), .2)
    cut = np.full(s.N, 9000.0)
    a, b = s.at(4), s.at(6)
    cut[:a] = 900; cut[a:b] = np.geomspace(900, 9000, b - a)
    g = pump(s, 6)
    pad = sweep(s.bus['pad'], cut, 1.0) * g
    arp = sweep(s.bus['arp'], cut, 1.0)
    lead = s.bus['lead']
    arp = arp + .5 * pingpong(arp, int(s.spb * .75))
    lead = lead + .4 * pingpong(lead, int(s.spb * .75), .4)
    wb, wt = reverb((pad + .3 * s.bus['drums'], arp + lead), 1.6)
    base = pad + s.bus['bass'] * (1 - (1 - g) * .6) + s.bus['drums'] + .2 * wb
    top = arp + lead + s.bus['fx'] + .2 * wt
    return s, base, top

def canyon_tension():
    s = Song(96, 16, 'D E F G A B C'.split())
    prog = [['D3', 'A3', 'E4', 'F4'], ['D3', 'G3', 'B3', 'D4'],
            ['D3', 'G3', 'C4', 'E4'], ['D3', 'B3', 'D4', 'G4']]
    ost = ['D2', 'D2', 'A2', 'D2', 'F2', 'D2', 'E2', 'D2']
    for bar in range(16):
        full = bar >= 5
        ch = prog[(bar // 2) % 4]
        cutoff = 350 + 110 * bar
        for i, n in enumerate(ost):
            s.note('ost', n, bar, i / 2, .36, 'saw', gain=.3 if i % 2 == 0 else .2,
                   env=(.004, .14, .25, .08), lp=cutoff, q=1.6, detune=(-5, 5), spread=.2)
        if bar % 2 == 0:
            for j, n in enumerate(ch):
                if bar >= 2 or j < 2:
                    s.note('pad', n, bar, 0, 8, gain=.13, env=(2.0, 1.0, .8, 1.2),
                           lp=900 + 170 * bar, detune=(-9, 0, 9), spread=.85)
                    if bar >= 8:
                        up = n[:-1] + str(int(n[-1]) + 1)
                        s.note('pad', up, bar, 0, 8, gain=.07, env=(3.0, 1.0, .8, 1.2),
                               lp=4500, detune=(-13, 13), spread=.9)
        if bar >= 4 and bar % 2 == 0:
            for beat, n, d in [(0, 'A4', 1.5), (1.5, 'D5', 1.5), (3, 'E5', 1.5), (4.5, 'B4', 3)]:
                for mult, amp, rel in [(1, .17, 2.2), (2.76, .05, 1.0), (5.4, .025, .5)]:
                    e = adsr(int(.02 * SR), .003, .02, 1, rel)
                    s.add('bell', s.at(bar, beat), osc('sine', hz(n) * mult, len(e)) * e, amp,
                          -.3 if beat % 3 else .3)
                    assert midi(n) % 12 in s.scale
        if full:
            s.add('drums', s.at(bar, 0), kick(100, 38, .9, .5), .85)
            s.add('drums', s.at(bar, 2), snare(.5, 130), .42)
            if bar % 2:
                for beat in (3.5, 3.75):
                    s.add('drums', s.at(bar, beat), kick(160, 70, .3), .45, pan=-.4)
                    s.add('drums', s.at(bar, beat), snare(.2, 110), .12, pan=.4)
        elif bar >= 2:
            s.add('drums', s.at(bar, 0), kick(90, 38, .8, .2), .5)
        if bar >= 3:
            for i in range(16):
                s.add('drums', s.at(bar, i / 4), hat(.06, 5500), (.05 if i % 4 else .1) * (1 if full else .6),
                      pan=.45 if i % 2 else -.45)
    for b in (5, 9, 13):
        n = s.bar
        s.add('fx', s.at(b) - n, riser(n, 1500, 10000), .09, .2)
        s.add('fx', s.at(b), hat(2.2, 4000), .18, -.2)
    bell = s.bus['bell'] + .6 * pingpong(s.bus['bell'], int(s.spb * 1.5))
    wb, wt = reverb((s.bus['pad'] + .7 * s.bus['drums'], bell + s.bus['fx']), 2.8, 7000)
    base = s.bus['ost'] + s.bus['pad'] + s.bus['drums'] + .32 * wb
    top = bell + s.bus['fx'] + .32 * wt
    return s, base, top

def vacuum():
    s = Song(75, 12, 'E Fs G A B C D'.split())
    prog = [('E2', ['E3', 'B3', 'D4', 'Fs4', 'G4']), ('C2', ['C3', 'G3', 'B3', 'E4']),
            ('A1', ['A2', 'E3', 'C4', 'B4']), ('E2', ['E3', 'B3', 'D4', 'Fs4', 'G4']),
            ('C2', ['C3', 'G3', 'B3', 'E4']), ('B1', ['B2', 'Fs3', 'A3', 'D4'])]
    for i, (root, ch) in enumerate(prog):
        bar = 2 * i
        for n in ch:
            s.note('pad', n, bar, 0, 8, gain=.1, env=(2.4, 1.0, .85, 2.6), lp=1700,
                   detune=(-8, 0, 8), spread=.9)
        s.note('pad', root, bar, 0, 8, 'sine', gain=.16, env=(1.0, .5, .8, 1.5))
    glass = ['E6', 'G6', 'B6', 'D7', 'A6', 'Fs6']
    for bar in range(12):
        for beat, g in [(0, .6), (.38, .35), (2, .45), (2.38, .25)]:      # heartbeat
            x = kick(95, 58, .32, 0, .12)
            s.add('heart', s.at(bar, beat), x + .25 * np.tanh(3 * x), g)
        if bar >= 4:
            for i in range(8):                                            # quiet hull tick: the game pulse
                s.add('tick', s.at(bar, i / 2), hat(.025, 6000), .11 if i % 2 else .05, pan=.5 if i % 2 else -.5)
        for k in range(2 if bar < 4 else 3):
            n = glass[(bar * 5 + k * 7) % 6]
            s.note('glass', n, bar, [.75, 2.5, 3.25][k], .1, 'sine', gain=.07,
                   env=(.01, .1, .5, 1.6), pan=rng.uniform(-.9, .9))
        for i in range(16):                                           # airy shimmer
            n = ['E7', 'B7', 'G7', 'Fs7', 'D7'][(bar * 3 + i * 2) % 5]
            s.note('glass', n, bar, i / 4, .08, 'sine', gain=.012 + .008 * np.sin(np.pi * i / 15),
                   env=(.02, .05, .5, .5), pan=.8 * np.sin(i * 1.7 + bar))
        air = filt(filt(rng.standard_normal(s.bar), 'hp', 5000), 'lp', 12000)
        s.add('air', s.at(bar), air * np.sin(np.pi * np.arange(s.bar) / s.bar) ** 2, .025, .5 if bar % 2 else -.5)
        if bar in (2, 5, 7, 9, 11):                                       # radio-like blips
            for k in range(3 + bar % 3):
                n = int(.045 * SR)
                x = osc('square', [1320, 1760, 1480][k % 3], n) * np.hanning(n)
                s.add('blip', s.at(bar, 1.25 + k * .16), filt(x, 'bp', 1900, 3), .09,
                      .6 if bar % 2 else -.6)
    for bar in (4, 6, 8, 10):
        for beat, n, d in [(0, 'B4', 1.5), (1.5, 'Fs5', 1.5), (3, 'E5', 1.5), (4.5, 'G4', 2.5)]:
            s.note('lead', n, bar, beat, d, 'sine', gain=.17, env=(.12, .4, .7, 1.4), vib=.004, pan=.1)
            s.note('lead', n, bar, beat, d, 'square', gain=.035, env=(.2, .4, .6, 1.0), lp=1800, pan=-.2)
    wet_in = s.bus['glass'] + s.bus['lead'] + s.bus['blip']
    wet_in = wet_in + .6 * pingpong(wet_in, int(s.spb * 1.5), .5)
    wb, wt = reverb((.5 * s.bus['pad'] + .4 * s.bus['tick'], wet_in), 4.5, 8000, .04)
    base = s.bus['pad'] + s.bus['heart'] + s.bus['tick'] + s.bus['air'] + .65 * wb
    top = wet_in + .65 * wt
    return s, base, top

def skull():
    s = Song(70, 8, 'C Db Eb F Gb G Ab Bb'.split())
    roots = [('C1', 'C2', 'G2'), ('C1', 'Gb2', 'Db3'), ('C1', 'C2', 'G2'), ('Db1', 'Db2', 'Ab2'),
             ('Eb1', 'Eb2', 'Bb2'), ('Gb1', 'Gb2', 'Db3'), ('Ab1', 'Ab2', 'Eb3'), ('Db1', 'Db2', 'Ab2')]
    call = [(0, 'C4', .7), (.75, 'Db4', .25), (1, 'Gb4', 1.3), (2.5, 'C4', 1.2)]
    answer = [(0, 'Gb4', 1.3), (1.5, 'F4', .4), (2, 'Db4', .9), (3, 'C4', .4), (3.5, 'Db4', .45)]
    for bar, ch in enumerate(roots):
        for n in ch:
            s.note('low', n, bar, 0, 4, gain=.25, env=(.6 if bar == 0 else .03, .5, .75, .25),
                   lp=500 if bar == 0 else 1300, q=1.5, detune=(-18, 0, 17), spread=.6)
        if bar:
            riff = [(0, .7), (.75, .2), (1, .6), (2.5, .4), (3, .9)] if bar < 4 else \
                   [(0, .4), (.5, .2), (.75, .2), (1.5, .4), (2.5, .2), (2.75, .2), (3.25, .6)]
            for beat, d in riff:
                s.note('low', ch[1], bar, beat, d, 'square', gain=.16, env=(.004, .2, .4, .08), lp=1500, q=2)
        # mid-range growl (about 200 to 800 Hz) with a slow snarl
        f = hz(ch[1]) * 2; n = s.bar
        g = osc('saw', f, n, rng.random()) + osc('saw', f * 1.012, n, rng.random()) + .6 * osc('square', f * 1.5, n)
        t = np.arange(n) / SR
        g = np.tanh(2.5 * g * (.65 + .35 * np.sin(2 * np.pi * 7 / 3 * 2 * t)))
        g = sweep(g, 420 + 260 * np.sin(2 * np.pi * t / (n / SR) * (1 if bar < 4 else 2) - np.pi / 2), 2.4)
        g = filt(g, 'hp', 200) * np.clip(t / (.8 if bar == 0 else .04), 0, 1) * np.clip((n / SR - t) / .08, 0, 1)
        s.add('growl', s.at(bar), g, .09)
        if bar:
            phrase = call if bar in (1, 2, 3, 5) else answer
            for beat, note, d in phrase:
                s.note('horn', note, bar, beat, d, gain=.2, env=(.04, .25, .7, .2), lp=2600, q=1.4,
                       detune=(-14, 0, 14), spread=.5, vib=.004)
                if bar in (3, 6, 7):
                    s.note('horn', note[:-1] + '5', bar, beat, d, gain=.09, env=(.04, .2, .7, .2),
                           lp=5000, detune=(-9, 9), spread=.8)
            s.add('drums', s.at(bar, 0), kick(110, 42, 1.1, .7), 1.0)
            s.add('drums', s.at(bar, .75), kick(100, 45, .4, .4), .6)
            s.add('drums', s.at(bar, 2), snare(.7, 95), .6)
            if bar >= 4:
                s.add('drums', s.at(bar, 3.5), kick(100, 45, .4, .4), .55)
            for i in range(8 if bar < 4 else 16):
                s.add('drums', s.at(bar, i / (2 if bar < 4 else 4)), hat(.09, 4500), .1, pan=.4 if i % 2 else -.4)
        if bar in (0, 1, 4):
            s.add('drums', s.at(bar, 0), hat(1.4, 3500), .18, .2)
    s.add('drums', s.at(0, 0), kick(110, 42, 1.4, .7), .8)
    for end in (0, 3, 7):                                                 # tom fills
        for i, beat in enumerate([2.5, 3, 3.25, 3.5, 3.75]):
            s.add('drums', s.at(end, beat), kick(220 - 25 * i, 80 - 8 * i, .3), .4 + .08 * i, pan=-.5 + .25 * i)
    s.add('fx', s.at(0), riser(s.bar, 300, 6000), .14)
    s.add('fx', s.at(3), riser(s.bar, 500, 8000), .11)
    for bar in range(8):                                                  # high minor-second whine
        for n, p in [('G5', -.7), ('Ab5', .7)]:
            s.note('fx', n, bar, 0, 4, 'saw', gain=.025, env=(1.2, .5, .7, .4), lp=4000, pan=p, vib=.008)
    low = np.tanh(1.8 * s.bus['low']) / 1.8
    wb, wt = reverb((.6 * s.bus['drums'] + .3 * s.bus['growl'], s.bus['horn'] + s.bus['fx']), 2.6, 4500)
    base = low + s.bus['growl'] + s.bus['drums'] + .3 * wb
    top = s.bus['horn'] + s.bus['fx'] + .3 * wt
    return s, base, top

# ---------- master ----------
def bands(x):
    p = np.abs(np.fft.rfft(x, axis=0)) ** 2
    f = np.fft.rfftfreq(len(x), 1 / SR)
    tot = p.sum()
    return [p[(f >= a) & (f < b)].sum() / tot for a, b in [(0, 120), (120, 2000), (2000, 1e9)]]

def master(x, target_db, balance, ceil=.74, stems=()):
    """With stems (which add up to x), also returns them through the same EQ, drive and limiter
    gain curve, so their sum equals the mastered mix."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    hp = np.sqrt(f ** 8 / (f ** 8 + 45.0 ** 8))                   # circular 45 Hz high-pass
    X = np.fft.rfft(x, axis=0) * hp[:, None]
    lo = 1 / (1 + (f / 120) ** 6); hi = 1 - 1 / (1 + (f / 2000) ** 6)
    g = np.ones(3)
    for _ in range(8):                                            # 3-band EQ, re-measured after limiting
        eq = g[0] * lo + g[2] * hi + g[1] * (1 - lo - hi)
        y = np.fft.irfft(X * eq[:, None], len(x), axis=0)
        drive = 10 ** (target_db / 20) / np.sqrt(np.mean(y ** 2))
        for _ in range(6):
            z = ceil * np.tanh(y * drive / ceil)
            drive *= 10 ** (target_db / 20) / np.sqrt(np.mean(z ** 2))
        z = ceil * np.tanh(y * drive / ceil)
        used = eq
        sh = np.array(bands(z))
        g *= (np.array(balance) / sh) ** .45
        g = np.clip(g / g[1], .15, 6.0)
    if not stems:
        return z
    u = y * drive
    curve = np.divide(z, u, out=np.ones_like(z), where=np.abs(u) > 1e-9)
    return z, [np.fft.irfft(np.fft.rfft(v, axis=0) * (hp * used)[:, None], len(v), axis=0) * drive * curve
               for v in stems]

SKETCHES = [('A-neon-run', neon_run, -14.5, (.25, .59, .16)),
            ('B-canyon-tension', canyon_tension, -15.5, (.25, .58, .17)),
            ('C-vacuum', vacuum, -17.5, (.28, .61, .11)),
            ('D-skull-boss', skull, -15.0, (.27, .60, .13))]

def db(v):
    return 20 * np.log10(v + 1e-12)

CEIL = {'B': .56, 'D': .62}

# ---------- game stems ----------
GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../peregrine/game/assets/music')
# bars counted from 0: (where the full arrangement begins, loop start, loop end). Loop ends fall so that
# the chord cycle carries on unbroken: A loops 4-bar cycles, B 8-bar cycles.
LOOPS = {'a': (6, 8, 20), 'b': (5, 8, 16), 'c': (4, 4, 12), 'd': (1, 1, 8)}

def decode(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)

def corr(a, b):
    return np.corrcoef(a.ravel(), b.ravel())[0, 1]

def render_stems():
    """Run: python3 music_sketch.py stems. All four are built in the same order as the sketches (the
    noise generator is shared), so the notes and noise are the approved ones."""
    import json, resource, tempfile
    os.makedirs(GAME, exist_ok=True)
    tmp = tempfile.mkdtemp()
    meta, total = {'sampleRate': SR, 'tracks': {}}, 0
    for name, fn, target, bal in SKETCHES:
        k = name[0].lower()
        s, base, top = fn()
        s.bus = None                                   # free the instrument buses before mastering
        base, top = base.astype(np.float32), top.astype(np.float32)
        mix = base + top
        y, (yb, yt) = master(mix, target, bal, CEIL.get(name[0], .72), stems=(base, top))
        trim = 1.0
        while True:                                    # the same headroom trim as the approved render
            wavfile.write(f'{tmp}/full.wav', SR, (y * trim).astype(np.float32))
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{tmp}/full.wav', '-codec:a',
                            'libmp3lame', '-q:a', '3', f'{tmp}/full.mp3'], check=True)
            if db(np.abs(decode(f'{tmp}/full.mp3')).max()) < -1.05:
                break
            trim *= 10 ** (-.25 / 20)
        full = y * trim
        approved = f'{OUT}/Starskull-music-{name}.wav'
        ap = wavfile.read(approved)[1].astype(float) if os.path.exists(approved) else None
        files, dec, peaks = {}, [], []
        for part, v in (('base', yb * trim), ('top', yt * trim)):
            fname = f'{k}_{part}.mp3'
            wavfile.write(f'{tmp}/s.wav', SR, v.astype(np.float32))
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{tmp}/s.wav', '-codec:a',
                            'libmp3lame', '-b:a', '96k', f'{GAME}/{fname}'], check=True)
            total += os.path.getsize(f'{GAME}/{fname}')
            files[part] = fname
            dec.append(decode(f'{GAME}/{fname}'))
            peaks.append(db(np.abs(dec[-1]).max()))
        assert len(yb) == s.bar * s.bars and len(yt) == len(yb)
        both = dec[0][:len(full)] + dec[1][:len(full)]
        fbar, ls, le = LOOPS[k]
        sec = s.bar / SR
        meta['tracks'][k] = {'name': name, 'bpm': round(60 * SR / s.spb, 3), 'beatsPerBar': 4,
                             'barSamples': s.bar, 'barSeconds': round(sec, 6), 'totalBars': s.bars,
                             'fullBar': fbar, 'fullStart': round(fbar * sec, 6),
                             'loopStart': round(ls * sec, 6), 'loopEnd': round(le * sec, 6), 'files': files}
        sizes = [os.path.getsize(f'{GAME}/{files[p]}') for p in ('base', 'top')]
        print(f"{k}: bars {s.bars} ({len(yb)/SR:.3f} s) sizes {sizes} | float stems vs mix r={corr(yb*trim+yt*trim, full):.7f} "
              f"max diff {np.abs(yb*trim+yt*trim-full).max():.2e} | mp3 sum vs mix r={corr(both, full):.6f} | "
              f"vs approved wav r={corr(full, ap) if ap is not None else float('nan'):.6f} "
              f"max diff {np.abs(full-ap).max() if ap is not None else float('nan'):.2e} | "
              f"decoded lens {[len(d) for d in dec]} | peak base/top/sum {peaks[0]:.2f}/{peaks[1]:.2f}/{db(np.abs(both).max()):.2f} dBFS | "
              f"loop {ls*sec:.4f}-{le*sec:.4f} s")
        del base, top, mix, y, yb, yt, full, dec, both, s
    with open(f'{GAME}/music.json', 'w') as f:
        json.dump(meta, f, indent=1)
    print('total mp3 bytes', total, '| peak memory MB', resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024)

if __name__ == '__main__':
    if sys.argv[1:] == ['stems']:
        render_stems()
        sys.exit()
    os.makedirs(OUT, exist_ok=True)
    print('file | sec | bars | peak dBFS (wav/mp3) | RMS dBFS | <120 | 120-2k | >2k | >3.8k | phone drop dB | NaN | side/mid dB | result')
    for name, fn, target, bal in SKETCHES:
        s, base_bus, top_bus = fn()
        mix = base_bus + top_bus
        y = master(mix, target, bal, CEIL.get(name[0], .72))
        base = f'{OUT}/Starskull-music-{name}'
        while True:                                   # MP3 can overshoot: trim until the decode is under -1 dBFS
            wavfile.write(base + '.wav', SR, y.astype(np.float32))
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', base + '.wav', '-codec:a',
                            'libmp3lame', '-q:a', '3', base + '.mp3'], check=True)
            dec = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', base + '.mp3', '-f', 'f32le', '-'],
                                               capture_output=True, check=True).stdout, np.float32)
            if db(np.abs(dec).max()) < -1.05:
                break
            y = y * 10 ** (-.25 / 20)
        sr, w = wavfile.read(base + '.wav')
        pk, pk3, rms = db(np.abs(w).max()), db(np.abs(dec).max()), db(np.sqrt(np.mean(w.astype(float) ** 2)))
        sh = bands(w)
        sp = np.abs(np.fft.rfft(w.astype(float), axis=0)) ** 2; fq = np.fft.rfftfreq(len(w), 1 / SR)
        top = sp[fq >= 3800].sum() / sp.sum()
        ph = signal.sosfiltfilt(signal.butter(4, 200, 'hp', fs=SR, output='sos'), w.astype(float), axis=0)
        drop = rms - db(np.sqrt(np.mean(ph ** 2)))
        nan = bool(np.isnan(w).any())
        side = db(np.sqrt(np.mean((w[:, 0] - w[:, 1]) ** 2))) - db(np.sqrt(np.mean((w[:, 0] + w[:, 1]) ** 2)))
        seam = np.abs(w[0] - w[-1]).max()
        ok = (pk < -1 and pk3 < -1 and -18 <= rms <= -13 and not nan and len(w) % s.bar == 0
              and side > -40 and drop < 6
              and (name[0] not in 'AB' or (.20 <= sh[0] <= .30 and .50 <= sh[1] <= .60 and .12 <= sh[2] <= .20))
              and (name[0] != 'C' or sh[2] >= .08))
        print(f'{name} | {len(w)/sr:.2f} | {len(w)/s.bar:g} | {pk:.2f}/{pk3:.2f} | {rms:.2f} | '
              f'{sh[0]:.0%} | {sh[1]:.0%} | {sh[2]:.0%} | {top:.1%} | {drop:.1f} | {nan} | {side:.1f} | {"PASS" if ok else "FAIL"} (seam step {seam:.3f})')
        q = len(w) // 8
        print('   loudness by eighth:', ' '.join(f'{db(np.sqrt(np.mean(w[i*q:(i+1)*q].astype(float)**2))):.0f}' for i in range(8)))
