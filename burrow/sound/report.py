from analyse import *
EV = ['out','job_guard','job_dig','job_tunnel','job_slant','job_glide','job_build','dig','tunnel','slant','build','glide','fall','land','land_hard','turned','guard_walk','refused','home','pass','lost','toomany','stuck','win10','win8','button','play','pause','speed']
out = ['# Sound board: measurements', '', 'Offline renders in headless Chrome, 44.1 kHz mono, through the module\'s whole master chain (volume 0.8). Made by `render.mjs` and `report.py`.',
 'len = s; peak = dBFS; loud = loudest 100 ms, LUFS-style; low = % of energy under 200 Hz; high = % over 4 kHz; centre = spectral centroid, Hz.', '']
for s, name in [(1,'Squeaks'),(2,'Little voices'),(3,'Musical')]:
    out += [f'## Style {s}: {name}', '', '| event | len | peak | loud | low | high | centre |', '|---|---|---|---|---|---|---|']
    rows=[]
    for e in EV:
        t = stats(load(f'fx_{s}_{e}')); rows.append((e,t))
        out.append(f"| {e} | {t['len']:.2f} | {t['peak']:.1f} | {t['loud']:.1f} | {t['lo']:.1f} | {t['hi']:.2f} | {t['cen']:.0f} |")
    out.append('')
    print(name, 'peak max %.1f min %.1f; loud %.1f..%.1f; hi max %.1f; lo max %.1f' % (max(t['peak'] for _,t in rows), min(t['peak'] for _,t in rows), min(t['loud'] for _,t in rows), max(t['loud'] for _,t in rows), max(t['hi'] for _,t in rows), max(t['lo'] for _,t in rows)))
    print('  over 0.4 s:', [(e, round(t['len'],2)) for e,t in rows if t['len']>0.4])
out += ['## Tunes, wind, pile-up', '', '| render | len | peak | loud (whole) | loud (max) | low | high | centre |', '|---|---|---|---|---|---|---|---|']
names = [f'tune_{n}_{l}' for n in 'ABC' for l in ('calm','busy','end')] + ['wind','stress_1','stress_2','stress_3']
for n in names:
    x = load(n); t = stats(x, 0.4)
    row = f"| {n} | {len(x)/SR if 'end' not in n else t['len']:.1f} | {t['peak']:.1f} | {t['whole']:.1f} | {t['loud']:.1f} | {t['lo']:.1f} | {t['hi']:.2f} | {t['cen']:.0f} |"
    out.append(row); print(row)
out += ['', '## Loop joins', '', 'Each tune rendered twice round (busy). Level in the 0.25 s before and after the join, and the largest sample step at the join against the largest anywhere.', '']
for n, ln in [('A',48*60/84),('B',64*60/100),('C',96*60/168)]:
    x = load(f'tune_{n}_twice'); j = int((ln+0.1)*SR); w = SR//4
    rms = lambda a: db(np.sqrt(np.mean(a**2)))
    step = np.abs(np.diff(x[j-200:j+200])).max(); big = np.abs(np.diff(x)).max()
    line = f'- {n}: loop {ln:.1f} s; before {rms(x[j-w:j]):.1f} dB, after {rms(x[j:j+w]):.1f} dB; step at join {step:.4f}, largest anywhere {big:.4f}'
    out.append(line); print(line)
open('measure.md','w').write('\n'.join(out)+'\n')
