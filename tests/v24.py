"""ReLoop 2.4: categories, ReParts, DataSafe, videos, navigation, mobile. Run from the project folder."""
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright
res = []
def ok(n, c):
    res.append(bool(c))
    if not c: print('FAIL', n)
cats = json.load(open('data/intel/categories.json'))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8866'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = 'http://localhost:8866/index.html'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 360, 'height': 740})
        errors, broken = [], []
        g.on('pageerror', lambda e: errors.append(str(e)))
        g.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
        g.on('response', lambda r: broken.append(r.url) if 'localhost' in r.url and r.status >= 400 and 'favicon' not in r.url else None)
        g.route('**/*', lambda r: r.continue_() if 'localhost' in r.request.url else r.abort())
        def open_(v):
            g.goto('about:blank'); g.goto(U + '#' + v)
        def fits(name): ok(name + ' fits 360px', g.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        def answer_all():
            for el in g.locator('#rp [data-rp^="a."]').all(): el.select_option('ok')
        def assess():
            answer_all(); g.click('[data-rpact=assess]'); g.wait_for_selector('#rp .reveal, #rp-body .empty.reveal')

        # navigation and mobile menu
        for v in ['home', 'learn', 'about', 'directory', 'reparts', 'datasafe']:
            open_('home'); g.click('[data-menu]'); g.click('#mainnav [data-go=%s]' % v); g.wait_for_timeout(250)
            ok('menu route ' + v, g.evaluate('location.hash') == '#' + v); ok('menu closes ' + v, not g.locator('#mainnav').is_visible()); fits(v)
        open_('home'); g.click('[data-menu]'); g.keyboard.press('Escape'); ok('escape closes menu', not g.locator('#mainnav').is_visible())

        # every category, in both tools
        open_('reparts'); g.wait_for_selector('[data-rp=category]')
        ok('all categories offered', g.locator('[data-rp=category] option[value]:not([value=""])').count() == len(cats))
        for c in cats:
            open_('reparts'); g.wait_for_selector('[data-rp=category]'); g.select_option('[data-rp=category]', c['id'])
            if c['id'] == 'smartphone':
                ok('smartphone has brands', g.locator('[data-rp=brand] option').count() > 2); continue
            ok(c['id'] + ' research notice', 'Research in progress' in g.inner_text('#rp'))
            g.click('[data-rpact=general]'); answer_all(); g.click('[data-rpact=assess]'); g.wait_for_selector('#rp .reveal'); ok(c['id'] + ' has result', g.locator('#rp .part, #rp .reveal').count() > 0)
            ok(c['id'] + ' cards labelled general', ('Research in progress' if c['id'] == 'other' else 'Not researched for your model') in g.inner_text('#rp')); fits('reparts ' + c['id'])
        for c in cats:
            open_('datasafe'); g.wait_for_selector('[data-ds=cat]'); g.select_option('[data-ds=cat]', c['id'])
            ok('datasafe ' + c['id'], g.locator('[data-dsact=find]').count() == (1 if c['dataBearing'] else 0))

        # laptop brand, model, storage
        open_('reparts'); g.wait_for_selector('[data-rp=category]'); g.select_option('[data-rp=category]', 'laptop'); g.select_option('[data-rp=brand]', 'Dell')
        ok('laptop models suggested', g.locator('#rp-models option').count() > 0)
        g.fill('[data-rp=model]', 'Inspiron 15')
        g.click('[data-rpact=general]')
        for media, label in [('hdd', 'Hard disk (HDD)'), ('sata', 'SATA SSD'), ('nvme', 'NVMe SSD')]:
            g.select_option('[data-rp=media]', media); assess(); ok('laptop ' + media, 'Internal drive: ' + label in g.inner_text('#rp'))
        g.select_option('[data-rp=category]', 'desktop'); g.locator('[data-rpd=nvme]').press(' '); g.locator('[data-rpd=hdd]').press(' '); g.click('[data-rpact=general]'); answer_all(); g.click('[data-rpact=assess]'); g.wait_for_selector('#rp .reveal'); ok(c['id'] + ' has result', g.locator('#rp .part, #rp .reveal').count() > 0)
        ok('desktop drives separate', g.locator('#rp h3', has_text='Internal drive').count() == 2)

        # missing model, assessment, unsafe battery
        open_('reparts'); g.wait_for_selector('[data-rp=category]'); g.select_option('[data-rp=brand]', 'Samsung'); g.fill('[data-rp=model]', 'Galaxy S99'); g.click('[data-rpact=search]')
        g.wait_for_selector('#rp-body .notice'); ok('missing model, one click', 'No exact match' in g.inner_text('#rp'))
        g.fill('[data-rp=model]', 'Galaxy S24'); g.click('[data-rpact=search]'); g.wait_for_selector('[data-rp="a.power"]')
        ok('assess disabled until answered', g.locator('[data-rpact=assess]').is_disabled()); assess()
        t = g.inner_text('#rp .part >> nth=0')
        for k in ['Function', 'Reported', 'Confidence', 'Compatibility', 'Part number', 'Source']: ok('card field ' + k, k in t)
        g.select_option('[data-rp="a.battery"]', 'bad'); g.click('[data-rpact=assess]'); ok('safety hold', 'Safety hold' in g.inner_text('#rp') and 'Blocked: unsafe battery' in g.inner_text('#rp'))
        g.click('[data-rpact=find] >> nth=0'); g.wait_for_selector('#dir-results .prov'); ok('find repairer opens directory', g.get_attribute('[data-dtab][aria-pressed=true]', 'data-dtab') == 'repair' or g.locator('#dir-results h2').count() > 0)

        # DataSafe scenarios
        def ds(cat, brand, cond, ask, media=None, model=''):
            open_('datasafe'); g.wait_for_selector('[data-ds=cat]'); g.select_option('[data-ds=cat]', cat); g.select_option('[data-ds=brand]', brand)
            if model: g.fill('[data-ds=model]', model)
            if media: g.select_option('[data-ds=media]', media)
            for c in cond: g.locator('input[data-dsc=%s]' % c).press(' ')
            for k, v in ask.items(): g.select_option('[data-dsa=%s]' % k, v)
            g.click('[data-dsact=find]'); g.wait_for_selector('#ds-result'); fits('datasafe %s %s' % (cat, '-'.join(cond)))
            return g.inner_text("#ds-result .method h2"), g.inner_text("#ds-result")
        full = dict(power='yes', unlock='yes', settings='yes', computer='yes', backup='yes')
        h, t = ds('smartphone', 'Samsung', ['working'], full); ok('working phone', h == 'Self-service erase' and 'No matching guide' not in t)
        for s in ['Step-by-step', 'Official documentation', 'Video tutorials', 'Important warnings', 'Check that it worked', 'Professional help', 'not proof']: ok('result section ' + s, s in t)
        ok('no repair videos in erase results', 'Battery Replacement' not in t)
        ok('results not verified as exact', 'General manufacturer guidance' in t)
        h, t = ds('smartphone', 'Samsung', ['screen', 'touch'], {**full, 'settings': 'no'}); ok('broken screen', h == 'Computer-assisted restore')
        h, t = ds('smartphone', 'Apple', ['locked'], {**full, 'unlock': 'no', 'settings': 'no'}); ok('locked', h == 'Manufacturer-assisted reset')
        h, t = ds('smartphone', 'Samsung', ['dead'], dict(power='no')); ok('dead', h == 'Professional data recovery or sanitisation')
        h, t = ds('smartphone', 'Samsung', ['dead', 'board'], dict(power='no', backup='yes')); ok('destroy', h == 'Controlled physical destruction')
        h, t = ds('smartphone', 'Google', ['water'], dict(power='unsure')); ok('water', h.startswith('Professional') and 'Do not charge or power' in t)
        h, t = ds('smartphone', 'Samsung', ['swollen'], full); ok('swollen', h == 'Safety hold' and 'Video tutorials' not in t)
        h, t = ds('laptop', 'Dell', ['working'], full); ok('windows laptop', h == 'Self-service erase' and 'Surface' not in t and 'Dell' in t)
        h, t = ds('laptop', 'HP', ['working'], full, 'hdd'); ok('hdd keeps windows and drive guides', 'Windows 10 and Windows 11' in t and 'Seagate' in t)
        h, t = ds('laptop', 'HP', ['working'], full, 'nvme'); ok('nvme guide', 'NVMe SSDs' in t and 'Seagate' not in t)
        h, t = ds('ext-hdd', 'Seagate', ['working'], dict(power='yes', computer='yes'), 'hdd'); ok('external hdd', h == 'Computer-assisted restore' and 'No matching guide' not in t)
        h, t = ds('ext-ssd', 'Other', ['working'], dict(power='yes', computer='yes'), 'sata'); ok('no-match state', 'No matching guide' in t)
        h, t = ds('smartphone', 'OnePlus', ['working'], full, model='12'); ok('exact guide hidden for other model', 'OnePlus 8 (older' not in t)
        h, t = ds('smartphone', 'OnePlus', ['working'], full, model='OnePlus 8'); ok('exact guide shown', 'OnePlus 8 (older' in t)
        g.locator('input[data-dsc=swollen]').press(' '); ok('old result cleared on edit', g.locator('#ds-result').count() == 0)
        open_('datasafe'); g.wait_for_selector('[data-dsact=find]', state='attached') if False else g.wait_for_selector('[data-ds=cat]'); g.select_option('[data-ds=cat]', 'smartphone'); g.click('[data-dsact=find]')
        ok('validation', g.locator('#ds [role=alert] li').count() >= 3 and g.locator('#ds-result').count() == 0)

        # videos
        open_('datasafe'); g.wait_for_selector('#ds-videos'); total = g.locator('#ds-vids .video').count(); ok('all videos listed', total == 7)
        g.select_option('[data-vf=kind]', 'THIRD_PARTY'); g.click('[data-dsact=videos]'); g.wait_for_function('document.querySelectorAll("#ds-vids .video").length == 2')
        g.select_option('[data-vf=brand]', 'Apple'); g.click('[data-dsact=videos]'); g.wait_for_selector('#ds-vids .empty'); ok('video no results', True)
        g.click('[data-dsact=videoreset]'); ok('video reset', g.locator('#ds-vids .video').count() == 7)
        g.fill('[data-vf=q]', 'iphone'); g.press('[data-vf=q]', 'Enter'); g.wait_for_function('document.querySelectorAll("#ds-vids .video").length == 2'); fits('videos')

        # handover record persists
        g.fill('[data-rec=provider]', 'Test Co'); g.click('[data-dsact=save]'); open_('datasafe'); g.wait_for_selector('[data-rec=provider]'); ok('record kept', g.input_value('[data-rec=provider]') == 'Test Co')

        # directory validation
        open_('directory'); g.wait_for_selector('.prov'); g.fill('[data-f=pin]', 'abc'); g.click('#dir-go'); ok('pin validation', 'digits only' in g.inner_text('#dir-results'))
        g.fill('[data-f=pin]', ''); g.fill('[data-f=name]', 'zzzz'); g.click('#dir-go'); g.wait_for_selector('text=No matching results'); ok('directory no results', True)

        # reduced motion and missing script
        g.emulate_media(reduced_motion='reduce'); open_('home'); ok('reduced motion', g.evaluate('getComputedStyle(document.querySelector("main>*")).animationName') == 'none')
        ok('no console or page errors', not errors); ok('no broken local requests', not broken)
        if errors or broken: print(errors[:5], broken[:5])
        g.route('**/datasafe.js', lambda r: r.abort()); open_('datasafe'); g.wait_for_timeout(300); ok('missing script shows message', 'did not load' in g.inner_text('main'))
        b.close()
finally:
    srv.kill()
print(sum(res), 'passed,', len(res) - sum(res), 'failed'); sys.exit(0 if all(res) else 1)
