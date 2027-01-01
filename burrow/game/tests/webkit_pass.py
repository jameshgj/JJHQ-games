#!/usr/bin/env python3
"""The packed page in Playwright's WebKit (the Safari engine), side by side with Chrome.

Usage: python3 tests/webkit_pass.py <packed folder> [--out DIR]

A: with ?qa=1 (time moved by __qaStep): load, every level's own solution, the opening, the end card, fetching ahead,
   quick switching. B: without ?qa=1, in real time: a touch on Play, sound, frames. C: what the page relies on.
D: the same moments in WebKit and Chrome, saved as pictures (needs a Chrome or Chromium; Pillow for the one sheet).
WebKit is taken from PLAYWRIGHT_BROWSERS_PATH; Chrome from CHROME_PATH, the PATH, or Playwright's own Chromium.
This is not iOS Safari: nothing here speaks for the phone's memory, silent switch, speaker or the feel of touch.
"""
import argparse, functools, http.server, json, os, re, shutil, sys, tempfile, threading, time, traceback

# the WebKit that toolkit/setup.sh --webkit installs; a machine may name another folder for its browsers that has no WebKit in it
WEBKIT = '/home/claude/work/out/webkit/browsers'
_named = os.environ.get('PLAYWRIGHT_BROWSERS_PATH', '')
if os.path.isdir(WEBKIT) and not (os.path.isdir(_named) and any(n.startswith('webkit') for n in os.listdir(_named))):
    os.environ['PLAYWRIGHT_BROWSERS_PATH'] = WEBKIT
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', WEBKIT)
from playwright.sync_api import sync_playwright

GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def level_of(folder):
    with open(os.path.join(GAME, 'levels', folder, 'level.json'), encoding='utf-8') as f:
        return json.load(f)


def listed_levels():      # T2: engine/levels.js
    with open(os.path.join(GAME, 'engine', 'levels.js'), encoding='utf-8') as f:
        return re.findall(r"'([\w-]+)'", f.read().split('export const LEVELS', 1)[1])


A6 = ['Dig Down', 'Stand Guard', 'Soft Landing', 'Turn Back', 'First Snow', 'Up and Over', 'Hold the Line',
      'Two Ways Down', 'The Long Way Round', 'Home Before Dark']
DEVICE = 'iPhone 15'
IDLE = 'getComputedStyle(document.getElementById("loading")).display === "none"'
READY = 'window.__demo && window.__demo.view && window.__demo.loading?.level === "here" && ' + IDLE
SEED = '(() => { let s = 12345; Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647; })()'
count = {'ok': 0, 'bad': 0}


def check(ok, what):
    count['ok' if ok else 'bad'] += 1
    print(('ok    ' if ok else 'FAIL  ') + what, flush=True)
    return ok


def info(what):
    print('info  ' + what, flush=True)


def section(name, fn, *a):
    print('\n--- ' + name, flush=True)
    try:
        fn(*a)
    except Exception as e:
        check(False, name + ' stopped: ' + str(e).split('\n')[0][:300])
        traceback.print_exc()


# ---------------------------------------------------------------- the server
class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.webp': 'image/webp', '.js': 'text/javascript',
                      '.json': 'application/json', '.bin': 'application/octet-stream'}
    log = []

    def log_message(self, *a):
        pass

    def do_GET(self):
        Quiet.log.append(self.path)
        try:
            super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True

    def handle_error(self, *a):      # a closed page drops its connections
        pass


def serve(folder):
    s = Server(('127.0.0.1', 0), functools.partial(Quiet, directory=folder))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, 'http://127.0.0.1:%d/index.html' % s.server_address[1]


# ---------------------------------------------------------------- pages
class Env:
    def __init__(self, pw, browser, url):
        self.browser, self.url, self.device = browser, url, dict(pw.devices[DEVICE])
        self.device.pop('default_browser_type', None)

    def page(self, query='qa=1', inits=(SEED,), ready=READY, **over):
        ctx = self.browser.new_context(**{**self.device, **over})
        errs = []
        ctx.route(re.compile(r'^https?://(?!127\.0\.0\.1[:/]).*'), lambda r: r.abort())
        for s in inits:
            ctx.add_init_script(s)
        p = ctx.new_page()
        p.set_default_timeout(90000)
        font = lambda s: 'fonts.googleapis.com' in s or 'fonts.gstatic.com' in s

        def console(m):
            where = (m.location or {}).get('url', '')
            if m.type == 'error' and not font(where) and not font(m.text):
                errs.append(m.text + ' ' + where)
        p.on('console', console)
        p.on('pageerror', lambda e: errs.append('PAGE ' + str(e)))
        p.goto(self.url + ('?' + query if query else ''), wait_until='load')
        if ready:
            p.wait_for_function(ready)
        p.errs, p.done = errs, ctx.close
        return p


def step(p, s):
    p.evaluate('s => window.__qaStep(s)', s)


def no_errors(p, what):
    check(not p.errs, what + ': console and page errors: ' + (' | '.join(p.errs[:6]) if p.errs else 'none'))


