"""Run from the project folder: python3 tests/run.py (needs Playwright)."""
import subprocess, sys, time
from playwright.sync_api import sync_playwright
failed = []
def check(name, ok):
    print('PASS' if ok else 'FAIL', name)
    if not ok: failed.append(name)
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
        g.goto(url); res = g.evaluate(JS); print('engine', res); check('engine combinations', res['failures'] == 0)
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
            check(name, got == want)
        saved = {'a': {**base, 'device': 'phone', 'cond': 'works_well', 'brand': 'Samsung', 'model': 'zzz'}, 'path': 'resell', 'checks': {'resell:backup': True}}
        g.evaluate('s => localStorage.setItem("reloop-demo", JSON.stringify(s))', saved)
        for start in ['results', 'checklist', 'directory', 'home']:
            g.goto(url + '#' + start); g.reload(); g.wait_for_timeout(200); print('refresh', start, '->', g.evaluate('location.hash'))
        g.click('[data-action=view]'); g.wait_for_selector('.item input'); print('checklist kept', g.locator('.item input:checked').count() >= 1)
        g.click('[data-menu]'); g.click('#mainnav [data-go=learn]'); g.click('[data-menu]'); g.click('#mainnav [data-go=about]'); g.go_back(); g.wait_for_timeout(200); a1 = g.evaluate('location.hash'); g.go_forward(); g.wait_for_timeout(200); print('back/forward', a1, g.evaluate('location.hash'))
        g.evaluate("localStorage.setItem('reloop-demo', '{broken')"); g.reload(); print('corrupt save ok', g.locator('h1').count() > 0)
        for w in [360, 768, 1280]:
            g.set_viewport_size({'width': w, 'height': 800})
            g.evaluate('s => localStorage.setItem("reloop-demo", JSON.stringify(s))', saved); g.goto('about:blank'); g.goto(url + '#home'); g.click('[data-action=view]'); g.click('[data-go=results]'); g.wait_for_selector('.bestcard')
            print('results', w, 'overflow', g.evaluate('document.documentElement.scrollWidth - innerWidth'))
        g.route('**/data/*.json', lambda r: r.fulfill(body='{bad', content_type='application/json')); g.goto('about:blank'); g.goto(url + '#directory'); g.wait_for_selector('[data-dact=retry]'); print('bad JSON shows retry')
        g.unroute('**/data/*.json'); g.set_viewport_size({'width': 360, 'height': 740})
        def journey(want_path, extra, model='Galaxy S23'):
            a = {**base, 'device': 'phone', 'cond': 'partly', 'brand': 'Samsung', 'model': model, **extra}
            g.evaluate('s => localStorage.setItem("reloop-demo", JSON.stringify(s))', {'a': a}); g.goto('about:blank'); g.goto(url + '#home')
            g.click('[data-action=view]'); g.wait_for_selector('.nextsteps')
            check('brand/model kept ' + want_path, 'Samsung' in g.inner_text('.chips') and model in g.inner_text('.chips'))
            g.fill('#my-pin', '110020'); g.click('[data-action=find]'); g.wait_for_selector('[data-f=pin]')
            check(want_path + ' opens right tab', g.get_attribute('[aria-pressed=true]', 'data-dtab') == want_path)
            check('device and PIN prefilled', g.input_value('[data-f=device]') == 'phone' and g.input_value('[data-f=pin]') == '110020')
        journey('recycler', dict(fixable='no', cond='dead'), 'My own model'); g.wait_for_selector('.prov')
        check('pending shown', 'Pending verification' in g.inner_text('#dir-results'))
        journey('repair', dict(fixable='yes', fault='port')); g.wait_for_selector('#dir-results h2')
        check('no refurbisher under repair', g.locator('.prov', has_text='refurbisher').count() == 0)
        check('official locator link', g.locator('#dir-results a[href*="samsung.com"]').count() == 1)
        g.click('[data-dact=clear]'); g.click('[data-dtab=refurb]'); g.wait_for_selector('.prov'); check('refurbishers separate', g.locator('.prov').count() == 2)
        g.goto(url + '#device'); g.check('input[value=phone]', force=True); g.click('#next'); g.check('input[value=Samsung]', force=True); g.click('#next')
        g.fill('#model', 'Galaxy S23'); g.click('.btn-primary[data-go=condition]'); check('brand and model selection', g.evaluate('window.__reloop.state().a.model') == 'Galaxy S23')
        for label, body in [('empty database', '[]'), ('broken database', '{bad')]:
            g.route('**/data/*.json', lambda r: r.fulfill(body='{"providers":[],"officialLocators":[]}' if body == '[]' and 'repair' in r.request.url else body))
            g.goto('about:blank'); g.goto(url + '#directory'); g.wait_for_selector('#dir-results h2, [data-dact=retry]')
            check(label, (g.locator('[data-dact=retry]').count() == 1) == (body != '[]'))
            check(label + ' fits mobile', g.evaluate('document.documentElement.scrollWidth <= innerWidth')); g.unroute('**/data/*.json')
        check('no page errors', not errors)
        print('errors', errors); b.close()
finally:
    srv.kill()
print(len(failed), 'failed assertion(s)')
sys.exit(1 if failed else 0)
