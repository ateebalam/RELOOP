"""End-to-end checks. python3 tests/e2e.py  (needs Playwright). Writes tests/e2e_results.json."""
import json, re, subprocess, sys, time, collections
from playwright.sync_api import sync_playwright
R = []
def rec(area, name, status, note=''): R.append(dict(area=area, name=name, status=status, note=str(note)[:160]))
def ok(area, name, cond, note=''): rec(area, name, 'PASS' if cond else 'FAIL', '' if cond else note)
def blocked(area, name, why): rec(area, name, 'BLOCKED', why)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8933'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = 'http://localhost:8933/index.html'
ROUTES = ['home', 'device', 'learn', 'about', 'directory', 'reparts', 'datasafe', 'missing', 'brand', 'model', 'condition', 'details', 'results', 'checklist']
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(); errors = []; bad = []
        g.on('pageerror', lambda e: errors.append(str(e)[:140])); g.on('response', lambda r: 'localhost' in r.url and r.status >= 400 and bad.append(r.url))
        def go(h, wait=500): g.goto('about:blank'); g.goto(U + '#' + h); g.wait_for_timeout(wait)
        for w in [1440, 1280, 768, 390, 360]:
            g.set_viewport_size({'width': w, 'height': 850})
            for h in ROUTES:
                n, m = len(errors), len(bad); go(h)
                over = g.evaluate('document.documentElement.scrollWidth - innerWidth')
                ok('Route', '%s at %d' % (h, w), len(g.inner_text('#app')) > 200 and len(errors) == n and len(bad) == m and over <= 0, 'overflow %s errors %s' % (over, errors[n:]))
                if w in (1440, 390) and h in ROUTES[:8]: g.screenshot(path='/tmp/shots/%s-%d.png' % (h, w), full_page=True)
        g.set_viewport_size({'width': 390, 'height': 800})
        for h in ['home', 'learn', 'about', 'directory', 'reparts', 'datasafe', 'missing']:
            go(h); n = len(errors); count = g.locator('#app button:visible').count()
            for i in range(min(count, 30)):
                go(h, 250); x = g.locator('#app button:visible').nth(i)
                if x.count() and x.is_enabled(): x.click(timeout=3000, force=True); g.wait_for_timeout(60)
            ok('Buttons', '%s: %d buttons click without errors' % (h, count), len(errors) == n, errors[n:])
        def assess(dev):
            go('home'); g.evaluate('localStorage.clear()'); go('home'); g.click('[data-action=restart]')
            g.check('input[name=device][value=%s]' % dev, force=True); ok('Assessment', dev + ' selectable', g.locator('#next').is_enabled()); g.click('#next'); g.wait_for_selector('input[name=brand]', state='attached')
            ok('Assessment', dev + ' requires brand', g.locator('#next').is_disabled()); g.locator('input[name=brand]').first.check(force=True); g.click('#next')
            g.locator('[data-action=model]').last.click(); g.locator('input[name=cond]').nth(1).check(force=True); g.click('#next'); g.wait_for_selector('input[name=priority]', state='attached')
            ok('Assessment', dev + ' requires details', g.locator('#next').is_disabled())
            for n in g.eval_on_selector_all('input[type=radio]', 'e => [...new Set(e.map(x => x.name))]'): g.locator('input[name="%s"]' % n).first.check(force=True)
            g.click('#next'); g.wait_for_timeout(300); ok('Assessment', dev + ' result', g.locator('.bestcard').count() == 1)
        for d in ['phone', 'laptop', 'tablet', 'audio', 'watch', 'charger']:
            try: assess(d)
            except Exception as e: rec('Assessment', d + ' flow', 'FAIL', str(e).split('\n')[0])
        g.go_back(); g.wait_for_timeout(200); ok('Assessment', 'back returns to details', g.evaluate('location.hash') == '#details')
        g.reload(); g.wait_for_timeout(500); ok('Assessment', 'refresh goes home with saved result', g.evaluate('location.hash') == '#home' and g.locator('[data-action=view]').count() > 0)
        def ds(conds, power='yes'):
            go('datasafe', 800); g.select_option('[data-ds=cat]', 'smartphone'); g.select_option('[data-ds=brand]', 'Samsung')
            for c in conds: g.check('[data-dsc=%s]' % c, force=True)
            for k in ['power', 'unlock', 'settings']:
                l = g.locator('[data-dsa=%s]' % k)
                if l.count(): l.select_option(power if k == 'power' else 'yes')
            g.click('[data-dsact=find]'); g.wait_for_timeout(700); return g.inner_text('#app')
        for pair, pw in [(['working', 'dead'], 'no'), (['dead', 'screen'], 'no'), (['dead', 'touch'], 'no'), (['working', 'nodisplay'], 'yes'), (['unknown', 'working'], 'yes'), (['removed', 'soldered'], 'yes')]:
            ok('DataSafe', 'rejects ' + ' + '.join(pair), 'Please check these' in ds(pair, pw), 'accepted')
        ok('DataSafe', 'independent faults accepted', 'Please check these' not in ds(['screen', 'water']))
        ok('DataSafe', 'swollen battery safety', re.search('safety|do not charge', ds(['swollen']), re.I))
        ok('DataSafe', 'working phone result', 'Please check these' not in ds(['working']))
        def rp(model, brand='Apple'):
            go('reparts', 800); g.select_option('[data-rp=category]', 'smartphone')
            if g.locator('select[data-rp=brand]').count(): g.select_option('[data-rp=brand]', brand)
            g.fill('[data-rp=model]', model); g.press('[data-rp=model]', 'Tab'); g.wait_for_timeout(500); return g.inner_text('#app')
        known, unknown = rp('iPhone 13'), rp('Imaginary 999')
        ok('ReParts', 'known model found', 'No exact match' not in known and len(known) > len(unknown))
        ok('ReParts', 'unsupported model explained', re.search('no (exact )?match|not (been )?(found|researched)|no record', unknown, re.I), 'no explanation')
        go('directory', 900)
        def pin(v): g.fill('[data-f=pin]', v); g.click('#dir-go'); g.wait_for_timeout(300); return g.locator('.prov').count(), g.inner_text('#dir-results')
        n, t = pin('110020'); ok('Directory', 'PIN with providers', n > 0)
        n, t = pin('110096'); ok('Directory', 'empty PIN shows nearby alternatives automatically', n > 0, 'no alternatives shown')
        ok('Directory', 'says when the exact PIN has no listing', 'No shown listing is in PIN' in t, 'no explanation')
        n, t = pin('12'); ok('Directory', 'invalid PIN is rejected with a message', re.search('6.digit|valid PIN', t, re.I), 'treated as a text filter')
        blocked('Directory', 'alternatives sorted by distance', 'no coordinates in provider data and no distance feature')
        pin(''); ok('Directory', 'unverified listings labelled', 'Verification pending' in g.inner_text('#dir-results'))
        ok('Directory', 'no false verified badge', g.locator('.chip', has_text=re.compile('^Verified$')).count() == 0)
        blocked('Directory', 'authorised or ReLoop-verified provider display', 'no record is verified')
        m = g.evaluate("""() => { const P = window.ReLoopPricing; return [P.netText(null), P.netText({lo:100,hi:200}), P.netText({lo:-200,hi:-100}), P.netText({lo:-50,hi:80})]; }""")
        ok('Calculator', 'missing value is not invented', m[0] == '—'); ok('Calculator', 'gain range', '100' in m[1] and '200' in m[1]); ok('Calculator', 'loss wording', 'loss' in m[2]); ok('Calculator', 'mixed range', 'loss' in m[3] and 'gain' in m[3])
        blocked('Calculator', 'six device scenarios verified through the UI', 'not scripted in this run')
        b.close()
