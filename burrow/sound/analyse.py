import glob, json, sys, numpy as np
from scipy import signal
SR = 44100
def kw(x):   # BS.1770 style weighting at 44.1 kHz
    x = signal.lfilter([1.5309, -2.6510, 1.1691], [1, -1.6636, 0.7125], x)
    return signal.lfilter([1, -2, 1], [1, -1.98917, 0.98920], x)
def db(v): return 20 * np.log10(max(v, 1e-9))
def stats(x, win=0.1):
    peak = np.abs(x).max()
    on = np.nonzero(np.abs(x) > max(peak * 0.03, 1e-4))[0]
    length = (on[-1] - on[0]) / SR if len(on) else 0
    y = kw(x); n = int(win * SR)
    c = np.concatenate([[0], np.cumsum(y ** 2)])
    loud = -0.691 + 10 * np.log10(max(((c[n:] - c[:-n]) / n).max(), 1e-12))
    whole = -0.691 + 10 * np.log10(max(np.mean(y ** 2), 1e-12))
    p = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); t = p.sum() or 1
    cen = (p * f).sum() / t
    return dict(len=length, peak=db(peak), loud=loud, whole=whole, lo=100 * p[f < 200].sum() / t,
                hi=100 * p[f > 4000].sum() / t, cen=cen)
def load(n): return np.fromfile(f'raw/{n}.f32', dtype=np.float32).astype(float)