def state(p):
    return p.evaluate('''() => { const G = window.__demo; return {name: G.level.text.name, card: G.card?.kind ?? null, time: G.time,
        home: G.home, lost: G.lost, lems: G.lems.length, parts: G.parts.length + G.clouds.length + G.rings.length, auto: G.auto,
        paused: G.paused, over: G.over, total: G.level.total, intro: G.intro, next: G.loading.next, level: G.loading.level}; }''')


def at_level(p, name):
    p.wait_for_function('window.__demo.level?.text.name === %s && window.__demo.loading.level === "here" && %s' % (json.dumps(name), IDLE))


def drive(p, cond, limit, dt=1 / 30):
    """step the page's clock until the JS condition on G holds, at most `limit` seconds of page time"""
    return p.evaluate('''([src, limit, dt]) => { const f = (0, eval)('(G) => ' + src);
        for (let t = 0; t <= limit; t += dt) { if (f(window.__demo)) return true; window.__qaStep(dt); } return false; }''', [cond, limit, dt])


def play_demo(p):
    return p.evaluate('''() => { window.__showMe(); const G = window.__demo; for (let i = 0; i < 600 && !G.over; i++) window.__qaStep(0.5);
        return {name: G.level.text.name, card: G.card?.kind, over: G.over, home: G.home, lost: G.lost, total: G.level.total,
                words: document.getElementById('cardText').textContent}; }''')


def report(r, what=''):
    check(r['over'] and r['home'] == r['total'] and r['card'] == 'watched' and 'That is one way.' in r['words'],
          '%s%s: home %d of %d, lost %d, card %s' % (what, r['name'], r['home'], r['total'], r['lost'], r['card']))


# ---------------------------------------------------------------- A
def a_load_and_levels(env, names):
    Quiet.log.clear()
    p = env.page()
    s = state(p)
    seen = p.evaluate('''() => { const card = document.getElementById('card'), c = document.getElementById('view');
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, set = new Set();
        for (let i = 0; i < d.length; i += 4 * 997) set.add((d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4);
        return {card: card.checkVisibility() && card.getBoundingClientRect().height > 0, colours: set.size, canvas: [c.width, c.height]}; }''')
    check(s['card'] == 'start' and s['paused'] and not s['auto'] and s['time'] == 0 and s['level'] == 'here' and seen['card'] and seen['colours'] > 40,
          '%s: start card over its picture (loading.level %s, canvas %dx%d, %d colours in it)' % (s['name'], s['level'], *seen['canvas'], seen['colours']))
    no_errors(p, 'after loading')
    got, ahead = [], []
    for i, folder in enumerate(names):
        nxt = names[i + 1] if i + 1 < len(names) else None
        if nxt:
            p.wait_for_function('["here","failed"].includes(window.__demo.loading.next)')
            ok = state(p)['next'] == 'here' and any(u.startswith('/levels/%s/start.jpg' % nxt) for u in Quiet.log)
            ahead.append((nxt, ok))
        r = play_demo(p)
        report(r)
        got.append(r['name'])
        was = r['name']
        p.click('#next')
        p.wait_for_function('window.__demo.level.text.name !== %s && window.__demo.loading.level === "here" && %s' % (json.dumps(was), IDLE))
        s = state(p)
        check(s['card'] == 'start' and s['time'] == 0 and s['lems'] == 0 and s['parts'] == 0 and not s['over'] and not s['auto'], 'starts clean: ' + s['name'])
    want = [level_of(n)['text']['name'] for n in names]
    check(got == want and want[:10] == A6[:len(want)] and names == [n for n in listed_levels() if n in names],
          '%d levels, in the list\'s order, the first ten those of A6: %s' % (len(names), ', '.join(got)))
    bad = [n for n, ok in ahead if not ok]
    check(len(ahead) == len(names) - 1 and not bad, "the next level's pictures are fetched behind the game (%d of %d)%s" % (len(ahead) - len(bad), len(ahead), ' not: ' + ', '.join(bad) if bad else ''))
    no_errors(p, 'after all the levels')
    p.done()


def a_switching(env, names):
    p = env.page()
    i = 0
    called = [level_of(n)['text']['name'] for n in names]

    def press(sel):
        p.click(sel)

    def busy():
        p.evaluate('() => window.__showMe()')
        step(p, 8)
    for d in ('next', 'next', 'prev', 'next', 'next'):
        busy()
        press('#' + d)
        i = (i + (1 if d == 'next' else -1)) % len(names)
        at_level(p, called[i])
    while i:
        busy()
        press('#next')
        i = (i + 1) % len(names)
        at_level(p, called[i])
    s = state(p)
    check(s['name'] == called[0] and s['lems'] == 0 and s['parts'] == 0 and s['time'] == 0, 'five switches and the way round end clean on the first level')
    report(play_demo(p), 'after five switches, ')
    taps = len(names) + 2
    p.evaluate('n => { for (let k = 0; k < n; k++) document.getElementById("next").click(); }', taps)
    at_level(p, called[taps % len(names)])
    p.wait_for_timeout(1500)
    check(state(p)['name'] == called[taps % len(names)], '%d quick taps land on %s' % (taps, called[taps % len(names)]))
    press('#cardA')
    bar = [k for k in ('guard', 'dig', 'tunnel', 'slant', 'glide', 'build') if level_of(names[taps % len(names)])['jobs'].get(k, 0) > 0]
    t = p.evaluate('''() => { const b = document.getElementById('pause'); b.click(); const a = window.__demo.paused; b.click();
        return [a, window.__demo.paused, [...document.querySelectorAll('#tray .job')].map((j) => j.dataset.job)]; }''')
    check(t == [True, False, bar], "one press does one thing: pause toggles once; the level's jobs have the buttons %s" % t)
    no_errors(p, 'after switching')
    p.done()


