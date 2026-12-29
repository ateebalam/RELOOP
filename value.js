/* Money comparison from stored research. Estimates only, never offers. */
(function () {
'use strict';
var db = null, s = { model: '', repair: '', quote: '', cost: '' };
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function nice(v) { return esc(String(v || '').replace(/_/g, ' ').toLowerCase()); }
function num(v) { var n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) && n >= 0 ? n : null; }
function rs(v) { return '₹' + Math.round(v).toLocaleString('en-IN'); }
function range(r) { var a = num(r.price_min_inr || r.resale_price_min_inr), b = num(r.price_max_inr || r.resale_price_max_inr), t = num(r.typical_price_inr || r.typical_resale_price_inr); return a !== null && b !== null ? [a, b] : t !== null ? [t, t] : null; }
function show(x) { return x[0] === x[1] ? rs(x[0]) : rs(x[0]) + ' to ' + rs(x[1]); }
function src(u) { return /^https:\/\//.test(u || '') ? ' <a href="' + esc(u) + '" target="_blank" rel="noopener">Source</a>' : ''; }
function row(label, r) { var x = range(r); return x ? '<li>' + esc(label) + ': <b>' + show(x) + '</b> (' + [nice(r.listing_or_sale_type || r.price_basis), r.date_observed, r.confidence ? nice(r.confidence) + ' confidence' : ''].filter(Boolean).join(', ') + ')' + src(r.source_url) + '</li>' : ''; }
function html() {
  if (!db) return '<p role="status">Loading prices…</p>';
  var names = db.resale.map(function (r) { return r.model_name; }).concat(db.repair.map(function (r) { return r.device_model; })).filter(function (n, i, a) { return n && a.indexOf(n) === i; }).sort();
  var sales = db.resale.filter(function (r) { return r.model_name === s.model; }), fixes = db.repair.filter(function (r) { return r.device_model === s.model; });
  var out = '<label>Model<select data-val="model"><option value="">Choose</option>' + names.map(function (n) { return '<option' + (n === s.model ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>';
  if (!s.model) return out;
  out += '<h3>Used device prices (India)</h3><ul>' + (sales.map(function (r) { return row([r.storage_or_configuration, nice(r.condition_grade), nice(r.functional_status)].filter(Boolean).join(', '), r); }).join('') || '<li>Price not available: request a quotation.</li>') + '</ul>';
  out += '<div class="filters"><label>Repair needed<select data-val="repair"><option value="">None or not listed</option>' + fixes.map(function (r, i) { return '<option value="' + i + '"' + (s.repair === String(i) ? ' selected' : '') + '>' + esc(nice(r.repair_type) + ' · ' + (r.provider_name || nice(r.provider_tier))) + '</option>'; }).join('') + '</select></label><label>Your selling quote (₹)<input data-val="quote" inputmode="decimal" value="' + esc(s.quote) + '"></label><label>Your repair quote (₹)<input data-val="cost" inputmode="decimal" value="' + esc(s.cost) + '"></label></div>';
  var fix = fixes[+s.repair], cost = num(s.cost) !== null ? [num(s.cost), num(s.cost)] : s.repair !== '' && fix ? range(fix) : null;
  if (s.repair !== '' && fix) out += '<ul>' + row('Repair cost, ' + nice(fix.repair_type), fix) + '</ul>';
  var working = sales.filter(function (r) { return !/faulty|broken|not[_ ]|dead|parts/i.test(r.functional_status + ' ' + r.condition_grade); }).map(range).filter(Boolean);
  var sell = num(s.quote) !== null ? [num(s.quote), num(s.quote)] : working.length ? [Math.min.apply(null, working.map(function (x) { return x[0]; })), Math.max.apply(null, working.map(function (x) { return x[1]; }))] : null;
  out += '<h3>Repair, then sell</h3><p>' + (sell && cost ? 'Selling ' + show(sell) + ' − repair ' + show(cost) + ' = <b>' + show([sell[0] - cost[1], sell[1] - cost[0]]) + '</b>. Fees, transport and tax are not deducted.' : 'Choose a repair or enter quotes to calculate. ') + '</p><p>These are research figures and asking prices, not offers. Sell as-is, parts and scrap values need a quotation for your unit.</p>';
  return out;
}
function draw() { var b = document.getElementById('value'); if (b) b.innerHTML = html(); }
function load() {
  if (db) return draw();
  Promise.all(['resale', 'repair_prices'].map(function (n) { return fetch('data/intel/' + n + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }); }))
    .then(function (d) { db = { resale: d[0], repair: d[1] }; draw(); })
    .catch(function () { var b = document.getElementById('value'); if (b) b.textContent = 'Prices could not be loaded. Reload to try again.'; });
}
document.addEventListener('change', function (e) { var k = e.target.getAttribute('data-val'); if (!k) return; s[k] = e.target.value; if (k === 'model') { s.repair = s.quote = s.cost = ''; } draw(); });
window.ReLoopValue = { card: '<div class="card dirguide"><h2>What is it worth?</h2><div id="value"></div></div>', mount: load };
})();
