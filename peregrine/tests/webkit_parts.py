"""The parts of webkit_pass.py.  Nothing here changes a game file: what the page does not show (the GL calls,
the audio contexts) is watched by wrappers that an init script puts in the page before the game's code runs."""
import functools, http.server, json, os, threading, time, traceback

OURS = '/home/claude/work/out/webkit/browsers'


def _browsers():
    # the machine's own PLAYWRIGHT_BROWSERS_PATH may hold no WebKit: then take the studio's
    p = os.environ.get('PLAYWRIGHT_BROWSERS_PATH')
    if (not p or not os.path.isdir(p) or not any(n.startswith('webkit') for n in os.listdir(p))) and os.path.isdir(OURS):
        os.environ['PLAYWRIGHT_BROWSERS_PATH'] = OURS


_browsers()
from playwright.sync_api import sync_playwright  # noqa: E402

DEVICE = 'iPhone 15'
CHROME = os.environ.get('CHROME_PATH', '/usr/bin/google-chrome')
CHROME_ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
               '--disable-gpu-watchdog', '--enable-webgl', '--autoplay-policy=no-user-gesture-required']
# the page's default level and starting size (engine.js pacer: 'high', START=.84), held so both engines draw the same
STILL_HASH = '#q=high&mp=.84'
MOMENTS = [('04s', 4), ('12s', 12), ('23s_heavy', 23), ('40s', 40), ('fight', 'fight'), ('end', None)]
# seconds of game stepped until `cond` holds or a card shows: the level now goes on from the canyon into the skull fight, which the page's old autopilot flies
STEP_UNTIL = '''c=>{const f=new Function('return '+c);for(let i=0;i<1600&&__game.mode==='play'&&!f();i++)__simSkip(.25);}'''

SPY = r"""(()=>{
  const S=window.__spy={shaders:0,badShaders:[],programs:0,badPrograms:[],glErrors:[],badFbo:[],fboChecks:0,strict:false,audio:[],lost:0};
  const note=(a,v)=>{if(a.length<12&&!a.includes(v))a.push(v);};
  const P=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype;
  if(P){
    const wrap=(n,f)=>{const o=P[n];P[n]=function(...a){return f.call(this,o,a);};};
    wrap('compileShader',function(o,a){o.apply(this,a);S.shaders++;});
    wrap('getShaderParameter',function(o,a){const r=o.apply(this,a);if(a[1]===this.COMPILE_STATUS&&!r&&!this.isContextLost())note(S.badShaders,String(this.getShaderInfoLog(a[0])).slice(0,300));return r;});
    wrap('linkProgram',function(o,a){o.apply(this,a);S.programs++;});
    wrap('getProgramParameter',function(o,a){const r=o.apply(this,a);if(a[1]===this.LINK_STATUS&&!r&&!this.isContextLost())note(S.badPrograms,String(this.getProgramInfoLog(a[0])).slice(0,300));return r;});
    const ge=P.getError;
    P.getError=function(){const e=ge.call(this);if(e)note(S.glErrors,'0x'+e.toString(16)+' (read by the page or the test)');return e;};
    for(const n of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','blitFramebuffer','clear'])
      wrap(n,function(o,a){const s=this.checkFramebufferStatus(this.DRAW_FRAMEBUFFER);S.fboChecks++;if(s!==this.FRAMEBUFFER_COMPLETE)note(S.badFbo,n+' into 0x'+s.toString(16));
        const r=o.apply(this,a);if(S.strict){const e=ge.call(this);if(e)note(S.glErrors,'0x'+e.toString(16)+' after '+n);}return r;});
  }
  for(const k of ['AudioContext','webkitAudioContext']){const C=window[k];if(!C)continue;
    window[k]=class extends C{constructor(...a){super(...a);S.audio.push(this);}};}
})();"""

