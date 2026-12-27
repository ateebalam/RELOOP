import json,glob,re,collections
L=lambda p:json.load(open(p))
R={int(f.split('dataset_')[1][0]):L(f) for f in glob.glob('data/raw/dataset_*')}
ST={'listed_in_government_list':'government_listed','third_party_authorisation_claim':'third_party_claim'}
FIELDS="id parentId name category providerType website address city state pincode phone email acceptedDevices acceptedBrands services collectionAddress facilityAddress bookingUrl serviceArea registrationId registrationAuthority installedCapacity sourceUrl additionalSourceUrls lastVerified verificationStatus confidence verificationNotes".split()
slug=lambda s:re.sub('[^a-z0-9]+','-',s.lower()).strip('-')
key=lambda n:' '.join(slug(re.sub(r'\(.*?\)','',n)).split('-')[:2])
DEV={'mobile':'phone','smartphone':'phone','phone':'phone','laptop':'laptop','tablet':'tablet','smartwatch':'watch','watch':'watch','earbud':'audio','headphone':'audio','charger':'charger'}
out=collections.defaultdict(list); dups=[]
def add(coll,r,typ,origin):
    p={k:r.get(k) for k in FIELDS}
    m=re.search(r'\+?\d[\d -]{8,}\d',str(r.get('phone') or '')); p['phone']=m.group().strip() if m else None
    d=sorted({v for x in (r.get('acceptedDevices') or []) for k,v in DEV.items() if k in str(x).lower()})
    p.update(category=typ,providerType=typ,acceptedDevices=d or None,services=[{'recycler':'recycling','dismantler':'dismantling','collection-centre':'collection','refurbisher':'refurbishing','repair-authorised':'repair'}[typ]],acceptedBrands=r.get('supportedBrands'),installedCapacity=r.get('installedCapacityMTA') or r.get('capacity'),
      verificationStatus=ST.get(r.get('verificationStatus'),r.get('verificationStatus') or 'unverified'),confidence=r.get('confidence') or 'low')
    for q in out[coll]:
        if key(q['name'])==key(p['name']) and q['providerType']==typ and (not q['pincode'] or not p['pincode'] or q['pincode']==p['pincode']) and (not q['city'] or not p['city'] or q['city'].replace('New ','')==p['city'].replace('New ','')):
            for k in FIELDS:
                if not q[k] and p[k]: q[k]=p[k]
            q['originals'].append(dict(origin=origin,record=r)); dups.append(dict(name=p['name'],collection=coll,keptId=q['id'],from_=origin)); return
    p['id']='%s-%s-%d'%(coll,slug(p['name'])[:30],len(out[coll])+1); p['originals']=[dict(origin=origin,record=r)]; out[coll].append(p)
for r in R[1]: add('recyclers',r,'dismantler' if 'Collection / Dismantler' in r['category'] else 'recycler','dataset_1')
for r in R[5]: add('recyclers',r,'recycler','dataset_5')
for r in R[3]: add('collection_centres',r,'collection-centre','dataset_3')
for r in R[4]: add('refurbishers',r,'refurbisher','dataset_4')
for r in R[6]: add('repair_centres',dict(r,city='New Delhi',state='Delhi'),'repair-authorised','dataset_6')
for f,c in [('recyclers','recyclers'),('collection-centres','collection_centres'),('companies',None)]:
    for r in L('data/%s.json'%f):
        t=r['category']; coll=c or ('refurbishers' if t=='refurbisher' else 'recyclers')
        add(coll,dict(r,verificationStatus='government_listed',confidence='medium',lastVerified=None),t,'existing '+f)
allp=[p for v in out.values() for p in v]
for p in allp:
    first=next(q for q in allp if key(q['name'])==key(p['name'])); p['parentId']=slug(key(first['name']))
    p.update(registrationStatus='pending-verification',visibility='public')
    p['pincode']=p['pincode'] or None
B=[]
for n in (2,7):
    for r in R[n]: B.append(dict(r,id='brand-'+slug(r['brand'])))
models=L('data/devices.json')['models']; seen={(m['manufacturer'],m['model']) for m in models}; D=[dict(m,origin='existing') for m in models]
for r in R[8]:
    if (r['manufacturer'],r['model']) in seen: dups.append(dict(name=r['model'],collection='devices')); continue
    D.append(dict(r,category=DEV.get(r['category'],r['category']),origin='dataset_8'))
for i,d in enumerate(D): d['id']='device-%d-%s'%(i+1,slug(d['model']))
resale=[dict({k:None for k in FIELDS},id='resale-'+slug(n),name=n,category='reseller',providerType='reseller',website=u,verificationStatus='needs_reverification',confidence='low',verificationNotes='Named in the project brief; not in the research datasets. Prices, model acceptance and pickup not checked.') for n,u in [('Cashify','https://www.cashify.in/'),('Budli','https://www.budli.in/')]]
src=sorted({u for x in allp+B+D for u in [x.get('sourceUrl')]+list(x.get('additionalSourceUrls') or []) if u})
data=dict(recyclers=out['recyclers'],collection_centres=out['collection_centres'],refurbishers=out['refurbishers'],repair_centres=out['repair_centres'],resellers_buyback=resale,brands=B,devices=D,data_sources=[dict(id='src-%d'%i,url=u) for i,u in enumerate(src,1)])
for k,v in data.items(): json.dump(v,open('data/db/%s.json'%k,'w'),indent=1)
json.dump(dups,open('data/db/duplicates.json','w'),indent=1)
# app model list: add new models and brands
dj=L('data/devices.json')
for r in R[8]:
    if r['model']!='iPhone (all models)' and (r['manufacturer'],r['model']) not in seen:
        dj['models'].append(dict(manufacturer=r['manufacturer'],model=r['model'],category='phone',identifier='',supportUrl=r.get('supportUrl') or '',eraseUrl=r.get('eraseUrl') or '',instructions=r.get('instructions') or '',sourceUrl=r.get('sourceUrl') or '',lastVerified=r.get('lastVerified') or '',infoStatus='Manufacturer-level information only'))
for c,add_ in [('phone',['POCO','iQOO']),('laptop',['Acer']),('audio',['Sony','JBL','boAt','Noise','Boult','Hammer','Fire-Boltt']),('watch',['boAt','Noise','Fire-Boltt','Boult','Hammer'])]:
    dj['brands'][c]+=[b for b in add_ if b not in dj['brands'][c]]
json.dump(dj,open('data/devices.json','w'),indent=1)
print({k:len(v) for k,v in data.items()},'duplicates',len(dups),[d['name'] for d in dups])
