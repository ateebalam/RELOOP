"""One device ID across the app, directory and ReParts lists. Run from the project folder."""
import json, re
L = lambda p: json.load(open(p))
slug = lambda s: re.sub('[^a-z0-9]+', '-', s.lower()).strip('-')
app = L('data/devices.json')
have = {slug(m['manufacturer'] + ' ' + m['model']) for m in app['models']}
for d in L('data/reparts/devices.json'):
    if slug(d['brand'] + ' ' + d['model']) not in have:
        app['models'].append(dict(manufacturer=d['brand'], model=d['model'], category='phone', identifier='', supportUrl='', eraseUrl='', instructions='', sourceUrl=d['sourceUrl'] or '', lastVerified='', infoStatus='Model information not verified'))
    if d['brand'] not in app['brands']['phone']: app['brands']['phone'].append(d['brand'])
json.dump(app, open('data/devices.json', 'w'), indent=1)
master = {}
for source, rows, b in [('app', app['models'], 'manufacturer'), ('directory', L('data/db/devices.json'), 'manufacturer'), ('reparts', L('data/reparts/devices.json'), 'brand')]:
    for r in rows:
        key = 'dev-' + slug(r[b] + ' ' + r['model'])
        m = master.setdefault(key, dict(id=key, brand=r[b], model=r['model'], category=r.get('category') or 'phone', repartsId=None, sources=[]))
        if source not in m['sources']: m['sources'].append(source)
        if source == 'reparts': m['repartsId'] = r['id']
json.dump(list(master.values()), open('data/master_devices.json', 'w'), indent=1)
print(len(master), 'devices,', sum(bool(m['repartsId']) for m in master.values()), 'with components')
