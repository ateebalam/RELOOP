"""Run from the project folder: python3 tests/run.py (needs Playwright)."""
import subprocess, sys, time
from playwright.sync_api import sync_playwright
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8799'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
JS = """() => { const R = window.__reloop; let n = 0, bad = [];
 for (const d of R.DEVICES) for (const c of R.CONDITIONS) {
  let sets = [{device: d.id, cond: c.id}];
  for (const q of R.questionsFor(sets[0])) sets = sets.flatMap(a => q.opts.map(o => ({...a, [q.id]: o[0]})));
  for (const a of sets) { n++; const r = R.assess(a).rows;
   const sorted = r.every((x, i) => !i || r[i-1].score >= x.score);
   if (r.length !== 5 || !sorted || r.some(x => !(x.score >= 0 && x.score <= 100)) || r[0].blocked || (a.battery === 'bad' && r[0].id !== 'recycle')) bad.push(a); } }
 return {combinations: n, failures: bad.length}; }"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 360, 'height': 740}); errors = []
        g.on('pageerror', lambda e: errors.append(str(e)))
        url = 'http://localhost:8799/index.html'
        g.goto(url); print('engine', g.evaluate(JS))
        for v in ['home', 'learn', 'about', 'directory']:
            g.goto(url + '#' + v); g.wait_for_timeout(300); print(v, 'overflow', g.evaluate('document.documentElement.scrollWidth - innerWidth'))
        g.select_option('[data-f=service]', 'collection'); g.click('[data-dtab=collection]'); print(g.inner_text('[role=status]'))
        base = dict(age='2to4', battery='ok', data='backed', priority='easy', fault='screen', fixable='unsure', want='open')
        cases = [('working phone, sell', 'phone', 'works_well', dict(want='sell'), 'resell'), ('working laptop, keep', 'laptop', 'works_well', dict(want='keep'), 'reuse'),
                 ('repairable laptop', 'laptop', 'partly', dict(fault='port', fixable='yes'), 'repair'), ('dead tablet', 'tablet', 'dead', dict(fixable='no'), 'recycle'),
                 ('donate', 'phone', 'works_well', dict(want='give'), 'donate'), ('cannot donate', 'phone', 'dead', dict(want='give', fixable='no'), 'recycle'),
                 ('unsafe battery', 'phone', 'works_well', dict(battery='bad', want='sell'), 'recycle')]
        for name, d, c, extra, want in cases:
            got = g.evaluate('a => window.__reloop.assess(a).rows[0].id', {**base, **extra, 'device': d, 'cond': c})
            print('PASS' if got == want else 'FAIL', name, got)
        saved = {'a': {**base, 'device': 'phone', 'cond': 'works_well', 'brand': 'Samsung', 'model': 'zzz'}, 'path': 'resell', 'checks': {'resell:backup': True}}
        g.evaluate('s => localStorage.setItem("reloop-demo", JSON.stringify(s))', saved)
        for start in ['results', 'checklist', 'directory', 'home']:
            g.goto(url + '#' + start); g.reload(); g.wait_for_timeout(200); print('refresh', start, '->', g.evaluate('location.hash'))
        g.click('[data-action=resume]'); g.wait_for_selector('.item input'); print('checklist kept', g.locator('.item input:checked').count() >= 1)
        g.click('[data-go=learn]'); g.click('[data-go=about]'); g.go_back(); g.wait_for_timeout(200); a1 = g.evaluate('location.hash'); g.go_forward(); g.wait_for_timeout(200); print('back/forward', a1, g.evaluate('location.hash'))
        g.evaluate("localStorage.setItem('reloop-demo', '{broken')"); g.reload(); print('corrupt save ok', g.locator('h1').count() > 0)
        for w in [360, 768, 1280]:
            g.set_viewport_size({'width': w, 'height': 800})
            g.evaluate('s => localStorage.setItem("reloop-demo", JSON.stringify(s))', saved); g.goto('about:blank'); g.goto(url + '#home'); g.click('[data-action=resume]'); g.click('[data-go=results]'); g.wait_for_selector('.bestcard')
            print('results', w, 'overflow', g.evaluate('document.documentElement.scrollWidth - innerWidth'))
        g.route('**/data/*.json', lambda r: r.fulfill(body='{bad', content_type='application/json')); g.goto('about:blank'); g.goto(url + '#directory'); g.wait_for_selector('[data-dact=retry]'); print('bad JSON shows retry')
        print('errors', errors); b.close()
finally:
    srv.kill()
