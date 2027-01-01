import json, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from scipy import signal; from PIL import Image
SR = 44100; D = json.load(open('events.json'))
def kw(x):
    x = signal.lfilter([1.5309, -2.6510, 1.1691], [1, -1.6636, 0.7125], x, axis=0)
    return signal.lfilter([1, -2, 1], [1, -1.98917, 0.98920], x, axis=0)
def hz2mel(f): return 2595 * np.log10(1 + f / 700)
for k, title in [('L1', 'Level 1 dig-down'), ('L5', 'Level 5 level1'), ('L7', 'Level 7 hold-the-line')]:
    m = np.fromfile(f'wav/{k}_mix.f32', np.float32).astype(float).reshape(-1, 2); r = D[k]
    fig = plt.figure(figsize=(16, 7.6), dpi=100)
    gs = fig.add_gridspec(3, 1, height_ratios=[1.7, 3.2, 1.4], hspace=0.07, left=0.075, right=0.99, top=0.95, bottom=0.06)
    a, s, l = [fig.add_subplot(gs[i]) for i in range(3)]
    names = list(dict.fromkeys(e['event'] for e in r['ev']))
    for y, n in enumerate(names):
        t = [e['t'] for e in r['ev'] if e['event'] == n]
        a.plot(t, [y] * len(t), '|', ms=9, mew=1.6, color=f'C{y % 10}')
    a.set_yticks(range(len(names)), names, fontsize=8); a.set_ylim(len(names) - .4, -.6); a.set_xticks([]); a.grid(axis='y', alpha=.2)
    a.set_title(f'{title}: the mix as the page plays its own solution (demo pace), first 40 s. Dashed lines: tune layer changes', fontsize=11)
    f, t, Z = signal.stft(m.mean(1), SR, nperseg=4096, noverlap=4096 - 512)
    P = 20 * np.log10(np.abs(Z) + 1e-7); mel = np.linspace(hz2mel(100), hz2mel(6000), 320); hz = 700 * (10 ** (mel / 2595) - 1)
    Q = np.array([np.interp(hz, f, P[:, i]) for i in range(P.shape[1])]).T
    s.imshow(Q, origin='lower', aspect='auto', extent=[t[0], t[-1], mel[0], mel[-1]], cmap='magma', vmin=-90, vmax=-25)
    ticks = [200, 300, 500, 1000, 2000, 4000, 6000]; s.set_yticks(hz2mel(np.array(ticks)), [str(v) for v in ticks], fontsize=8); s.set_ylabel('Hz (mel)', fontsize=9); s.set_xticks([])
    y = kw(m); n = int(.4 * SR)
    lv = [-0.691 + 10 * np.log10(max(np.mean(y[i:i + n] ** 2, 0).sum(), 1e-9)) for i in range(0, len(y) - n + 1, n)]
    l.bar(np.arange(len(lv)) * .4, np.array(lv) + 50, .36, bottom=-50, align='edge', color='#4a78a8')
    for v in (-10, -40): l.axhline(v, color='#c0392b', lw=1)
    l.set_ylim(-50, -5); l.set_ylabel('loudness, 0.4 s\n(LUFS)', fontsize=9); l.tick_params(labelsize=8); l.set_xlabel('seconds', fontsize=9)
    prev = None
    for tm, layer, on in r['mus']:
        for ax in (a, s): ax.axvline(tm, color='#888' if ax is a else 'white', lw=.9, ls='--')
        a.text(tm + .15, -.55, layer, fontsize=8, color='#333', va='top')
    for ax in (a, s, l): ax.set_xlim(0, 40)
    fig.savefig(f'mix_{k}.png'); plt.close(fig)
ims = [Image.open(f'mix_{k}.png').convert('RGB') for k in ['L1', 'L5', 'L7']]
sheet = Image.new('RGB', (1600, sum(i.height for i in ims)), 'white'); y = 0
for i in ims: sheet.paste(i, (0, y)); y += i.height
sheet.save('mix_sheet.jpg', quality=88); print(sheet.size)
