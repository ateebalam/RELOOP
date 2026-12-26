/* ReLoop: brand and model steps, and next practical steps. */
(function () {
'use strict';
var db = { brands: {}, models: [] }, listed = [];
Promise.all(['collection-centres', 'recyclers', 'companies'].map(function (n) { return fetch('data/' + n + '.json').then(function (r) { return r.json(); }); })).then(function (d) {
  listed = [].concat(d[0], d[1], d[2]).filter(function (p) { return p.visibility === 'public' && p.category !== 'refurbisher' && /^(verified|pending-verification)$/.test(p.registrationStatus); });
  if (location.hash === '#results') window.dispatchEvent(new HashChangeEvent('hashchange'));
}).catch(function () {});
fetch('data/devices.json').then(function (r) { return r.json(); }).then(function (d) {
  db = d;
  if (/^#(brand|model|results)$/.test(location.hash)) window.dispatchEvent(new HashChangeEvent('hashchange'));
}).catch(function () {});
function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function page(steps, title, inner, back, next) {
  return '<div class="page"><div class="wrap">' + steps + '<div class="card q-card"><h1 tabindex="-1" data-focus>' + title + '</h1>' + inner +
    '<div class="q-nav"><button type="button" class="btn btn-ghost btn-sm" data-go="' + back + '">Back</button>' + next + '</div></div></div></div>';
}
function brand(a, steps) {
  var list = (db.brands[a.device] || []).concat('Other', "I don't know");
  return page(steps, 'Who made it?', '<div class="pills">' + list.map(function (b) { return '<label class="pill"><input type="radio" name="brand" value="' + esc(b) + '"' + (a.brand === b ? ' checked' : '') + '><span>' + esc(b) + '</span></label>'; }).join('') + '</div>', 'device',
    '<button type="button" class="btn btn-primary" id="next" data-go="model"' + (a.brand ? '' : ' disabled') + '>Continue</button>');
}
function model(a, steps) {
  var opts = db.models.filter(function (m) { return m.category === a.device && m.manufacturer === a.brand; });
  var quick = ['My model is not listed', "I don't know my model"].map(function (v) { return '<button type="button" class="btn btn-ghost btn-sm" data-action="model" data-value="' + esc(v) + '">' + v + '</button>'; }).join(' ');
  return page(steps, 'Which model?', '<label for="model">Type to search, or enter your own (optional)</label><input id="model" class="modelbox" list="models" autocomplete="off" value="' + esc(a.model) + '"><datalist id="models">' + opts.map(function (m) { return '<option value="' + esc(m.model) + '">'; }).join('') + '</datalist><p>' + quick + '</p>', 'brand',
    '<button type="button" class="btn btn-primary" data-go="condition">Continue</button>');
}
var TEXT = {
  repair: 'Compare the maker’s authorised service with an independent repairer, and ask for a quote first. Back up your data before handing it over.',
  recycle: 'Use a collection point or registered recycling channel. Confirm registration before handover. Do not put batteries or devices in household waste.',
  resell: 'Back up, sign out of accounts and erase the device before selling. Meet buyers safely and never share passwords or OTPs.',
  donate: 'Ask a known school or charity whether it needs this device. Back up, sign out and erase it first. No donation listings are verified yet.',
  reuse: 'Try it as a media player, offline study device, spare or home-control screen, only if the battery is healthy.'
};
function next(a, path) {
  var mine = db.models.filter(function (m) { return m.manufacturer === a.brand && m.category === a.device; });
  var exact = mine.filter(function (m) { return m.model === a.model; })[0];
  var pick = exact || mine[0] || {};
  var link = function (u, t) { return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a> ' : ''; };
  var erase = a.cond === 'dead' ? '<p><b>Your data may still be on this device.</b> It cannot be factory reset without power. Consider repair, data recovery, professional sanitisation or storage destruction.</p>'
    : (path === 'resell' || path === 'donate' || path === 'recycle') && pick.eraseUrl ? '<p>' + link(pick.eraseUrl, 'Official ' + esc(a.brand) + ' erase instructions') + '</p>' : '';
  var who = path === 'recycle' && listed.length ? '<h3>Where you can take it</h3><p>Phone numbers and addresses come from an official list. Pending entries are not confirmed, so call first.</p>' + listed.slice(0, 3).map(function (p) {
    return '<p><b>' + esc(p.name) + '</b> (' + esc(p.category.replace('-', ' ')) + ', ' + (p.registrationStatus === 'verified' ? 'verified' : 'pending verification') + ')<br>' + esc(p.collectionAddress || p.address) + '<br><a href="tel:' + esc(p.phone) + '">' + esc(p.phone) + '</a></p>';
  }).join('') : path === 'repair' ? '<h3>Where to repair it</h3><p>Use the maker’s official locator for an authorised centre’s address and number. No repair shops are listed in ReLoop yet.</p>' : '';
  return '<div class="card nextsteps"><h2>Your Next Practical Steps</h2><p>' + TEXT[path] + '</p>' + erase + who + '<p>' + link(pick.supportUrl, esc(a.brand) + ' service and support') + '</p>' +
    (path === 'repair' || path === 'recycle' ? '<button type="button" class="btn btn-primary" data-action="find" data-for="' + path + '">Find a Service for My Device</button>' : '') + '</div>';
}
window.ReLoopFlow = { brand: brand, model: model, next: next };
})();