def heroes_in(p):
    p.wait_for_load_state('networkidle')
    p.wait_for_timeout(2000)          # decode and steadied() run after the fetch


# record the close-up sheet that the page draws from (the steadied one it makes itself)
SPY_HERO = '''() => { const v = document.getElementById('view').getContext('2d'), raw = v.drawImage.bind(v); window.__hero = null;
    v.drawImage = (...a) => { if (a.length === 9 && a[3] === 640) window.__hero = a[0]; return raw(...a); }; }'''

# the 4g check: outside the steadied area the made picture is the first one, inside it is the second (worst difference of 255)
STEADIED = '''async () => {
    const sheet = window.__hero, coat = window.__demo.drawn.closeUp.coat, im = new Image(); im.src = 'assets/hero_' + coat + '.webp'; await im.decode();
    const pix = (src, cell) => { const c = Object.assign(document.createElement('canvas'), {width: 640, height: 800}).getContext('2d', {willReadFrequently: true});
        c.drawImage(src, cell * 640, 0, 640, 800, 0, 0, 640, 800); return c.getImageData(0, 0, 640, 800).data; };
    const compare = (got, want, keep) => { let worst = 0; for (let y = 0; y < 800; y++) for (let x = 0; x < 640; x++) if (keep(x, y)) { const i = (y * 640 + x) * 4;
        for (let k = 0; k < 4; k++) { const a = k < 3 ? got[i + k] * got[i + 3] / 255 : got[i + 3], b = k < 3 ? want[i + k] * want[i + 3] / 255 : want[i + 3];
            worst = Math.max(worst, Math.abs(a - b)); } } return +worst.toFixed(1); };
    const out = {coat};
    for (const [name, made, first, second, [x0, y0, w, h]] of [['blink', 1, 0, 1, [208, 406, 222, 112]], ['wave', 3, 2, 3, [120, 430, 150, 196]]]) {
        const got = pix(sheet, made);
        out[name] = {outside: compare(got, pix(im, first), (x, y) => x < x0 - 10 || x >= x0 + w + 10 || y < y0 - 10 || y >= y0 + h + 10),
                     inside: compare(got, pix(im, second), (x, y) => x >= x0 + 10 && x < x0 + w - 10 && y >= y0 + 10 && y < y0 + h - 10)};
    }
    return out; }'''


def a_opening(env):
    p = env.page('qa=1&intro=1&level=dig-down')
    heroes_in(p)
    p.evaluate(SPY_HERO)
    p.click('#cardA')
    step(p, 0.3)
    a = p.evaluate('() => ({intro: window.__demo.intro, c: window.__demo.drawn.closeUp, z: window.__demo.cam.z})')
    seq = [a['intro']]
    run = p.evaluate('''() => { const G = window.__demo, out = []; for (let i = 0; i < 90; i++) { window.__qaStep(1 / 30);
        out.push({i: G.intro, t: G.time, cell: G.drawn.closeUp?.cell ?? null}); } return out; }''')
    for f in run:
        if f['i'] != seq[-1]:
            seq.append(f['i'])
    held = all(f['t'] == 0 for f in run if f['i'])
    check(seq == ['close', 'out', None] and held, 'opening on Play: G.intro %s, game clock held until the end: %s' % (seq, held))
    c = a['c'] or {}
    check(bool(c.get('hero')) and a['z'] > 3, 'close-up: cell %.0f CSS px wide, zoom %.2f, drawn from the close-up sheet: %s' % (c.get('w', 0), a['z'], c.get('hero')))
    cells = sorted({f['cell'] for f in run if f['i'] == 'close'} - {None})
    check({33, 15, 32} <= set(cells), 'it blinks and waves in two pictures: cells %s' % cells)
    no_errors(p, 'after the opening')
    p.done()
    p = env.page('qa=1&intro=1&level=dig-down')
    heroes_in(p)
    p.evaluate(SPY_HERO)
    p.click('#cardA')
    step(p, 0.3)
    r = p.evaluate(STEADIED)
    for k in ('blink', 'wave'):
        check(r[k]['outside'] <= 3 and r[k]['inside'] <= 3, 'steadied %s picture (coat %s, the canvas blend modes): worst difference of 255 outside %s, inside %s' % (k, r['coat'], r[k]['outside'], r[k]['inside']))
    p.done()


def to_end_card(p):
    """a passed level, not a watched one: play it, let the demo give its jobs, then hand it back to the player"""
    p.evaluate('() => window.__reset(true)')
    assert drive(p, 'G.home >= 1', 200), 'nobody got home'
    p.evaluate('() => { window.__demo.auto = false; }')