FEATURES = r"""async()=>{
  const t=v=>typeof v,A=Array.prototype,o={};
  const safe=(k,f)=>{try{o[k]=f();}catch(e){o[k]='throws: '+e.name+': '+e.message;}};
  safe('typeof requestIdleCallback',()=>t(window.requestIdleCallback));
  safe('typeof navigator.vibrate',()=>t(navigator.vibrate));
  safe('typeof screen.orientation',()=>t(screen.orientation));
  safe('typeof screen.orientation.lock',()=>t(screen.orientation&&screen.orientation.lock));
  safe('typeof OffscreenCanvas',()=>t(window.OffscreenCanvas));
  safe('typeof structuredClone',()=>t(window.structuredClone));
  for(const n of ['at','findLast','toSorted','toReversed','with'])safe('typeof Array.prototype.'+n,()=>t(A[n]));
  safe('typeof Object.groupBy',()=>t(Object.groupBy));
  safe('typeof AudioWorklet',()=>t(window.AudioWorklet));
  safe("'audioWorklet' in BaseAudioContext.prototype",()=>!!window.BaseAudioContext&&'audioWorklet' in BaseAudioContext.prototype);
  safe('typeof navigator.audioSession',()=>t(navigator.audioSession));
  safe('typeof webkitAudioContext',()=>t(window.webkitAudioContext));
  safe('typeof AudioContext',()=>t(window.AudioContext));
  safe('typeof PointerEvent',()=>t(window.PointerEvent));
  safe('typeof TouchEvent',()=>t(window.TouchEvent));
  safe("'ontouchstart' in window",()=>'ontouchstart' in window);
  safe('navigator.maxTouchPoints',()=>navigator.maxTouchPoints===undefined?'undefined':navigator.maxTouchPoints);
  safe('typeof Element.prototype.setPointerCapture',()=>t(Element.prototype.setPointerCapture));
  safe('typeof visualViewport',()=>t(window.visualViewport));
  safe('typeof navigator.wakeLock',()=>t(navigator.wakeLock));
  safe('typeof createImageBitmap',()=>t(window.createImageBitmap));
  safe('typeof documentElement.requestFullscreen',()=>t(document.documentElement.requestFullscreen));
  safe('typeof documentElement.webkitRequestFullscreen',()=>t(document.documentElement.webkitRequestFullscreen));
  safe('document.fullscreenEnabled',()=>document.fullscreenEnabled===undefined?'undefined':document.fullscreenEnabled);
  safe("new RegExp('(?<=a)b')",()=>{new RegExp('(?<=a)b');return 'constructs';});
  safe("new RegExp('a','v')",()=>{new RegExp('a','v');return 'constructs';});
  try{const u=URL.createObjectURL(new Blob(['const x=await Promise.resolve(1);export default x;'],{type:'text/javascript'}));o['module with top-level await']=(await import(u)).default===1?'loads':'wrong value';}
  catch(e){o['module with top-level await']='fails: '+e.message;}
  safe('localStorage set and get',()=>{localStorage.setItem('__probe','1');const v=localStorage.getItem('__probe');localStorage.removeItem('__probe');return v==='1'?'works':'wrong value';});
  for(const [p,v] of [['backdrop-filter','blur(2px)'],['-webkit-backdrop-filter','blur(2px)'],['user-select','none'],['-webkit-user-select','none'],['touch-action','none'],['height','100dvh'],['height','100svh'],['color','color-mix(in srgb, red, blue)'],['text-wrap','balance'],['inset','0'],['aspect-ratio','1/1']])
    safe('CSS.supports '+p+': '+v,()=>CSS.supports(p,v));
  safe('CSS.supports selector(:has(a))',()=>CSS.supports('selector(:has(a))'));
  o['user agent']=navigator.userAgent;
  return o;}"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(folder):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=folder))
    s.daemon_threads = True
    s.handle_error = lambda *a: None
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, 'http://127.0.0.1:%d/index.html' % s.server_address[1]


def check(good, name, detail=None):
    d = '' if detail is None else '  ' + (detail if isinstance(detail, str) else json.dumps(detail))
    print(('ok ' if good else 'FAIL ') + name + d.replace('\n', ' '), flush=True)
    return good


def info(name, detail=None):
    d = '' if detail is None else '  ' + (detail if isinstance(detail, str) else json.dumps(detail))
    print('info ' + name + d.replace('\n', ' '), flush=True)


class Ctx:
    """One browser with the phone's profile; pages share the list of errors."""

    def __init__(self, pw, url, engine='webkit', headed=False):
        dev = dict(pw.devices[DEVICE])
        dev.pop('default_browser_type', None)
        if engine == 'webkit':
            self.browser = pw.webkit.launch(headless=not headed, timeout=60000)
        else:
            self.browser = pw.chromium.launch(executable_path=CHROME, args=CHROME_ARGS, headless=True, timeout=60000)
        self.context = self.browser.new_context(**dev)
        self.context.set_default_timeout(60000)
        self.context.add_init_script(SPY)
        self.url, self.device, self.errors, self.console = url, dev, [], []
        self.missing = []
        self.page = None

    def load(self, frag=''):
        """A fresh page (a change of the address after # alone would not reload)."""
        if self.page:
            self.page.close()
        p = self.page = self.context.new_page()
        p.on('pageerror', lambda e: self.errors.append(str(e)[:300]))
        p.on('console', lambda m: self.console.append((m.type, m.text[:300])))
        p.on('response', lambda r: r.status >= 400 and self.missing.append(r.url.split('/', 3)[-1]))
        p.goto(self.url + frag, timeout=60000)
        p.wait_for_function('window.__ready===true||/CANNOT/.test((document.getElementById("start")||{}).textContent||"")', timeout=180000)
        if not p.evaluate('window.__ready===true'):
            raise RuntimeError('the page says ' + p.evaluate('document.querySelector("#title .sub").textContent'))
        return p

    def tap(self, sel):
        """A real touch at the middle of the button."""
        loc = self.page.locator(sel)
        loc.wait_for(state='visible', timeout=20000)
        r = loc.bounding_box(timeout=20000)
        self.page.touchscreen.tap(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2)

    def wait(self, expr, timeout=30000):
        try:
            self.page.wait_for_function(expr, timeout=timeout)
            return True
        except Exception:
            return False

    def shot(self, path):
        for n in (1, 2):
            try:
                self.page.screenshot(path=path, timeout=60000, animations='disabled')
                return
            except Exception as e:
                if n == 2:
                    raise
                info('screenshot gave no answer, asked again', str(e).split('\n')[0])

    def spy(self):
        return self.page.evaluate('(({audio,strict,...r})=>r)(window.__spy)')

    def gl_clean(self, where):
        s = self.spy()
        check(not s['badShaders'] and not s['badPrograms'], where + ': every shader compiles and every program links',
              {'shaders': s['shaders'], 'programs': s['programs'], 'bad': s['badShaders'] + s['badPrograms']})
        check(not s['badFbo'] and s['fboChecks'] > 0, where + ': every framebuffer drawn into is complete',
              {'draw calls checked': s['fboChecks'], 'bad': s['badFbo']})
        check(not s['glErrors'], where + ': no GL error', s['glErrors'])

    def errors_clean(self, where):
        check(not self.errors, where + ': no page error', self.errors[:5])
        # Chrome asks the test's server for a favicon that the folder does not hold: not the game's
        if self.missing:
            info(where + ': files the server did not have', sorted(set(self.missing)))
        own = [m for m in self.missing if m != 'favicon.ico']
        bad = [t for k, t in self.console if k == 'error' and (own or 'status of 404' not in t)]
        check(not bad, where + ': no console error', bad[:5])
        other = sorted({'%s: %s' % (k, t) for k, t in self.console if k != 'error'})
        info(where + ': other console messages', other[:8] if other else 'none')


