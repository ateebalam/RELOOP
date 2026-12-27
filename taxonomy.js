/* Shared helpers for ReParts and DataSafe. Category IDs come from data/intel/categories.json. */
(function () {
'use strict';
var GROUPS = [['Phones', ['smartphone', 'feature-phone']], ['Computers', ['laptop', 'desktop', 'all-in-one']], ['Tablets and reading devices', ['tablet', 'e-reader']], ['Wearables', ['smartwatch', 'fitness-band']],
  ['Audio', ['earbuds', 'wired-earphones', 'headphones', 'bt-speaker', 'home-audio']], ['Power accessories', ['charger', 'cable', 'power-bank', 'battery']], ['Displays', ['monitor', 'television']], ['Office devices', ['printer', 'scanner']],
  ['Imaging', ['camera', 'video-camera']], ['Gaming', ['console', 'controller']], ['Storage', ['ext-hdd', 'ext-ssd', 'usb-storage']], ['Networking and backup', ['router', 'modem', 'switch', 'ups']], ['Other', ['other']]];
/* IDs used by the assessment model list and the service directory */
var APP = { smartphone: 'phone', 'feature-phone': 'phone', laptop: 'laptop', tablet: 'tablet', smartwatch: 'watch', 'fitness-band': 'watch', earbuds: 'audio', 'wired-earphones': 'audio', headphones: 'audio', 'bt-speaker': 'audio', charger: 'charger', cable: 'charger' };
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
window.ReLoopTax = { groups: GROUPS, app: APP, esc: esc, link: link, words: words, options: options, categoryOptions: categoryOptions, json: json, busy: busy, painted: painted };
})();
