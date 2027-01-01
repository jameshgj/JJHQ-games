import json, re, subprocess, numpy as np
from scipy.io import wavfile
SR = 44100
def load(p): return np.fromfile(p, np.float32).astype(float).reshape(-1, 2)
def rms(x): return np.sqrt(np.mean(x ** 2))
def db(v): return 20 * np.log10(max(v, 1e-9))
for label, d in [('before', 'before/wav'), ('after', 'after/wav')]:
    for k in ['L1', 'L1p']:
        m = load(f'{d}/{k}_mix.f32'); wavfile.write(f'{d}/{k}_mix.wav', SR, m.astype(np.float32))
        r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f'{d}/{k}_mix.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
        s = r[r.rindex('Summary'):]; g = lambda p: float(re.search(p, s).group(1))
        out = dict(I=g(r'I:\s*(-?[\d.]+) LUFS'), LRA=g(r'LRA:\s*([\d.]+) LU'), TP=g(r'Peak:\s*(-?[\d.]+) dBFS'), jump=round(float(np.abs(np.diff(m, axis=0)).max()), 3), over05=int((np.abs(m) > 0.5).sum()))
        if k == 'L1':
            tw, fx = load(f'{d}/{k}_twby.f32'), load(f'{d}/{k}_fxby.f32')
            v = [db(rms(fx[s*SR:(s+1)*SR])) - db(rms(tw[s*SR:(s+1)*SR])) for s in range(40) if rms(fx[s*SR:(s+1)*SR]) > 1e-3]
            v = [x for x in v if x > -10]; out['fx_minus_tune'] = (round(float(np.median(v)), 1), round(min(v), 1), round(max(v), 1), len(v))
        else:
            out['resume_peak'] = round(db(np.abs(m[int(15*SR):int(15.08*SR)]).max()), 1)
        print(label, k, out)