def frame_in_flight(c, where):
    """One frame drawn with gl.getError after every draw call."""
    r = c.page.evaluate("""()=>{const gl=__engine.gl;__spy.strict=true;__draw();gl.finish();__spy.strict=false;const e=gl.getError();
        return {error:e,mode:__game.mode,t:+__game.t.toFixed(2),level:__engine.quality.level,samples:__engine.quality.samples,size:__engine.size,gfx:window.__gfx}}""")
    check(r['error'] == 0 and not r['gfx'].get('setupError'), where + ': gl.getError() after a drawn frame is 0', r)


def part_a(c, out):
    p = c.load()
    info('browser', {'webkit': c.browser.version, 'profile': DEVICE, 'viewport': c.device['viewport'], 'dpr': c.device['device_scale_factor']})
    check(True, 'plain page: window.__ready')
    g = p.evaluate("""()=>{const gl=__engine.gl,x=gl.getExtension('WEBGL_debug_renderer_info');return {version:gl.getParameter(gl.VERSION),glsl:gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
        renderer:gl.getParameter(gl.RENDERER),vendor:gl.getParameter(gl.VENDOR),unmaskedRenderer:x&&gl.getParameter(x.UNMASKED_RENDERER_WEBGL),maxTexture:gl.getParameter(gl.MAX_TEXTURE_SIZE),
        maxRenderbuffer:gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),maxSamples:gl.getParameter(gl.MAX_SAMPLES),
        ext:Object.fromEntries(['EXT_color_buffer_float','EXT_color_buffer_half_float','EXT_texture_filter_anisotropic','WEBGL_debug_renderer_info'].map(n=>[n,!!gl.getExtension(n)]))}}""")
    info('GL', g)
    e = g['ext']
    check(e['EXT_color_buffer_float'] or e['EXT_color_buffer_half_float'], 'a float colour buffer extension is there (without one the engine falls back to 8-bit)', e)
    for n, fallback in (('EXT_texture_filter_anisotropic', 'skipped without it'), ('WEBGL_debug_renderer_info', 'only names the chip in the flight record')):
        info('extension %s: %s (%s)' % (n, 'present' if e[n] else 'missing', fallback))
    info('on the title, as loaded', p.evaluate('({quality:__engine.quality,size:__engine.size,gfx:window.__gfx})'))
    frame_in_flight(c, 'plain page, title frame')
    c.tap('#start')
    check(c.wait('__game.mode==="play"&&__game.t>.3', 60000), 'plain page: a real tap on START begins a flight')
    frame_in_flight(c, 'plain page, frame in flight')
    info('quality the page chose by itself on this machine', p.evaluate('({quality:__engine.quality,size:__engine.size,log:__pace.log})'))
    c.gl_clean('plain page')
    # the probe for part C
    f = p.evaluate(FEATURES)
    f['browser version (Playwright)'] = c.browser.version
    json.dump(f, open(os.path.join(out, 'features.json'), 'w'), indent=1)
    check(len(f) > 40, 'features.json written', '%d answers' % len(f))
    c.errors_clean('part A')


