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
   if (r.length !== 5 || !sorted || r.some(x => !(x.score >= 0 && x.score <= 100)) || (a.battery === 'bad' && r[0].id !== 'recycle')) bad.push(a); } }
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
        g.evaluate("localStorage.setItem('reloop-demo', '{broken')"); g.goto('about:blank'); g.goto(url + '#results'); g.wait_for_timeout(300); print('corrupt save ->', g.inner_text('h1'))
        g.evaluate("""localStorage.setItem('reloop-demo', JSON.stringify({a:{device:'phone',brand:'Samsung',model:'x',cond:'dead',age:'gt4',fault:'unknown',battery:'bad',data:'backed',priority:'planet'}}))""")
        g.goto('about:blank'); g.goto(url + '#results'); g.wait_for_selector('#places details'); print(g.inner_text('#places')[:140].replace('\n', ' '))
        g.fill('#my-pin', '110020'); print('PIN:', g.inner_text('#places summary'))
        g.locator('[data-path]').first.click(); g.wait_for_selector('.item input'); g.locator('.item input').first.check(); g.reload(); g.wait_for_selector('.item input'); print('checklist saved', g.locator('.item input').first.is_checked())
        print('errors', errors); b.close()
finally:
    srv.kill()