def a_end_card(env):
    p = env.page('qa=1&home=1&level=dig-down')
    to_end_card(p)
    r = p.evaluate('''() => { const G = window.__demo, stages = new Set(), lift = new Set(); let t = 0;
        for (; t < 300 && G.card?.kind !== 'end'; t += 1 / 30) { window.__qaStep(1 / 30);
            for (const id of G.drawn.leaving) stages.add(G.drawn.leaveStage[id]); }
        return {stages: [...stages], card: G.card?.kind, home: G.home, passed: G.passed}; }''')
    check('jump' in r['stages'], 'jump for joy drawn at the door: stages %s' % sorted(r['stages']))
    p.wait_for_timeout(1200)
    step(p, 0.1)
    read = '''() => { const G = window.__demo, c = document.getElementById('endRow'), x = c.getContext('2d');
        const d = c.width ? x.getImageData(0, 0, c.width, c.height).data : []; let solid = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) solid++;
        return {shown: c.checkVisibility(), row: G.drawn.endRow.length, home: G.home, w: c.getBoundingClientRect().width, h: c.getBoundingClientRect().height,
                solid, px: c.toDataURL()}; }'''
    a = p.evaluate(read)
    step(p, 0.2)
    b = p.evaluate(read)
    check(r['card'] == 'end' and r['passed'] and a['shown'] and a['row'] == a['home'] > 0 and a['solid'] > 500,
          'end card of a passed level: a row of %d for %d home, %.0fx%.0f px, painted' % (a['row'], a['home'], a['w'], a['h']))
    check(a['px'] != b['px'], 'the ones in the row wave')
    no_errors(p, 'after the end card')
    p.done()


# ---------------------------------------------------------------- B
HOOK = '''(() => { window.__ctx = [];
    for (const k of ['AudioContext', 'webkitAudioContext']) { const A = window[k]; if (!A) continue;
        window[k] = class extends A { constructor(...a) { super(...a); window.__ctx.push(this);
            const ran = () => { if (this.state === 'running') window.__runAt ??= performance.now(); }; this.addEventListener('statechange', ran); ran(); } }; }
    addEventListener('touchstart', () => { window.__tapAt ??= performance.now(); }, true);
    const link = window.AudioNode && AudioNode.prototype.connect;
    if (link) AudioNode.prototype.connect = function (to, ...r) {
        if (to === this.context.destination && this.constructor.name === 'WaveShaperNode') { const an = window.__an = this.context.createAnalyser(); an.fftSize = 2048; link.call(this, an); }
        return link.call(this, to, ...r); };
    window.__rms = () => { if (!window.__an) return -1; const d = new Float32Array(window.__an.fftSize); window.__an.getFloatTimeDomainData(d);
        return Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length); }; })()'''


def touch(p, sel):
    box = p.locator(sel).bounding_box()
    p.touchscreen.tap(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)


def loudest(p, wait):
    p.wait_for_timeout(wait)
    m = -1
    for _ in range(10):
        m = max(m, p.evaluate('window.__rms()'))
        p.wait_for_timeout(80)
    return m


def frames(p, seconds):
    p.evaluate('''() => { window.__f = []; window.__t0 = performance.now(); window.__g0 = window.__demo.time;
        const go = () => { window.__f.push(performance.now()); window.__raf = requestAnimationFrame(go); }; window.__raf = requestAnimationFrame(go); }''')
    p.wait_for_timeout(seconds * 1000)
    return p.evaluate('''() => { cancelAnimationFrame(window.__raf); const f = window.__f, T = (performance.now() - window.__t0) / 1000;
        const gaps = f.slice(1).map((t, i) => t - f[i]).sort((a, b) => a - b), G = window.__demo;
        return {secs: T, fps: (f.length - 1) / ((f[f.length - 1] - f[0]) / 1000), longest: gaps[gaps.length - 1], p95: gaps[Math.floor(gaps.length * 0.95)],
                median: gaps[Math.floor(gaps.length / 2)], game: G.time - window.__g0, paused: G.paused, card: G.card?.kind ?? null, over: G.over,
                canvas: [document.getElementById('view').width, document.getElementById('view').height]}; }''')


