import json, re, subprocess, numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 44100; D = json.load(open('events.json'))
def load(n): return np.fromfile(f'wav/{n}.f32', np.float32).astype(float).reshape(-1, 2)
def db(v): return 20 * np.log10(max(v, 1e-9))
def rms(x): return np.sqrt(np.mean(x ** 2)) if len(x) else 0
def save(n): wavfile.write(f'wav/{n}.wav', SR, load(n).astype(np.float32))
def ebur(n):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f'wav/{n}.wav', '-af', 'ebur128=peak=true:framelog=info', '-f', 'null', '-'], capture_output=True, text=True).stderr
    fr = [(float(a), float(b), float(c)) for a, b, c in re.findall(r't:\s*([\d.]+)\s+TARGET:.*?M:\s*(-?[\d.]+|-inf|nan)\s+S:\s*(-?[\d.]+|-inf|nan)', r)]
    s = r[r.rindex('Summary'):]
    g = lambda p: float(re.search(p, s).group(1))
    return dict(I=g(r'I:\s*(-?[\d.]+) LUFS'), LRA=g(r'LRA:\s*([\d.]+) LU'), TP=g(r'Peak:\s*(-?[\d.]+) dBFS'), frames=fr)
def kw(x):
    x = signal.lfilter([1.5309, -2.6510, 1.1691], [1, -1.6636, 0.7125], x, axis=0)
    return signal.lfilter([1, -2, 1], [1, -1.98917, 0.98920], x, axis=0)
def below(x, f):
    p = (np.abs(np.fft.rfft(x, axis=0)) ** 2).sum(1); fr = np.fft.rfftfreq(len(x), 1 / SR); return 100 * p[fr < f].sum() / p.sum()
def spec(x): 
    f, t, Z = signal.stft(x.T, SR, nperseg=4096, noverlap=4096 - 512, boundary=None, padded=True)
    return f, t, (np.abs(Z) ** 2).sum(0)
res = {}
for k in ['L1', 'L5', 'L7', 'L1p']:
    for n in ['mix'] + ([] if k == 'L1p' else ['tw', 'fx']): save(f'{k}_{n}')
    m, by = load(k + '_mix'), load(k + '_mixby'); e = ebur(k + '_mix')
    y = kw(m); sec = []
    for s in range(40):
        a = slice(s * SR, (s + 1) * SR); x = m[a]
        S = [f[2] for f in e['frames'] if s + 0.95 < f[0] <= s + 1.05]
        P = (np.abs(np.fft.rfft(x.mean(1))) ** 2); fr = np.fft.rfftfreq(SR, 1 / SR)
        sec.append(dict(s=s, peak=db(np.abs(x).max()), rms=db(rms(x)), loud=-0.691 + 10 * np.log10(max(np.mean(y[a] ** 2, 0).sum(), 1e-12)),
            S=S[0] if S else None, hi=100 * P[fr > 4000].sum() / max(P.sum(), 1e-20)))
    r = dict(I=e['I'], LRA=e['LRA'], TP=e['TP'], sec=sec, frames=e['frames'], n69=int((np.abs(m) >= 0.69).sum()), n50=int((np.abs(m) > 0.5).sum()),
             dc=[float(v) for v in m.mean(0)], jump=float(np.abs(np.diff(m, axis=0)).max()), peak=db(np.abs(m).max()), bypk=db(np.abs(by).max()))
    # compressor + ceiling gain: full against bypass, 10 ms windows, 264 samples of look-ahead
    d, W = 264, 441; G, lv = [], []
    for i in range(0, len(m) - d - W, W):
        a, b = by[i:i + W].ravel(), m[i + d:i + d + W].ravel()
        G.append(db((a @ b) / (a @ a)) if rms(a) > 10 ** (-50 / 20) else np.nan); lv.append(db(np.abs(a).max()))
    G, lv = np.array(G), np.array(lv)
    nom = float(np.nanmedian(G[lv < -20]))
    r['nom'] = nom; r['gmin'] = float(np.nanmin(G) - nom); r['gmin_t'] = float(np.nanargmin(G) / 100)
    r['g1'] = float(100 * np.mean(G[~np.isnan(G)] < nom - 1))
    pump = []
    for i in range(30, len(G)):
        prev = G[i - 30:i]
        if not np.isnan(G[i]) and not np.all(np.isnan(prev)) and np.nanmax(prev) - G[i] > 3 and (not pump or i / 100 - pump[-1][0] > 0.5): pump.append((i / 100, float(np.nanmax(prev) - G[i])))
    r['pump'] = pump
    if k != 'L1p':
        tw, fx, wd = load(k + '_twby'), load(k + '_fxby'), load(k + '_windby')
        r['under300'] = dict(tune=below(tw - wd, 300), fx=below(fx, 300), wind=below(wd, 300), mix=below(by, 300))
        r['under'] = dict(tune=db(rms(tw - wd)), fx=db(rms(fx)), wind=db(rms(wd)))
        r['tvf'] = [(s, round(db(rms(fx[s * SR:(s + 1) * SR])) - db(rms(tw[s * SR:(s + 1) * SR])), 1)) if rms(fx[s * SR:(s + 1) * SR]) > 1e-3 else (s, None) for s in range(40)]
        # each effect alone against what the tune and wind are doing at that moment
        evs = []
        for i, ev in enumerate(D[k]['ev']):
            so = load(f'solo_{k}_{i}'); pk = np.abs(so).max()
            z = dict(t=ev['t'], event=ev['event'], id=ev['id'], peak=db(pk))
            if pk > 10 ** (-50 / 20):
                on = np.nonzero(np.abs(so).max(1) > pk * 0.1)[0]; a, b = max(on[0] - 441, 0), min(on[-1] + 441, len(so))
                seg = so[a:b]; i0 = int(round((ev['t'] - 0.01) * SR)) + a
                mk = tw[i0:i0 + len(seg)]
                if len(mk) == len(seg):
                    if len(seg) < 4096: seg = np.pad(seg, ((0, 4096 - len(seg)), (0, 0))); mk = tw[i0:i0 + 4096]; mk = np.pad(mk, ((0, len(seg) - len(mk)), (0, 0)))
                    f, _, F = spec(seg); _, _, T = spec(mk)
                    band = (f > 150) & (f < 6000)
                    z['clear'] = float(100 * F[band][F[band] > 2 * T[band]].sum() / F[band].sum())   # share of its energy 3 dB or more over tune+wind
                    Fp, Tp = F.sum(1), T.sum(1); j = int(np.argmax(np.where(band, Fp, 0)))
                    near = (f > f[j] * 2 ** (-0.5 / 12) - 6) & (f < f[j] * 2 ** (0.5 / 12) + 6)
                    z['f0'] = float(f[j]); z['rel'] = float(10 * np.log10(Fp[near].sum() / max(Tp[near].sum(), 1e-20)))
            evs.append(z)
        r['ev'] = evs
    res[k] = r
