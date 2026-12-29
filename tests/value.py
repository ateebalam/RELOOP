import subprocess, sys, time
from playwright.sync_api import sync_playwright
res = []
def ok(n, c): res.append(bool(c)); print('PASS' if c else 'FAIL', n)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8899'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 360, 'height': 740}); err = []; g.on('pageerror', lambda e: err.append(str(e)))
        g.goto('http://localhost:8899/#reparts'); g.wait_for_selector('[data-val=model]')
        g.select_option('[data-val=model]', 'iPhone 13'); g.fill('[data-val=quote]', '20000'); g.press('[data-val=quote]', 'Tab'); g.fill('[data-val=cost]', '5000'); g.press('[data-val=cost]', 'Tab')
        ok('net calculation', '₹15,000' in g.inner_text('#value'))
        ok('not an offer', 'not offers' in g.inner_text('#value'))
        ok('filler removed', 'plans to earn' not in g.inner_text('body') and 'Jamia' not in g.inner_text('body'))
        ok('fits phone', g.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        ok('no page errors', not err); b.close()
finally:
    srv.kill()
print(sum(res), 'passed,', len(res) - sum(res), 'failed'); sys.exit(0 if all(res) else 1)
