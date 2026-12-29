/* Shared helpers for ReParts and DataSafe. Category IDs come from data/intel/categories.json. */
(function () {
'use strict';
var GROUPS = [['Phones', ['smartphone', 'feature-phone']], ['Computers', ['laptop', 'desktop', 'all-in-one']], ['Tablets and reading devices', ['tablet', 'e-reader']], ['Wearables', ['smartwatch', 'fitness-band']],
  ['Audio', ['earbuds', 'wired-earphones', 'headphones', 'bt-speaker', 'home-audio']], ['Power accessories', ['charger', 'cable', 'power-bank', 'battery']], ['Displays', ['monitor', 'television']], ['Office devices', ['printer', 'scanner']],
  ['Imaging', ['camera', 'video-camera']], ['Gaming', ['console', 'controller']], ['Storage', ['ext-hdd', 'ext-ssd', 'usb-storage', 'memory-card']], ['Networking and backup', ['router', 'modem', 'switch', 'ups']], ['Other', ['other']]];
/* IDs used by the assessment model list and the service directory */
var APP = { smartphone: 'phone', 'feature-phone': 'phone', laptop: 'laptop', tablet: 'tablet', smartwatch: 'watch', 'fitness-band': 'watch', earbuds: 'audio', 'wired-earphones': 'audio', headphones: 'audio', 'bt-speaker': 'audio', charger: 'charger', cable: 'charger' };
var SUB = { smartphone: ['Android phone', 'iPhone'], laptop: ['Windows laptop', 'MacBook', 'Chromebook', 'Linux laptop'], desktop: ['Windows PC', 'Mac', 'Linux PC'], 'all-in-one': ['Windows PC', 'Mac', 'Linux PC'], tablet: ['Android tablet', 'iPad'], 'e-reader': ['Kindle', 'Kobo', 'Other e-reader'] };
/* storage types, not device categories */
var STORAGE = [['hdd', 'Hard disk (HDD)'], ['sata', 'SATA SSD'], ['nvme', 'NVMe SSD'], ['emmc', 'eMMC'], ['soldered', 'Soldered flash storage']];
/* "OnePlus 12" and "12" are the same model; "S24" and "S24 Ultra" are not */
function modelKey(brand, model) { var m = String(model || '').toLowerCase().replace(/\s+/g, ' ').trim(), b = String(brand || '').toLowerCase(); return b && m.indexOf(b + ' ') === 0 ? m.slice(b.length + 1) : m; }
function findModel(devices, brand, text) {
  var want = modelKey(brand, text), code = String(text || '').trim().toLowerCase();
  if (!want) return null;
  return devices.filter(function (d) { return d.brand === brand && modelKey(brand, d.model) === want; })[0] ||
    devices.filter(function (d) { return d.brand === brand && code.length > 3 && String(d.modelNumber || '').toLowerCase().split(/[\s,;()]+/).indexOf(code) >= 0; })[0] || null;
}
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function link(u, t) { return /^https?:\/\//.test(u || '') ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + '</a>' : ''; }
function words(v) { return String(v || '').replace(/_/g, ' ').toLowerCase(); }
function options(list, value) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === value ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
function categoryOptions(cats, value) {
  return GROUPS.map(function (g) {
    var list = g[1].map(function (id) { return cats.filter(function (c) { return c.id === id; })[0]; }).filter(Boolean);
    return '<optgroup label="' + esc(g[0]) + '">' + options(list.map(function (c) { return [c.id, c.name]; }), value) + '</optgroup>';
  }).join('');
}
function json(path) { return fetch(path).then(function (r) { if (!r.ok) throw new Error(path); return r.json(); }); }
function busy(text) { return '<p class="busy" role="status"><span class="spinner" aria-hidden="true"></span>' + esc(text) + '</p>'; }
/* lets the browser paint a status message before local matching runs; adds no artificial delay */
function painted() { return new Promise(function (done) { requestAnimationFrame(function () { requestAnimationFrame(done); }); }); }
window.ReLoopTax = { groups: GROUPS, app: APP, sub: SUB, storage: STORAGE, modelKey: modelKey, findModel: findModel, esc: esc, link: link, words: words, options: options, categoryOptions: categoryOptions, json: json, busy: busy, painted: painted };
})();
