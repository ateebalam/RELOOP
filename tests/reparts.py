import json, subprocess, sys, time
from playwright.sync_api import sync_playwright
res = []
def ok(n, c): res.append(bool(c)); print('PASS' if c else 'FAIL', n)
db = lambda n: json.load(open('data/reparts/%s.json' % n))
ok('records', len(db('device_components')) == 28 and len(db('documents')) == 1 and len(db('devices')) == 7 and len(db('component_prices')) == 2)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8855'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 360, 'height': 740}); err = []; g.on('pageerror', lambda e: err.append(str(e)))
        g.goto('http://localhost:8855/#reparts'); g.wait_for_selector('[data-rp=brand]')
        def run(**over):
            g.goto('about:blank'); g.goto('http://localhost:8855/#reparts'); g.wait_for_selector('[data-rp=brand]'); g.select_option('[data-rp=brand]', 'Samsung'); g.fill('[data-rp=model]', 'Galaxy S24'); g.press('[data-rp=model]', 'Tab')
            for q in ['power','screen','battery','water','port','camera','speaker','board','cover']: g.select_option('[data-rp="a.%s"]' % q, over.get(q, 'ok'))
            g.click('[data-rpact=assess]'); return lambda n: g.locator('.prov', has=g.get_by_role('heading', name=n, exact=True)).locator('.chip').inner_text()
        c = run(); ok('good phone', c('Screen') == 'Potentially reusable' and c('Battery') == 'Requires professional testing' and c('Motherboard') == 'Requires professional testing')
        ok('no claim of working', 'is working' not in g.inner_text('#rp'))
        c = run(battery='bad'); ok('battery hold', c('Battery') == 'Safety hold' and c('Screen') == 'Requires professional testing')
        c = run(screen='bad'); ok('cracked screen', c('Screen') == 'Likely damaged'); ok('results fit phone width', g.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        c = run(power='bad'); ok('dead phone untested', c('Front camera') == 'Requires professional testing')
        g.fill('[data-rp=model]', 'Galaxy S2'); g.press('[data-rp=model]', 'Tab'); ok('no guessing', 'No exact match' in g.inner_text('#rp'))
        g.select_option('[data-rp=category]', 'tablet'); ok('unresearched category', 'not yet researched' in g.inner_text('#rp'))
        ok('no overflow', g.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        g.click('[data-go=directory]'); g.wait_for_selector('.prov'); ok('directory still works', g.locator('.prov').count() == 5)
        c = run(); g.select_option('[data-rp="p.SAM-S24-SCREEN"]', 'damaged') if g.locator('[data-rp="p.SAM-S24-SCREEN"]').count() else None
        ok('own view lowers result', c('Screen') == 'Likely damaged')
        g.fill('[data-rp="c.price"]', '1000'); g.press('[data-rp="c.price"]', 'Tab'); g.fill('[data-rp="c.test"]', '150'); g.press('[data-rp="c.test"]', 'Tab'); ok('net value', '₹850' in g.inner_text('#rp'))
        c = run(battery='bad'); ok('unsafe blocks resale', 'Blocked: unsafe battery' in g.inner_text('#rp') and 'none offered' in g.input_value('#rp textarea'))
        g.click('[data-go=datasafe]'); g.wait_for_timeout(300); g.wait_for_selector('[data-ds=cat]'); ok('34 categories', g.locator('[data-ds=cat] option').count() == 35)
        def ds(brand, cond, access='yes', cat='smartphone'):
            g.goto('about:blank'); g.goto('http://localhost:8855/#home'); g.goto('http://localhost:8855/#datasafe'); g.wait_for_selector('[data-ds=cat]')
            g.select_option('[data-ds=cat]', cat); g.select_option('[data-ds=brand]', brand)
            for c in cond: g.check('[data-dsc=%s]' % c, force=True)
            g.select_option('[data-ds=ok]', access); return g.inner_text('#ds')
        for brand in ['Samsung', 'Apple', 'Google']: t = ds(brand, ['working']); ok(brand + ' self erase with guide', 'route A' in t and 'No guide for this' not in t)
        ok('dead phone', 'route C' in ds('Samsung', ['dead'], 'no'))
        ok('swollen hold', 'Safety hold' in ds('Samsung', ['working', 'swollen']))
        ok('locked', 'route B' in ds('Apple', ['locked'], 'no'))
        ok('dead laptop', 'route D' in ds('Dell', ['dead'], 'no', 'laptop'))
        ok('no false verification', 'not proof of erasure' in ds('Samsung', ['working']))
        ok('datasafe fits width', g.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        c = run(screen='bad'); ok('INR prices and price warning', '₹' in g.inner_text('#rp') and 'not resale values' in g.inner_text('#rp'))
        ids = [m['id'] for m in json.load(open('data/master_devices.json'))]; ok('unique device ids', len(ids) == len(set(ids)))
        ok('no page errors', not err); b.close()
finally:
    srv.kill()
print(sum(res), 'passed,', len(res) - sum(res), 'failed'); sys.exit(0 if all(res) else 1)
