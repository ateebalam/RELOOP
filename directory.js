/* ReLoop: Delhi service provider directory. Data lives in data/*.json. */
(function () {
'use strict';
var TABS = { recycler: ['Recyclers & Dismantlers', ['recycler', 'dismantler']], collection: ['Find a Collection Centre', ['collection-centre']], repair: ['Find a Repair Centre', ['repair-authorised', 'repair-independent']], refurb: ['Refurbishment & Reuse', ['refurbisher']], resale: ['Resale guidance', []], donate: ['Donation guidance', []] };
var GUIDE = { refurb: 'Reuse it only if the battery is healthy. A refurbisher may assess or restore it; call to ask.', resale: 'Back up, sign out and erase before selling. State the model and faults honestly. Never share passwords or OTPs. No resale partners are listed yet.', donate: 'Confirm the recipient needs a working device. Back up, sign out and erase it first. No donation organisations are listed yet.' };
var DEVICES = { phone: 'Smartphone', laptop: 'Laptop', tablet: 'Tablet', audio: 'Earphones & headphones', watch: 'Smartwatch & band', charger: 'Chargers & cables' };
var ACT = { collection: 'Collection', dismantling: 'Dismantling', refurbishing: 'Refurbishing', recycling: 'Recycling', repair: 'Repair' };
var tab = 'recycler', f = { area: '', pin: '', name: '', device: '', service: '', status: '' }, data = null, failed = false, loading = false, ctx = null;
function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function web(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }
function link(u, t) { return web(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a>' : ''; }
function has(a, b) { return String(a || '').toLowerCase().indexOf(b.trim().toLowerCase()) >= 0; }
function load() {
  if (data || loading) return;
  loading = true; failed = false;
  Promise.all(['db/recyclers', 'db/collection_centres', 'db/refurbishers', 'db/repair_centres', 'repair-centres', 'db/brands'].map(function (n) {
    return fetch('data/' + n + '.json').then(function (r) { if (!r.ok) throw new Error(n); return r.json(); });
  })).then(function (d) {
    if (!d.slice(0, 4).every(Array.isArray) || !d[4] || !Array.isArray(d[4].officialLocators) || !Array.isArray(d[5])) throw new Error('format');
    data = { list: d[0].concat(d[1], d[2], d[3]).filter(function (p) { return p && typeof p.name === 'string' && typeof p.category === 'string'; }).filter(function (p, i, all) { return all.findIndex(function (q) { return q.id === p.id; }) === i; }), locators: d[4].officialLocators.concat(d[5].filter(function (b) { return b.serviceLocatorUrl && !d[4].officialLocators.some(function (l) { return b.brand.toLowerCase().indexOf(l.brand.toLowerCase()) === 0; }); }).map(function (b) { return { brand: b.brand, devices: Object.keys(DEVICES), url: b.serviceLocatorUrl }; })) };
  }).catch(function () { failed = true; }).then(function () { loading = false; draw(); });
}
function stale(p) { return p.registrationStatus === 'expired' || (p.registrationStatus === 'verified' && !(Date.now() - Date.parse(p.lastVerified) < 365 * 864e5)); }
function card(p) {
  var ok = p.registrationStatus === 'verified' && !stale(p);
  var line = function (l, v) { return v ? '<p><b>' + l + ':</b> ' + esc(v) + '</p>' : ''; };
  return '<article class="card prov"><h3>' + esc(p.name || 'Name not available') + '</h3><p class="ptype">' + esc(String(p.category || '').replace(/-/g, ' ')) + '</p><p><span class="chip">' + (ok ? 'Verified' : p.registrationStatus === 'pending-verification' ? 'Pending verification' : 'Verification required') + '</span></p>' +
    (p.category === 'dismantler' ? '<p><b>Note:</b> takes devices apart. It is not a final recycling plant.</p>' : '') + line('Services', (p.services || []).map(function (x) { return ACT[x] || x; }).join(', ')) + line('Address', [p.address, p.city, p.state, p.pincode].filter(Boolean).join(', ')) +
    line('Collection address', p.collectionAddress) + line('Processing facility', p.facilityAddress) +
    line('Accepts', (p.acceptedDevices || []).map(function (d) { return DEVICES[d] || d; }).join(', ') || 'Compatibility not confirmed') +
    (p.phone ? '<p><b>Phone' + (ok ? '' : ' (listed, not confirmed)') + ':</b> <a href="tel:' + esc(p.phone) + '">' + esc(p.phone) + '</a></p>' : line('Phone', 'Not available')) + line('Verification', String(p.verificationStatus || 'unverified').replace(/_/g, ' ') + ' (' + (p.confidence || 'low') + ' confidence)') + line('Pickup', 'Not verified, contact provider') + line('Email', p.email) + line('Note', p.verificationNotes) + line('Last verified', p.lastVerified || 'Not yet') +
    '<p class="plinks">' + link(p.website, 'Website') + link(p.sourceUrl, 'Source') + link('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.name + ' ' + (p.collectionAddress || p.address || '')), 'Map') + '</p></article>';
}
function draw() {
  var box = document.getElementById('dir-results'), btn = document.getElementById('dir-go');
  if (!box) return;
  btn.disabled = loading;
  if (failed) { box.innerHTML = '<div class="card"><p>The directory data could not be loaded.</p><button type="button" class="btn btn-primary" data-dact="retry">Retry</button></div>'; return; }
  if (!data) { box.innerHTML = '<p>Loading directory data…</p>'; return; }
  var rows = data.list.filter(function (p) {
    var dev = p.acceptedDevices || [];
    return p.visibility === 'public' && TABS[tab][1].indexOf(p.category) >= 0 && has([p.address, p.collectionAddress, p.city].join(' '), f.area) && has([p.pincode, p.collectionAddress].join(' '), f.pin.length === 6 ? f.pin.slice(0, 3) : f.pin) && (!f.service || (p.services || []).indexOf(f.service) >= 0) && has(p.name, f.name) && (!ctx || !ctx.brand || !p.acceptedBrands || p.acceptedBrands.indexOf(ctx.brand) >= 0) && (!f.status || p.registrationStatus === f.status) && (!f.device || !dev.length || dev.indexOf(f.device) >= 0);
  });
  var ver = rows.filter(function (p) { return p.registrationStatus === 'verified' && !stale(p); });
  var old = rows.filter(stale);
  var pend = rows.filter(function (p) { return p.registrationStatus === 'pending-verification'; });
  var grid = function (a) {
    var kinds = { recycler: 'Recyclers', dismantler: 'Dismantlers', 'collection-centre': 'Collection centres', refurbisher: 'Refurbishers', 'repair-authorised': 'Authorised repair centres', 'repair-independent': 'Independent repairers' };
    return Object.keys(kinds).map(function (k) { var list = a.filter(function (p) { return p.category === k; }); return list.length ? '<h3>' + kinds[k] + '</h3><div class="provgrid">' + list.map(card).join('') + '</div>' : ''; }).join('');
  };
  var loc = [];
  if (tab === 'repair') {
    loc = data.locators.filter(function (l) { return (!f.device || l.devices.indexOf(f.device) >= 0) && has(l.brand, f.name); });
    var own = ctx && ctx.brand && loc.filter(function (l) { return l.brand.toLowerCase() === ctx.brand.toLowerCase(); });
    if (own && own.length) loc = own;
  }
  var html = '<p role="status"><b>Search complete (local ReLoop database):</b> ' + ver.length + ' verified, ' + pend.length + ' pending' + (tab === 'repair' ? ', ' + loc.length + ' official locator(s)' : '') + '.</p>';
  var vh = ver.length ? '<h2>Verified providers</h2>' + grid(ver) : '';
  var ph = pend.length ? '<h2>Pending verification</h2><p>Awaiting verification: contact and registration details not independently confirmed. Call before you visit.</p>' + grid(pend) : '';
  if (old.length) ph += '<h2>Expired verification</h2>' + grid(old);
  html += '<details class="dirnote"><summary>What do the statuses mean?</summary><p><b>Verified:</b> checked against an official source in the past year. <b>Pending:</b> taken from a published list but not yet confirmed. <b>Expired verification:</b> expired, or last checked over a year ago.</p></details>';
  html += vh + ph;
  if (loc.length) html += '<h2>Official manufacturer service locators</h2><p>Search your area or PIN code on the maker’s own site.</p><p class="plinks">' + loc.map(function (l) { return link(l.url, esc(l.brand)); }).join('') + '</p>';
  if (!rows.length && !loc.length) html += '<h2>No matching results</h2><p>Clear the filters or try another tab.</p>';
  html += '<h2>Official information</h2><p class="plinks">' + link('https://eprewaste.cpcb.gov.in/', 'CPCB portal') + link('https://dpcc.delhi.gov.in/dpcc/e-wastes', 'DPCC e-waste page') + '</p>';
  if (GUIDE[tab]) html = '<div class="card"><p>' + GUIDE[tab] + '</p></div>' + (tab === 'refurb' ? html : '');
  if (tab === 'resale') html += '<h2>Buyback services (not checked)</h2><p>Prices, model acceptance and pickup are not verified. Get a quote on their own site.</p><p class="plinks">' + link('https://www.cashify.in/', 'Cashify') + link('https://www.budli.in/', 'Budli') + '</p>';
  box.innerHTML = html;
}
function field(key, label) { return '<label>' + label + '<input type="search" data-f="' + key + '" value="' + esc(f[key]) + '"></label>'; }
function view() {
  var tabs = Object.keys(TABS).map(function (k) { return '<button type="button" data-dtab="' + k + '" aria-pressed="' + (k === tab) + '">' + TABS[k][0] + '</button>'; }).join('');
  var opts = Object.keys(DEVICES).map(function (k) { return '<option value="' + k + '"' + (f.device === k ? ' selected' : '') + '>' + DEVICES[k] + '</option>'; }).join('');
  return '<div class="page directory-page"><div class="wrap">' +
    '<div class="directory-heading"><div><span class="kicker">ReLoop directory</span><h1 tabindex="-1" data-focus>Find a Service</h1><p>Find e-waste recyclers, collection centres, repair providers and refurbishment options across Delhi and NCR.</p></div><span class="directory-region">Delhi &amp; NCR</span></div>' +
    (ctx ? '<p class="directory-context">Showing options related to your ' + esc([ctx.brand, ctx.model, DEVICES[ctx.device]].filter(Boolean).join(' ')) + '.</p>' : '') +
    '<div class="directory-layout"><section class="directory-main"><div class="directory-panel">' +
    '<div class="directory-panel-title"><div><b>Browse services</b><span>Choose a category, then refine your search.</span></div><span class="directory-search-icon">⌕</span></div>' +
    '<div class="directory-tabs" role="group" aria-label="Service category">' + tabs + '</div>' +
    '<div class="directory-filters">' + field('area', 'Area / locality') + field('pin', 'PIN code') + field('name', 'Provider or brand') +
    '<label>Device type<select data-f="device"><option value="">All devices</option>' + opts + '</select></label>' +
    '<label>Service offered<select data-f="service"><option value="">All services</option>' + Object.keys(ACT).map(function (k) { return '<option value="' + k + '"' + (f.service === k ? ' selected' : '') + '>' + ACT[k] + '</option>'; }).join('') + '</select></label>' +
    '<label>Verification status<select data-f="status"><option value="">Any status</option><option value="verified"' + (f.status === 'verified' ? ' selected' : '') + '>Verified</option><option value="pending-verification"' + (f.status === 'pending-verification' ? ' selected' : '') + '>Pending</option></select></label></div>' +
    '<div class="directory-search-actions"><button type="button" class="btn btn-primary" id="dir-go" data-dact="search">Search services</button><button type="button" class="btn btn-ghost" data-dact="clear">Clear filters</button></div></div>' +
    '<div class="directory-results-head"><div><h2>Service providers</h2><p>Check the status and contact the provider before visiting.</p></div></div><div id="dir-results" class="directory-results"><p>Loading directory data…</p></div>' +
    '</section><aside class="directory-map-panel"><div class="directory-map-head"><div><span class="kicker">Explore the region</span><h2>Delhi &amp; NCR map</h2></div><span class="directory-map-marker">⌖</span></div>' +
    '<iframe title="OpenStreetMap overview of Delhi and NCR" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=76.78%2C28.35%2C77.55%2C28.90&amp;layer=mapnik"></iframe>' +
    '<p class="directory-map-note">This is a regional overview, not a live map of verified provider pins. Use the Map link on a listing to locate that provider, and confirm its address before travelling.</p>' +
    '<a class="directory-map-open" href="https://www.openstreetmap.org/#map=10/28.6139/77.2090" target="_blank" rel="noopener">Open larger map ↗</a>' +
    '<div class="directory-visit-tip"><b>Before you visit</b><p>Call to confirm operating hours, accepted devices, collection charges and whether an appointment is required.</p></div></aside></div>' +
    '<p class="directory-disclaimer"><b>Verification matters:</b> A published directory entry is not proof that a facility is currently operating or authorised. Listings retain their source and verification status; confirm directly before handing over a device.</p>' +
    '</div></div>';
}
document.addEventListener('input', function (e) { var k = e.target.getAttribute('data-f'); if (k) f[k] = e.target.value; });
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute('data-f')) { load(); draw(); } });
document.addEventListener('click', function (e) {
  var x = e.target.closest('[data-dact]');
  if (!x) return;
  if (x.getAttribute('data-dact') === 'clear') { f = { area: '', pin: '', name: '', device: '', service: '', status: '' }; ctx = null; document.querySelectorAll('[data-f]').forEach(function (i) { i.value = ''; }); }
  if (x.getAttribute('data-dact') === 'search' && data) {
    var box = document.getElementById('dir-results');
    box.innerHTML = '<p role="status">Searching the local provider database…</p>';
    requestAnimationFrame(draw);
    return;
  }
  load(); draw();
});
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-dtab]');
  if (!b) return;
  tab = b.getAttribute('data-dtab');
  document.querySelectorAll('[data-dtab]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
  draw();
});
window.ReLoopDirectory = { prefill: function (path, a, pin) {
  tab = { repair: 'repair', recycle: 'recycler', reuse: 'refurb', resell: 'resale', donate: 'donate' }[path] || 'recycler';
  ctx = { device: a.device, brand: /^(Other|I don)/.test(a.brand || '') ? '' : a.brand, model: /^(I don|My model)/.test(a.model || '') ? '' : a.model };
  f = { area: '', pin: pin || '', name: '', device: a.device, service: '', status: '' };
}, view: view, mount: function () { load(); draw(); } };
})();
