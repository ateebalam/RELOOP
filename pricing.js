/* Prices and financial comparison. Every figure comes from a stored record or from the user; nothing is estimated from another model.
   Four kinds stay apart: whole-device resale, used-component asking price, new part price, repair service price (and scrap value). */
(function () {
'use strict';
var T = window.ReLoopTax, esc = T.esc, link = T.link;
var GST = 0.18, WINDOW_DAYS = 60;
var NONE = 'Price not available — request a quotation.';
var SELLER = { BUYBACK_PLATFORM_QUOTE: 'Buyback platform quote', THIRD_PARTY_ESTIMATE: 'Third-party estimate', PEER_TO_PEER_ASKING_PRICE: 'Private seller asking price' };
var BUYER = { REFURBISHED_RETAIL_ASKING: 'Refurbisher asking price', USED_RETAIL_ASKING: 'Used-goods shop asking price' };
var STATUS = { working: 'Fully functional', cracked: 'Cracked screen, otherwise functional', dead: 'Does not switch on' };
var REPAIR = { screen: ['DISPLAY', 'Screen'], battery: ['BATTERY', 'Battery'], camera: ['CAMERA', 'Camera'], cover: ['BACK_COVER', 'Back cover or body'] };

function money(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
function about(n) { return money(Math.round(n / 100) * 100); }
function span(lo, hi, f) { f = f || money; return f(lo) === f(hi) ? f(lo) : f(lo) + ' to ' + f(hi); }
function date(d) { var x = new Date(d + 'T00:00:00'); return isNaN(x) ? 'date not recorded' : x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
function meta(r) { return 'India, INR · confidence ' + T.words(r.confidence) + ' · ' + T.words(r.verification_status); }
function record(amount, parts, r) { return '<li><b>' + amount + '</b> · ' + parts.filter(Boolean).map(esc).join(' · ') + ' · <span class="muted">' + esc(meta(r)) + '</span> ' + link(r.source_url, 'Source') + '</li>'; }
function list(title, rows) { return rows.length ? '<details class="prices"><summary>' + esc(title) + ' (' + rows.length + ')</summary><ul>' + rows.join('') + '</ul></details>' : ''; }

/* ---------- whole-device resale ---------- */
function configs(db, id) {
  return db.resale.filter(function (r) { return r.device_id === id && r.storage_or_configuration !== 'NOT_SPECIFIED'; })
    .map(function (r) { return r.storage_or_configuration; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
}
function resale(db, id, condition, config) {
  var rows = condition ? db.resale.filter(function (r) { return r.device_id === id && r.functional_status === STATUS[condition]; }) : [];
  if (config) {
    var exact = rows.filter(function (r) { return r.storage_or_configuration === config; });
    rows = exact.length ? exact : rows.filter(function (r) { return r.storage_or_configuration === 'NOT_SPECIFIED'; });
  }
  var seller = rows.filter(function (r) { return SELLER[r.listing_or_sale_type]; });
  var newest = seller.reduce(function (m, r) { return Math.max(m, Date.parse(r.date_observed) || 0); }, 0);
  var recent = function (r) { return newest - Date.parse(r.date_observed) <= WINDOW_DAYS * 864e5; };
  var used = seller.filter(recent);
  return { used: used, older: seller.filter(function (r) { return !recent(r); }), shop: rows.filter(function (r) { return BUYER[r.listing_or_sale_type]; }),
    lo: used.length ? Math.min.apply(null, used.map(function (r) { return +r.resale_price_min_inr; })) : null,
    hi: used.length ? Math.max.apply(null, used.map(function (r) { return +r.resale_price_max_inr; })) : null };
}
function resaleRecord(r) {
  var lo = +r.resale_price_min_inr, hi = +r.resale_price_max_inr;
  return record(span(lo, hi), [r.source_platform, SELLER[r.listing_or_sale_type] || BUYER[r.listing_or_sale_type], date(r.date_observed),
    (r.condition_grade === 'NOT_SPECIFIED' ? 'condition grade not stated' : r.condition_grade + ' grade') + ', ' + r.functional_status.toLowerCase(),
    r.storage_or_configuration === 'NOT_SPECIFIED' ? 'configuration not stated' : r.storage_or_configuration], r);
}

/* ---------- repair service prices ---------- */
function taxOf(note) { return /^(GST extra|Excludes tax|NO$)/.test(note) ? 'extra' : /^(GST included|YES$)/.test(note) ? 'included' : 'unstated'; }
/* one list of fitted-repair prices for a device and part; the same price recorded twice is merged */
function repairs(db, ids, type) {
  var out = [], seen = {};
  function add(q) {
    var k = q.amountLo + '|' + q.amountHi + '|' + q.programme;
    q.disputed = /conflicting/i.test(q.what);
    var old = seen[k];
    if (old) { if (old.tax === 'unstated') { old.tax = q.tax; } return; }
    seen[k] = q; out.push(q);
  }
  db.componentPrices.forEach(function (r) {
    if (ids.indexOf(r.device_id) < 0 || r.component_type !== type || !/^OFFICIAL_/.test(r.price_type)) return;
    var programme = /PROGRAM/.test(r.price_type);
    add({ amountLo: +r.price_inr, amountHi: +r.price_inr, tax: taxOf(r.tax_note), programme: programme, row: r, date: r.date_researched,
      who: r.source_url.indexOf('apple.') > 0 ? 'Apple service' : r.source_url.indexOf('samsung.') > 0 ? 'Samsung service' : r.source_url.indexOf('motorola') > 0 ? 'Motorola service' : 'Manufacturer service',
      what: r.service_item + (programme ? ' (programme price, check you are eligible)' : ''), starting: false });
  });
  db.repair.forEach(function (r) {
    var t = /DISPLAY|SCREEN/.test(r.repair_type) ? 'DISPLAY' : /BATTERY/.test(r.repair_type) ? 'BATTERY' : '';
    if (ids.indexOf(r.device_id) < 0 || t !== type) return;
    var programme = /PROGRAM/.test(r.price_basis);
    add({ amountLo: +r.price_min_inr, amountHi: +r.price_max_inr, tax: taxOf(r.gst_included), programme: programme, row: r, date: r.date_observed,
      who: r.provider_name, what: (r.inclusions && !/^NOT_/.test(r.inclusions) ? r.inclusions : T.words(r.repair_type)) + (programme ? ' (programme price, check you are eligible)' : ''), starting: /STARTING/.test(r.price_basis) });
  });
  out.forEach(function (q) { var f = q.tax === 'extra' ? 1 + GST : 1; q.lo = q.amountLo * f; q.hi = q.amountHi * f; });
  return out;
}
/* programme prices need eligibility, and a figure its own record calls conflicting is not relied on */
function counted(q) { return !q.programme && !q.disputed; }
function repairRecord(q) {
  var tax = q.tax === 'extra' ? 'listed ' + span(q.amountLo, q.amountHi) + ' before tax; 18% GST added' : q.tax === 'included' ? 'GST included' : 'tax treatment not stated';
  return record(span(q.lo, q.hi), [counted(q) ? '' : 'Not counted in the range', q.who, q.what, q.starting ? 'advertised starting price' : 'published service price', tax, date(q.date)], q.row);
}
function repairCost(db, ids, faults) {
  var lo = 0, hi = 0, missing = [], used = [];
  faults.forEach(function (f) {
    var rows = REPAIR[f] ? repairs(db, ids, REPAIR[f][0]).filter(counted) : [];
    if (!rows.length) { missing.push(REPAIR[f] ? REPAIR[f][1].toLowerCase() : f); return; }
    lo += Math.min.apply(null, rows.map(function (q) { return q.lo; }));
    hi += Math.max.apply(null, rows.map(function (q) { return q.hi; }));
    used = used.concat(rows);
  });
  return { lo: missing.length ? null : lo, hi: missing.length ? null : hi, missing: missing, used: used };
}
function newParts(db, ids, type) {
  return db.componentPrices.filter(function (r) { return ids.indexOf(r.device_id) >= 0 && r.component_type === type && /PART/.test(r.price_type); });
}
function partRecord(r) {
  return record(money(+r.price_inr), [r.service_item, 'new part only, fitting not included', r.tax_note, date(r.date_researched)], r);
}

/* ---------- scrap (per unit only: ReLoop does not know the weight) ---------- */
function scrap(db, category, brand) {
  var want = category === 'smartphone' ? (brand === 'Apple' ? /Dead smartphones|Smartphones \(mixed\)|iPhones/i : /Dead smartphones|Smartphones \(mixed\)|Android smartphones/i)
    : category === 'feature-phone' ? /Keypad/i : category === 'tablet' ? /tablets/i : null;
  var rows = want ? db.componentResale.filter(function (r) { return r.component_type === 'WHOLE_DEVICE' && r.unit_basis === 'PER_UNIT' && want.test(r.device_model); }) : [];
  return { rows: rows, lo: rows.length ? Math.min.apply(null, rows.map(function (r) { return +r.price_min_inr; })) : null, hi: rows.length ? Math.max.apply(null, rows.map(function (r) { return +r.price_max_inr; })) : null };
}
function scrapRecord(r) {
  return record(span(+r.price_min_inr, +r.price_max_inr), [r.device_model, r.price_basis === 'RECYCLER_RATE_CARD' ? 'recycler rate card' : 'scrap price index', 'per unit', date(r.date_observed)], r);
}
function usedParts(db, ids) { return db.componentResale.filter(function (r) { return ids.indexOf(r.device_id) >= 0; }); }
function usedPartRecord(r) {
  return record(span(+r.price_min_inr, +r.price_max_inr), [T.words(r.component_type) + ', ' + T.words(r.component_grade), r.price_basis === 'WHOLESALE_ASKING_PRICE' ? 'wholesale asking price' : 'retail asking price', date(r.date_observed)], r);
}

/* ---------- comparison ---------- */
/* o: { ids, category, brand, condition: working|cracked|dead|null, faults: [], unsafe, config, quotes: {resale,repair,recover,recycle,extra} } */
function compare(db, o) {
  var q = o.quotes || {}, num = function (k) { var n = parseFloat(q[k]); return n > 0 ? n : 0; }, extra = num('extra'), id = o.ids[0];
  var sellNow = resale(db, id, o.condition, o.config), sellFixed = resale(db, id, 'working', o.config);
  var cost = repairCost(db, o.ids, o.faults);
  if (num('repair')) cost = { lo: num('repair'), hi: num('repair'), missing: [], used: cost.used, own: true };
  var value = function (found) { return num('resale') ? { lo: num('resale'), hi: num('resale'), own: true } : found.lo === null ? null : { lo: found.lo, hi: found.hi }; };
  var net = function (v, c) { return v ? { lo: v.lo - (c ? c.hi : 0) - extra, hi: v.hi - (c ? c.lo : 0) - extra } : null; };
  var costText = function () { return !o.faults.length ? 'No repair needed' : cost.lo === null ? 'Not available for: ' + cost.missing.join(', ') : (cost.own ? 'Your quotation: ' : '') + span(cost.lo, cost.hi); };
  var rows = [];
  var sellValue = function (found, v) { return !v ? NONE : (v.own ? 'Your quotation: ' : 'Recorded ') + span(v.lo, v.hi); };
  var push = function (name, value, costs, result, note, detail) { rows.push({ name: name, value: value, costs: costs, net: result, note: note || '', detail: detail || '' }); };
  var blocked = 'Blocked: unsafe battery. Take the device to a qualified handler.';

  /* repair and resell */
  if (o.unsafe) push('Repair and resell', '—', '—', null, blocked);
  else if (!o.faults.length) push('Repair and resell', '—', '—', null, 'You reported nothing that needs repair. See “Sell as-is”.');
  else {
    var v1 = value(sellFixed), c1 = cost.lo === null ? null : cost;
    push('Repair and resell', sellValue(sellFixed, v1), costText(), v1 && c1 ? net(v1, c1) : null, v1 && c1 ? '' : NONE,
      list('Resale prices used', sellFixed.used.map(resaleRecord)) + list('Repair prices used', (cost.used || []).map(repairRecord)));
  }
  /* sell as-is */
  if (o.unsafe) push('Sell as-is', '—', '—', null, blocked);
  else {
    var v2 = value(sellNow);
    push('Sell as-is', sellValue(sellNow, v2), extra ? money(extra) : 'None entered', net(v2, null),
      v2 ? '' : o.condition ? 'No recorded price for this model in this condition.' : 'Recorded prices cover only working, cracked-screen and dead devices.',
      list('Prices used', sellNow.used.map(resaleRecord)) + list('Older quotes, not counted', sellNow.older.map(resaleRecord)) + list('What shops ask buyers (not what you would be paid)', sellNow.shop.map(resaleRecord)));
  }
  /* reuse */
  push('Reuse', 'No money received', o.unsafe ? '—' : costText(), null, o.unsafe ? blocked : 'You keep the device; any repair is money spent.');
  /* recover components */
  var refs = o.unsafe ? [] : usedParts(db, o.ids), rec = num('recover');
  push('Recover components', o.unsafe ? '—' : rec ? 'Your quotation: ' + money(rec) : NONE, extra && rec ? money(extra) : '—', !o.unsafe && rec ? { lo: rec - extra, hi: rec - extra } : null,
    o.unsafe ? blocked : 'Ask a refurbisher what they would pay after testing the parts.', list('Asking prices for used parts (not an offer to you)', refs.map(usedPartRecord)));
  /* recycle */
  var sc = scrap(db, o.category, o.brand), own = num('recycle');
  var v5 = own ? { lo: own, hi: own } : sc.lo === null ? null : sc;
  push('Recycle', v5 ? (own ? 'Your quotation: ' : 'Recorded scrap rates ') + span(v5.lo, v5.hi) : NONE, extra && v5 ? money(extra) : '—', net(v5, null),
    o.unsafe ? 'A damaged battery may lower the offer, and the handler may pay nothing.' : 'Use an authorised recycler. Rates vary between buyers.', list('Scrap rates used', sc.rows.map(scrapRecord)));
  return rows;
}
function netText(n) {
  if (!n) return '—';
  if (n.hi < 0) return 'A loss of about ' + span(-n.hi, -n.lo, about);
  if (n.lo < 0) return 'From a loss of about ' + about(-n.lo) + ' to a gain of about ' + about(n.hi);
  return 'About ' + span(n.lo, n.hi, about);
}
function table(rows) {
  return '<div class="compare">' + rows.map(function (r) {
    return '<article class="cmp"><h3>' + r.name + '</h3><dl class="facts"><div><dt>Value</dt><dd>' + esc(r.value) + '</dd></div><div><dt>Costs</dt><dd>' + esc(r.costs) + '</dd></div><div><dt>Net recovery</dt><dd class="netv">' + esc(netText(r.net)) + '</dd></div></dl>' + (r.note ? '<p class="muted">' + esc(r.note) + '</p>' : '') + r.detail + '</article>';
  }).join('') + '</div>';
}
window.ReLoopPricing = { money: money, compare: compare, table: table, netText: netText, configs: configs, resale: resale, repairs: repairs, counted: counted, repairCost: repairCost, repairRecord: repairRecord, newParts: newParts, partRecord: partRecord, list: list, NONE: NONE, GST: GST };
})();
