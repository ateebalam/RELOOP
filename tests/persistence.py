import subprocess, sys, time
from playwright.sync_api import sync_playwright
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8833'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
res = []
def ok(n, c): res.append(bool(c)); print('PASS' if c else 'FAIL', n)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 360, 'height': 740}); u = 'http://localhost:8833/index.html'
        store = lambda: g.evaluate("JSON.parse(localStorage.getItem('reloop-demo'))")
        g.goto(u); g.click('[data-action=restart]'); g.check('input[value=phone]', force=True); g.reload()
        ok('incomplete kept', g.locator('[data-action=resume]').count() == 1)
        done = dict(device='phone', cond='works_well', age='2to4', battery='ok', data='backed', priority='easy', want='sell')
        g.evaluate('a => localStorage.setItem("reloop-demo", JSON.stringify({a, path: "resell", checks: {}}))', done); g.reload()
        g.click('[data-action=view]'); g.locator('.item input').first.check(); g.reload()
        g.click('[data-action=view]'); ok('completed result and tick kept', g.locator('.item input').first.is_checked())
        g.reload(); g.click('[data-action=restart]'); g.check('input[value=laptop]', force=True); g.reload()
        ok('new start keeps previous', store()['done'][0]['a']['device'] == 'phone' and len(store()['done']) == 1)
        g.goto(u + '#directory'); g.wait_for_selector('.prov')
        ok('five cards', g.locator('.prov').count() == 5)
        g.click('[data-dact=more]'); ok('load more', g.locator('.prov').count() == 10)
        g.fill('[data-f=name]', 'eco recycling'); g.click('#dir-go'); g.wait_for_timeout(200); ok('NCR hides Mumbai', g.locator('.prov').count() == 0)
        g.select_option('[data-f=region]', 'all'); g.click('#dir-go'); g.wait_for_timeout(200); ok('all regions shows it', g.locator('.prov').count() == 1)
        g.click('.prov summary'); t = g.inner_text('.prov')
        ok('details open, no raw notes', 'confirm directly' in t and 'not yet checked' not in t and 'Last verified' not in t)
        ok('nothing marked verified', g.locator('.chip', has_text='Verified').count() == 0)
        g.click('.dirguide summary >> nth=0'); ok('resale guidance', 'erase' in g.inner_text('.dirguide'))
        ok('search above map', g.locator('.directory-main').bounding_box()['y'] < g.locator('.directory-map-panel').bounding_box()['y'])
        ok('no overflow', g.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        b.close()
finally:
    srv.kill()
print(sum(res), 'passed,', len(res) - sum(res), 'failed'); sys.exit(0 if all(res) else 1)
