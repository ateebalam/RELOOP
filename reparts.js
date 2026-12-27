/* ReParts page: identify a device, then assess its components. */
(function () {
'use strict';
var db = null, failed = false, loading = false, s = { category: 'smartphone', brand: '', model: '', year: '', a: {}, done: false };
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function link(u, t) { return /^https?:\/\//.test(u || '') ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a>' : ''; }
function load() {
  if (db || loading) return;
  loading = true; failed = false;
  Promise.all(['categories', 'devices', 'device_components', 'component_prices', 'testing_methods', 'documents'].map(function (n) {
    return fetch('data/reparts/' + n + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); });
  })).then(function (d) { if (!d.every(Array.isArray)) throw 0; db = { cats: d[0], devices: d[1], parts: d[2], prices: d[3], tests: d[4], docs: d[5] }; })
    .catch(function () { failed = true; }).then(function () { loading = false; draw(); });
}
function select(key, label, opts, value) {
  return '<label>' + label + '<select data-rp="' + key + '"><option value="">Choose</option>' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === value ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
}
function device() { return db.devices.filter(function (d) { return d.brand === s.brand && d.model.toLowerCase() === s.model.trim().toLowerCase(); })[0]; }
function result(d) {
  var parts = db.parts.filter(function (p) { return p.deviceId === d.id; });
  if (!parts.length) return '<div class="card">Component data for this model has not been researched yet.</div>';
  return '<h2>Preliminary component assessment</h2><p>Based only on your answers. Nothing has been tested.</p><div class="provgrid">' + parts.map(function (p) {
    var c = window.RePartsEngine.classify(p, s.a), price = db.prices.filter(function (x) { return x.componentId === p.id; })[0], t = db.tests.filter(function (x) { return x.group === p.testingGroup; })[0];
    return '<article class="card prov rp-' + c.status + '"><h3>' + esc(p.name) + '</h3><p><span class="chip">' + c.label + '</span></p><p>' + esc(c.reason) + '</p><p>Confidence: ' + c.confidence + '</p>' +
      (c.status === 'na' || c.status === 'hold' ? '' : '<p><b>Market quotation required.</b></p>') +
      '<details><summary>More details</summary><p>' + esc(p.function) + '.</p>' + (p.overlapGroup ? '<p>Overlaps with other ' + p.overlapGroup + ' parts or assemblies: count it only once.</p>' : '') +
      (p.partNumber ? '<p>Part number: ' + esc(p.partNumber) + (p.partNumberNote ? ' (' + esc(p.partNumberNote) + ')' : '') + '</p>' : '') + (p.safety ? '<p>Safety: ' + esc(p.safety) + '</p>' : '') +
      (price && c.status !== 'hold' ? '<p>New part retail price: ' + esc(price.currency) + ' ' + price.newOemPrice + ' (US store, not a resale value). ' + link(price.sourceUrl, 'Source') + '</p>' : '') +
      (t ? '<p>Proposed test (unverified draft): ' + esc(t.method) + '</p>' : '') + '<p>Listed by ' + esc(p.sourceType) + ', not fully verified. ' + link(p.sourceUrl, 'Source') + '</p></details></article>';
  }).join('') + '</div>';
}
function draw() {
  var box = document.getElementById('rp');
  if (!box) return;
  if (failed) { box.innerHTML = '<div class="card"><p>ReParts data could not be loaded.</p><button type="button" class="btn btn-primary" data-rpact="retry">Retry</button></div>'; return; }
  if (!db) { box.innerHTML = '<p role="status">Loading…</p>'; return; }
  var cat = db.cats.filter(function (c) { return c.id === s.category; })[0], brands = db.devices.map(function (d) { return d.brand; }).filter(function (b, i, a) { return a.indexOf(b) === i; }), d = device();
  var html = '<div class="card"><h2>1. Identify your device</h2><div class="filters">' + select('category', 'Category', db.cats.map(function (c) { return [c.id, c.name]; }), s.category);
  if (cat && cat.researched) {
    html += select('brand', 'Manufacturer', brands.map(function (b) { return [b, b]; }), s.brand) + '<label>Model (type to search)<input data-rp="model" list="rp-models" value="' + esc(s.model) + '"></label><datalist id="rp-models">' + db.devices.filter(function (x) { return x.brand === s.brand; }).map(function (x) { return '<option value="' + esc(x.model) + '">'; }).join('') + '</datalist>' +
      '<label>Purchase year (optional)<input data-rp="year" inputmode="numeric" maxlength="4" value="' + esc(s.year) + '"></label></div>';
    if (d) html += '<p>Model numbers: ' + esc(d.modelCodes || 'not recorded') + '. ' + esc(d.variantNotes || '') + ' Check yours in the phone settings or on the box.</p>';
    html += '<p>' + link('https://github.com/ateebalam/RELOOP/issues/new?title=' + encodeURIComponent('Missing model: ' + s.brand + ' ' + s.model), 'Report a missing model') + ' (public: add no personal details)</p></div>';
    if (d && !d.componentsResearched) html += result(d);
    else if (d) {
      var all = window.RePartsEngine.questions.every(function (q) { return s.a[q[0]]; });
      html += '<div class="card"><h2>2. Describe its condition</h2><div class="filters">' + window.RePartsEngine.questions.map(function (q) { return select('a.' + q[0], q[1], q[2], s.a[q[0]]); }).join('') + '</div><button type="button" class="btn btn-primary" data-rpact="assess"' + (all ? '' : ' disabled') + '>Assess components</button></div>' + (s.done && all ? result(d) : '');
    } else if (s.model) html += '<div class="card">No exact match. ReParts will not guess from a similar model name.</div>';
  } else html += '</div><p>This category is not yet researched.</p></div>';
  box.innerHTML = html;
}
function view() {
  return '<div class="page"><div class="wrap"><span class="kicker">ReLoop ReParts</span><h1 tabindex="-1" data-focus>Which parts might still have value?</h1><p class="dirnote">Early version: a few smartphone models only. Identify, assess, then ask a qualified business for a quote. Buyer matching is not available yet.</p><div id="rp"></div>' +
    '<div class="card dirguide"><h2>Data safety</h2><p>Back up, sign out and erase before handover. A phone that will not power on still holds data: ask for written proof of sanitisation or destruction, and agree to it first. Never share passwords, PINs or OTPs.</p><h2>Batteries</h2><p>Do not charge, puncture or post a swollen or hot battery. Give it to a qualified handler.</p><h2>How ReLoop plans to earn</h2><p>Commission, business leads, subscriptions and diagnostic referrals. No payments are taken today, and ReLoop does not buy or store parts.</p></div></div></div>';
}
function change(e) {
  var k = e.target.getAttribute && e.target.getAttribute('data-rp');
  if (!k) return;
  var v = e.target.value;
  if (k.indexOf('a.') === 0) s.a[k.slice(2)] = v;
  else { s[k] = v; if (k === 'brand') s.model = ''; if (k !== 'year') s.a = {}; }
  s.done = false; draw();
}
document.addEventListener('change', change);
document.addEventListener('click', function (e) {
  var x = e.target.closest('[data-rpact]');
  if (!x) return;
  if (x.getAttribute('data-rpact') === 'assess') s.done = true; else load();
  draw();
});
window.RePartsPage = { view: view, mount: function () { load(); draw(); } };
})();