json.dump(res, open('measure.json', 'w'))
for k, r in res.items():
    print('==', k, {x: r[x] for x in ['I', 'LRA', 'TP', 'peak', 'bypk', 'n69', 'n50', 'dc', 'jump', 'nom', 'gmin', 'gmin_t', 'g1', 'pump']})
    for key in ['loud', 'S', 'peak', 'rms']: print(key, ' '.join('-' if c[key] is None else f"{c[key]:.0f}" for c in r['sec']))
    print('max S', max(c['S'] for c in r['sec'][3:] if c['S'] is not None), 'max M', max(f[1] for f in r['frames'] if f[1] == f[1]), 'hi max', max(c['hi'] for c in r['sec']), [c['s'] for c in r['sec'] if c['hi'] > 10])
    if k == 'L1p': continue
    print('under300', r['under300'], r['under']); print('fx-minus-tune', r['tvf'])
    by = {}
    for z in r['ev']: by.setdefault(z['event'], []).append(z)
    for n, l in by.items():
        c = [z['clear'] for z in l if 'clear' in z]
        print(f"  {n:10s} n={len(l)} peak {np.median([z['peak'] for z in l]):.0f} clear% med {np.median(c) if c else -1:.0f} min {min(c) if c else -1:.0f} f0 {sorted(set(round(z['f0']) for z in l if 'f0' in z))[:8]} buried(<30%): {[z['t'] for z in l if z.get('clear',100)<30]}  samepitch&level: {[z['t'] for z in l if abs(z.get('rel',99))<=3]}")
    print('silent', [(z['t'], z['event']) for z in r['ev'] if z['peak'] < -50])
    ks = [(e['event'], e['id'], e['t']) for e in D[k]['ev']]
    print('module drops', [b for a in ks for b in ks if a != b and a[:2] == b[:2] and 0 < b[2] - a[2] < 0.05], 'dup', len(ks) - len(set(ks)))
m = load('L1p_mix'); print('pause rms 50ms', [(t, round(db(rms(m[int(t*SR):int((t+.05)*SR)])))) for t in [9.8, 9.95, 10.05, 10.1, 10.2, 10.3, 10.4, 10.6, 11, 12, 14, 14.95, 15.05, 15.1, 15.2, 15.3, 15.5, 16]])
