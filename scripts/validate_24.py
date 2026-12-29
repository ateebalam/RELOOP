"""Checks data/research_2_4/ (supplied research) and data/v24/ (built from it). Changes nothing.
Run from the project folder: python3 scripts/validate_24.py   (exit code 1 means errors)."""
import collections, json, re, sys

errors, warnings = [], []
STATUS = {'VERIFIED_OFFICIAL', 'VERIFIED_MULTIPLE_SOURCES', 'PARTIALLY_VERIFIED', 'THIRD_PARTY_ONLY', 'PENDING_VERIFICATION', 'NOT_FOUND', 'OUTDATED'}
CONFIG = {'device_master': 'device_id', 'component_prices': 'price_id', 'component_resale_prices': 'value_id', 'device_resale_prices': 'valuation_id',
          'repair_prices': 'repair_price_id', 'device_components': 'component_id', 'component_compatibility': 'compatibility_id',
          'datasafe_condition_matrix': 'scenario_id', 'datasafe_device_guides': 'guide_id', 'datasafe_video_tutorials': 'video_id', 'sources_registry': 'source_id'}


def read(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


data = {n: read('data/research_2_4/%s.json' % n) for n in CONFIG}
sources = {r['source_id'] for r in data['sources_registry']}
device_ids = {r['device_id'] for r in data['device_master']}
today = max(r['date_researched'] for r in data['device_master'])

for name, idkey in CONFIG.items():
    rows = data[name]
    for i, n in collections.Counter(r[idkey] for r in rows).items():
        if n > 1:
            errors.append('%s: duplicate id %s' % (name, i))
    fields = set(rows[0])
    for r in rows:
        where = '%s %s' % (name, r.get(idkey))
        if set(r) != fields:
            errors.append(where + ': schema differs from the first record')
        if 'verification_status' in r and r['verification_status'] not in STATUS:
            errors.append(where + ': unknown verification status ' + str(r['verification_status']))
        url = r.get('source_url', r.get('url'))
        if url is not None and not re.match(r'https://', url):
            (warnings if url.startswith('http://') else errors).append(where + ': source address is not https: ' + url)
        sid = r.get('source_id')
        if name != 'sources_registry' and sid and sid not in sources:
            errors.append(where + ': source %s is not in the registry' % sid)
        for k in ('date_observed', 'date_researched'):
            if r.get(k) and r[k] not in ('NOT_RECORDED', 'NOT_FOUND') and name != 'sources_registry':
                if not re.match(r'\d{4}-\d\d-\d\d$', r[k]) or r[k] > today:
                    errors.append(where + ': bad %s %s' % (k, r[k]))

for i, n in collections.Counter((r['brand'].lower(), r['model_name'].lower()) for r in data['device_master']).items():
    if n > 1:
        errors.append('device_master: duplicate device %s %s' % i)

for name, lo, mid, hi in [('device_resale_prices', 'resale_price_min_inr', 'typical_resale_price_inr', 'resale_price_max_inr'),
                          ('component_resale_prices', 'price_min_inr', 'typical_value_inr', 'price_max_inr'),
                          ('repair_prices', 'price_min_inr', 'typical_price_inr', 'price_max_inr')]:
    for r in data[name]:
        if not 0 < float(r[lo]) <= float(r[mid]) <= float(r[hi]):
            errors.append('%s %s: price range out of order' % (name, r[CONFIG[name]]))
        if r['device_id'] not in device_ids and r['device_id'] != 'NOT_DEVICE_SPECIFIC':
            errors.append('%s %s: unknown device %s' % (name, r[CONFIG[name]], r['device_id']))
for name in ('component_prices', 'device_components'):
    for r in data[name]:
        if r['device_id'] not in device_ids and r['device_id'] != 'NOT_LINKED':
            errors.append('%s %s: unknown device %s' % (name, r[CONFIG[name]], r['device_id']))
        if r['device_id'] == 'NOT_LINKED':
            warnings.append('%s %s: %s has no device record' % (name, r[CONFIG[name]], r['device_model']))

# built data
built = read('data/v24/devices.json')
ids = [i for d in built for i in [d['id']] + d['aliases']]
cats = {c['id'] for c in read('data/intel/categories.json')}
if len(ids) != len(set(ids)):
    errors.append('v24/devices: a device ID is used twice')
for d in built:
    if d['category'] not in cats:
        errors.append('v24/devices %s: unknown category %s' % (d['id'], d['category']))
    if d['verificationStatus'] not in STATUS:
        errors.append('v24/devices %s: no verification status' % d['id'])
missing = device_ids - set(ids)
if missing:
    errors.append('v24/devices: research devices left out: %s' % sorted(missing))
allowed = {'CONFIRMED_COMPATIBLE', 'LIKELY_COMPATIBLE_UNVERIFIED', 'INCOMPATIBLE', 'COMPATIBILITY_UNKNOWN'}
for r in read('data/v24/component_compatibility.json'):
    if r['compatibility_status'] not in allowed:
        errors.append('compatibility %s: unknown status' % r['compatibility_id'])
    if any(i not in ids for i in r['device_ids']):
        errors.append('compatibility %s: unknown device' % r['compatibility_id'])
    if not r['device_ids']:
        warnings.append('compatibility %s: %s has no device record' % (r['compatibility_id'], r['device_name']))
for r in read('data/v24/datasafe_condition_matrix.json'):
    if not r['sources']:
        errors.append('matrix %s: no resolvable source' % r['scenario_id'])

# the copies the app reads must not drift from the supplied research
for name in ('component_prices', 'component_resale_prices', 'device_resale_prices', 'repair_prices', 'device_components', 'datasafe_device_guides', 'datasafe_video_tutorials'):
    if read('data/v24/%s.json' % name) != data[name]:
        errors.append('data/v24/%s.json differs from the research: run scripts/import_24.py' % name)

print('devices %d | errors %d | warnings %d' % (len(built), len(errors), len(warnings)))
for e in errors:
    print('ERROR', e)
kinds = collections.Counter(re.sub(r'^.*?: ', '', w).split(':')[0] if 'https' in w else 'record names a model with no device record' for w in warnings)
for k, n in kinds.items():
    print('warning (%d): %s' % (n, k))
sys.exit(1 if errors else 0)