def b_real_time(env):
    p = env.page('', inits=(HOOK,))
    p.wait_for_timeout(1500)
    before = p.evaluate('() => ({n: window.__ctx.length, on: window.__demo.music.on, sounds: window.__demo.sounds.length})')
    check(before == {'n': 0, 'on': False, 'sounds': 0}, 'before any touch: no audio context, nothing sounding %s' % before)
    touch(p, '#cardA')
    try:
        p.wait_for_function('window.__runAt !== undefined', timeout=5000)
    except Exception:
        pass
    took = p.evaluate('window.__runAt === undefined ? -1 : window.__runAt - window.__tapAt')      # timed inside the page
    a = p.evaluate('() => ({n: window.__ctx.length, state: window.__ctx[0]?.state ?? null, playing: !window.__demo.paused, first: window.__demo.sounds[0]?.event ?? null, session: navigator.audioSession?.type ?? "not there"})')
    check(a['n'] == 1 and a['state'] == 'running' and a['playing'] and a['first'] == 'play' and 0 <= took < 1000,
          'a real touch on Play: audio context %s after %.0f ms, %d made, the level started, first sound "%s", audioSession %s' % (a['state'], took, a['n'], a['first'], a['session']))
    peak = loudest(p, 300)
    check(peak > 0.005, 'there is signal in the audio graph: peak RMS %.3f' % peak)
    p.wait_for_function('!window.__demo.intro', timeout=60000)
    f = frames(p, 20)
    check(f['fps'] > 0 and not f['paused'] and f['game'] > 0,
          '%.0f s of real play at 1x: %.1f frames a second, median gap %.0f ms, 95th %.0f ms, longest %.0f ms (canvas %dx%d)' % (f['secs'], f['fps'], f['median'], f['p95'], f['longest'], *f['canvas']))
    info('the game clock moved %.1f s in %.1f s of real time (a frame counts at most 50 ms, so under 20 frames a second the game runs slow); card at the end: %s' % (f['game'], f['secs'], f['card']))
    pressed = '() => ({on: document.getElementById("sound").getAttribute("aria-pressed"), G: window.__demo.soundOn ?? null, kept: localStorage.getItem("critter-sound")})'
    touch(p, '#pause')
    p.wait_for_function('!document.getElementById("pauseBar").hidden')
    touch(p, '#sound')
    off = p.evaluate(pressed)
    touch(p, '#resume')
    q = loudest(p, 1200)
    check(off['on'] == 'false' and 0 <= q < 0.002, 'sound button: off (aria-pressed %s, kept "%s", RMS %.4f in play)' % (off['on'], off['kept'], q))
    touch(p, '#pause')
    p.wait_for_function('!document.getElementById("pauseBar").hidden')
    touch(p, '#sound')
    on = p.evaluate(pressed)
    touch(p, '#resume')
    u = loudest(p, 900)
    check(on['on'] == 'true' and u > 0.004, 'sound button: on again (aria-pressed %s, RMS %.3f in play)' % (on['on'], u))
    hide = 'h => { Object.defineProperty(document, "hidden", {configurable: true, get: () => h}); document.dispatchEvent(new Event("visibilitychange")); }'
    p.evaluate(hide, True)
    p.wait_for_timeout(400)
    s1 = p.evaluate('window.__ctx[0].state')
    p.evaluate(hide, False)
    p.wait_for_timeout(600)
    s2 = p.evaluate('window.__ctx[0].state')
    check(s1 == 'suspended' and s2 == 'running', 'page hidden (faked): audio %s; shown again: %s' % (s1, s2))
    no_errors(p, 'real time')
    p.done()


# ---------------------------------------------------------------- C
PROBE = '''async () => {
    const cv = () => document.createElement('canvas'), ctx = cv().getContext('2d'), out = {};
    out.audioSession = !!navigator.audioSession;
    out.AudioContext = !!window.AudioContext; out.webkitAudioContext = !!window.webkitAudioContext;
    const A = window.AudioContext || window.webkitAudioContext, p = A?.prototype ?? {};
    out.stereoPanner = !!p.createStereoPanner; out.compressor = !!p.createDynamicsCompressor; out.suspendResume = !!(p.suspend && p.resume);
    out.toBlob = !!HTMLCanvasElement.prototype.toBlob; out.visualViewport = !!window.visualViewport;
    out.pointerEvents = !!window.PointerEvent && 'onpointerdown' in window; out.pointerCapture = !!Element.prototype.setPointerCapture;
    out.roundRect = !!ctx.roundRect; out.ellipse = !!ctx.ellipse; out.path2d = !!window.Path2D; out.smoothingQuality = 'imageSmoothingQuality' in ctx;
    out.blend = ['source-atop', 'destination-in', 'destination-out', 'lighter', 'copy'].every((m) => { ctx.globalCompositeOperation = m; return ctx.globalCompositeOperation === m; });
    out.hasOwn = !!Object.hasOwn; out.fontsEvents = !!document.fonts?.addEventListener; out.matchMedia = !!window.matchMedia;
    out.dynamicImport = await import('data:text/javascript,export default 1').then(() => true, () => false);
    out.imageDecode = !!HTMLImageElement.prototype.decode; out.checkVisibility = !!Element.prototype.checkVisibility;
    out.flexGapAndInset = CSS.supports('gap', '1px') && CSS.supports('inset', '0');
    out.textWrap = CSS.supports('text-wrap', 'balance') || CSS.supports('text-wrap', 'pretty');
    out.touchAction = CSS.supports('touch-action', 'none'); out.userSelect = CSS.supports('user-select', 'none'); out.webkitUserSelect = CSS.supports('-webkit-user-select', 'none');
    try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); out.localStorage = true; } catch { out.localStorage = false; }
    const sheets = {};
    for (const f of ['lem', 'lem_2', 'lem_3', 'lem_4', 'lem_5', 'lem_6', 'lem_7', 'lem_8', 'lem_9', 'hero_1', 'hero_2', 'hero_3', 'hero_4', 'hero_5', 'hero_6', 'hero_7', 'hero_8', 'hero_9', 'puff', 'jobs', 'door', 'burrow']) {
        try { const im = new Image(); im.src = 'assets/' + f + '.webp'; await im.decode();
            const c = Object.assign(cv(), {width: im.naturalWidth, height: im.naturalHeight}).getContext('2d', {willReadFrequently: true}); c.drawImage(im, 0, 0);
            const d = c.getImageData(0, 0, im.naturalWidth, im.naturalHeight).data; let clear = 0, solid = 0, soft = 0;
            for (let i = 3; i < d.length; i += 4) { if (d[i] === 0) clear++; else if (d[i] > 250) solid++; else soft++; }
            sheets[f] = {w: im.naturalWidth, h: im.naturalHeight, clear, solid, soft, corner: d[3]};
        } catch (e) { sheets[f] = {error: String(e)}; } }
    out.sheets = sheets; return out; }'''

