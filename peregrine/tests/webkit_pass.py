#!/usr/bin/env python3
"""Peregrine's top-down level in Playwright's WebKit (brief: peregrine/briefs/webkit-pass.md, parts A, B, D).

  python3 peregrine/tests/webkit_pass.py <folder of the game> [--out DIR] [--only a,b,stills,d]

One line per check, `ok` or `FAIL` (and `info`), then a count; exit 0 only if nothing failed.  Needs Python
Playwright with WebKit, Chrome at /usr/bin/google-chrome (or CHROME_PATH) for part D, and Pillow.
WebKit is tried headless first; if it gives no WebGL2 there, headed under `xvfb-run -a`.
Each part runs in its own process with a time limit, so that a hang becomes a FAIL line.
This is WebKit on Linux, not an iPhone.
"""
import argparse, os, shutil, signal, subprocess, sys, threading

HERE = os.path.dirname(os.path.abspath(__file__))
PARTS = [('a', 'A: starting, and the probe', 300), ('b', 'B: a whole flight and touches', 600),
         ('stills', 'B.2 stills in WebKit', 480), ('d', 'D: beside Chrome', 480)]
counts = {'ok': 0, 'FAIL': 0}


def emit(line):
    first = line.split(' ', 1)[0]
    if first in counts:
        counts[first] += 1
    print(line, flush=True)


def child(cmd, limit):
    """Run one part; pass its ok/FAIL/info lines through.  A crash or a hang is a FAIL."""
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, start_new_session=True)
    hung = []

    def kill():
        hung.append(1)
        try:
            os.killpg(p.pid, signal.SIGKILL)
        except OSError:
            pass
    t = threading.Timer(limit, kill)
    t.start()
    other = []
    for line in p.stdout:
        line = line.rstrip('\n')
        if line.split(' ', 1)[0] in ('ok', 'FAIL', 'info'):
            emit(line)
        else:
            other = (other + [line])[-8:]
    p.wait()
    t.cancel()
    if hung:
        emit('FAIL the part did not finish within %d s (a browser call hung?)' % limit)
    elif p.returncode:
        emit('FAIL the part stopped with code %d: %s' % (p.returncode, ' | '.join(other)[-600:]))
    return p.returncode


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('game')
    ap.add_argument('--out', default='/home/claude/work/out/peregrine-webkit/')
    ap.add_argument('--only', default='a,b,stills,d')
    ap.add_argument('--part', help=argparse.SUPPRESS)
    ap.add_argument('--headed', action='store_true', help=argparse.SUPPRESS)
    a = ap.parse_args()
    game, out = os.path.abspath(a.game), os.path.abspath(a.out)
    os.makedirs(out, exist_ok=True)
    if a.part:
        sys.path.insert(0, HERE)
        import webkit_parts
        return webkit_parts.run(a.part, game, out, a.headed)
    import time
    t0 = time.time()
    me = [sys.executable, os.path.abspath(__file__), game, '--out', out]
    sys.path.insert(0, HERE)

    # which way does this WebKit give WebGL2?
    def gl_there(prefix, extra):
        try:
            return subprocess.run(prefix + me + ['--part', 'gl'] + extra, capture_output=True, text=True, timeout=120).returncode == 0
        except (subprocess.TimeoutExpired, OSError):
            return False
    prefix, extra, have = [], [], True
    if gl_there([], []):
        emit('ok WebKit gives a WebGL2 context headless')
    elif shutil.which('xvfb-run') and gl_there(['xvfb-run', '-a'], ['--headed']):
        prefix, extra = ['xvfb-run', '-a'], ['--headed']
        emit('ok WebKit gives a WebGL2 context headed under xvfb-run (not headless)')
    else:
        have = False
        emit('FAIL WebKit gives no WebGL2 context, headless or under xvfb-run: parts that draw are skipped')
    only = a.only.split(',')
    for key, title, limit in PARTS:
        if key not in only:
            continue
        if not have and key != 'a':
            emit('info %s: not run (no WebGL2)' % title)
            continue
        emit('info ---- %s' % title)
        s = time.time()
        child(prefix + me + ['--part', key] + extra, limit)
        emit('info (%.0f s)' % (time.time() - s))
    print('count: %d ok, %d FAIL, %.0f s' % (counts['ok'], counts['FAIL'], time.time() - t0))
    return 1 if counts['FAIL'] else 0


if __name__ == '__main__':
    sys.exit(main())
