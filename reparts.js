/* ReParts: choose a category, identify the device, describe its condition, then see its parts, compatibility, prices and options. */
(function () {
'use strict';
var T = window.ReLoopTax, P = window.ReLoopPricing, esc = T.esc, link = T.link;
var OWN = [['working', 'Working'], ['damaged', 'Damaged'], ['untested', 'Untested'], ['missing', 'Missing'], ['unknown', 'Unknown']];
var KIND = { DISPLAY: 'screen', BATTERY: 'battery', CAMERA: 'camera', BACK_COVER: 'cover' };
var PRICE_TYPE = { screen: 'DISPLAY', 'assembly-front': 'DISPLAY', battery: 'BATTERY', camera: 'CAMERA', cover: 'BACK_COVER' };
var FITS = { screen: /screen|display/i, 'assembly-front': /screen|display/i, battery: /battery/i, camera: /camera/i, cover: /cover|back glass/i };
var COMPAT = { CONFIRMED_COMPATIBLE: 'Confirmed compatible', COMPATIBILITY_UNKNOWN: 'Compatibility unknown', INCOMPATIBLE: 'Not compatible', LIKELY_COMPATIBLE_UNVERIFIED: 'Likely compatible, not verified' };
var db = null, failed = false, loading = false;
var s = { category: 'smartphone', sub: '', brand: '', model: '', year: '', media: '', drives: {}, config: '', general: false, a: {}, own: {}, c: {}, done: false, searched: false };
var FILES = { devices: 'v24/devices', unlisted: 'v24/unlisted_models', cats: 'intel/categories', oldParts: 'reparts/device_components', oldPrices: 'reparts/component_prices', oldTests: 'reparts/testing_methods', oldCompat: 'reparts/compatibility',
  compat: 'v24/component_compatibility', componentPrices: 'v24/component_prices', repair: 'v24/repair_prices', resale: 'v24/device_resale_prices', componentResale: 'v24/component_resale_prices', parts: 'v24/device_components', tests: 'v24/component_testing_methods', tutorials: 'v24/repair_tutorials', variants: 'v24/device_variants', names: 'devices' };
function load() {
  if (db || loading) return;
  loading = true; failed = false;
  var keys = Object.keys(FILES);
  Promise.all(keys.map(function (k) { return T.json('data/' + FILES[k] + '.json'); }))
    .then(function (d) { db = {}; keys.forEach(function (k, i) { db[k] = d[i]; }); })
    .catch(function () { failed = true; }).then(function () { loading = false; draw(); });
}
function select(key, label, opts, value, blank) { return '<label>' + label + '<select data-rp="' + key + '"><option value="">' + (blank || 'Choose') + '</option>' + T.options(opts, value) + '</select></label>'; }
function category() { return db.cats.filter(function (c) { return c.id === s.category; })[0]; }
function unique(list) { return list.filter(function (b, i, a) { return b && a.indexOf(b) === i; }); }
function inCategory() { return db.devices.filter(function (d) { return d.category === s.category && (!s.sub || !d.subcategory || d.subcategory === s.sub); }); }
function unlisted() { return s.category === 'smartphone' ? db.unlisted.filter(function (m) { return m.category === s.category; }) : []; }
function device() { return T.findModel(inCategory(), s.brand, s.model); }
function noRecord() { return !device() && s.model ? unlisted().filter(function (m) { return m.brand === s.brand && T.modelKey(m.brand, m.model) === T.modelKey(s.brand, s.model); })[0] : null; }
function brands() {
  var app = T.app[s.category], more = app && db.names.brands[app] ? db.names.brands[app] : [];
  var all = unique(inCategory().map(function (d) { return d.brand; }).concat(more));
  if (all.indexOf('Google') >= 0) all = all.filter(function (b) { return b !== 'Google Pixel'; });
  return all.length ? all.concat('Other manufacturer') : [];
}
function modelNames() {
  return unique(inCategory().concat(unlisted()).filter(function (x) { return x.brand === s.brand; }).map(function (x) { return x.model; })
    .concat((db.names.models || []).filter(function (m) { return m.category === T.app[s.category] && m.manufacturer === s.brand; }).map(function (m) { return m.model; })));
}
/* ---------- parts ---------- */
function kind(name) {
  if (/batter|^cells$/i.test(name)) return 'battery';
  if (/motherboard|^board|circuit board|boards$|protection board|inverter board|controller$|flash chip/i.test(name)) return 'board';
  if (/display|panel|screen/i.test(name)) return 'screen';
  if (/charging|port|connector/i.test(name)) return 'port';
  if (/camera|lens|sensor bar/i.test(name)) return 'camera';
  if (/speaker|driver|microphone/i.test(name)) return 'speaker';
  if (/frame|housing|enclosure|casing|strap|stand|ear pads/i.test(name)) return 'cover';
  return 'other';
}
function driveName(k) { return T.storage.filter(function (m) { return m[0] === k; })[0]; }
/* typical parts of a category, from the taxonomy; never presented as a list for a model */
function typicalParts() {
  var names = category().components === 'Varies by product' ? [] : category().components.split(', ');
  var drives = s.category === 'laptop' ? (driveName(s.media) ? [s.media] : []) : Object.keys(s.drives).filter(function (k) { return s.drives[k]; });
  if (drives.length) names = names.filter(function (n) { return !/^(SSD or HDD|drives)$/i.test(n); }).concat(drives.map(function (k) { return (k === 'soldered' ? '' : 'Internal drive: ') + driveName(k)[1]; }));
  return names.map(function (n) {
    var name = n.charAt(0).toUpperCase() + n.slice(1);
    return { id: 'gen-' + s.category + '-' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: name, kind: /flash storage/i.test(n) ? 'board' : kind(n), general: true, function: 'Typical part of ' + category().name.toLowerCase(), safety: kind(n) === 'battery' ? 'Do not puncture, bend or heat a lithium battery.' : /power supply|transformer|capacitor/i.test(n) ? 'Can hold a dangerous charge even when unplugged. Do not open it.' : null };
  });
}
function ids(d) { return [d.id].concat(d.aliases); }
/* model-level parts where researched; other typical parts of the category are added and labelled */
function partsFor(d) {
  var mine = ids(d);
  var found = db.oldParts.filter(function (p) { return mine.indexOf(p.deviceId) >= 0; });
  var research = db.parts.filter(function (p) { return mine.indexOf(p.device_id) >= 0; });
  var same = function (k) { return k === 'assembly-front' ? 'screen' : k; };
  var list = found.map(function (p) { var copy = Object.assign({}, p); copy.research = research.filter(function (r) { return KIND[r.component_type] === same(p.kind); })[0]; return copy; });
  var covered = list.map(function (p) { return same(p.kind); }), seen = {};
  research.forEach(function (r) {
    var k = r.component_name.toLowerCase(), type = KIND[r.component_type] || 'other';
    if (covered.indexOf(type) >= 0) return;
    if (seen[k]) { if (r.requires_calibration === 'YES') seen[k].research = r; return; }
    seen[k] = { id: r.component_id, name: r.component_name, kind: type, function: T.words(r.component_type).replace(/^./, function (c) { return c.toUpperCase(); }), research: r };
    list.push(seen[k]);
  });
  /* a short model list is completed with the category's other typical parts, labelled as such */
  if (found.length >= 8) return list;
  var have = list.map(function (p) { return same(p.kind); });
  return list.concat(typicalParts().filter(function (p) { return have.indexOf(p.kind) < 0; }));
}
/* ---------- condition ---------- */
function questions() {
  var cat = category(), text = cat.components.toLowerCase(), all = window.RePartsEngine.questions;
  return all.filter(function (q) {
    var k = q[0];
    if (k === 'power') return !/^(cable|battery|wired-earphones|memory-card)$/.test(cat.id);
    if (k === 'screen') return /display|panel/.test(text);
    if (k === 'battery' || k === 'health') return cat.hasBattery;
    if (k === 'water') return true;
    if (k === 'board') return /board/.test(text);
    if (k === 'port') return /port|connector/.test(text) || /^(smartphone|feature-phone|tablet|e-reader)$/.test(cat.id);
    if (k === 'camera') return /camera|lens/.test(text);
    if (k === 'speaker') return /speaker|driver/.test(text);
    if (k === 'cover') return !/^(cable|battery|memory-card)$/.test(cat.id);
    return false;
  });
}
var ASKS = { screen: 'screen', 'assembly-front': 'screen', battery: 'battery', port: 'port', camera: 'camera', speaker: 'speaker', board: 'board', cover: 'cover' };
function reported(p) {
  if (s.own[p.id]) return 'You marked it: ' + OWN.filter(function (o) { return o[0] === s.own[p.id]; })[0][1].toLowerCase();
  var q = questions().filter(function (x) { return x[0] === ASKS[p.kind]; })[0];
  if (!q || !s.a[q[0]]) return 'Not reported';
  return q[1] + (/\?$/.test(q[1]) ? ' ' : ': ') + q[2].filter(function (o) { return o[0] === s.a[q[0]]; })[0][1];
}
function verdict(p) { return p.general ? window.RePartsEngine.general(p, s.a, s.own[p.id]) : window.RePartsEngine.assess(p, s.a, s.own[p.id]); }
/* ---------- compatibility ---------- */
function compatRows(d, noRec) {
  if (d) { var mine = ids(d); return db.compat.filter(function (r) { return r.device_ids.some(function (i) { return mine.indexOf(i) >= 0; }); }); }
  return noRec ? db.compat.filter(function (r) { return T.modelKey(noRec.brand, r.device_name) === T.modelKey(noRec.brand, noRec.model); }) : [];
}
function compatItem(r) {
  return '<li><span class="chip compat-' + r.compatibility_status + '">' + (COMPAT[r.compatibility_status] || esc(T.words(r.compatibility_status))) + '</span> <b>' + esc(r.component_a) + '</b> to ' + esc(r.component_b) + '. ' + esc(r.evidence) +
    (r.restriction_detail && !/^(NOT_|NONE)/.test(r.restriction_detail) ? ' <span class="muted">Restriction: ' + esc(r.restriction_detail) + '</span>' : '') +
    (r.user_visible_effect && !/^(NOT_|NONE)/i.test(r.user_visible_effect) ? ' <span class="muted">What you may notice: ' + esc(r.user_visible_effect) + '</span>' : '') +
    ' <span class="muted">(' + esc(T.words(r.verification_status)) + (d0(r) ? ', applies to ' + esc(r.device_name) : '') + ')</span> ' + link(r.source_url, 'Source') + '</li>';
}
function d0(r) { return r.device_ids.length > 1; }
function compatSection(rows) {
  return '<div class="card dirguide" id="rp-compat"><h2>Compatibility research</h2>' + (rows.length ? '<ul class="compat">' + rows.map(compatItem).join('') + '</ul><p class="muted">“Unknown” means do not assume a part fits.</p>' : '<p>No compatibility research is stored for this model. Do not assume a part from another device will fit.</p>') + '</div>';
}
/* ---------- part cards ---------- */
function row(k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }
function priceInfo(p, d, held) {
  if (held) return 'Not shown while this part is on safety hold.';
  var type = PRICE_TYPE[p.kind];
  if (!d || !type) return P.NONE;
  var fitted = P.repairs(db, ids(d), type), fresh = P.newParts(db, ids(d), type);
  var old = db.oldPrices.filter(function (x) { return x.componentId === p.id; })[0];
  var normal = fitted.filter(P.counted);
  var head = normal.length ? 'Fitted repair: ' + P.money(Math.min.apply(null, normal.map(function (q) { return q.lo; }))) + (normal.length > 1 ? ' to ' + P.money(Math.max.apply(null, normal.map(function (q) { return q.hi; }))) : '') : P.NONE;
  return head + P.list('Repair service prices', fitted.map(P.repairRecord)) + P.list('New part prices', fresh.map(P.partRecord).concat(old ? ['<li><b>' + esc(old.currency) + ' ' + old.newOemPrice + '</b> · new part, US store, fitting not included ' + link(old.sourceUrl, 'Source') + '</li>'] : []));
}
function partCard(p, d, rows) {
  var c = verdict(p), r = p.research, old = db.oldTests.filter(function (x) { return x.group === p.testingGroup; })[0];
  var type = PRICE_TYPE[p.kind], checks = db.tests.filter(function (x) { return x.component_type === type && x.source_url; });
  var verified = db.oldCompat.filter(function (x) { return x.componentId === p.id && /^VERIFIED/.test(x.verificationStatus); })[0];
  var fits = FITS[p.kind] ? rows.filter(function (x) { return FITS[p.kind].test(x.component_a); }) : [];
  var compat = fits.map(function (x) { return COMPAT[x.compatibility_status] + ': ' + x.component_b; }).concat(verified ? [verified.compatibleDevice + ': ' + verified.evidence] : []);
  var number = p.partNumber && /^VERIFIED/.test(p.verificationStatus) ? p.partNumber : r && !/^NOT_/.test(r.part_number) && /^VERIFIED/.test(r.verification_status) ? r.part_number : '';
  var status = p.general ? 'Typical part, not researched for your model' : T.words(r ? r.verification_status : p.verificationStatus);
  var source = p.general ? 'ReLoop category list' : r ? link(r.source_url, 'Source') : esc(p.sourceType || '') + ' ' + link(p.sourceUrl, 'Source');
  var guide = (old ? '<p>Suggested check (not verified): ' + esc(old.method) + '</p>' : '') + checks.map(function (x) { return '<p>' + link(x.source_url, x.test_name) + ': ' + esc(x.procedure_summary) + ' <span class="muted">(' + esc(x.applies_to) + ')</span></p>'; }).join('');
  var notes = r && r.requires_calibration === 'YES' ? '<p class="warnline"><b>Needs calibration:</b> ' + esc(r.calibration_requirement) + '</p>' : '';
  return '<article class="card prov part rp-' + c.status + '"><h3>' + esc(p.name) + '</h3><p><span class="chip status-' + c.status + '">' + esc(c.label) + '</span></p><p>' + esc(c.reason) + '</p><dl class="facts">' +
    row('Function', esc(p.function)) + row('Reported', esc(reported(p))) + row('Confidence', esc(c.confidence)) +
    row('Compatibility', compat.length ? compat.map(esc).join('<br>') : 'None verified') + row('Part number', number ? esc(number) : 'None verified') + row('Price', priceInfo(p, d, c.status === 'hold')) + row('Research status', esc(status)) + row('Source', source) + '</dl>' + notes +
    (p.safety ? '<p class="warnline"><b>Safety:</b> ' + esc(p.safety) + '</p>' : '') + select('p.' + p.id, 'Your view of this part', OWN, s.own[p.id]) +
    '<details><summary>Repair and testing guide</summary>' + (guide || '<p>No testing guide is recorded for this part. Ask a qualified technician.</p>') +
    (p.overlapGroup ? '<p>Overlaps with other ' + esc(p.overlapGroup) + ' parts or assemblies: count it only once.</p>' : '') + '</details></article>';
}
/* ---------- results ---------- */
function findButton() { return '<p><button type="button" class="btn btn-primary" data-rpact="find">Find a repairer or recovery provider</button></p>'; }
function missingButton() { return '<button type="button" class="btn btn-ghost" data-rpact="missing">Can’t find your device?</button>'; }
function facts(parts) {
  var bad = function (k) { return s.a[k] === 'bad'; }, marked = function (kinds) { return parts.some(function (p) { return kinds.indexOf(p.kind) >= 0 && /^(damaged|missing)$/.test(s.own[p.id] || ''); }); };
  var faults = [];
  if (bad('screen') || marked(['screen', 'assembly-front'])) faults.push('screen');
  if (bad('health') || marked(['battery'])) faults.push('battery');
  if (bad('camera') || marked(['camera'])) faults.push('camera');
  if (bad('cover') || marked(['cover'])) faults.push('cover');
  if (bad('port') || marked(['port'])) faults.push('charging port');
  if (bad('speaker') || marked(['speaker'])) faults.push('speaker');
  if (bad('board') || marked(['board'])) faults.push('motherboard');
  if (bad('water')) faults.push('water damage');
  if (bad('power')) faults.push('no power');
  var unsure = Object.keys(s.a).some(function (k) { return s.a[k] === 'unsure'; });
  var condition = bad('power') ? 'dead' : unsure ? null : !faults.length ? 'working' : faults.length === 1 && faults[0] === 'screen' ? 'cracked' : null;
  return { faults: faults, condition: condition, unsafe: bad('battery') };
}
function compare(d, parts) {
  var f = facts(parts), good = parts.filter(function (p) { return verdict(p).status === 'reusable'; });
  var head = f.unsafe ? 'Recycling through a qualified handler' : s.a.board === 'bad' || s.a.power === 'bad' ? 'Get a repair diagnosis, then compare component recovery and recycling' : f.faults.length ? 'Get a repair quote and compare it with the other options' : 'Resale or continued use';
  var rows = P.compare(db, { ids: d ? ids(d) : ['none'], category: s.category, brand: s.brand, condition: f.condition, faults: f.faults, unsafe: f.unsafe, config: s.config, quotes: s.c });
  var configs = d ? P.configs(db, d.id) : [];
  var box = function (k, t) { return '<label>' + t + ' (₹)<input data-rp="c.' + k + '" inputmode="decimal" value="' + esc(s.c[k]) + '"></label>'; };
  var name = d ? d.brand + ' ' + d.model : [s.brand, s.model, '(' + category().name + ')'].filter(Boolean).join(' ');
  var text = 'ReLoop ReParts enquiry\nDevice: ' + name + '\nReported faults: ' + (f.faults.join(', ') || 'none') + '\nBattery: ' + (f.unsafe ? 'UNSAFE' : s.a.battery || 'not applicable') + '\nPossible parts (untested): ' + (f.unsafe ? 'none offered' : good.map(function (p) { return p.name; }).join(', ') || 'none') + '\nPlease quote, and confirm how data will be handled.';
  return '<div class="card dirguide" id="rp-compare"><h2>Compare your options</h2><p><b>Provisional suggestion: ' + head + '.</b></p>' +
    (configs.length ? '<div class="filters">' + select('config', 'Storage or configuration', configs.map(function (c) { return [c, c]; }), s.config, 'All recorded') + '</div>' : '') +
    P.table(rows) +
    '<p class="formula"><b>Net recovery = estimated selling or recovery value − relevant costs.</b></p><ul class="muted assume"><li>Prices are recorded buyback quotes, estimates and asking prices, not completed sales or guaranteed offers. Check the date on each one.</li><li>Resale uses quotes dated within 60 days of the newest one for the same condition.</li><li>18% GST is added to repair prices listed before tax. Other costs count only when you enter them.</li></ul>' +
    findButton() + '<h2>Use your own quotations</h2><p>A quotation you enter replaces the recorded figure.</p><div class="filters">' + box('resale', 'Resale quote') + box('repair', 'Repair quote') + box('recover', 'Parts recovery quote') + box('recycle', 'Recycling quote') + box('extra', 'Testing, transport and fees') + '</div></div>' +
    '<div class="card dirguide"><h2>Your enquiry</h2><p>Copy this and send it to a business yourself.</p><textarea class="modelbox" rows="7" readonly aria-label="Enquiry text">' + esc(text) + '</textarea></div>';
}
function guides(d) {
  var name = d.model.toLowerCase();
  var tut = db.tutorials.filter(function (t) { return (t.device + ' ').toLowerCase().indexOf(name + ' ') >= 0 && !new RegExp(name + ' (plus|pro|ultra|fe)').test(t.device.toLowerCase()); });
  return '<div class="card dirguide"><h2>Repair guides</h2>' + (tut.map(function (t) { return '<p>' + link(t.url, t.title) + '<br>' + esc(t.publisher + '. ' + t.warnings) + '</p>'; }).join('') || '<p>No repair guide is stored for this exact model.</p>') + '</div>';
}
function result(parts, d) {
  if (!parts.length) return '<div class="card empty"><h2>No component list yet</h2><p>ReLoop has no component list for this category. A repairer can assess it.</p>' + findButton() + '</div>';
  var rows = compatRows(d), general = parts.every(function (p) { return p.general; });
  return '<div class="reveal"><h2>Preliminary component assessment</h2><p>Based only on your answers. Nothing has been physically tested.' + (general ? ' These are typical parts for the category, not a list for your model.' : '') + '</p><div class="provgrid">' + parts.map(function (p) { return partCard(p, d, rows); }).join('') + '</div>' + (d ? compatSection(rows) + guides(d) : '') + compare(d, parts) + '</div>';
}
/* ---------- page ---------- */
function identity() {
  var list = brands(), subs = T.sub[s.category];
  var html = '<div class="card"><h2>1. Identify your device</h2><div class="filters"><label>Category<select data-rp="category"><option value="">Choose</option>' + T.categoryOptions(db.cats, s.category) + '</select></label>';
  if (!s.category) return html + '</div></div>';
  if (subs) html += select('sub', 'Type (optional)', subs.map(function (x) { return [x, x]; }), s.sub, 'Any');
  html += list.length ? select('brand', 'Manufacturer', list.map(function (b) { return [b, b]; }), s.brand) : '<label>Manufacturer<input data-rp="brand" value="' + esc(s.brand) + '"></label>';
  html += '<label>Model or model number<input data-rp="model" list="rp-models" autocomplete="off" value="' + esc(s.model) + '"></label><datalist id="rp-models">' + modelNames().map(function (m) { return '<option value="' + esc(m) + '">'; }).join('') + '</datalist>';
  html += '<label>Purchase year (optional)<input data-rp="year" inputmode="numeric" maxlength="4" value="' + esc(s.year) + '"></label>';
  if (s.category === 'laptop') html += select('media', 'Storage type (optional)', T.storage.concat([['unsure', 'Not sure']]), s.media);
  html += '</div>';
  if (s.category === 'desktop' || s.category === 'all-in-one') html += '<fieldset class="qgroup"><legend>Internal drives fitted (optional)</legend><div class="pills">' + T.storage.slice(0, 3).map(function (m) { return '<label class="pill"><input type="checkbox" data-rpd="' + m[0] + '"' + (s.drives[m[0]] ? ' checked' : '') + '><span>' + m[1] + '</span></label>'; }).join('') + '</div></fieldset>';
  html += '<p class="actionrow"><button type="button" class="btn btn-primary" data-rpact="search">Find model</button> ' + missingButton() + '</p></div>';
  return html;
}
function conditionCard() {
  var qs = questions(), all = qs.every(function (q) { return s.a[q[0]]; });
  return '<div class="card reveal"><h2>2. Describe its condition</h2><div class="filters">' + qs.map(function (q) { return select('a.' + q[0], q[1], q[2], s.a[q[0]]); }).join('') + '</div><button type="button" class="btn btn-primary" data-rpact="assess"' + (all ? '' : ' disabled') + '>Assess components</button>' + (all ? '' : '<p class="muted">Answer every question to continue.</p>') + '</div>';
}
var LEVEL = { parts: 'Component research available', prices: 'Price records available', identity: 'Device identified; no component or price research yet' };
function deviceCard(d) {
  var variants = db.variants.filter(function (v) { return ids(d).indexOf(v.device_id) >= 0; });
  var level = d.has.parts ? 'parts' : d.has.resale || d.has.repair ? 'prices' : 'identity';
  return '<div class="card reveal" id="rp-device"><h2>' + esc(d.brand + ' ' + d.model) + '</h2><p><span class="chip">' + LEVEL[level] + '</span> <span class="chip">' + esc(T.words(d.verificationStatus)) + '</span></p><dl class="facts">' +
    row('Model numbers', esc(d.modelNumber || 'Not recorded')) + row('Release year', esc(d.releaseYear || 'Not recorded')) + (d.specs ? row('Key specifications', esc(d.specs)) : '') + '</dl>' +
    (variants.length ? '<h3>Regional variants</h3><ul>' + variants.map(function (v) { return '<li><b>' + esc(v.variant_designation) + '</b>: ' + esc(v.region_or_market) + ' (' + esc(T.words(v.verification_status)) + ') ' + link(v.source_url, 'Source') + '</li>'; }).join('') + '</ul>' : '') +
    '<p class="muted">Check your exact model number in the device settings or on the box. ' + link(d.sourceUrl, 'Device source') + '</p></div>';
}
function noRecordCard(m) {
  var prices = db.componentPrices.filter(function (r) { return r.device_model === m.model; });
  return '<div class="card notice reveal"><h2>' + esc(m.brand + ' ' + m.model) + ': research in progress</h2><p>There is no full device record for this model yet. These recorded prices name it:</p>' +
    (prices.length ? '<ul>' + prices.map(function (r) { return '<li><b>' + P.money(+r.price_inr) + '</b> · ' + esc(r.service_item + ' · ' + T.words(r.price_type) + ' · ' + r.tax_note) + ' ' + link(r.source_url, 'Source') + '</li>'; }).join('') + '</ul>' : '<p>' + P.NONE + '</p>') +
    '<p>' + missingButton() + ' <button type="button" class="btn btn-ghost" data-rpact="general">Use a general checklist</button></p></div>' + compatSection(compatRows(null, m));
}
function body() {
  if (!s.category) return '<div class="card empty"><p>Choose a category to start.</p></div>';
  var cat = category(), d = device(), m = noRecord(), html = '', researched = inCategory().length > 0;
  if (d) html += deviceCard(d);
  else if (m) html += noRecordCard(m);
  else if (!researched) html += '<div class="card notice"><h2>Research in progress</h2><p>No ' + esc(cat.name.toLowerCase()) + ' models are researched yet.</p><p><b>Typical parts:</b> ' + esc(cat.components) + '.</p>' +
    (s.general ? '<p>You are using the general category checklist.</p>' : '<p><button type="button" class="btn btn-ghost" data-rpact="general">Use a general checklist</button></p>') + '<p>' + missingButton() + '</p>' + findButton() + '</div>';
  else if (s.model && !s.general) html += '<div class="card notice"><p><b>No exact match.</b> ReParts will not guess from a similar model name. Check the spelling and search again.</p><p><button type="button" class="btn btn-ghost" data-rpact="general">Use a general checklist</button> ' + missingButton() + '</p></div>';
  else if (!s.general) return '<div class="card empty"><p>Choose a manufacturer and model, then select “Find model”.' + (s.searched ? ' <b>Enter a model to search.</b>' : '') + '</p><p><button type="button" class="btn btn-ghost" data-rpact="general">Use a general checklist</button></p></div>';
  if (d || s.general) {
    var parts = d ? partsFor(d) : typicalParts();
    var all = questions().every(function (q) { return s.a[q[0]]; });
    html += conditionCard() + (s.done && all ? result(parts, d) : '');
  }
  return html;
}
function focusKey() { var f = document.activeElement; return f && f.getAttribute && f.getAttribute('data-rp') ? f.getAttribute('data-rp') : null; }
function draw(bodyOnly) {
  var box = document.getElementById('rp');
  if (!box) return;
  if (failed) { box.innerHTML = '<div class="card"><p>ReParts data could not be loaded.</p><button type="button" class="btn btn-primary" data-rpact="retry">Retry</button></div>'; return; }
  if (!db) { box.innerHTML = T.busy('Loading ReParts research data…'); return; }
  var key = focusKey(), rest = box.querySelector('#rp-body');
  var open = [].map.call(box.querySelectorAll('details'), function (x) { return x.open; });
  /* typing a model redraws only the results, so the "Find model" button stays clickable */
  if (bodyOnly && rest) rest.innerHTML = body(); else box.innerHTML = '<div id="rp-id">' + identity() + '</div><div id="rp-body">' + body() + '</div>';
  [].forEach.call(box.querySelectorAll('details'), function (x, i) { if (open[i]) x.open = true; });
  if (key) { var el = box.querySelector('[data-rp="' + key + '"]'); if (el && el !== document.activeElement) el.focus({ preventScroll: true }); }
}
function view() {
  return '<div class="page"><div class="wrap"><span class="kicker">ReLoop ReParts</span><h1 tabindex="-1" data-focus>Which parts might still have value?</h1><p class="dirnote">Find your device, describe its condition, then compare its parts, compatibility and recorded prices.</p><div id="rp"></div>' +
    '<div class="card dirguide"><h2>Before you hand it over</h2><p>Back up, sign out and erase. A device that will not power on still holds data: agree in writing how it will be sanitised or destroyed. Never share passwords, PINs or OTPs.</p><p><button type="button" class="btn btn-ghost" data-go="datasafe">Open DataSafe</button></p><h2>Batteries</h2><p>Do not charge, puncture or post a swollen or hot battery. Give it to a qualified handler.</p></div></div></div>';
}
function reset() { s.a = {}; s.own = {}; s.c = {}; s.config = ''; s.done = false; s.general = false; s.searched = false; }
function change(e) {
  var t = e.target, drive = t.getAttribute && t.getAttribute('data-rpd'), k = t.getAttribute && t.getAttribute('data-rp');
  if (drive) { s.drives[drive] = t.checked; draw(true); return; }
  if (!k) return;
  var v = t.value;
  if (k.indexOf('a.') === 0) { s.a[k.slice(2)] = v; s.done = false; draw(true); return; }
  if (k.indexOf('p.') === 0) { s.own[k.slice(2)] = v; draw(true); return; }
  if (k.indexOf('c.') === 0) { s.c[k.slice(2)] = v; draw(true); return; }
  if (k === 'model') return; /* handled as you type, so no redraw happens under a click */
  s[k] = v;
  if (k === 'category') { s.sub = ''; s.brand = ''; s.model = ''; s.media = ''; s.drives = {}; reset(); draw(); return; }
  if (k === 'brand' || k === 'sub') { if (k === 'sub') s.brand = ''; s.model = ''; reset(); draw(); return; }
  if (k === 'media' || k === 'config') draw(true);
}
document.addEventListener('change', change);
document.addEventListener('input', function (e) {
  if (!e.target.getAttribute || e.target.getAttribute('data-rp') !== 'model' || s.model === e.target.value) return;
  s.model = e.target.value; reset(); draw(true);
});
function smooth() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }
document.addEventListener('click', function (e) {
  var x = e.target.closest('[data-rpact]');
  if (!x) return;
  var act = x.getAttribute('data-rpact'), brand = /^Other/.test(s.brand) ? '' : s.brand;
  if (act === 'assess') { s.done = true; draw(true); var r = document.querySelector('#rp .reveal .provgrid'); if (r) r.scrollIntoView({ behavior: smooth(), block: 'nearest' }); }
  else if (act === 'general') { s.general = true; s.a = {}; s.own = {}; s.done = false; draw(true); }
  else if (act === 'search') {
    s.searched = true;
    var box = document.getElementById('rp-body');
    box.innerHTML = T.busy('Searching ReLoop’s device records…');
    T.painted().then(function () { draw(true); });
  } else if (act === 'find') {
    window.ReLoopDirectory.prefill('repair', { device: T.app[s.category] || '', brand: brand, model: s.model }, '');
    location.hash = 'directory';
  } else if (act === 'missing') {
    window.ReLoopMissing.prefill({ category: s.category, brand: brand, model: s.model, info: 'Component and price information' });
    location.hash = 'missing';
  } else { load(); draw(); }
});
window.RePartsPage = {
  view: view, mount: function () { load(); draw(); },
  prefill: function (category, brand, model) { s.category = category; s.sub = ''; s.brand = brand || ''; s.model = model || ''; s.media = ''; s.drives = {}; reset(); }
};
})();