# (name, probe key, how the page's code uses it, what in the code covers its absence)
RELIES = [
    ('navigator.audioSession', 'audioSession', r'navigator\.audioSession', r'if \(navigator\.audioSession\)'),
    ('AudioContext', 'AudioContext', r'window\.AudioContext', r'window\.AudioContext \|\| window\.webkitAudioContext'),
    ('webkitAudioContext', 'webkitAudioContext', r'webkitAudioContext', r'window\.AudioContext \|\| window\.webkitAudioContext'),
    ('StereoPanner', 'stereoPanner', r'createStereoPanner|"StereoPanner"', r'&& ctx\.createStereoPanner'),
    ('DynamicsCompressor', 'compressor', r'DynamicsCompressor', None),
    ('audio suspend/resume', 'suspendResume', r'ctx\.suspend\(\)', r'try \{\s*if \(ctx && !ctx\.startRendering\)'),
    ('canvas.toBlob', 'toBlob', r'\.toBlob\(', None),
    ('visualViewport', 'visualViewport', r'visualViewport', None),
    ('pointer events', 'pointerEvents', r'addEventListener\("pointer', None),
    ('setPointerCapture', 'pointerCapture', r'setPointerCapture', r'try \{\s*canvas\.setPointerCapture|canvas\.setPointerCapture\?\.'),
    ('ctx.roundRect', 'roundRect', r'\.roundRect\(', r'if \(lctx\.roundRect\)'),
    ('ctx.ellipse', 'ellipse', r'\.ellipse\(', None),
    ('Path2D', 'path2d', r'new Path2D', None),
    ('imageSmoothingQuality', 'smoothingQuality', r'imageSmoothingQuality', r'imageSmoothingQuality'),   # an unknown property is just ignored
    ('canvas blend modes', 'blend', r'globalCompositeOperation', None),
    ('Object.hasOwn (Safari 15.4)', 'hasOwn', r'Object\.hasOwn\(', None),
    ('document.fonts events', 'fontsEvents', r'document\.fonts', r'document\.fonts\?\.'),
    ('matchMedia', 'matchMedia', r'window\.matchMedia', None),
    ('import()', 'dynamicImport', r'\bimport\(', r'packed \? packed\.script'),
    ('img.decode()', 'imageDecode', r'\.decode\(\)', r'im\.decode\(\)\.catch'),
    ('element.checkVisibility', 'checkVisibility', r'\.checkVisibility\(', None),
    ('CSS gap and inset', 'flexGapAndInset', r'inset:', None),
    ('CSS text-wrap balance/pretty', 'textWrap', r'text-wrap:', r'text-wrap:'),                            # cosmetic, ignored if unknown
    ('CSS touch-action: none', 'touchAction', r'touch-action:', None),
    ('CSS user-select (or -webkit-)', ('userSelect', 'webkitUserSelect'), r'user-select:', r'-webkit-user-select'),
    ('localStorage', 'localStorage', r'localStorage', r'try \{\s*(soundOn = )?localStorage'),
]


def c_relies(env, folder):
    src = open(os.path.join(folder, 'index.html'), encoding='utf-8').read()
    p = env.page()
    got = p.evaluate(PROBE)
    info('user agent: ' + p.evaluate('navigator.userAgent'))
    for name, key, use, fall in RELIES:
        has = any(got[k] for k in (key if isinstance(key, tuple) else (key,)))
        used = [src.count('\n', 0, m.start()) + 1 for m in re.finditer(use, src)]
        covered = bool(fall and re.search(fall, src))
        where = 'used at index.html:' + ','.join(map(str, used[:4])) if used else 'the page does not call it'
        check(has or covered or not used, '%s: this WebKit %s; fall-back in the page: %s; %s' % (name, 'has it' if has else 'LACKS it', 'yes' if covered else 'no', where))
    bad = {k: v for k, v in got['sheets'].items() if 'error' in v}
    alpha = {k: v for k, v in got['sheets'].items() if k.split('_')[0] in ('lem', 'hero', 'puff', 'jobs') and k not in bad}
    check(not bad and all(v['clear'] > 0 and v['solid'] > 0 for v in alpha.values()),
          'WebP with alpha draws: %d pictures decoded and read back, each sheet has clear and solid pixels%s' % (len(got['sheets']) - len(bad), '; failed: %s' % bad if bad else ''))
    for k in ('lem', 'hero_1'):
        v = got['sheets'][k]
        info('%s.webp %sx%s: clear %s, part %s, solid %s pixels' % (k, v.get('w'), v.get('h'), v.get('clear'), v.get('soft'), v.get('solid')))
    no_errors(p, 'capability probe')
    p.done()


