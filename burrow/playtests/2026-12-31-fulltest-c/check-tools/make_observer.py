# makes observe.mjs: the unchanged test, plus printing of the whole state and one picture after every action. It draws nothing
# from the random stream and never steps the clock, so the same seed plays the same game.
import re
K='/home/claude/work/out/messy/full26/C/check/samecwd/critter/tests/'
s=open(K+'messy_taps.mjs').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
# 1. after every check of the whole page: the state, and a picture
sub("""    if (A.over && !A.auto && kind !== 'watched') await endCard();
  }""","""    if (A.over && !A.auto && kind !== 'watched') await endCard();
    await observe();
  }
  let obsCards = 0;
  async function observe() {
    const A = S;
    const more = await p.evaluate(() => { const L = window.__cardLog ?? []; const G = window.__demo; return {cards: L.splice(0), sounds: (G.sounds ?? []).length, answers: (G.answers ?? []).length, dirty: null, sel: G.sel, chips: G.drawn?.chips, endRow: G.drawn?.endRow, door: G.door}; });
    const c = A.counts, lem = A.lems.map((b) => b.id + ':' + b.state + (b.glide ? '+g' : '') + (b.aim ? '>' + b.aim : '') + '@' + Math.round(b.x) + ',' + Math.round(b.y) + (b.dir > 0 ? 'R' : 'L')).join(' ');
    console.log('        == ' + A.name + ' t=' + A.time.toFixed(2) + ' ' + A.speed + 'x' + (A.paused ? ' PAUSED' : '') + (A.auto ? ' DEMO' : '') + ' | card ' + (A.dom.card?.kind ?? (A.dom.end ? 'end' : '-')) + (more.cards.length ? ' (cards since: ' + more.cards.join('>') + ')' : '') + ' | home ' + A.home + ' lost ' + A.lost + ' out ' + A.lems.filter((b) => b.state !== 'dead').length + ' spawned ' + A.spawned + (A.passed ? ' PASSED' : '') + (A.stuck ? ' STUCK' : '') + (A.hopeless ? ' HOPELESS' : '') + (A.guardsOnly ? ' GUARDSONLY' : '') + (A.over ? ' OVER(' + A.endReason + ')' : '') + ' | say "' + A.say + '" shown ' + JSON.stringify(A.drawn?.line) + ' | g' + c.guard + ' d' + c.dig + ' t' + c.tunnel + ' s' + c.slant + ' c' + c.climb + ' l' + c.glide + ' b' + c.build + ' | ' + lem);
    if (A.dom.card) console.log('        :: card text "' + A.dom.card.text + '"');
    if (A.dom.end) console.log('        :: end card "' + A.dom.end.all + '" row ' + JSON.stringify(more.endRow));
    if (opt.pics) { const dir = path.join(opt.out, 'g' + seed); fs.mkdirSync(dir, {recursive: true}); await p.screenshot({path: path.join(dir, String(actions.length).padStart(3, '0') + (obsCards++ % 1 ? '' : '') + '.jpg'), type: 'jpeg', quality: 72, captureBeyondViewport: false}); }
  }""")
# 2. which cards came up, also between two looks
sub("""  const actions = [], mine = new Set();""","""  await p.evaluate(() => { const L = window.__cardLog = [], c = document.getElementById('card'), e = document.getElementById('end');
    new MutationObserver((rs) => { rs.forEach((r, i) => { const v = i + 1 < rs.length ? rs[i + 1].oldValue : c.getAttribute('data-kind'); if (v && v !== r.oldValue) L.push(v); }); }).observe(c, {attributes: true, attributeOldValue: true, attributeFilter: ['data-kind']});
    let up = false; new MutationObserver(() => { const now = e.style.display === 'grid'; if (now && !up) L.push('end'); up = now; }).observe(e, {attributes: true, attributeFilter: ['style']}); });
  const actions = [], mine = new Set();""")
# 3. what a burst was answered
sub("""    const reset = S.name !== before.name || S.time < before.time - 0.001 || (downs.includes('again')""","""    console.log('        -> burst answered: ' + answers.map((a) => a.kind + ':' + (a.id ?? '')).join(' ') + ' | downs ' + downs.join() + ' | job ' + before.job + ' -> ' + S.job);
    const reset = S.name !== before.name || S.time < before.time - 0.001 || (downs.includes('again')""")
open(K+'observe.mjs','w').write(s)
print('ok')
