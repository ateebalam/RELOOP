/* ReLoop: Delhi service provider directory. Data lives in data/*.json. */
(function () {
'use strict';
var TABS = { recycler: ['Find a Recycler', ['recycler', 'dismantler']], collection: ['Find a Collection Centre', ['collection-centre']], repair: ['Find a Repair Centre', ['repair-authorised', 'repair-independent', 'refurbisher']] };
var DEVICES = { phone: 'Smartphone', laptop: 'Laptop', tablet: 'Tablet', audio: 'Earphones & headphones', watch: 'Smartwatch & band', charger: 'Chargers & cables' };
var ACT = { collection: 'Collection', dismantling: 'Dismantling', refurbishing: 'Refurbishing', recycling: 'Recycling', repair: 'Repair' };
var tab = 'recycler', f = { area: '', pin: '', name: '', device: '' }, data = null, failed = false, loading = false;
function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function web(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }
function link(u, t) { return web(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a>' : ''; }
function has(a, b) { return String(a || '').toLowerCase().indexOf(b.trim().toLowerCase()) >= 0; }
function load() {
  if (data || loading) return;
  loading = true; failed = false;
  Promise.all(['recyclers', 'collection-centres', 'companies', 'repair-centres'].map(function (n) {
    return fetch('data/' + n + '.json').then(function (r) { if (!r.ok) throw new Error(n); return r.json(); });
  })).then(function (d) {
    data = { list: d[0].concat(d[1], d[2], d[3].providers), locators: d[3].officialLocators };
  }).catch(function () { failed = true; }).then(function () { loading = false; draw(); });
}
function card(p) {
  var line = function (label, v) { return v ? '<p><b>' + label + ':</b> ' + esc(v) + '</p>' : ''; };
  var devices = (p.acceptedDevices || []).map(function (d) { return DEVICES[d] || d; }).join(', ');
  var services = (p.services || []).map(function (s) { return '<span class="chip">' + esc(ACT[s] || s) + '</span>'; }).join('');
  var address = [p.address, p.city, p.state, p.pincode].filter(Boolean).join(', ');
  return '<article class="card prov"><h3>' + esc(p.name || 'Name not available') + '</h3><p class="ptype">' + esc(String(p.category || '').replace(/-/g, ' ')) + ' · Verified' + (p.lastVerified ? ' on ' + esc(p.lastVerified) : '') + '</p><div class="chips">' + services + '</div>' +
    line('Location', address || 'Not available') + line('Collection address', p.collectionAddress) + line('Processing facility', p.facilityAddress) +
    line('Accepts', devices || 'Not confirmed, ask the provider') + line('Registration ID', p.registrationId) + line('Phone', p.phone || 'Not available') +
    '<p class="plinks">' + link(p.website, 'Website') + link(p.sourceUrl, 'Source') + '</p></article>';
}
function draw() {
  var box = document.getElementById('dir-results');
  if (!box) return;
  if (failed) { box.innerHTML = '<div class="card">The directory could not be loaded. Check your connection and open this page again.</div>'; return; }
  if (!data) { box.innerHTML = '<p>Loading directory…</p>'; return; }
  var rows = data.list.filter(function (p) {
    if (p.visibility !== 'public' || p.registrationStatus !== 'verified' || TABS[tab][1].indexOf(p.category) < 0) return false;
    return has([p.address, p.collectionAddress, p.city].join(' '), f.area) && has(p.pincode, f.pin) && has(p.name, f.name) && (!f.device || (p.acceptedDevices || []).indexOf(f.device) >= 0);
  });
  var html = rows.length ? '<div class="provgrid">' + rows.map(card).join('') + '</div>' : '<div class="card">No verified providers match yet. Listings appear only after they have been checked. Try clearing the search.</div>';
  if (tab === 'repair') {
    var loc = data.locators.filter(function (l) { return (!f.device || l.devices.indexOf(f.device) >= 0) && has(l.brand, f.name); });
    html += '<h2>Official manufacturer service locators</h2><p>Search your area or PIN code on the maker’s own site.</p><p class="plinks">' + (loc.map(function (l) { return link(l.url, esc(l.brand)); }).join('') || 'No locator listed for this search.') + '</p>';
  }
  box.innerHTML = html;
}
function field(key, label) { return '<label>' + label + '<input type="search" data-f="' + key + '" value="' + esc(f[key]) + '"></label>'; }
function view() {
  var tabs = Object.keys(TABS).map(function (k) { return '<button type="button" data-dtab="' + k + '" aria-pressed="' + (k === tab) + '">' + TABS[k][0] + '</button>'; }).join('');
  var opts = Object.keys(DEVICES).map(function (k) { return '<option value="' + k + '"' + (f.device === k ? ' selected' : '') + '>' + DEVICES[k] + '</option>'; }).join('');
  return '<div class="page"><div class="wrap"><span class="kicker">Delhi directory</span><h1 tabindex="-1" data-focus>Find a Service</h1><p class="dirnote">Collection and dismantling locations are not recycling plants. Confirm details with the provider before you visit.</p>' +
    '<div class="tabs">' + tabs + '</div><div class="filters">' + field('area', 'Area') + field('pin', 'PIN code') + field('name', 'Provider name') + '<label>Device category<select data-f="device"><option value="">All devices</option>' + opts + '</select></label></div><div id="dir-results" aria-live="polite"></div></div></div>';
}
document.addEventListener('input', function (e) { var k = e.target.getAttribute('data-f'); if (k) { f[k] = e.target.value; draw(); } });
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-dtab]');
  if (!b) return;
  tab = b.getAttribute('data-dtab');
  document.querySelectorAll('[data-dtab]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
  draw();
});
window.ReLoopDirectory = { view: view, mount: function () { load(); draw(); } };
})();