# ---------------------------------------------------------------- D
GEOMETRY = '''() => { const G = window.__demo, out = {els: {}, clipped: [], state: {time: +G.time.toFixed(3), home: G.home, lems: G.lems.map((b) => [Math.round(b.x), Math.round(b.y)])}};
    const list = '#title,#title b,#title small,#prev,#next,#pause,#zoom,#chips,#cHome,#cOut,#cTime,#tray,.job,.job b,#card,#cardText>*,#cardA,#cardB,#soundCard,#endRow,#endTitle,#endText,#endNext,#endAgain,#homeEnd,#hintText';
    const seen = {};
    for (const e of document.querySelectorAll(list)) { if (!e.checkVisibility()) continue; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
        let k = e.id ? '#' + e.id : (e.parentElement.id ? '#' + e.parentElement.id + ' ' : '') + e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : '');
        seen[k] = (seen[k] ?? 0) + 1; k += seen[k] > 1 ? ' ' + seen[k] : '';
        const range = document.createRange(); range.selectNodeContents(e); const text = e.children.length ? '' : e.textContent.trim();
        const lines = text ? new Set([...range.getClientRects()].map((q) => Math.round(q.top))).size : 0;
        out.els[k] = {box: [r.left, r.top, r.width, r.height].map((v) => +v.toFixed(1)), lines, text};
        const s = getComputedStyle(e);
        if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.clipped.push(k + ' off screen');
        if (text && (s.overflow !== 'visible' || s.textOverflow === 'ellipsis') && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) out.clipped.push(k + ' cut'); }
    const c = document.getElementById('view'); out.canvas = [c.width, c.height]; out.view = [innerWidth, innerHeight];
    out.font = getComputedStyle(document.body).fontFamily; return out; }'''


def m_start(p):
    pass


def m_close(p):
    heroes_in(p)
    p.click('#cardA')
    step(p, 0.3)


def m_demo(seconds):
    def go(p):
        heroes_in(p)
        p.evaluate('() => window.__showMe()')
        step(p, seconds)
    return go


def m_end(p):
    heroes_in(p)
    to_end_card(p)
    assert drive(p, 'G.card?.kind === "end"', 300), 'no end card'
    p.wait_for_timeout(1200)
    step(p, 0.1)


MOMENTS = [('1_start', 'Level 1 start card', 'qa=1&level=dig-down', m_start),
           ('2_closeup', 'close-up 0.3 s after Play', 'qa=1&intro=1&level=dig-down', m_close),
           ('3_level1_6s', 'Level 1 in play at 6 s', 'qa=1&level=dig-down', m_demo(6)),
           ('4_level7_10s', 'Level 7 in play at 10 s', 'qa=1&level=hold-the-line', m_demo(10)),
           ('5_end', 'passed level, end card', 'qa=1&home=1&level=dig-down', m_end)]


def chrome(pw):
    path = os.environ.get('CHROME_PATH') or shutil.which('google-chrome') or shutil.which('chromium') or shutil.which('chromium-browser')
    return pw.chromium.launch(executable_path=path) if path else pw.chromium.launch()


def d_pictures(pw, webkit, url, out):
    try:
        other = chrome(pw)
    except Exception as e:
        info('no Chrome here, part D left out: ' + str(e).split('\n')[0])
        return
    engines = {'webkit': Env(pw, webkit, url), 'chrome': Env(pw, other, url)}
    info('WebKit %s, Chrome %s, %s profile' % (webkit.version, other.version, DEVICE))
    geo, shots = {}, []
    for key, label, query, go in MOMENTS:
        for eng, env in engines.items():
            p = env.page(query)
            go(p)
            p.wait_for_timeout(400)
            geo[key, eng] = p.evaluate(GEOMETRY)
            shot = functools.partial(p.screenshot, path=os.path.join(out, '%s_%s.png' % (key, eng)), animations='disabled', timeout=45000)
            try:
                shot()
            except Exception as e:      # seen once in the Linux port: no frame handed over; a second ask, then a new page
                info('%s in %s: screenshot gave no answer, asked again (%s)' % (label, eng, str(e).split('\n')[0]))
                try:
                    shot()
                except Exception:
                    p.done()
                    p = env.page(query)
                    go(p)
                    p.screenshot(path=os.path.join(out, '%s_%s.png' % (key, eng)), animations='disabled')
            if p.errs:
                check(False, '%s in %s: errors %s' % (label, eng, p.errs[:4]))
            p.done()
        a, b = geo[key, 'webkit'], geo[key, 'chrome']
        moved, wraps = [], []
        for k in sorted(set(a['els']) | set(b['els'])):
            if k not in a['els'] or k not in b['els']:
                moved.append('%s only in %s' % (k, 'WebKit' if k in a['els'] else 'Chrome'))
                continue
            x, y = a['els'][k], b['els'][k]
            d = [round(m - n, 1) for m, n in zip(x['box'], y['box'])]
            if max(map(abs, d)) > 1:
                moved.append('%s dx,dy,dw,dh %s' % (k, d))
            if x['lines'] != y['lines']:
                wraps.append('%s %d vs %d lines' % (k, x['lines'], y['lines']))
        same = a['state'] == b['state']
        check(not a['clipped'] and not wraps, '%s: nothing cut off or wrapped differently in WebKit%s' % (label, ' (%s)' % (a['clipped'] + wraps) if a['clipped'] or wraps else ''))
        info('%s: same game state in both: %s; boxes over 1 px apart (WebKit less Chrome): %s; cut off in Chrome: %s' % (label, same, moved[:12] or 'none', b['clipped'] or 'none'))
        shots.append((key, label))
    other.close()
    check(len(shots) == len(MOMENTS), '%d pairs of pictures saved in %s' % (len(shots), out))
    with open(os.path.join(out, 'geometry.json'), 'w') as f:
        json.dump({'%s %s' % k: v for k, v in geo.items()}, f, indent=1)
    try:
        sheet(out, shots)
    except ImportError:
        info('Pillow is not here: no side-by-side sheet, only the pairs')


