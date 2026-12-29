"""Build data/v24/ from the supplied research in data/research_2_4/ (never edited).
Unifies device IDs and category names across the assessment, ReParts and DataSafe.
Run from the project folder: python3 scripts/import_24.py"""
import json, os, re

SRC, OUT = 'data/research_2_4', 'data/v24'
CATEGORY = {'SMARTPHONE': 'smartphone', 'Smartphones': 'smartphone', 'TABLET': 'tablet', 'E_READER': 'e-reader',
            'FEATURE_PHONE': 'feature-phone', 'LAPTOP': 'laptop'}
COPY = ['component_prices', 'component_resale_prices', 'device_resale_prices', 'repair_prices', 'device_components',
        'datasafe_device_guides', 'datasafe_video_tutorials', 'datasafe_providers', 'repair_tutorials',
        'component_testing_methods', 'device_variants']


def read(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def src(name):
    return read('%s/%s.json' % (SRC, name))


def write(name, value):
    with open('%s/%s.json' % (OUT, name), 'w', encoding='utf-8') as f:
        json.dump(value, f, ensure_ascii=False, indent=1)
        f.write('\n')


def known(value):
    return value if value and value not in ('NOT_FOUND', 'PENDING_VERIFICATION', 'NOT_RECORDED', 'NOT_RESEARCHED') else ''


def key(brand, model):
    model = model.lower().strip()
    brand = brand.lower().strip()
    if model.startswith(brand + ' '):
        model = model[len(brand) + 1:]
    return brand + '|' + model


def subcategory(d, category):
    if category == 'laptop':
        return 'MacBook' if d['brand'] == 'Apple' else 'Windows laptop'
    if category == 'tablet':
        return 'iPad' if d['brand'] == 'Apple' else 'Android tablet'
    if category == 'e-reader':
        return 'Kindle' if d['brand'] == 'Amazon' else ''
    if category == 'smartphone':
        return 'iPhone' if d['brand'] == 'Apple' else 'Android phone'
    return ''


def devices():
    out = []
    for d in src('device_master'):
        category = CATEGORY[d['category']]  # an unmapped category must stop the import
        out.append({'id': d['device_id'], 'aliases': [], 'category': category, 'subcategory': subcategory(d, category),
                    'brand': d['brand'], 'model': d['model_name'], 'modelNumber': known(d['model_number']),
                    'releaseYear': known(str(d['release_year'])), 'region': known(d['region']),
                    'os': known(d['operating_system']), 'storageOptions': known(d['storage_options']),
                    'specs': known(d['key_specifications']), 'verificationStatus': d['verification_status'],
                    'confidence': d['confidence'], 'sourceUrl': d['source_url'], 'researched': d['date_researched'],
                    'notes': d['research_notes']})
    by_key = {key(d['brand'], d['model']): d for d in out}
    # ReParts 2.2 records join the same database; a researched record is never overwritten by them.
    for r in read('data/reparts/devices.json'):
        match = by_key.get(key(r['brand'], r['model']))
        if match:
            match['aliases'].append(r['id'])
            match['modelNumber'] = match['modelNumber'] or r.get('modelCodes') or ''
            continue
        record = {'id': r['id'], 'aliases': [], 'category': r['category'],
                  'subcategory': subcategory(r, r['category']), 'brand': r['brand'], 'model': r['model'],
                  'modelNumber': r.get('modelCodes') or '', 'releaseYear': '', 'region': '', 'os': '',
                  'storageOptions': '', 'specs': '', 'verificationStatus': r['verificationStatus'], 'confidence': '',
                  'sourceUrl': r['sourceUrl'], 'researched': r['researchDate'], 'notes': r.get('variantNotes') or ''}
        out.append(record)
        by_key[key(r['brand'], r['model'])] = record
    return out, by_key


def brand_of(model):
    if model.startswith('Galaxy'):
        return 'Samsung'
    if model.startswith('iPhone'):
        return 'Apple'
    if model.startswith('Pixel'):
        return 'Google'
    return ''


def main():
    os.makedirs(OUT, exist_ok=True)
    devs, by_key = devices()
    ids = {d['id'] for d in devs}
    for name in COPY:
        write(name, src(name))

    by_model = {d['model'].lower(): d['id'] for d in devs}
    compat = []
    for row in src('component_compatibility'):
        row = dict(row)
        a = row['device_a']
        if a in ids:
            row['device_ids'] = [a]
        elif a == 'Pixel 6 and later':
            row['device_ids'] = sorted(d['id'] for d in devs if d['brand'] == 'Google'
                                       and re.match(r'Pixel (\d+)', d['model']) and int(re.match(r'Pixel (\d+)', d['model']).group(1)) >= 6)
        else:
            row['device_ids'] = [by_model[a.lower()]] if a.lower() in by_model else []
        row['device_name'] = a if a not in ids else next(d['model'] for d in devs if d['id'] == a)
        compat.append(row)
    write('component_compatibility', compat)

    # Models that have prices or compatibility research but no device record: listed, never turned into records.
    unlisted = {}
    for row in src('component_prices'):
        if row['device_id'] not in ids:
            model = row['device_model']
            unlisted.setdefault(model, {'brand': brand_of(model), 'model': model, 'category': 'smartphone'})
    for row in compat:
        if not row['device_ids']:
            model = row['device_name']
            unlisted.setdefault(model, {'brand': brand_of(model), 'model': model, 'category': 'smartphone'})

    resale = {r['device_id'] for r in src('device_resale_prices')}
    repair = {r['device_id'] for r in src('repair_prices')} | {r['device_id'] for r in src('component_prices')}
    parts = {r['device_id'] for r in src('device_components')}
    old_parts = {r['deviceId'] for r in read('data/reparts/device_components.json')}
    fits = {i for row in compat for i in row['device_ids']}
    for d in devs:
        every = [d['id']] + d['aliases']
        d['has'] = {'parts': any(i in parts or i in old_parts for i in every), 'resale': d['id'] in resale,
                    'repair': d['id'] in repair, 'compatibility': d['id'] in fits}
    write('devices', devs)
    write('unlisted_models', sorted(unlisted.values(), key=lambda m: (m['brand'], m['model'])))

    urls = {s['source_id']: s for s in src('sources_registry')}
    matrix = []
    for row in src('datasafe_condition_matrix'):
        row = dict(row)
        row['sources'] = [{'id': i, 'url': urls[i]['source_url'], 'title': '%s: %s' % (urls[i]['organisation'], urls[i]['source_title'])}
                          for i in (x.strip() for x in row['source_ids'].split(';')) if i in urls]
        matrix.append(row)
    write('datasafe_condition_matrix', matrix)
    print('devices', len(devs), '| unlisted models', len(unlisted), '| matrix scenarios', len(matrix))


if __name__ == '__main__':
    main()
