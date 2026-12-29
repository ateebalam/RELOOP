/* ReLoop: brand and model steps, and next practical steps. */
(function () {
'use strict';
var db = { brands: {}, models: [] }, listed = [];
Promise.all(['db/collection_centres', 'db/recyclers'].map(function (n) { return fetch('data/' + n + '.json').then(function (r) { return r.json(); }); })).then(function (d) {
  listed = [].concat(d[0], d[1]).filter(function (p) { return /^(Delhi|Haryana|Uttar Pradesh)$/.test(p.state) && p.phone; }).filter(function (p) { return p.visibility === 'public' && p.category !== 'refurbisher' && /^(verified|pending-verification)$/.test(p.registrationStatus); });
  if (location.hash === '#results') window.dispatchEvent(new HashChangeEvent('hashchange'));
}).catch(function () {});
/* the assessment's model list plus the shared research database, so one model has one entry and one ID */
var APP = window.ReLoopTax.app, key = window.ReLoopTax.modelKey;
function read(n) { return fetch('data/' + n + '.json').then(function (r) { return r.json(); }); }
Promise.all([read('devices'), read('v24/devices').catch(function () { return []; })]).then(function (d) {
  var brands = (d[0] && d[0].brands) || {};
  var models = (d[0] && Array.isArray(d[0].models) ? d[0].models : []).filter(function (m) { return m && typeof m.model === 'string' && typeof m.manufacturer === 'string'; });
  Object.keys(brands).forEach(function (c) { if (brands[c].indexOf('Google') >= 0 && brands[c].indexOf('Google Pixel') >= 0) { brands[c] = brands[c].filter(function (b) { return b !== 'Google Pixel'; }); models.forEach(function (m) { if (m.category === c && m.manufacturer === 'Google Pixel') m.manufacturer = 'Google'; }); } });
  d[1].forEach(function (r) {
    var cat = APP[r.category];
    if (!cat) return;
    var same = models.filter(function (m) { return m.category === cat && m.manufacturer === r.brand && key(r.brand, m.model) === key(r.brand, r.model); })[0];
    if (same) { same.id = r.id; same.research = r.category; }
    else models.push({ manufacturer: r.brand, model: r.model, category: cat, id: r.id, research: r.category });
    if (brands[cat] && brands[cat].indexOf(r.brand) < 0) brands[cat].push(r.brand);
  });
  db = { brands: brands, models: models };
  if (/^#(brand|model|results)$/.test(location.hash)) window.dispatchEvent(new HashChangeEvent('hashchange'));
}).catch(function () {});
function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function page(steps, title, inner, back, next) {
  return '<div class="page"><div class="wrap">' + steps + '<div class="card q-card"><h1 tabindex="-1" data-focus>' + title + '</h1>' + inner +
    '<div class="q-nav"><button type="button" class="btn btn-ghost btn-sm" data-go="' + back + '">Back</button>' + next + '</div></div></div></div>';
}
function brand(a, steps) {
  var list = (db.brands[a.device] || []).concat('Other', "I don't know");
  return page(steps, 'Which brand is it?', '<div class="pills">' + list.map(function (b) { return '<label class="pill"><input type="radio" name="brand" value="' + esc(b) + '"' + (a.brand === b ? ' checked' : '') + '><span>' + esc(b) + '</span></label>'; }).join('') + '</div>', 'device',
    '<button type="button" class="btn btn-primary" id="next" data-go="model"' + (a.brand ? '' : ' disabled') + '>Continue</button>');
}
function model(a, steps) {
  var opts = db.models.filter(function (m) { return m.category === a.device && m.manufacturer === a.brand; });
  var quick = ['My model is not listed', "I don't know my model"].map(function (v) { return '<button type="button" class="btn btn-ghost btn-sm" data-action="model" data-value="' + esc(v) + '">' + v + '</button>'; }).join(' ');
  return page(steps, 'Which model?', '<label for="model">Type to search, or enter your own (optional)</label><input id="model" class="modelbox" list="models" autocomplete="off" value="' + esc(a.model) + '"><datalist id="models">' + opts.map(function (m) { return '<option value="' + esc(m.model) + '">'; }).join('') + '</datalist><p>' + quick + ' <button type="button" class="linkbtn" data-action="missing">Can’t find your device?</button></p>', 'brand',
    '<button type="button" class="btn btn-primary" data-go="condition">Continue</button>');
}
var TEXT = {
  repair: 'Compare the maker’s authorised service with an independent repairer, and ask for a quote first. Back up your data before handing it over.',
  recycle: 'Use a collection point or registered recycling channel. Confirm registration before handover. Do not put batteries or devices in household waste.',
  resell: 'Back up, sign out of accounts and erase the device before selling. Meet buyers safely and never share passwords or OTPs.',
  donate: 'Ask a known school or charity whether it needs this device. Back up, sign out and erase it first. No donation listings are verified yet.',
  reuse: 'Try it as a media player, offline study device, spare or home-control screen, only if the battery is healthy.'
};
var PARTS = { phone: ['Display', 'Camera modules', 'Main board', 'Speakers and microphone', 'Frame and back', 'Battery'], tablet: ['Display', 'Camera modules', 'Main board', 'Speakers', 'Casing', 'Battery'], laptop: ['Display', 'Memory and storage (if removable)', 'Keyboard and trackpad', 'Main board', 'Charger', 'Battery'], audio: ['Drivers', 'Charging case', 'Casing', 'Battery'], watch: ['Display', 'Sensors', 'Straps', 'Charger', 'Battery'], charger: ['Plug', 'Cable', 'Circuit board'] };
function status(part, a) {
  if (part === 'Battery') return a.battery === 'bad' ? 'Hazard: do not reuse' : 'Safety test needed';
  if (a.fault === 'liquid') return 'Doubtful until tested (liquid exposure)';
  if ((a.fault === 'screen' && /Display|Frame|Casing/.test(part)) || (a.fault === 'port' && /board|Charg/.test(part))) return 'May be damaged';
  return /storage/.test(part) ? 'Test, and erase securely first' : 'Possibly reusable after testing';
}
function parts(a) {
  return '<h3>Parts a refurbisher could assess</h3><p>General guide for this device type, based on your answers. It is not a test or valuation of your ' + esc(a.model || 'device') + '.</p><ul>' + (PARTS[a.device] || []).map(function (p) { return '<li><b>' + p + ':</b> ' + status(p, a) + '</li>'; }).join('') + '</ul><p>Only a registered handler should open the device.</p>';
}
var myPin = '';
function places(a) {
  var score = function (p) { var n = 0; while (n < myPin.length && String(p.collectionAddress ? (p.collectionAddress.match(/\d{6}/) || [p.pincode])[0] : p.pincode).charAt(n) === myPin.charAt(n)) n++; return n; };
  var pin = myPin.length === 6 ? myPin.slice(0, 3) : '';
  var near = listed.filter(function (p) { var at = (String(p.collectionAddress).match(/\d{6}/) || [p.pincode])[0]; return !pin || String(at).indexOf(pin) === 0; });
  var has = function (p) { return (p.acceptedDevices || []).indexOf(a.device) >= 0; };
  var item = function (p) {
    var where = p.collectionAddress || p.address;
    return '<p><b>' + esc(p.name) + '</b> (' + esc(p.category.replace('-', ' ')) + ', ' + (p.registrationStatus === 'verified' ? 'verified' : 'pending verification') + ')<br>' + esc(where) + '<br><a href="tel:' + esc(p.phone) + '">' + esc(p.phone) + '</a> · <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.name + ' ' + where) + '">Map</a></p>';
  };
  var sure = near.filter(has), unknown = near.filter(function (p) { return !(p.acceptedDevices || []).length; });
  return (sure.length ? sure.map(item).join('') : '<p><b>No provider is confirmed to accept this device' + (pin ? ' near that PIN' : '') + '.</b></p>') +
    (unknown.length ? '<details><summary>' + unknown.length + ' unconfirmed listing(s). Not recommendations: call and ask first.</summary>' + unknown.map(item).join('') + '</details>' : '');
}
document.addEventListener('input', function (e) {
  if (e.target.id !== 'my-pin') return;
  myPin = e.target.value.replace(/\D/g, '');
  var box = document.getElementById('places');
  if (box) box.innerHTML = places(window.ReLoopFlow.answers);
});
function why(rows) {
  if (!rows || rows.length < 2) return '';
  return '<p>Chosen from your condition, safety, repair and preference answers. This is a rule-based estimate, not a scientific measurement.</p>';
}
function security(a) {
  var t = a.cond === 'dead' ? 'Inaccessible device: a factory reset cannot be confirmed, so assume your data is still on it. Ask the receiver for documented data destruction, a certificate and chain of custody. None is verified for listed providers.'
    : a.cond === 'works_well' || a.cond === 'slow' ? 'Working device: back up, sign out of accounts, then factory reset using the maker’s official steps.'
    : 'Damaged device: if you can still access it, back up and reset before handover. If not, use manufacturer-supported repair or ask how your data will be handled.';
  return '<h3>Protect your data</h3><p>' + t + '</p>';
}
function next(a, path, rows) {
  window.ReLoopFlow.answers = a;
  var name = esc([a.brand, a.model].filter(function (v) { return v && !/^(Other|I don|My model)/.test(v); }).join(' ') || 'device');
  var mine = db.models.filter(function (m) { return m.manufacturer === a.brand && m.category === a.device; });
  var exact = mine.filter(function (m) { return key(a.brand, m.model) === key(a.brand, a.model); })[0];
  var pick = exact && exact.supportUrl ? exact : { supportUrl: (mine[0] || {}).supportUrl, eraseUrl: a.brand === 'Apple' && /phone|tablet/.test(a.device) ? (mine[0] || {}).eraseUrl : '' };
  var link = function (u, t) { return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a> ' : ''; };
  var erase = a.cond === 'dead' ? '<p><b>Your data may still be on this device.</b> It cannot be factory reset without power. Consider repair, data recovery, professional sanitisation or storage destruction.</p>'
    : (path === 'resell' || path === 'donate' || path === 'recycle') && pick.eraseUrl ? '<p>' + link(pick.eraseUrl, 'Official ' + esc(a.brand) + ' erase instructions') + '</p>' : '';
  var who = path === 'recycle' ? '<h3>Available service providers</h3><label for="my-pin">Your PIN code (shows the same first three digits; not a distance)</label><input id="my-pin" class="modelbox" inputmode="numeric" maxlength="6" value="' + myPin + '"><div id="places">' + places(a) + '</div>'
    : path === 'repair' ? '<h3>Services not yet in the directory</h3><p>No repair shops are listed for your ' + name + '. Use the official manufacturer link below.</p><label for="my-pin">Your PIN code (optional)</label><input id="my-pin" class="modelbox" inputmode="numeric" maxlength="6" value="' + myPin + '">' : '';
  return '<div class="card nextsteps"><h2>Next steps for your ' + name + '</h2>' + why(rows) + '<h3>General advice</h3><p>' + TEXT[path] + '</p>' + erase + who + (pick.supportUrl ? '<h3>Official manufacturer links</h3>' : '') + '<p>' + link(pick.supportUrl, esc(a.brand) + ' service and support') + '</p>' +
    '<button type="button" class="btn btn-primary" data-action="find" data-for="' + path + '">' + (path === 'repair' || path === 'recycle' ? 'Find a Service for My Device' : 'Open guidance for my device') + '</button><p>ReLoop does not book or contact any provider.</p>' + (exact && exact.research ? '<p><button type="button" class="btn btn-ghost" data-action="parts" data-category="' + exact.research + '" data-model="' + esc(exact.model) + '">See parts and prices for this model</button></p>' : '') + security(a) + parts(a) + '</div>';
}
window.ReLoopFlow = { pin: function () { return myPin; }, brand: brand, model: model, next: next };
})();
