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
            for q in ['power','screen','battery','health','water','port','camera','speaker','board','cover']: g.select_option('[data-rp="a.%s"]' % q, over.get(q, 'ok'))
            g.click('[data-rpact=assess]'); return lambda n: g.locator('.prov', has=g.get_by_role('heading', name=n, exact=True)).locator('.chip').inner_text()
        c = run(); ok('good phone', c('Screen') == 'Potentially reusable — not physically tested.' and c('Battery') == 'Requires professional testing.' and c('Motherboard') == 'Requires professional testing.')
        ok('no claim of working', 'is working' not in g.inner_text('#rp'))
        c = run(battery='bad'); ok('battery hold', c('Battery') == 'Safety hold' and c('Screen') == 'Requires professional testing.')
        c = run(screen='bad'); ok('cracked screen', c('Screen') == 'Likely damaged — based on reported condition.'); ok('results fit phone width', g.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        c = run(power='bad'); ok('dead phone untested', c('Front camera') == 'Requires professional testing.')
        g.fill('[data-rp=model]', 'Galaxy S2'); g.press('[data-rp=model]', 'Tab'); ok('no guessing', 'No exact match' in g.inner_text('#rp'))
        g.select_option('[data-rp=category]', 'monitor'); ok('unresearched category', 'Research in progress' in g.inner_text('#rp'))
        ok('no overflow', g.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        g.click('[data-rpact=find] >> nth=0'); g.wait_for_selector('#dir-results h2'); ok('directory opens on repair', g.get_attribute('[data-dtab][aria-pressed=true]', 'data-dtab') == 'repair')
        c = run(); g.select_option('[data-rp="p.SAM-S24-SCREEN"]', 'damaged') if g.locator('[data-rp="p.SAM-S24-SCREEN"]').count() else None
        ok('own view lowers result', c('Screen') == 'Likely damaged — based on reported condition.')
        g.fill('[data-rp="c.resale"]', '1000'); g.press('[data-rp="c.resale"]', 'Tab'); g.fill('[data-rp="c.extra"]', '100'); g.press('[data-rp="c.extra"]', 'Tab'); ok('net value from own quote', 'About ₹900' in g.inner_text('#rp-compare'))
        c = run(battery='bad'); ok('unsafe blocks resale', 'Blocked: unsafe battery' in g.inner_text('#rp') and 'none offered' in g.input_value('#rp textarea[aria-label="Enquiry text"]'))
        c = run(screen='bad'); ok('INR prices and price warning', '₹' in g.inner_text('#rp') and 'not completed sales' in g.inner_text('#rp'))
        ids = [m['id'] for m in json.load(open('data/master_devices.json'))]; ok('unique device ids', len(ids) == len(set(ids)))
        ok('no page errors', not err); b.close()
finally:
    srv.kill()
print(sum(res), 'passed,', len(res) - sum(res), 'failed'); sys.exit(0 if all(res) else 1)