def sheet(out, shots):
    from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageStat
    W, GAP, HEAD, cells = 590, 4, 34, []
    for key, label in shots:
        a, b = (Image.open(os.path.join(out, '%s_%s.png' % (key, e))).convert('RGB') for e in ('webkit', 'chrome'))
        if a.size != b.size:
            b = b.resize(a.size)
        diff = ImageChops.difference(a, b)
        grey = diff.convert('L')
        far = sum(grey.histogram()[24:]) / (a.width * a.height)
        sharp = [ImageStat.Stat(im.convert('L').filter(ImageFilter.FIND_EDGES)).mean[0] for im in (a, b)]
        means = [[round(v, 1) for v in ImageStat.Stat(im).mean] for im in (a, b)]
        info('%s: mean difference %.1f of 255, %.1f%% of pixels over 24 apart; mean colour WebKit %s Chrome %s; edge strength %.1f vs %.1f'
             % (label, ImageStat.Stat(grey).mean[0], far * 100, means[0], means[1], *sharp))
        grey.point(lambda v: min(255, v * 4)).save(os.path.join(out, '%s_diff.png' % key))
        h = round(a.height * W / a.width)
        pair = Image.new('RGB', (W * 2 + GAP, h + HEAD), (255, 0, 160))
        d = ImageDraw.Draw(pair)
        d.rectangle([0, 0, pair.width, HEAD - 1], fill=(0, 0, 0))
        font = ImageFont.load_default(size=19)
        d.text((8, 7), 'WebKit: ' + label, fill=(255, 255, 255), font=font)
        d.text((W + GAP + 8, 7), 'Chrome: ' + label, fill=(255, 255, 255), font=font)
        pair.paste(a.resize((W, h), Image.LANCZOS), (0, HEAD))
        pair.paste(b.resize((W, h), Image.LANCZOS), (W + GAP, HEAD))
        cells.append(pair)
    cw, ch, gut = cells[0].width, cells[0].height, 24
    whole = Image.new('RGB', (cw * 2 + gut, ch * ((len(cells) + 1) // 2) + gut * ((len(cells) - 1) // 2)), (255, 255, 255))
    for i, c in enumerate(cells):
        whole.paste(c, ((i % 2) * (cw + gut), (i // 2) * (ch + gut)))
    whole.save(os.path.join(out, 'webkit_vs_chrome.jpg'), quality=88)
    info('sheet: %s (%dx%d)' % (os.path.join(out, 'webkit_vs_chrome.jpg'), *whole.size))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('folder')
    ap.add_argument('--out')
    args = ap.parse_args()
    folder = os.path.abspath(args.folder)
    listed = re.search(r'\bnames = (\[[^\]]*\]);', open(os.path.join(folder, 'index.html'), encoding='utf-8').read())
    if not listed:
        sys.exit("no level list found in the build's index.html")
    names = json.loads(listed[1])
    out = os.path.abspath(args.out) if args.out else tempfile.mkdtemp(prefix='webkit_pass_')
    os.makedirs(out, exist_ok=True)
    server, url = serve(folder)
    try:
        with sync_playwright() as pw:
            webkit = pw.webkit.launch()
            env = Env(pw, webkit, url)
            info('WebKit %s, %s profile %s, packed folder %s, pictures in %s' % (webkit.version, DEVICE, env.device['viewport'], folder, out))
            section('A: load and the ten levels', a_load_and_levels, env, names)
            section('A: the opening', a_opening, env)
            section('A: the end card', a_end_card, env)
            section('A: switching', a_switching, env, names)
            section('B: real time, real touch', b_real_time, env)
            section('C: what the page relies on', c_relies, env, folder)
            webkit.close()
            webkit = pw.webkit.launch()      # a new one for the pictures: after A to C the old one has had many pages
            section('D: WebKit and Chrome', d_pictures, pw, webkit, url, out)
            webkit.close()
    finally:
        server.shutdown()
        server.server_close()
    print('\n%d ok, %d failed' % (count['ok'], count['bad']))
    sys.exit(1 if count['bad'] else 0)


if __name__ == '__main__':
    main()
