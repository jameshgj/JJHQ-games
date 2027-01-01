# observe2.mjs: like observe.mjs (same game, nothing drawn from the random stream, the clock never stepped), and it also notes the
# chosen lemming, every line of words that came up, and every event the rules emitted
K='/home/claude/work/out/messy/full26/C/check/samecwd/critter/tests/'
s=open(K+'observe.mjs').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
sub("""  const actions = [], mine = new Set();""","""  await p.evaluate(() => { const G = window.__demo, E = window.__ev = [], W = window.__lines = []; let real = G.emit; delete G.emit;
    Object.defineProperty(G, 'emit', {enumerable: false, configurable: false, get() { return real && wrap; }, set(f) { real = f; }});
    function wrap(type, d) { if (!['say', 'digging', 'tunnelling', 'dug', 'woodCleared', 'step'].includes(type)) { if (type === 'landed' && d.drop <= 30) return real(type, d); const b = d?.lem; E.push(type + (b ? ':' + b.id : '') + (type === 'landed' ? '(' + Math.round(d.drop) + (b.glide ? 'g' : '') + ')' : '') + (d?.how ? '(' + d.how + ')' : '') + (d?.why ? '(' + d.why + ')' : '') + (d?.fell ? '(fell)' : '') + (type === 'over' ? '(' + d.won + ')' : '') + '@' + G.time.toFixed(1)); } return real(type, d); }
    const h = document.getElementById('hintText'), T = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
    Object.defineProperty(h, 'textContent', {configurable: true, get() { return T.get.call(this); }, set(v) { if (v) W.push(v); T.set.call(this, v); }}); });
  const actions = [], mine = new Set();""")
sub("""cards: L.splice(0), sounds:""","""ev: (window.__ev ?? []).splice(0), lines: (window.__lines ?? []).splice(0), chosenAt: G.chosen ? G.clock - G.chosen.at : null, under: !!G.say && document.getElementById('hintText').classList.contains('under'), cards: L.splice(0), sounds:""")
sub("""    if (A.dom.card) console.log('        :: card text""","""    console.log('        ++ chosen ' + (A.chosen?.id ?? '-') + (more.chosenAt === null ? '' : ' for ' + more.chosenAt.toFixed(1) + ' s') + ', job ' + A.job + (more.under ? ' UNDER' : '') + ' | events ' + (more.ev.join(' ') || '-') + ' | lines ' + (more.lines.map((w) => JSON.stringify(w)).join(' ') || '-'));
    if (A.dom.card) console.log('        :: card text""")
open(K+'observe2.mjs','w').write(s); print('ok')
