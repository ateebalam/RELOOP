import json, sys
db = lambda n: json.load(open('data/db/%s.json' % n))
bad = []
rows = [p for n in ['recyclers', 'collection_centres', 'refurbishers', 'repair_centres', 'resellers_buyback'] for p in db(n)]
if len({p['id'] for p in rows}) != len(rows): bad.append('duplicate ids')
if any(p.get('registrationStatus') == 'verified' for p in rows): bad.append('unearned verified status')
if any(p['category'] != 'recycler' and 'cashify' in p['name'].lower() and p['category'] != 'reseller' for p in rows): bad.append('classification')
if any(p['category'] == 'repair-authorised' and 'recycling' in p['services'] for p in rows): bad.append('repair marked as recycler')
print('records', len(rows), 'problems', bad); sys.exit(1 if bad else 0)
