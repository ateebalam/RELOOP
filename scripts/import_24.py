"""Merge 2.4 research into data/intel. Older records are kept; new ones win on the same ID."""
import json
def L(p):
    d = json.load(open(p)); return d if isinstance(d, list) else next(v for v in d.values() if isinstance(v, list))
R = lambda n: L('data/research_2_4/%s.json' % n)
for out, src, key in [('guides', 'datasafe_device_guides', 'guide_id'), ('videos', 'datasafe_video_tutorials', 'video_id'), ('providers', 'datasafe_providers', 'provider_id'), ('prices', 'component_prices', 'price_id'), ('tutorials', 'repair_tutorials', 'tutorial_id'), ('tests', 'component_testing_methods', 'test_id')]:
    merged = {r[key]: r for r in L('data/intel/%s.json' % out)}; merged.update({r[key]: r for r in R(src)})
    json.dump(list(merged.values()), open('data/intel/%s.json' % out, 'w'), indent=1)
for out, src in [('resale', 'device_resale_prices'), ('repair_prices', 'repair_prices'), ('part_resale', 'component_resale_prices'), ('matrix', 'datasafe_condition_matrix'), ('compatibility', 'component_compatibility'), ('devices', 'device_master')]:
    json.dump(R(src), open('data/intel/%s.json' % out, 'w'), indent=1)
app = json.load(open('data/devices.json')); kind = {'smartphone': 'phone', 'laptop': 'laptop', 'tablet': 'tablet', 'smartwatch': 'watch'}
have = {(m['manufacturer'] + m['model']).lower() for m in app['models']}
for d in R('device_master'):
    c = kind.get(str(d['category']).lower().rstrip('s'))
    if c and (d['brand'] + d['model_name']).lower() not in have:
        app['models'].append(dict(manufacturer=d['brand'], model=d['model_name'], category=c, identifier='', supportUrl='', eraseUrl='', instructions='', sourceUrl=d.get('source_url') or '', lastVerified='', infoStatus='Model information not verified'))
        if d['brand'] not in app['brands'][c]: app['brands'][c].append(d['brand'])
json.dump(app, open('data/devices.json', 'w'), indent=1)
print('resale', len(R('device_resale_prices')), 'app models', len(app['models']))