finally:
    srv.kill()
def L(n):
    d = json.load(open('data/' + n + '.json')); return d if isinstance(d, list) else next(v for v in d.values() if isinstance(v, list))
dev = L('v24/devices'); ids = {d['id'] for d in dev}
ok('Data', 'unique device IDs', len(ids) == len(dev))
for n in ['component_prices', 'component_resale_prices', 'device_resale_prices', 'repair_prices', 'device_components']:
    rows = L('v24/' + n); o = [r for r in rows if r.get('device_id') and r['device_id'] not in ids]
    ok('Data', n + ': device references', not o, '%d of %d rows have no device record' % (len(o), len(rows)))
    s = [r for r in rows if not str(r.get('source_url') or '').startswith('https://')]; ok('Data', n + ': https source', not s, '%d rows' % len(s))
    v = [r for r in rows if r.get('price_min_inr') and r.get('price_max_inr') and float(r['price_min_inr']) > float(r['price_max_inr'])]; ok('Data', n + ': min not above max', not v, len(v))
prov = sum([L('db/' + n) for n in ['recyclers', 'collection_centres', 'repair_centres', 'refurbishers']], [])
ok('Data', 'unique provider IDs', len({x['id'] for x in prov}) == len(prov))
ok('Data', 'every provider has phone', all(x.get('phone') for x in prov), '%d missing' % sum(not x.get('phone') for x in prov))
ok('Data', 'providers have coordinates', any(x.get('latitude') for x in prov), 'none')
ok('Data', 'device model numbers present', all(d.get('modelNumber') for d in dev), '%d of %d missing' % (sum(not d.get('modelNumber') for d in dev), len(dev)))
json.dump(R, open('tests/e2e_results.json', 'w'), indent=1)
c = collections.Counter(r['status'] for r in R); print(len(R), dict(c))
for r in R:
    if r['status'] == 'FAIL': print('FAIL', r['area'], '|', r['name'], '|', r['note'][:90])
sys.exit(1 if c['FAIL'] else 0)
