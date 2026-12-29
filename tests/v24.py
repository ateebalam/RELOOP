"""ReLoop 2.4: device database, ReParts, price comparison, DataSafe, videos, missing model, handover record, layouts.
Run from the project folder: python3 tests/v24.py (needs Playwright)."""
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright

res = []


def ok(n, c):
    res.append(bool(c))
    if not c:
        print('FAIL', n)


cats = json.load(open('data/intel/categories.json'))
matrix = {m['scenario_id']: m for m in json.load(open('data/v24/datasafe_condition_matrix.json'))}
devices = json.load(open('data/v24/devices.json'))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8866'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
U = 'http://localhost:8866/index.html'
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 360, 'height': 740}, accept_downloads=True)
        g = ctx.new_page()
        errors, broken = [], []
        g.on('pageerror', lambda e: errors.append(str(e)))
        g.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
        g.on('response', lambda r: broken.append(r.url) if 'localhost' in r.url and r.status >= 400 and 'favicon' not in r.url else None)
        g.on('dialog', lambda d: d.accept())
        g.route('**/*', lambda r: r.continue_() if 'localhost' in r.request.url else r.abort())

        def open_(v):
            g.goto('about:blank')
            g.goto(U + '#' + v)

        def fits(name):
            ok(name + ' fits width', g.evaluate('document.documentElement.scrollWidth <= innerWidth'))

        def text(sel):
            return g.inner_text(sel)

        # ---- layouts and navigation at three widths
        for width, height in [(360, 740), (768, 1000), (1024, 800), (1280, 850)]:
            g.set_viewport_size({'width': width, 'height': height})
            for v in ['home', 'device', 'reparts', 'datasafe', 'directory', 'missing', 'learn', 'about']:
                open_(v)
                g.wait_for_timeout(150)
                fits('%s %d' % (v, width))
        g.set_viewport_size({'width': 360, 'height': 740})
        for v in ['home', 'reparts', 'datasafe', 'directory', 'learn', 'about']:
            open_('home')
            g.click('[data-menu]')
            g.click('#mainnav [data-go=%s]' % v)
            g.wait_for_timeout(200)
            ok('menu route ' + v, g.evaluate('location.hash') == '#' + v)
            ok('menu closes ' + v, not g.locator('#mainnav').is_visible())
        open_('home')
        g.click('[data-menu]')
        g.keyboard.press('Escape')
        ok('escape closes menu', not g.locator('#mainnav').is_visible())

        # ---- text that does not belong in the product
        banned = ['student', 'Jamia', 'prototype', 'demonstration', 'demo data', 'Sample preview', 'plans to earn', 'Commission', 'subscriptions', 'Design Thinking', 'not available yet']
        for v in ['home', 'learn', 'about', 'reparts', 'datasafe', 'directory', 'missing', 'device']:
            open_(v)
            g.wait_for_timeout(250)
            body = text('body').lower()
            for word in banned:
                ok('no "%s" on %s' % (word, v), word.lower() not in body)

        # ---- home
        open_('home')
        ok('six device tiles', g.locator('[data-device]').count() == 6)
        g.click('[data-device=laptop]')
        g.wait_for_selector('input[name=brand]')
        ok('tile starts assessment', g.evaluate('window.__reloop.state().a.device') == 'laptop' and g.evaluate('location.hash') == '#brand')

        # ---- assessment shares the device database
        g.check('input[value=Dell]', force=True)
        g.click('#next')
        g.wait_for_selector('#models option', state='attached')
        ok('research model suggested', 'Latitude 5420' in g.eval_on_selector_all('#models option', 'o => o.map(x => x.value)'))
        base = dict(device='phone', cond='partly', age='2to4', fault='screen', battery='ok', data='backed', priority='planet', fixable='yes', want='open', brand='Apple', model='iPhone 15')
        open_('home')
        g.evaluate('a => localStorage.setItem("reloop-demo", JSON.stringify({a: a}))', base)
        open_('home')
        g.click('[data-action=view]')
        g.wait_for_selector('[data-action=parts]')
        g.click('[data-action=parts]')
        g.wait_for_selector('#rp-device')
        ok('assessment opens same model in ReParts', 'Apple iPhone 15' in text('#rp-device'))

        # ---- ReParts: every category
        open_('reparts')
        g.wait_for_selector('[data-rp=category]')
        ok('all categories offered', g.locator('[data-rp=category] option[value]:not([value=""])').count() == len(cats))

        def answer_all(**over):
            for el in g.locator('#rp [data-rp^="a."]').all():
                el.select_option(over.get(el.get_attribute('data-rp')[2:], 'ok'))

        def assess(**over):
            answer_all(**over)
            g.click('[data-rpact=assess]')
            g.wait_for_selector('#rp .reveal .provgrid')

        for c in cats:
            open_('reparts')
            g.wait_for_selector('[data-rp=category]')
            g.select_option('[data-rp=category]', c['id'])
            researched = any(d['category'] == c['id'] for d in devices)
            ok(c['id'] + ' research state', ('Research in progress' in text('#rp')) != researched)
            g.click('[data-rpact=general]')
            if c['id'] == 'other':
                answer_all()
                g.click('[data-rpact=assess]')
                g.wait_for_function('document.querySelector("#rp").innerText.includes("No component list yet")')
            else:
                assess()
                ok(c['id'] + ' assessment', g.locator('#rp .part').count() > 0)
            fits('reparts ' + c['id'])

        def find(category, brand, model):
            open_('reparts')
            g.wait_for_selector('[data-rp=category]')
            g.select_option('[data-rp=category]', category)
            g.select_option('[data-rp=brand]', brand)
            g.fill('[data-rp=model]', model)
            g.click('[data-rpact=search]')
            g.wait_for_selector('#rp-body .card')
            g.wait_for_function('!document.querySelector("#rp-body .busy")')

        # exact matching for each researched category
        for category, brand, model in [('smartphone', 'Samsung', 'Galaxy S23'), ('feature-phone', 'Nokia', 'Nokia 105 4G'), ('laptop', 'Dell', 'Latitude 5420'), ('tablet', 'Apple', 'iPad (9th generation, 10.2 inch)'), ('e-reader', 'Amazon', 'Kindle Paperwhite (10th generation)')]:
            find(category, brand, model)
            ok('exact match ' + category, g.locator('#rp-device').count() == 1)
            assess()
            ok('comparison ' + category, g.locator('#rp-compare .cmp').count() == 5)
            fits('reparts result ' + category)
        find('smartphone', 'Motorola', 'XT2427-3')
        ok('model number match', 'Moto g85 5G' in text('#rp-device'))
        find('smartphone', 'Samsung', 'Galaxy S2')
        ok('no guessing from a partial name', g.locator('#rp-device').count() == 0 and 'No exact match' in text('#rp'))
        find('smartphone', 'Samsung', 'Galaxy S25')
        ok('model without record', 'research in progress' in text('#rp').lower() and 'Confirmed compatible' in text('#rp-compat'))
        open_('reparts')
        g.wait_for_selector('[data-rp=category]')
        g.select_option('[data-rp=category]', 'laptop')
        g.select_option('[data-rp=brand]', 'Dell')
        g.click('[data-rpact=general]')
        for media, label in [('hdd', 'Hard disk (HDD)'), ('sata', 'SATA SSD'), ('nvme', 'NVMe SSD')]:
            g.select_option('[data-rp=media]', media)
            assess()
            ok('laptop drive ' + media, 'Internal drive: ' + label in text('#rp'))

        # ---- cards, compatibility and money
        find('smartphone', 'Apple', 'iPhone 15')
        assess(screen='bad')
        card = text('#rp .part >> nth=0')
        for k in ['Function', 'Reported', 'Confidence', 'Compatibility', 'Part number', 'Price', 'Research status', 'Source']:
            ok('card field ' + k, k in card)
        ok('screen card present', g.locator('#rp .part h3', has_text='display').count() >= 1)
        ok('compatibility shown', 'Compatibility unknown' in text('#rp-compat') and 'Confirmed compatible' in text('#rp-compat'))
        t = text('#rp-compare')
        for k in ['Repair and resell', 'Sell as-is', 'Reuse', 'Recover components', 'Recycle', 'Net recovery = estimated selling or recovery value − relevant costs.']:
            ok('comparison shows ' + k, k in t)
        ok('missing price state', 'Price not available — request a quotation.' in t)
        ok('disputed figure not counted', '₹50,622' not in g.locator('#rp-compare .cmp >> nth=0').locator('.facts').inner_text())
        g.locator('#rp-compare .cmp >> nth=0').locator('summary', has_text='Repair prices').click()
        detail = g.locator('#rp-compare .cmp >> nth=0').inner_text()
        for k in ['India, INR', 'confidence', 'published service price', '18% GST added', 'Dec 2026', 'Source']:
            ok('price record shows ' + k, k in detail)
        screen = g.locator('#rp .part', has=g.locator('h3', has_text='display')).first
        screen.locator('summary', has_text='Repair service prices').click()
        ok('unreliable figure listed but marked', 'Not counted in the range' in screen.inner_text())
        assess()
        ok('working phone has recorded resale', 'Recorded ₹' in g.locator('#rp-compare .cmp >> nth=1').inner_text())
        find('laptop', 'Dell', 'Latitude 5420')
        assess()
        sell = g.locator('#rp-compare .cmp >> nth=1')
        ok('shop asking price is not treated as sale value', 'Price not available' in sell.inner_text() and 'not what you would be paid' in sell.inner_text())
        find('smartphone', 'Samsung', 'Galaxy S23')
        assess(screen='bad')
        ok('cracked resale recorded', 'Recorded ₹9,500 to ₹11,600' in g.locator('#rp-compare .cmp >> nth=1').inner_text())
        g.fill('[data-rp="c.repair"]', '5000')
        g.press('[data-rp="c.repair"]', 'Tab')
        ok('own repair quote used', 'Your quotation: ₹5,000' in g.locator('#rp-compare .cmp >> nth=0').inner_text())
        assess(battery='bad')
        ok('unsafe battery blocks sale', 'Blocked: unsafe battery' in text('#rp-compare') and 'Safety hold' in text('#rp'))

        # ---- missing model
        find('smartphone', 'Samsung', 'Galaxy S99')
        g.click('#rp-body [data-rpact=missing]')
        g.wait_for_selector('[data-miss=model]')
        ok('request prefilled', g.input_value('[data-miss=model]') == 'Galaxy S99' and g.input_value('[data-miss=brand]') == 'Samsung')
        g.fill('[data-miss=detail]', '356938035643809')
        g.click('[data-missact=prepare]')
        ok('long number refused', 'IMEI' in text('#miss [role=alert]') and g.locator('#miss-done').count() == 0)
        g.fill('[data-miss=detail]', '')
        g.click('[data-missact=prepare]')
        g.wait_for_selector('#miss-done')
        ok('not claimed as sent', 'Nothing has been sent yet' in text('#miss-done'))
        href = g.get_attribute('#miss-done a', 'href')
        ok('issue link', href.startswith('https://github.com/ateebalam/RELOOP/issues/new?title=Missing%20model') and 'Galaxy%20S99' in href)
        with g.expect_download() as d:
            g.click('[data-missact=download]')
        ok('request download', d.value.suggested_filename == 'reloop-missing-device.txt')

        # ---- DataSafe
        for c in cats:
            open_('datasafe')
            g.wait_for_selector('[data-ds=cat]')
            g.select_option('[data-ds=cat]', c['id'])
            ok('datasafe ' + c['id'], g.locator('[data-dsact=find]').count() == (1 if c['dataBearing'] else 0))
            if not c['dataBearing']:
                ok('short workflow ' + c['id'], 'Reuse or recycle' in text('#ds-short'))

        full = dict(power='yes', unlock='yes', settings='yes', computer='yes', backup='yes')

        def ds(cat, brand, cond, ask, media=None, model='', sub=None):
            open_('datasafe')
            g.wait_for_selector('[data-ds=cat]')
            g.select_option('[data-ds=cat]', cat)
            if sub:
                g.select_option('[data-ds=sub]', sub)
            g.select_option('[data-ds=brand]', brand)
            if model:
                g.fill('[data-ds=model]', model)
            if media:
                g.select_option('[data-ds=media]', media)
            for c in cond:
                g.locator('input[data-dsc=%s]' % c).press(' ')
            for k, v in ask.items():
                g.select_option('[data-dsa=%s]' % k, v)
            g.click('[data-dsact=find]')
            g.wait_for_selector('#ds-result')
            fits('datasafe %s %s' % (cat, '-'.join(cond)))
            return text('#ds-result .method h2'), text('#ds-result')

        h, t = ds('smartphone', 'Samsung', ['working'], full)
        ok('Samsung phone', h == 'Factory reset on the device' and matrix['SCN-A']['safest_recommended_route'] in t and 'General management' in t)
        for s in ['Recommended method', 'Why:', 'Instructions', 'documentation', 'Video tutorials', 'Safety warnings', 'Verification', 'Professional assistance', 'Research status', 'not proof']:
            ok('result section ' + s, s.lower() in t.lower())
        ok('erase video shown', 'Perform a backup and factory reset' in t)
        ok('other model video hidden', 'S23 Ultra: How to' not in t)
        h, t = ds('smartphone', 'Samsung', ['working'], full, model='Galaxy S23 Ultra')
        ok('video matched to model', 'S23 Ultra: How to' in t and 'Lists your model' in t)
        h, t = ds('smartphone', 'Apple', ['working'], full, sub='iPhone')
        ok('iPhone', 'Erase All Content' in t and 'How to erase your iPhone' in t and 'Samsung Care' not in t)
        h, t = ds('feature-phone', 'Nokia', ['working'], full)
        ok('feature phone', 'Nokia 3310' in t and 'Guide written for one model' in t)
        h, t = ds('laptop', 'Dell', ['working'], full, sub='Windows laptop')
        ok('Windows laptop', 'Dell' in t and 'Windows' in t and 'Surface' not in t and 'No matching guide' not in t)
        h, t = ds('laptop', 'Apple', ['working'], full, sub='MacBook')
        ok('MacBook', 'Mac with Apple silicon' in t)
        h, t = ds('laptop', 'Dell', ['working'], full, sub='Linux laptop')
        ok('Linux has no invented guide', 'No matching guide' in t)
        h, t = ds('ext-hdd', 'Seagate', ['working'], dict(power='yes', computer='yes'))
        ok('external HDD', h == 'Sanitise the drive from a computer' and 'HDD' in t)
        h, t = ds('laptop', 'HP', ['working'], full, media='sata')
        ok('SATA SSD', 'SATA' in t)
        h, t = ds('ext-ssd', 'Other', ['working'], dict(power='yes', computer='yes'), media='nvme')
        ok('NVMe SSD', 'NVMe SSDs' in t and 'degauss' in t)
        h, t = ds('e-reader', 'Amazon', ['working'], full)
        ok('Kindle', 'Kindle e-readers' in t)
        h, t = ds('e-reader', 'Kobo', ['working'], full)
        ok('Kobo no-match', 'No matching guide' in t)
        h, t = ds('smartphone', 'Samsung', ['screen'], {**full, 'settings': 'no'})
        ok('broken screen', h == 'Restore the display, then reset' and 'blind tapping' in t)
        h, t = ds('smartphone', 'Apple', ['locked'], {**full, 'unlock': 'no', 'settings': 'no'})
        ok('locked', h == 'Official account recovery first' and 'unlock services' in t and 'Video tutorials' not in t)
        h, t = ds('smartphone', 'Samsung', ['dead'], dict(power='no'))
        ok('dead', h.startswith('Professional assessment') and matrix['SCN-E']['safest_recommended_route'] in t and 'Factory data reset' not in t)
        h, t = ds('smartphone', 'Samsung', ['dead', 'board'], dict(power='no'))
        ok('damaged board', h.startswith('Professional assessment'))
        h, t = ds('smartphone', 'Google', ['water'], dict(power='unsure'))
        ok('water', h.startswith('Do not charge') and 'Video tutorials' not in t)
        h, t = ds('smartphone', 'Samsung', ['swollen'], full)
        ok('swollen', h == 'Safety hold' and 'Never puncture' in t and 'Video tutorials' not in t and 'Factory data reset' not in t)
        h, t = ds('smartphone', 'Samsung', ['removed'], full)
        ok('removed storage', h == 'Ask a professional before doing anything' and 'Factory data reset' not in t)
        h, t = ds('smartphone', 'Samsung', ['unknown'], full)
        ok('unknown condition', h == 'Ask a professional before doing anything')
        h, t = ds('laptop', 'HP', ['soldered', 'dead'], dict(power='no'))
        ok('soldered and dead', h.startswith('Professional assessment') and 'researched for smartphones' in t)
        h, t = ds('smartphone', 'Samsung', ['managed'], full)
        ok('company managed', h.startswith('Return it'))
        h, t = ds('smartphone', 'Lava', ['working'], full)
        ok('unresearched maker labelled general', 'General operating system guidance' in t)
        h, t = ds('console', 'Nintendo', ['working'], full)
        ok('console no-match', 'No matching guide' in t)
        g.locator('input[data-dsc=swollen]').press(' ')
        ok('old result cleared on edit', g.locator('#ds-result').count() == 0)
        open_('datasafe')
        g.wait_for_selector('[data-ds=cat]')
        g.select_option('[data-ds=cat]', 'smartphone')
        g.click('[data-dsact=find]')
        ok('validation', g.locator('#ds [role=alert] li').count() >= 3 and g.locator('#ds-result').count() == 0)

        # ---- videos
        open_('datasafe')
        g.wait_for_selector('#ds-videos')
        ok('all videos listed', g.locator('#ds-vids .video').count() == 7)

        def filtered(**f):
            g.click('[data-dsact=videoreset]')
            for k, v in f.items():
                g.select_option('[data-vf=%s]' % k, v)
            g.click('[data-dsact=videos]')
            g.wait_for_function('!document.querySelector("#ds-vids .busy")')
            g.wait_for_timeout(100)
            return g.locator('#ds-vids .video').count()

        ok('third party filter', filtered(kind='THIRD_PARTY') == 2)
        ok('procedure filter', filtered(proc='Erase or factory reset') >= 4)
        ok('model family filter', filtered(family='Galaxy S21 Plus') == 1)
        ok('no videos state', filtered(brand='Apple', kind='THIRD_PARTY') == 0 and g.locator('#ds-vids .empty').count() == 1)
        g.click('[data-dsact=videoreset]')
        g.fill('[data-vf=q]', 'iphone')
        g.press('[data-vf=q]', 'Enter')
        g.wait_for_function('document.querySelectorAll("#ds-vids .video").length == 2')
        ok('video search', True)

        # ---- handover record
        g.evaluate('localStorage.setItem("reloop-datasafe-record", JSON.stringify({device: "Samsung", model: "S24", result: "done at shop"}))')
        open_('datasafe')
        g.wait_for_selector('#ds-record')
        ok('old record kept', g.input_value('#rec-device') == 'Samsung S24' and 'done at shop' in g.input_value('#rec-notes'))
        ok('record heading and intro', 'Data Removal Verification & Handover Record' in text('#ds-record') and 'does not itself erase data or certify secure sanitisation' in text('#ds-record'))
        ok('ten explained fields', g.locator('#ds-record .recfield .why-field').count() == 10)
        ok('seven results', g.locator('#rec-result option[value]:not([value=""])').count() == 7)
        g.fill('#rec-provider', 'Test Recycler')
        g.select_option('#rec-result', 'Not verified')
        g.click('[data-recact=save]')
        ok('says what is empty', 'Still empty' in text('#rec-msg'))
        open_('datasafe')
        g.wait_for_selector('#rec-provider')
        ok('record persists', g.input_value('#rec-provider') == 'Test Recycler' and g.input_value('#rec-result') == 'Not verified')
        with g.expect_download() as d:
            g.click('[data-recact=download]')
        ok('record download', 'Test Recycler' in open(d.value.path()).read())
        g.evaluate('window.print = () => { window.__printed = document.body.className }')
        g.click('[data-recact=print]')
        g.emulate_media(media='print')
        ok('print shows only the record', g.evaluate('window.__printed') == 'print-record' and g.locator('#rec-sheet').is_visible() and not g.locator('#app').is_visible())
        g.emulate_media(media='screen')
        g.evaluate('window.dispatchEvent(new Event("afterprint"))')
        g.click('[data-recact=clear]')
        ok('record cleared', g.input_value('#rec-provider') == '' and g.evaluate('localStorage.getItem("reloop-datasafe-record")') is None)

        # ---- directory, accessibility basics, errors, reduced motion
        open_('directory')
        g.wait_for_selector('.prov')
        g.fill('[data-f=pin]', 'abc')
        g.click('#dir-go')
        ok('pin validation', 'digits only' in text('#dir-results'))
        unlabelled = """() => [...document.querySelectorAll('input,select,textarea')].filter(e => !e.labels.length && !e.getAttribute('aria-label')).length"""
        for v in ['reparts', 'datasafe', 'missing']:
            open_(v)
            g.wait_for_timeout(500)
            ok('fields labelled ' + v, g.evaluate(unlabelled) == 0)
        g.emulate_media(reduced_motion='reduce')
        open_('home')
        ok('reduced motion', g.evaluate('getComputedStyle(document.querySelector("main>*")).animationName') == 'none')
        g.emulate_media(reduced_motion='no-preference')
        ok('no console or page errors', not errors)
        ok('no broken local requests', not broken)
        if errors or broken:
            print(errors[:5], broken[:5])
        for name, view, expected in [('datasafe', 'datasafe', 'could not load'), ('reparts', 'reparts', 'could not be loaded')]:
            g.route('**/data/v24/devices.json', lambda r: r.fulfill(status=500, body=''))
            open_(view)
            g.wait_for_timeout(600)
            ok('load failure shown ' + name, expected in text('main'))
            g.unroute('**/data/v24/devices.json')
        g.route('**/datasafe.js', lambda r: r.abort())
        open_('datasafe')
        g.wait_for_timeout(300)
        ok('missing script shows message', 'did not load' in text('main'))
        b.close()
finally:
    srv.kill()
print(sum(res), 'passed,', len(res) - sum(res), 'failed')
sys.exit(0 if all(res) else 1)
