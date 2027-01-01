// node shoot.js <out.jpg>
const fs = require('fs'), path = require('path');
const puppeteer = require('/home/claude/work/node_modules/puppeteer-core');
const here = __dirname, out = path.resolve(process.argv[2]), shots = path.join(here, 'shots');
fs.mkdirSync(shots, {recursive: true});
(async () => {
  const browser = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: true, args: ['--allow-file-access-from-files', '--hide-scrollbars']});
  try {
    const page = await browser.newPage(), measures = {};
    const ready = () => page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode()));
      await Promise.all([...document.querySelectorAll('.c, .pic')].map((e) => { const m = getComputedStyle(e).backgroundImage.match(/url\("(.*)"\)/); const i = new Image(); i.src = m[1]; return i.decode(); })); });
    for (const v of ['A', 'B', 'C']) for (const [w, dsf, tag] of [[390, 1, '390'], [360, 1, '360'], [390, 2.62, 'big']]) {
      await page.setViewport({width: w, height: 230, deviceScaleFactor: dsf});
      await page.goto('file://' + here + '/bar.html?v=' + v + '&w=' + w, {waitUntil: 'load'});
      await ready();
      await page.screenshot({path: path.join(shots, v + '_' + tag + '.png')});
      if (dsf !== 1) continue;
      (measures[v] ??= {})[w] = await page.evaluate(() => {
        const r = (e) => e.getBoundingClientRect(), jobs = [...document.querySelectorAll('.job')], tray = document.getElementById('tray');
        const hit = (a, b) => a.left < b.right - .01 && b.left < a.right - .01 && a.top < b.bottom - .01 && b.top < a.bottom - .01;
        const inside = (a, b) => a.left >= b.left - .01 && a.right <= b.right + .01 && a.top >= b.top - .01 && a.bottom <= b.bottom + .01;
        const cut = [], touching = [];
        jobs.forEach((j, n) => {
          const b = j.querySelector('b'), p = j.querySelector('.pic'), name = j.dataset.job;
          if (b.scrollWidth > b.clientWidth || b.scrollHeight > b.clientHeight || !inside(r(b), r(j))) cut.push(name + ' label');
          if (!inside(r(p), r(j))) cut.push(name + ' picture');
          if (hit(r(b), r(p))) cut.push(name + ' picture over label');
          for (const q of [p.querySelector('svg'), j.querySelector('i')]) if (q && hit(r(q), r(b))) cut.push(name + ' mark over label');
          jobs.forEach((o, m) => { if (m !== n && [j, j.querySelector('i'), p.querySelector('svg')].some((e) => e && hit(r(e), r(o)))) touching.push(name + ' on ' + o.dataset.job); });
          const i = r(j.querySelector('i')); if (i.left < 0 || i.right > innerWidth) cut.push(name + ' count');
        });
        const first = r(jobs[0]);
        return {button_w: +first.width.toFixed(1), button_h: +first.height.toFixed(1), bar_h: r(tray).height, picture: r(jobs[0].querySelector('.pic')).width,
          tray_scrollWidth: tray.scrollWidth, tray_clientWidth: tray.clientWidth,
          labels_scroll_client: Object.fromEntries(jobs.map((j) => { const b = j.querySelector('b'); return [j.dataset.job, [b.scrollWidth, b.clientWidth]]; })),
          font_ok: document.fonts.check('700 11px InterL'), cut, touching};
      });
    }
    fs.writeFileSync(path.join(here, 'measures.json'), JSON.stringify(measures, null, 1) + '\n');
    const card = (v, caption) => `<section><div class="badge">${v}</div><img src="shots/${v}_big.png" width="1022" height="602" style="object-fit:none;object-position:0 0"><div class="pair"><img src="shots/${v}_390.png" width="390" height="230"><img src="shots/${v}_360.png" width="360" height="230"></div><p>${caption}</p></section>`;
    fs.writeFileSync(path.join(here, 'sheet.html'), `<!DOCTYPE html><meta charset="utf-8"><style>
@font-face{font-family:InterL;font-weight:700;src:url(file:///usr/share/fonts/opentype/inter/Inter-Bold.otf)}
body{margin:0;width:1080px;background:rgb(24,28,38);color:#fff;font-family:InterL;font-weight:700}
main{display:flow-root;padding:0 12px 12px}
h1{margin:0;padding:30px 0 24px;text-align:center;font-size:48px;line-height:58px}
section{position:relative;background:rgb(34,40,54);border-radius:22px;padding:72px 17px 20px;margin-bottom:16px}
img{display:block}
.badge{position:absolute;left:14px;top:12px;width:48px;height:48px;border-radius:24px;background:rgb(16,18,26);color:#F4C152;font-size:28px;line-height:48px;text-align:center}
.pair{display:flex;justify-content:center;align-items:flex-start;gap:28px;margin-top:20px}
p{margin:18px 0 0;text-align:center;font-size:36px;line-height:44px;color:#F4C152}
</style><main><h1>Eight jobs: three bars</h1>${card('A', 'All eight in one row')}${card('B', 'Only this level\u2019s jobs')}${card('C', 'Two rows of four')}</main>`);
    await page.setViewport({width: 1080, height: 800, deviceScaleFactor: 1});
    await page.goto('file://' + here + '/sheet.html', {waitUntil: 'load'});
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
    for (let q = 90; q >= 60; q -= 5) {
      await page.screenshot({path: out, type: 'jpeg', quality: q, fullPage: true});
      if (fs.statSync(out).size < 900000) { console.log(out, 'quality', q, fs.statSync(out).size, 'bytes'); break; }
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
