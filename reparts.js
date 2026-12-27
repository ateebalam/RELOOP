/* ReParts page: choose a category, identify the device, describe its condition, then assess its components. */
(function () {
'use strict';
var T = window.ReLoopTax, esc = T.esc, link = T.link;
var MEDIA = [['hdd', 'Hard disk (HDD)'], ['sata', 'SATA SSD'], ['nvme', 'NVMe SSD']];
var OWN = [['working', 'Working'], ['damaged', 'Damaged'], ['untested', 'Untested'], ['missing', 'Missing'], ['unknown', 'Unknown']];
var db = null, failed = false, loading = false;
var s = { category: 'smartphone', brand: '', model: '', year: '', media: '', drives: {}, general: false, a: {}, own: {}, c: {}, done: false, searched: false };
function load() {
  if (db || loading) return;
  loading = true; failed = false;
  Promise.all(['reparts/devices', 'reparts/device_components', 'reparts/component_prices', 'reparts/testing_methods', 'reparts/compatibility', 'intel/categories', 'intel/prices', 'intel/tutorials', 'intel/tests', 'intel/variants', 'intel/devices', 'devices'].map(function (n) { return T.json('data/' + n + '.json'); }))
    .then(function (d) { db = { devices: d[0], parts: d[1], prices: d[2], tests: d[3], compat: d[4], cats: d[5], intel: d[6], tutorials: d[7], checks: d[8], variants: d[9], intelDevices: d[10], names: d[11] }; })
    .catch(function () { failed = true; }).then(function () { loading = false; draw(); });
}
function select(key, label, opts, value) { return '<label>' + label + '<select data-rp="' + key + '"><option value="">Choose</option>' + T.options(opts, value) + '</select></label>'; }
function category() { return db.cats.filter(function (c) { return c.id === s.category; })[0]; }
function researched() { return s.category === 'smartphone'; }
function device() { return researched() ? db.devices.filter(function (d) { return d.brand === s.brand && d.model.toLowerCase() === s.model.trim().toLowerCase(); })[0] : null; }
function unique(list) { return list.filter(function (b, i, a) { return b && a.indexOf(b) === i; }); }
function brands() {
  if (researched()) return unique(db.devices.map(function (d) { return d.brand; })).concat('Other manufacturer');
  var app = T.app[s.category];
  return app && db.names.brands[app] ? db.names.brands[app].concat('Other manufacturer') : [];
}
function modelNames() {
  if (researched()) return db.devices.filter(function (x) { return x.brand === s.brand; }).map(function (x) { return x.model; });
  return (db.names.models || []).filter(function (m) { return m.category === T.app[s.category] && m.manufacturer === s.brand; }).map(function (m) { return m.model; });
}
/* typical parts of a category, from the taxonomy; never tied to a model */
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
function typicalParts() {
  var names = category().components === 'Varies by product' ? [] : category().components.split(', ');
  var drives = s.category === 'laptop' ? (s.media && s.media !== 'unsure' ? [s.media] : []) : Object.keys(s.drives).filter(function (k) { return s.drives[k]; });
  if (drives.length) names = names.filter(function (n) { return !/^(SSD or HDD|drives)$/i.test(n); }).concat(drives.map(function (k) { return 'Internal drive: ' + MEDIA.filter(function (m) { return m[0] === k; })[0][1]; }));
  return names.map(function (n) {
    var name = n.charAt(0).toUpperCase() + n.slice(1);
    return { id: 'gen-' + s.category + '-' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: name, kind: kind(n), general: true, function: 'Typical part of ' + category().name.toLowerCase(), safety: kind(n) === 'battery' ? 'Do not puncture, bend or heat a lithium battery.' : /power supply|transformer|capacitor/i.test(n) ? 'Can hold a dangerous charge even when unplugged. Do not open it.' : null };
  });
}
function questions() {
  var cat = category(), text = cat.components.toLowerCase();
  if (researched() && !s.general) return window.RePartsEngine.questions;
  return window.RePartsEngine.questions.filter(function (q) {
    var k = q[0];
    if (k === 'power') return !/^(cable|battery|wired-earphones)$/.test(cat.id);
    if (k === 'screen') return /display|panel/.test(text);
    if (k === 'battery') return cat.hasBattery;
    if (k === 'water') return true;
    if (k === 'board') return /board/.test(text);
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
var CHECK = { battery: 'BATTERY', screen: 'DISPLAY', 'assembly-front': 'DISPLAY' };
function row(k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }
function partCard(p) {
  var c = verdict(p), price = db.prices.filter(function (x) { return x.componentId === p.id; })[0], t = db.tests.filter(function (x) { return x.group === p.testingGroup; })[0];
  var compat = db.compat.filter(function (x) { return x.componentId === p.id && /^VERIFIED/.test(x.verificationStatus); })[0];
  var checks = db.checks.filter(function (x) { return x.component_type === CHECK[p.kind] && x.source_url; });
  var guide = (t ? '<p>Proposed test (unverified draft): ' + esc(t.method) + '</p>' : '') + checks.map(function (x) { return '<p>' + link(x.source_url, x.test_name) + ': ' + esc(x.procedure_summary) + ' <span class="muted">(' + esc(x.applies_to) + ')</span></p>'; }).join('');
  var part = p.partNumber && /^VERIFIED/.test(p.verificationStatus) ? esc(p.partNumber) : p.partNumber ? esc(p.partNumber) + ' <span class="muted">(recorded, not verified)</span>' : 'None verified';
  var source = p.general ? 'ReLoop category list. Not researched for your model.' : 'Listed by ' + esc(p.sourceType) + ', ' + esc(T.words(p.verificationStatus)) + '. ' + link(p.sourceUrl, 'Source');
  return '<article class="card prov part rp-' + c.status + '"><h3>' + esc(p.name) + '</h3><p><span class="chip status-' + c.status + '">' + esc(c.label) + '</span></p><p>' + esc(c.reason) + '</p><dl class="facts">' +
    row('Function', esc(p.function)) + row('Reported', esc(reported(p))) + row('Confidence', esc(c.confidence)) + row('Grade', esc(c.grade)) +
    row('Compatibility', compat ? esc(compat.compatibleDevice + ': ' + compat.evidence) : 'None verified') + row('Part number', part) + row('Source', source) + '</dl>' +
    (p.safety ? '<p class="warnline"><b>Safety:</b> ' + esc(p.safety) + '</p>' : '') + select('p.' + p.id, 'Your view of this part', OWN, s.own[p.id]) +
    '<details><summary>Repair and testing guide</summary>' + (guide || '<p>No testing guide is recorded for this part. Ask a qualified technician.</p>') +
    (p.overlapGroup ? '<p>Overlaps with other ' + esc(p.overlapGroup) + ' parts or assemblies: count it only once.</p>' : '') +
    (price && c.status !== 'hold' ? '<p>New part retail price: ' + esc(price.currency) + ' ' + price.newOemPrice + ' (US store, not a resale value). ' + link(price.sourceUrl, 'Source') + '</p>' : '') + '</details></article>';
}
function result(parts, d) {
  if (!parts.length) return '<div class="card empty"><h2>Research in progress</h2><p>ReLoop has no component list for this category or model yet. A repairer can assess it.</p>' + findButton() + '</div>';
  return '<div class="reveal"><h2>Preliminary component assessment</h2><p>Based only on your answers. Nothing has been tested.' + (d ? '' : ' These are typical parts for the category, not a list for your model.') + '</p><div class="provgrid">' + parts.map(partCard).join('') + '</div>' + (d ? extras(d) : '') + compare(d, parts) + '</div>';
}
function extras(d) {
  var name = d.model.toLowerCase();
  var rows = db.intel.filter(function (p) { return p.device_model.toLowerCase() === name; });
  var tut = db.tutorials.filter(function (t) { return (t.device + ' ').toLowerCase().indexOf(name + ' ') >= 0 && !new RegExp(name + ' (plus|pro|ultra|fe)').test(t.device.toLowerCase()); });
  return '<div class="card dirguide"><h2>Indian part and repair prices</h2><p>What a repair or new part costs. These are not resale values for your used parts.</p>' + (rows.length ? '<ul>' + rows.map(function (p) { return '<li>' + esc(p.service_item || p.component_type) + ': ₹' + esc(p.price_inr) + ' (' + esc(T.words(p.price_type)) + ', ' + esc(p.date_researched) + ') ' + link(p.source_url, 'Source') + '</li>'; }).join('') + '</ul>' : '<p>Price unavailable: request a quotation.</p>') +
    '<h2>Repair guides</h2>' + (tut.map(function (t) { return '<p>' + link(t.url, t.title) + '<br>' + esc(t.publisher + '. ' + t.warnings) + '</p>'; }).join('') || '<p>No guide matched to this exact model.</p>') + '</div>';
}
function findButton() { return '<p><button type="button" class="btn btn-primary" data-rpact="find">Find a repairer or recovery provider</button></p>'; }
function compare(d, parts) {
  var unsafe = s.a.battery === 'bad', good = parts.filter(function (p) { return verdict(p).status === 'reusable'; });
  var faulty = s.a.screen === 'bad' || s.a.port === 'bad' || s.a.cover === 'bad' || parts.some(function (p) { return verdict(p).status === 'damaged'; });
  var head = unsafe ? 'Recycling through a qualified handler' : s.a.board === 'bad' || s.a.power === 'bad' ? 'Get a repair diagnosis, then compare component recovery and recycling' : faulty ? 'Get a repair quote and compare it with component recovery' : 'Resale or continued use';
  var fit = !unsafe && (!s.a.power || s.a.power === 'ok') && (!s.a.screen || s.a.screen === 'ok') && !faulty;
  var rows = [['Repair quotation', unsafe ? 'Blocked until the battery is handled.' : 'Ask for a quote, parts availability and warranty.'], ['Component recovery', good.length + ' possible part(s), all needing a technician’s test.'], ['Resale', unsafe ? 'Blocked: unsafe battery.' : 'Compare offers and state every fault.'], ['Donation', fit ? 'Possible. No donation partner is listed yet.' : 'Not suitable in this condition.'], ['Recycling', 'Use a listed provider and confirm authorisation first.']];
  var v = function (k) { return parseFloat(s.c[k]) || 0; }, n = window.RePartsEngine.net(v('price'), ['test', 'remove', 'repair', 'transport', 'fees'].map(v));
  var box = function (k, t) { return '<label>' + t + ' (₹)<input data-rp="c.' + k + '" inputmode="decimal" value="' + esc(s.c[k]) + '"></label>'; };
  var name = d ? d.brand + ' ' + d.model : [s.brand, s.model, '(' + category().name + ')'].filter(Boolean).join(' ');
  var text = 'ReLoop ReParts enquiry\nDevice: ' + name + '\nBattery: ' + (unsafe ? 'UNSAFE' : s.a.battery || 'not applicable') + '\nPossible parts (untested): ' + (unsafe ? 'none offered' : good.map(function (p) { return p.name; }).join(', ') || 'none') + '\nPlease quote, and confirm how data will be handled.';
  return '<div class="card dirguide"><h2>Compare your options</h2><p><b>Provisional suggestion: ' + head + '.</b> No resale prices are available, so money value is not compared.</p><div class="routes">' + rows.map(function (r) { return '<div class="route"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>'; }).join('') + '</div>' + findButton() +
    '<h2>Net recovery calculator</h2><p>' + (n === null ? 'Market quotation required. Enter a quote you received.' : 'Estimated net from your figures: ₹' + n.toFixed(0)) + '</p><div class="filters">' + box('price', 'Quoted amount') + box('test', 'Testing') + box('remove', 'Dismantling') + box('repair', 'Repair') + box('transport', 'Transport') + box('fees', 'Fees') + '</div>' +
    '<h2>Your enquiry</h2><p>ReLoop does not send this. Copy it and send it to a business yourself.</p><textarea class="modelbox" rows="6" readonly>' + esc(text) + '</textarea></div>';
}
function identity() {
  var list = brands();
  var html = '<div class="card"><h2>1. Identify your device</h2><div class="filters"><label>Category<select data-rp="category"><option value="">Choose</option>' + T.categoryOptions(db.cats, s.category) + '</select></label>';
  if (!s.category) return html + '</div></div>';
  html += list.length ? select('brand', 'Manufacturer', list.map(function (b) { return [b, b]; }), s.brand) : '<label>Manufacturer<input data-rp="brand" value="' + esc(s.brand) + '"></label>';
  html += '<label>Model or model number<input data-rp="model" list="rp-models" value="' + esc(s.model) + '"></label><datalist id="rp-models">' + modelNames().map(function (m) { return '<option value="' + esc(m) + '">'; }).join('') + '</datalist>';
  html += '<label>Purchase year (optional)<input data-rp="year" inputmode="numeric" maxlength="4" value="' + esc(s.year) + '"></label>';
  if (s.category === 'laptop') html += select('media', 'Storage type (optional)', MEDIA.concat([['unsure', 'Not sure']]), s.media);
  html += '</div>';
  if (s.category === 'desktop' || s.category === 'all-in-one') html += '<fieldset class="qgroup"><legend>Internal drives fitted (optional)</legend><div class="pills">' + MEDIA.map(function (m) { return '<label class="pill"><input type="checkbox" data-rpd="' + m[0] + '"' + (s.drives[m[0]] ? ' checked' : '') + '><span>' + m[1] + '</span></label>'; }).join('') + '</div></fieldset>';
  html += '<p class="actionrow"><button type="button" class="btn btn-primary" data-rpact="search">Find model</button> ' + link('https://github.com/ateebalam/RELOOP/issues/new?title=' + encodeURIComponent('Missing model: ' + s.brand + ' ' + s.model), 'Report a missing model') + ' <span class="muted">(public: add no personal details)</span></p><p class="muted">Searches ReLoop’s stored research data, not the internet.</p></div>';
  return html;
}
function conditionCard() {
  var qs = questions(), all = qs.every(function (q) { return s.a[q[0]]; });
  return '<div class="card reveal"><h2>2. Describe its condition</h2><div class="filters">' + qs.map(function (q) { return select('a.' + q[0], q[1], q[2], s.a[q[0]]); }).join('') + '</div><button type="button" class="btn btn-primary" data-rpact="assess"' + (all ? '' : ' disabled') + '>Assess components</button>' + (all ? '' : '<p class="muted">Answer every question to continue.</p>') + '</div>';
}
function variantInfo(d) {
  var intel = db.intelDevices.filter(function (x) { return x.brand === d.brand && x.model_name === d.model; })[0];
  var rows = intel ? db.variants.filter(function (v) { return v.device_id === intel.device_id; }) : [];
  return '<div class="card reveal"><h2>' + esc(d.brand + ' ' + d.model) + '</h2><p><b>Model numbers:</b> ' + esc(d.modelCodes || (intel && intel.model_number) || 'not recorded') + '. ' + esc(d.variantNotes || '') + '</p>' +
    (rows.length ? '<ul>' + rows.map(function (v) { return '<li><b>' + esc(v.variant_designation) + '</b>: ' + esc(v.region_or_market) + ' (' + esc(T.words(v.verification_status)) + ') ' + link(v.source_url, 'Source') + '</li>'; }).join('') + '</ul>' : '<p class="muted">No regional variant list has been researched for this model.</p>') + '<p class="muted">Check yours in the phone settings or on the box.</p></div>';
}
function body() {
  if (!s.category) return '<div class="card empty"><p>Choose a category to start.</p></div>';
  var cat = category(), d = device(), html = '';
  if (!researched()) {
    html += '<div class="card notice"><h2>Research in progress</h2><p>No ' + esc(cat.name.toLowerCase()) + ' models are researched yet. This category is not yet researched at model level.</p><p><b>Typical parts:</b> ' + esc(cat.components) + '.</p>' +
      (s.general ? '<p>You are using the general category checklist.</p>' : '<p><button type="button" class="btn btn-ghost" data-rpact="general">Use a general checklist</button></p>') + findButton() + '</div>';
  } else if (d) html += variantInfo(d);
  else if (s.model && !s.general) html += '<div class="card notice"><p><b>No exact match.</b> ReParts will not guess from a similar model name. Check the spelling and search again.</p><p><button type="button" class="btn btn-ghost" data-rpact="general">Use a general smartphone checklist</button></p></div>';
  else if (!s.general) return '<div class="card empty"><p>Choose a manufacturer and model, then select “Find model”.' + (s.searched ? ' <b>Enter a model to search.</b>' : '') + '</p></div>';
  if (d && !d.componentsResearched && !s.general) return html + result([], d);
  if ((d && !s.general) || s.general) {
    var parts = s.general ? typicalParts() : db.parts.filter(function (p) { return p.deviceId === d.id; });
    var all = questions().every(function (q) { return s.a[q[0]]; });
    html += conditionCard() + (s.done && all ? result(parts, s.general ? null : d) : '');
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
  /* typing a model redraws only the results, so the "Find model" button stays clickable */
  if (bodyOnly && rest) rest.innerHTML = body(); else box.innerHTML = '<div id="rp-id">' + identity() + '</div><div id="rp-body">' + body() + '</div>';
  if (key) { var el = box.querySelector('[data-rp="' + key + '"]'); if (el && el !== document.activeElement) el.focus({ preventScroll: true }); }
}
function view() {
  return '<div class="page"><div class="wrap"><span class="kicker">ReLoop ReParts</span><h1 tabindex="-1" data-focus>Which parts might still have value?</h1><p class="dirnote">Model-level component research covers a few smartphones. Other categories offer a clearly labelled general checklist. Buyer matching is not available yet.</p><div id="rp"></div>' +
    '<div class="card dirguide"><h2>Data safety</h2><p>Back up, sign out and erase before handover. A phone that will not power on still holds data: ask for written proof of sanitisation or destruction, and agree to it first. Never share passwords, PINs or OTPs.</p><p><button type="button" class="btn btn-ghost" data-go="datasafe">Open DataSafe</button></p><h2>Batteries</h2><p>Do not charge, puncture or post a swollen or hot battery. Give it to a qualified handler.</p><h2>How ReLoop plans to earn</h2><p>Commission, business leads, subscriptions and diagnostic referrals. No payments are taken today, and ReLoop does not buy or store parts.</p></div></div></div>';
}
function reset() { s.a = {}; s.own = {}; s.c = {}; s.done = false; s.general = false; s.searched = false; }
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
  if (k === 'category') { s.brand = ''; s.model = ''; s.media = ''; s.drives = {}; reset(); draw(); return; }
  if (k === 'brand') { s.model = ''; reset(); draw(); return; }
  if (k === 'media') draw(true);
}
document.addEventListener('change', change);
document.addEventListener('input', function (e) {
  if (!e.target.getAttribute || e.target.getAttribute('data-rp') !== 'model' || s.model === e.target.value) return;
  s.model = e.target.value; reset(); draw(true);
});
document.addEventListener('click', function (e) {
  var x = e.target.closest('[data-rpact]');
  if (!x) return;
  var act = x.getAttribute('data-rpact');
  if (act === 'assess') { s.done = true; draw(true); var r = document.querySelector('#rp .reveal .provgrid'); if (r) r.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }); }
  else if (act === 'general') { s.general = true; s.a = {}; s.own = {}; s.done = false; draw(true); }
  else if (act === 'search') {
    s.searched = true;
    var box = document.getElementById('rp-body');
    box.innerHTML = T.busy('Searching ReLoop’s stored model data…');
    T.painted().then(function () { draw(true); });
  } else if (act === 'find') {
    var dev = T.app[s.category] || '';
    window.ReLoopDirectory.prefill('repair', { device: dev, brand: /^Other/.test(s.brand) ? '' : s.brand, model: s.model }, '');
    location.hash = 'directory';
  } else { load(); draw(); }
});
window.RePartsPage = { view: view, mount: function () { load(); draw(); } };
})();
