"""Validate the research CSVs and build data/reparts/*.json. Run from the project folder."""
import csv, json, re, sys
R = lambda n: [{k: (v or '').strip() or None for k, v in r.items()} for r in csv.DictReader(open('data/reparts/raw/%s.csv' % n, encoding='utf-8-sig'))]
devices, comps, tests, prices = map(R, ['enriched_devices', 'enriched_components', 'component_testing', 'component_market_prices'])
ids = [c['component_id'] for c in comps]; dev = {d['device_id'] for d in devices}
errors = [e for e, bad in [('duplicate component id', len(ids) != len(set(ids))), ('unknown device', any(c['device_id'] not in dev for c in comps)), ('orphan price', any(p['component_id'] not in ids for p in prices))] if bad]
if errors: sys.exit('; '.join(errors))
# type: name pattern, function, testing group. Order matters.
T = [('assembly-front', 'assembly', 'Combined front assembly', 'Screen'), ('adhesive', 'adhesive', 'Holds parts in place', None), ('board', 'board|pba', 'Runs the device and can hold personal data', 'Motherboard / logic board'),
     ('screen', 'screen', 'Display and touch input', 'Screen'), ('battery', 'battery', 'Stores power', 'Battery'), ('camera', 'camera', 'Takes photos and video', 'Camera modules'), ('speaker', 'speaker|earpiece', 'Sound output', 'Speakers / earpiece'),
     ('sim', 'sim', 'Holds the SIM card', 'SIM tray'), ('port', 'usb', 'Charging and data', 'USB-C port / daughterboard'), ('cover', 'cover|enclosure', 'Outer body', 'Back cover / enclosure'), ('antenna', 'antenna|mmwave', 'Wireless signal', 'mmWave / antenna modules')]
parts, docs, unresearched = [], [], []
for c in comps:
    if c['component_type'] == 'manual': docs.append(c); continue
    if c['component_type'] == 'whole_device_record': unresearched.append(c['device_id']); continue
    t = next((t for t in T if re.search(t[1], c['component_name'], re.I)), None)
    if not t: sys.exit('unclassified part: ' + c['component_name'])
    kind = t[0]
    parts.append(dict(id=c['component_id'], deviceId=c['device_id'], brand=c['brand'], model=c['model'], name=c['component_name'], kind=kind, function=t[2], recordType=c['component_type'], testingGroup=t[3],
        partNumber=c['part_number'], partNumberNote=c['part_number_note'], replaceability=c['independently_replaceable'], compatibility=c['compatible_model'], disassemblyDifficulty=None, safety=c['safety_notes'],
        overlapGroup='front' if kind in ('assembly-front', 'screen', 'battery') else 'board' if kind == 'board' else None,
        sourceUrl=c['source_url'], sourceType=c['source_type'], verificationStatus=c['verification_label'], confidence='low', researchDate=c['last_verified']))
out = {
 'categories': [dict(id='smartphone', name='Smartphone', researched=True)] + [dict(id=re.sub('[^a-z]+', '-', n.lower()), name=n, researched=False) for n in ['Laptop or computer', 'Tablet', 'Television or monitor', 'Other electronics']],
 'devices': [dict(id=d['device_id'], category='smartphone', brand=d['brand'], model=d['model'], modelCodes=d['model_codes'], variantNotes=d['variant_notes'], sourceUrl=d['source_url'], verificationStatus=d['verification_label'], researchDate=d['last_verified'], componentsResearched=d['device_id'] not in unresearched) for d in devices],
 'device_components': parts, 'documents': docs,
 'testing_methods': [dict(group=t['component_group'], method=t['diagnostic_method'], visual=t['visual_inspection'], rejectIf=t['reject_reuse_if'], verificationStatus=t['verification_label']) for t in tests],
 'component_prices': [dict(componentId=p['component_id'], newOemPrice=float(p['new_oem_price']), currency=p['currency'], priceType=p['price_type'], sourceUrl=p['source_url'], dateChecked=p['date_checked']) for p in prices if p['new_oem_price']],
 'compatibility': [dict(componentId=c['component_id'], compatibleDevice=c['compatible_model'], evidence=c['compat_evidence'], verificationStatus='UNVERIFIED') for c in comps if c['compatible_model']],
 'buyers': []}
for k, v in out.items(): json.dump(v, open('data/reparts/%s.json' % k, 'w'), indent=1)
print({k: len(v) for k, v in out.items()})
