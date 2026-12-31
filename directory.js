/* ReLoop: Delhi service provider directory. Data lives in data/*.json. */
(function () {
'use strict';
var TABS = { recycler: ['Recyclers & Dismantlers', ['recycler', 'dismantler']], collection: ['Find a Collection Centre', ['collection-centre']], repair: ['Find a Repair Centre', ['repair-authorised', 'repair-independent']], refurb: ['Refurbishment & Reuse', ['refurbisher']] };
var GUIDE = { refurb: 'Reuse it only if the battery is healthy. A refurbisher may assess or restore it; call to ask.', resale: 'Back up, sign out and erase before selling. State the model and faults honestly. Never share passwords or OTPs. No resale partners are listed yet.', donate: 'Confirm the recipient needs a working device. Back up, sign out and erase it first. No donation organisations are listed yet.' };
var DEVICES = { phone: 'Smartphone', laptop: 'Laptop', tablet: 'Tablet', audio: 'Earphones & headphones', watch: 'Smartwatch & band', charger: 'Chargers & cables' };
var ACT = { collection: 'Collection', dismantling: 'Dismantling', refurbishing: 'Refurbishing', recycling: 'Recycling', repair: 'Repair' };
var shown = 5, region = 'ncr', guide = '', tab = 'recycler', f = { area: '', pin: '', name: '', device: '', service: '', status: '' }, data = null, failed = false, loading = false, ctx = null;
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
function inNCR(p) { return p.state === 'Delhi' || /delhi|gurugram|gurgaon|noida|ghaziabad|faridabad|sonipat|\bnuh\b|hapur/i.test([p.city, p.address, p.collectionAddress].join(' ')); }
function card(p) {
  var ok = p.registrationStatus === 'verified' && !stale(p);
  var line = function (l, v) { return v ? '<p><b>' + l + ':</b> ' + esc(v) + '</p>' : ''; };
  var services = (p.services || []).map(function (x) { return ACT[x] || x; });
  return '<article class="card prov"><h3>' + esc(p.name || 'Name not available') + '</h3><p><span class="chip">' + (ok ? 'Verified' : p.registrationStatus === 'pending-verification' ? 'Verification pending' : 'Verification required') + '</span></p>' +
    line('Location', [p.city, p.state].filter(Boolean).join(', ') || 'Not available') + line('Main service', services[0] || String(p.category).replace(/-/g, ' ')) +
    '<p class="plinks">' + link(p.website, 'Website') + link(p.sourceUrl, 'Source') + '</p><details><summary>More details</summary>' +
    (ok ? '' : '<p>Verification pending. Please confirm directly with the provider before visiting.</p>') +
    (p.category === 'dismantler' ? '<p>Takes devices apart. It is not a final recycling plant.</p>' : '') +
    line('Other services', services.slice(1).join(', ')) + line('Address', [p.address, p.pincode].filter(Boolean).join(', ')) + line('Collection address', p.collectionAddress) + line('Processing facility', p.facilityAddress) +
    line('Accepts', (p.acceptedDevices || []).map(function (d) { return DEVICES[d] || d; }).join(', ') || 'Not confirmed') +
    (p.phone ? '<p><b>Phone' + (ok ? '' : ' (not confirmed)') + ':</b> <a href="tel:' + esc(p.phone) + '">' + esc(p.phone) + '</a></p>' : '') + line('Email', p.email) +
    line('Source type', String(p.verificationStatus || '').replace(/_/g, ' ')) + line(ok ? 'Verified on' : 'Research date', p.lastVerified) +
    '<p class="plinks">' + link('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.name + ' ' + (p.collectionAddress || p.address || '')), 'Map') + '</p></details></article>';
}
function draw() {
  var box = document.getElementById('dir-results'), btn = document.getElementById('dir-go');
  if (!box) return;
  btn.disabled = loading;
  if (failed) { box.innerHTML = '<div class="card"><p>The directory data could not be loaded.</p><button type="button" class="btn btn-primary" data-dact="retry">Retry</button></div>'; return; }
  if (!data) { box.innerHTML = '<p>Loading directory data…</p>'; return; }
  var rows = data.list.filter(function (p) {
    var dev = p.acceptedDevices || [];
    return p.visibility === 'public' && (region === 'all' || inNCR(p)) && TABS[tab][1].indexOf(p.category) >= 0 && has([p.address, p.collectionAddress, p.city].join(' '), f.area) && has([p.pincode, p.collectionAddress].join(' '), f.pin.length === 6 ? f.pin.slice(0, 3) : f.pin) && (!f.service || (p.services || []).indexOf(f.service) >= 0) && has(p.name, f.name) && (!ctx || !ctx.brand || !p.acceptedBrands || p.acceptedBrands.indexOf(ctx.brand) >= 0) && (!f.status || p.registrationStatus === f.status) && (!f.device || !dev.length || dev.indexOf(f.device) >= 0);
  });
  var total = rows.length, known = function (p) { return (p.acceptedDevices || []).indexOf(f.device) >= 0 ? 0 : 1; };
  rows.sort(function (x, y) { return (x.registrationStatus === 'verified' ? 0 : 1) - (y.registrationStatus === 'verified' ? 0 : 1) || (f.device ? known(x) - known(y) : 0); });
  var verifiedTotal = rows.filter(function (p) { return p.registrationStatus === 'verified' && !stale(p); }).length, pendingTotal = rows.filter(function (p) { return p.registrationStatus === 'pending-verification'; }).length;
  rows = rows.slice(0, shown);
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
  var html = '<p role="status"><b>Search complete (local ReLoop database):</b> ' + verifiedTotal + ' verified, ' + pendingTotal + ' pending' + (tab === 'repair' ? ', ' + loc.length + ' official locator(s)' : '') + '.</p>';
  var vh = ver.length ? '<h2>Verified providers</h2>' + grid(ver) : '';
  var ph = pend.length ? '<h2>Pending verification</h2><p>Awaiting verification: contact and registration details not independently confirmed. Call before you visit.</p>' + grid(pend) : '';
  if (old.length) ph += '<h2>Expired verification</h2>' + grid(old);
  html += '<details class="dirnote"><summary>What do the statuses mean?</summary><p><b>Verified:</b> checked against an official source in the past year. <b>Pending:</b> taken from a published list but not yet confirmed. <b>Expired verification:</b> expired, or last checked over a year ago.</p></details>';
  html += vh + ph;
  if (f.pin) {
    var pin = f.pin.trim();
    if (!/^\d{6}$/.test(pin)) html = '<p class="alert warn" role="alert">Enter a valid 6-digit PIN code.</p>';
    else if (rows.length && !rows.some(function (p) { return [p.pincode, p.collectionAddress].join(' ').indexOf(pin) >= 0; })) html = '<p role="status"><b>No shown listing is in PIN ' + pin + '.</b> These share its first three digits. They are not sorted by distance.</p>' + html;
  }
  if (loc.length) html += '<h2>Official manufacturer service locators</h2><p>Search your area or PIN code on the maker’s own site.</p><p class="plinks">' + loc.map(function (l) { return link(l.url, esc(l.brand)); }).join('') + '</p>';
  if (!rows.length && !loc.length) html += '<h2>No matching results</h2><p>Clear the filters or try another tab.</p>';
  html += '<h2>Official information</h2><p class="plinks">' + link('https://eprewaste.cpcb.gov.in/', 'CPCB portal') + link('https://dpcc.delhi.gov.in/dpcc/e-wastes', 'DPCC e-waste page') + '</p>';
  if (GUIDE[tab]) html = '<div class="card"><p>' + GUIDE[tab] + '</p></div>' + html;
  html = '<p class="dirnote"><b>' + (region === 'ncr' ? 'Region: Delhi NCR.' : 'Region: all regions.') + '</b> Listings are research leads, not confirmed service availability. Contact the provider before travelling or handing over a device.' + (verifiedTotal ? '' : ' No listing here is verified yet.') + '</p>' + html;
  if (total > rows.length) html += '<p><button type="button" class="btn btn-ghost" data-dact="more">Show more providers (' + rows.length + ' of ' + total + ')</button></p>';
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
    '<label>Region<select data-f="region"><option value="ncr"' + (region === 'ncr' ? ' selected' : '') + '>Delhi NCR</option><option value="all"' + (region === 'all' ? ' selected' : '') + '>All regions</option></select></label>' +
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
    '<section class="card dirguide"><h2>Resale and donation guidance</h2><p>Information only, not verified provider listings.</p><details' + (guide === 'resale' ? ' open' : '') + '><summary>Resale</summary><p>' + GUIDE.resale + '</p><p class="plinks">' + link('https://www.cashify.in/', 'Cashify') + link('https://www.budli.in/', 'Budli') + '</p></details><details' + (guide === 'donate' ? ' open' : '') + '><summary>Donation</summary><p>' + GUIDE.donate + '</p></details></section>' +
    '<p class="directory-disclaimer"><b>Verification matters:</b> A published directory entry is not proof that a facility is currently operating or authorised. Listings retain their source and verification status; confirm directly before handing over a device.</p>' +
    '</div></div>';
}
document.addEventListener('input', function (e) { var k = e.target.getAttribute('data-f'); if (k) { shown = 5; if (k === 'region') region = e.target.value; else f[k] = e.target.value; } });
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute('data-f')) { load(); draw(); } });
document.addEventListener('click', function (e) {
  var x = e.target.closest('[data-dact]');
  if (!x) return;
  if (x.getAttribute('data-dact') === 'more') { shown += 5; draw(); return; }
  shown = 5;
  if (x.getAttribute('data-dact') === 'clear') { region = 'ncr'; f = { area: '', pin: '', name: '', device: '', service: '', status: '' }; ctx = null; document.querySelectorAll('[data-f]').forEach(function (i) { i.value = i.getAttribute('data-f') === 'region' ? 'ncr' : ''; }); }
  if (x.getAttribute('data-dact') === 'search' && data) {
    var box = document.getElementById('dir-results');
    if (f.pin && !/^\d{1,6}$/.test(f.pin.trim())) { box.innerHTML = '<p role="alert">A PIN code uses digits only, up to six. Correct it and search again.</p>'; return; }
    box.innerHTML = window.ReLoopTax.busy('Searching the local provider database…');
    requestAnimationFrame(draw);
    return;
  }
  load(); draw();
});
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-dtab]');
  if (!b) return;
  tab = b.getAttribute('data-dtab'); shown = 5;
  document.querySelectorAll('[data-dtab]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
  draw();
});
window.ReLoopDirectory = { prefill: function (path, a, pin) {
  guide = path === 'resell' ? 'resale' : path === 'donate' ? 'donate' : ''; shown = 5;
  tab = { repair: 'repair', recycle: 'recycler', reuse: 'refurb' }[path] || 'recycler';
  ctx = { device: a.device, brand: /^(Other|I don)/.test(a.brand || '') ? '' : a.brand, model: /^(I don|My model)/.test(a.model || '') ? '' : a.model };
  f = { area: '', pin: pin || '', name: '', device: a.device, service: '', status: '' };
}, view: view, mount: function () { load(); draw(); } };
})();