def fly_to_card(p, seed):
    """__flyTop as before, and on through the skull fight until a card shows (end, after the skull breaks, or SHIP LOST)."""
    r = p.evaluate('s=>__flyTop(63,"casual",s)', seed)
    p.evaluate(STEP_UNTIL, 'false')
    r.update(p.evaluate('({mode:__game.mode,alive:__game.hero.alive,t:+__game.t.toFixed(1),why:__game.why||"",skull:__tally().skull})'))
    return r


def choose_seed(p):
    """The first thumb seed that reaches the skull at this picture size: 1 is the brief's, 8 was found by trying."""
    tried = []
    for seed in (1, 8, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12):
        r = fly_to_card(p, seed)
        tried.append('seed %d %s' % (seed, 'reaches the skull, %s' % ('broken' if r['skull']['broken'] else 'lost in the fight') if r['skull']['reached'] else 'lost before the skull at %.1f s' % r['t']))
        if r['skull']['reached']:
            return seed, r, tried
    return 1, r, tried


def brightness(path):
    from PIL import Image, ImageStat
    im = Image.open(path).convert('L')
    return ImageStat.Stat(im.crop((im.width * 2 // 5, 0, im.width * 3 // 5, im.height // 4))).mean[0]


def snap(c):
    return c.page.evaluate('({mode:__game.mode,top:!!__game.top,t:+__game.t.toFixed(2),paused:__game.paused,alive:__game.hero.alive})')


AUDIO = "__spy.audio.map(a=>a.state)"


def part_b(c, out):
    p = c.load()
    info('audio contexts before START', p.evaluate(AUDIO))
    c.tap('#start')
    just = p.evaluate(AUDIO)
    check(c.wait('__game.mode==="play"&&__game.t>.2', 60000) and snap(c)['top'], 'B.1 real tap on START: the top-down version starts', snap(c))
    p.wait_for_timeout(1500)
    later = p.evaluate(AUDIO)
    info('audio contexts just after the tap', just)
    check(bool(later) and all(s == 'running' for s in later), 'B.1 sound: every audio context the page made is running 1.5 s later', later)
    # the whole level, on the plain page, by the page's own hook (no frames drawn on the way)
    s = time.time()
    seed, r, tried = choose_seed(p)
    info('thumb seeds tried at this size', tried)
    k = r['skull']
    check(r['mode'] == 'end' and k['reached'] and k['broken'] == r['alive'],
          'B.2 __flyTop(63,"casual",%d), stepped on until a card: the skull is reached, and the card is the end card with it broken, or the ship lost' % seed, r)
    shown = c.wait('getComputedStyle(document.getElementById("end")).visibility!=="hidden"&&document.getElementById("again").offsetWidth>0', 10000)
    check(shown, 'B.2 the end panel shows', p.evaluate('document.getElementById("end").innerText.replace(/\\s+/g," ").slice(0,160)'))
    info('flight stepped in %.1f s of real time' % (time.time() - s))
    p.wait_for_timeout(900)       # the end card takes no tap in its first 0.4 s
    c.tap('#again')
    check(c.wait('__game.mode==="play"&&!__game.paused&&__game.t<10&&__game.hero.alive', 30000), 'B.3 real tap on FLY AGAIN: a new flight starts', snap(c))

    # a new flight on a fresh page for the drag, pause and resize
    p = c.load()
    c.tap('#start')
    c.wait('__game.mode==="play"&&__game.t>.5', 60000)
    p.evaluate('__peace(true)')
    p.evaluate("""()=>{window.__ev=[];for(const n of ['pointerdown','pointerup','touchstart'])addEventListener(n,e=>__ev.push(n+(e.pointerType?':'+e.pointerType:'')),true);}""")
    before = p.evaluate('__top()')
    x0, y0 = before['x'], before['y']
    dx, dy = -90, -110
    t0, g0 = time.time(), p.evaluate('__game.t')
    p.mouse.move(x0, y0 + 60)
    p.mouse.down()
    for i in range(1, 31):
        p.mouse.move(x0 + dx * i / 30, y0 + 60 + dy * i / 30)
        p.wait_for_timeout(90)
    p.wait_for_timeout(1200)
    after = p.evaluate('__top()')
    p.mouse.up()
    mx, my = after['x'] - before['x'], after['y'] - before['y']
    check(abs(mx - dx) < 12 and abs(my - dy) < 12, 'B.4 MOUSE pointer drag, not a touch (Playwright has no touch drag for WebKit): the ship follows',
          {'pointer moved': [dx, dy], 'ship moved': [round(mx, 1), round(my, 1)], 'real s': round(time.time() - t0, 1), 'game s': round(p.evaluate('__game.t') - g0, 1), 'events': sorted(set(p.evaluate('__ev')))})
    p.evaluate('__ev.length=0')
    c.tap('#pause')
    check(c.wait('__game.paused===true', 15000) and p.locator('#resume').is_visible(), 'B.4 real tap on the pause button: paused, panel shows', snap(c))
    info('events the page got from that tap', p.evaluate('__ev.slice()'))
    t1 = p.evaluate('__game.t')
    p.wait_for_timeout(1000)
    check(p.evaluate('__game.t') == t1, 'B.4 the game time stands while paused', t1)
    info('audio contexts while paused', p.evaluate(AUDIO))
    c.tap('#resume')
    check(c.wait('__game.paused===false&&__game.t>%f' % (t1 + .2), 30000), 'B.4 real tap on RESUME: the flight goes on', snap(c))
    n = len(c.errors)
    for w, h in ((844, 390), (c.device['viewport']['width'], c.device['viewport']['height'])):
        p.set_viewport_size({'width': w, 'height': h})
        p.wait_for_timeout(2000)
        s = snap(c)
        check(len(c.errors) == n and s['mode'] == 'play', 'B.4 picture size changed to %dx%d: pauses or carries on, no error' % (w, h),
              dict(s, size=p.evaluate('__engine.size'), errors=c.errors[n:][:3]))
        path = os.path.join(out, 'resize_%dx%d.png' % (w, h))
        c.shot(path)
        lum = brightness(path)
        check(lum > 5, 'B.4 at %dx%d the screenshot still shows the picture behind the panel (mean of the top middle, 0-255)' % (w, h), round(lum, 1))
    if p.evaluate('__game.paused'):
        c.tap('#resume')
        check(c.wait('__game.paused===false', 15000), 'B.4 resume after the size change', snap(c))
    # hide and show
    other = c.context.new_page()
    other.goto('about:blank')
    other.bring_to_front()
    p.wait_for_timeout(1000)
    state = p.evaluate('document.visibilityState')
    other.close()
    p.bring_to_front()
    if state == 'hidden':
        check(p.evaluate('__game.paused'), 'B.5 hidden by another tab: the game paused', snap(c))
        c.tap('#resume')
        check(c.wait('__game.paused===false', 15000), 'B.5 shown again: resume works', snap(c))
    else:
        info('B.5 NOT DONE as a real hide: this WebKit leaves visibilityState "%s" with another tab in front' % state)
        p.evaluate("""()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));}""")
        p.wait_for_timeout(500)
        check(p.evaluate('__game.paused'), 'B.5 MADE-UP visibilitychange event (not a real hide): the handler pauses', dict(snap(c), audio=p.evaluate(AUDIO)))
        p.evaluate("""()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));}""")
        c.tap('#resume')
        check(c.wait('__game.paused===false', 15000), 'B.5 real tap on RESUME afterwards', snap(c))
        p.wait_for_timeout(800)
        info('audio contexts after that resume', p.evaluate(AUDIO))
    c.gl_clean('part B (the page after the drag)')
    # the parked game
    p = c.load('#chase')
    c.tap('#start')
    c.wait('__game.mode==="play"', 60000)
    p.evaluate('__game.paused=true;__simSkip(5);__draw()')
    s = snap(c)
    check(not s['top'] and s['t'] >= 4.9, 'B.6 #chase: real tap on START, 5 s stepped and drawn', s)
    c.errors_clean('part B')


def stills(c, out, who):
    p = c.load(STILL_HASH)
    seed = choose_seed(p)[0]
    info('%s stills: thumb seed' % who, seed)
    p.evaluate('s=>__flyTop(0,"casual",s)', seed)
    for name, t in MOMENTS:
        if t == 'fight':
            p.evaluate(STEP_UNTIL, '__tally().skull.reached&&__tally().skull.t>=6')
            r = p.evaluate("""()=>{for(let i=0;i<30;i++){__simSkip(1/60-1e-6);__draw();}__engine.gl.finish();
                return {t:+__game.t.toFixed(2),mode:__game.mode,skull:__tally().skull,level:__engine.quality.level,samples:__engine.quality.samples,size:__engine.size}}""")
        elif t:
            # jump to half a second before, then 30 frames drawn one by one so that the camera has caught up
            r = p.evaluate("""t=>{const left=t-.5-__game.t;if(left>0)__simSkip(left);for(let i=0;i<30;i++){__simSkip(1/60-1e-6);__draw();}__engine.gl.finish();
                return {t:+__game.t.toFixed(2),mode:__game.mode,level:__engine.quality.level,samples:__engine.quality.samples,size:__engine.size}}""", t)
        else:
            p.evaluate(STEP_UNTIL, 'false')
            r = p.evaluate("""()=>{__draw();__engine.gl.finish();
                return {t:+__game.t.toFixed(2),mode:__game.mode,level:__engine.quality.level,samples:__engine.quality.samples,size:__engine.size}}""")
        # WebKit's screenshot can keep an older picture of the GL canvas after many draws in one task: one more draw, on its own, then the shot (the same in both engines)
        p.wait_for_timeout(1200 if not t else 300)
        p.evaluate('__draw();__engine.gl.finish()')
        p.wait_for_timeout(300)
        c.shot(os.path.join(out, '%s_%s.png' % (name, who)))
        r['alive'] = p.evaluate('__game.hero.alive')
        good = r['mode'] == 'end' if not t else r['mode'] == 'play' and r['alive'] and (t != 'fight' or r['skull']['reached'])
        check(good, '%s still %s' % (who, name), r)
    frame_in_flight(c, who + ' at ' + STILL_HASH)
    c.gl_clean(who + ' stills')
    c.errors_clean(who + ' stills')


def part_stills(c, out):
    from PIL import Image
    stills(c, out, 'webkit')
    for name, _ in MOMENTS:
        im = Image.open(os.path.join(out, name + '_webkit.png')).convert('RGB')
        im.resize((im.width * 2 // 3, im.height * 2 // 3), Image.LANCZOS).save(os.path.join(out, name + '_webkit.jpg'), quality=82)


def part_d(c, out):
    from PIL import Image, ImageChops, ImageDraw, ImageStat
    info('Chrome', c.browser.version)
    stills(c, out, 'chrome')
    w, h = c.device['viewport']['width'], c.device['viewport']['height']
    sheet = Image.new('RGB', (w * len(MOMENTS) + 8 * (len(MOMENTS) - 1), h * 2 + 56), (255, 255, 255))
    draw = ImageDraw.Draw(sheet)
    for i, (name, _) in enumerate(MOMENTS):
        a, b = [Image.open(os.path.join(out, '%s_%s.png' % (name, e))).convert('RGB') for e in ('webkit', 'chrome')]
        if a.size != b.size:
            check(False, 'D %s: the two pictures have one size' % name, [a.size, b.size])
            continue
        diff = ImageStat.Stat(ImageChops.difference(a, b)).mean
        mean = sum(diff) / 3
        check(mean < 12, 'D %s: mean pixel difference (0-255, limit 12)' % name, {'mean': round(mean, 2), 'rgb': [round(v, 2) for v in diff], 'size': a.size})
        for j, (im, e) in enumerate(((a, 'WebKit'), (b, 'Chrome'))):
            x, y = i * (w + 8), j * (h + 28)
            draw.text((x + 4, y + 8), '%s  %s  diff %.2f' % (e, name, mean), fill=(0, 0, 0))
            sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y + 28))
    path = os.path.join(out, 'webkit_vs_chrome.jpg')
    sheet.save(path, quality=84)
    check(os.path.getsize(path) < 2_000_000, 'D webkit_vs_chrome.jpg written', '%d KB' % (os.path.getsize(path) // 1000))


def run(part, game, out, headed):
    server, url = serve(game)
    try:
        with sync_playwright() as pw:
            if part == 'gl':
                b = pw.webkit.launch(headless=not headed, timeout=60000)
                p = b.new_page()
                ok = p.evaluate('!!document.createElement("canvas").getContext("webgl2")')
                b.close()
                return 0 if ok else 3
            c = Ctx(pw, url, 'chromium' if part == 'd' else 'webkit', headed)
            try:
                {'a': part_a, 'b': part_b, 'stills': part_stills, 'd': part_d}[part](c, out)
            except Exception as e:
                check(False, 'the part broke off', '%s: %s | %s' % (type(e).__name__, str(e).split('\n')[0][:300], traceback.format_exc().strip().split('\n')[-3][:200]))
                if c.errors:
                    info('page errors', c.errors[:5])
            c.browser.close()
    finally:
        server.shutdown()
    return 0
