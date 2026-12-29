/* DataSafe: guided, device-aware data erasure. Matching runs in the browser against stored research. Only the handover record is saved, on this device, when you ask. */
(function () {
'use strict';
var T = window.ReLoopTax, esc = T.esc, link = T.link;
var COND = { working: 'Fully working', screen: 'Broken screen but powers on', touch: 'Touch not working', dead: 'Cannot power on', water: 'Water damaged', board: 'Motherboard damaged', swollen: 'Battery swollen', locked: 'Locked or forgotten PIN', removed: 'Storage or motherboard removed', unknown: 'Condition unknown' };
var YN = [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']];
var ASK = [['power', 'Can the device power on?', YN], ['unlock', 'Can you unlock it?', YN.concat([['none', 'It has no lock']])], ['settings', 'Can you open Settings?', YN], ['computer', 'Can you connect it to a computer?', YN],
  ['storage', 'Is the storage removable or soldered?', [['removable', 'Removable'], ['soldered', 'Soldered'], ['unsure', 'Not known']]], ['backup', 'Have you made a backup?', [['yes', 'Yes'], ['no', 'No'], ['none', 'Nothing to keep']]]];
var MEDIA = [['hdd', 'Hard disk (HDD)'], ['sata', 'SATA SSD'], ['nvme', 'NVMe SSD'], ['unsure', 'Not sure']];
var BRANDS = ['Apple', 'Samsung', 'Google', 'OnePlus', 'Xiaomi', 'Redmi', 'POCO', 'realme', 'vivo', 'iQOO', 'OPPO', 'Motorola', 'Nothing', 'HONOR', 'TECNO', 'Infinix', 'Lava', 'Micromax', 'Microsoft', 'Dell', 'HP', 'Lenovo', 'ASUS', 'Acer', 'Seagate', 'Other'];
var ROUTES = {
  self: ['Self-service erase', ['Back up anything you want to keep and check that the backup opens.', 'Sign out of your accounts and turn off device-finding features.', 'Remove SIM and memory cards.', 'Follow the maker’s reset steps below.', 'Let it finish and stop at the setup screen.']],
  computer: ['Computer-assisted restore', ['Use a computer you trust.', 'Back up first if the device still allows it.', 'Sign out of accounts on the web where the maker allows it.', 'Follow the computer-based steps in the guide below.', 'Wait until the restore or erase reports that it finished.']],
  maker: ['Manufacturer-assisted reset', ['If you forgot a password, try the platform’s official account recovery first.', 'Gather proof of purchase or ownership.', 'Contact the maker’s authorised service centre.', 'Ask them to erase the device and to confirm it in writing.', 'Remove your SIM and memory card first, and share no passwords or PINs in messages or forms.']],
  pro: ['Professional data recovery or sanitisation', ['Do not try to force the device on or open it.', 'If you need files back, ask about data recovery before any erasure.', 'Ask a provider which sanitisation method they use for this storage type.', 'If it will not be repaired, ask about certified destruction of the storage.', 'Get the method, date and a reference number in writing.']],
  destroy: ['Controlled physical destruction', ['Confirm that you need no files from the device.', 'Ask a qualified handler to destroy the storage itself, not only the case or board.', 'Do not drill, burn or crush it yourself: batteries can catch fire.', 'Get a destruction record with a reference number.']],
  hold: ['Safety hold', ['Stop charging and do not use the device.', 'Do not press, puncture, open or post it.', 'Keep it away from heat and anything that can burn.', 'Take it to a qualified handler and tell them it holds data.']]
};
var db = null, failed = false, loading = null, out = null, errors = [], vf = { brand: '', cat: '', lang: '', kind: '', q: '' }, vids = null, rec = {};
var s = blank();
function blank() { return { cat: '', brand: '', model: '', code: '', os: '', media: '', cond: {}, ask: {} }; }
try { rec = JSON.parse(localStorage.getItem('reloop-datasafe-record')) || {}; } catch (e) { rec = {}; }
function good(v) { return v && !/^(PENDING_VERIFICATION|NOT_FOUND|NOT_APPLICABLE|N\/A)$/.test(v); }
function load() {
  if (db) return Promise.resolve();
  if (loading) return loading;
  failed = false;
  loading = Promise.all(['intel/categories', 'intel/guides', 'intel/videos', 'intel/providers', 'db/brands', 'intel/matrix'].map(function (n) { return T.json('data/' + n + '.json'); }))
    .then(function (d) { db = { cats: d[0], guides: d[1], videos: d[2], providers: d[3], brands: d[4], matrix: d[5] }; })
    .catch(function () { failed = true; }).then(function () { loading = null; });
  return loading;
}
function category() { return db.cats.filter(function (c) { return c.id === s.cat; })[0]; }
var isStorage = function (c) { return /^(ext-hdd|ext-ssd|usb-storage)$/.test(c); };
var isComputer = function (c) { return /^(laptop|desktop|all-in-one)$/.test(c); };
function asked() { return isStorage(s.cat) ? ASK.filter(function (q) { return /power|computer|backup/.test(q[0]); }) : ASK; }
function validate() {
  var e = [], c = s.cond, chosen = Object.keys(c).filter(function (k) { return c[k]; });
  if (!s.cat) e.push('Choose a device category.');
  if (!s.brand) e.push('Choose a manufacturer (or “Other”).');
  if (!chosen.length) e.push('Select at least one condition.');
  if (c.working && chosen.some(function (k) { return k !== 'working'; })) e.push('“Fully working” cannot be combined with a fault.');
  if (!s.ask.power) e.push(isStorage(s.cat) ? 'Say whether the drive powers on.' : 'Say whether the device can power on.');
  if (c.dead && s.ask.power === 'yes') e.push('You selected “Cannot power on” but also answered that it powers on.');
  if (s.ask.power === 'yes' && !isStorage(s.cat)) { if (!s.ask.unlock) e.push('Say whether you can unlock it.'); if (!s.ask.settings) e.push('Say whether you can open Settings.'); }
  if (isStorage(s.cat) && s.ask.power === 'yes' && !s.ask.computer) e.push('Say whether you can connect it to a computer.');
  return e;
}
/* returns [route id, reason] */
function route(c, a, cat) {
  if (c.swollen) return ['hold', 'A swollen battery is a fire risk. Safety comes before erasure.'];
  if (c.water) return ['pro', 'Water damage can worsen with use or charging, even if the device still starts. A professional should assess it first.'];
  if (c.removed) return ['pro', 'With the storage or motherboard removed, the device cannot be erased. The removed part still holds data and needs its own sanitisation.'];
  if (c.dead || a.power === 'no') {
    if (c.board && a.backup !== 'no' && a.backup) return ['destroy', 'It cannot power on, the motherboard is damaged and you have nothing left to recover, so a software erase is unlikely to be possible.'];
    return ['pro', 'A device that cannot power on cannot confirm a reset. Removing a board does not erase its storage.' + (a.storage === 'removable' ? ' A removable drive can be sanitised separately.' : '')];
  }
  if (c.board || c.unknown || a.power !== 'yes') return ['pro', 'The condition or storage state is not certain enough for a self-service erase.'];
  if (isStorage(cat)) return a.computer === 'yes' ? ['computer', 'The drive powers on and you can connect it to a computer.'] : ['pro', 'A drive is erased through a computer, and none is available.'];
  if (c.locked || a.unlock === 'no') return ['maker', 'You cannot unlock the device. ReLoop does not suggest lock bypass tools.'];
  var canSettings = a.settings === 'yes' && !c.touch && (a.unlock === 'yes' || a.unlock === 'none');
  if (canSettings) return ['self', 'It powers on, you can unlock it and you can open Settings.'];
  if (a.computer === 'yes') return ['computer', 'You cannot use Settings on the device itself, but you can connect it to a computer.'];
  return ['maker', 'You cannot use Settings and have no confirmed computer connection.'];
}
function bare(v) { return v.toLowerCase().replace(/\(.*?\)/g, '').replace(new RegExp('^' + s.brand.toLowerCase() + '\\s+'), '').trim(); }
function matchGuides() {
  var b = s.brand.toLowerCase(), media = s.media === 'unsure' ? '' : s.media, c = s.cat;
  if (b === 'other') return [];
  return db.guides.filter(function (g) {
    var m = g.manufacturer.toLowerCase(), scope = g.device_scope.toLowerCase();
    if (g.platform === 'Storage') {
      if (!(isStorage(c) || (isComputer(c) && b !== 'apple'))) return false;
      var kind = media || (c === 'ext-hdd' ? 'hdd' : '');
      if (kind === 'hdd') return /hdd/.test(scope);
      if (kind === 'sata') return /sata/.test(scope);
      if (kind === 'nvme') return /nvme/.test(scope);
      return false;
    }
    if (g.scope_type === 'EXACT_MODEL' && bare(g.device_scope) !== bare(s.model)) return false;
    if (isComputer(c)) {
      if (/linux|chrome/i.test(s.os)) return false;
      if (g.platform !== (b === 'apple' ? 'macOS' : 'Windows')) return false;
      if (/surface/.test(scope)) return b === 'microsoft';
      return m.indexOf('microsoft') === 0 || m === b;
    }
    var word = { tablet: /tablet|ipad/, smartwatch: /watch/, 'fitness-band': /galaxy fit/, earbuds: /buds|airpods/, smartphone: /phone|iphone|pixel|devices|miui|realme ui|oxygen/ }[c];
    if (!word) return false;
    return (m.indexOf(b) >= 0 || (b === 'redmi' && m.indexOf('xiaomi') >= 0)) && word.test(scope + ' ' + g.platform.toLowerCase());
  });
}
/* ---------- videos ---------- */
function videoCats(v) { var t = v.compatible_models.toLowerCase(), list = []; if (/phone|s\d\d/.test(t)) list.push('smartphone'); if (/tablet|ipad/.test(t)) list.push('tablet'); if (/galaxy samsung devices|samsung galaxy devices/.test(t)) list.push('smartphone', 'tablet'); return list; }
function isRepair(v) { return /battery|repair|teardown/i.test(v.procedure_covered + ' ' + v.title); }
function listsModel(v) {
  var model = bare(s.model);
  if (!model || model.length < 2) return false;
  var re = new RegExp('(^|[^a-z0-9])' + model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?!\\s*(plus|pro|ultra|fe|max|\\+))($|[^a-z0-9])', 'i');
  return re.test(v.compatible_models);
}
function videoCard(v, matching) {
  var id = (v.url.match(/[?&]v=([\w-]{11})/) || [])[1], checked = v.verification_status === 'VERIFIED_OFFICIAL';
  var fit = isRepair(v) ? 'Hardware repair, not data removal' : matching && listsModel(v) ? 'Lists your model' : 'General manufacturer guidance';
  var f = function (k, val) { return '<div><dt>' + k + '</dt><dd>' + esc(val) + '</dd></div>'; };
  return '<article class="card video">' + (id ? '<a class="thumb" href="' + esc(v.url) + '" target="_blank" rel="noopener" aria-label="Watch: ' + esc(v.title) + '"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><span>Watch on YouTube</span></a>' : '') +
    '<h3>' + link(v.url, v.title) + '</h3><p><span class="chip">' + (v.official_status === 'OFFICIAL_MANUFACTURER' ? 'Official manufacturer' : 'Third party') + '</span> <span class="chip">' + esc(fit) + '</span></p><dl class="facts">' +
    f('Publisher', v.channel) + f('Model family', v.compatible_models) + f('Language', v.language) + f('Duration', checked && good(v.duration) ? v.duration : 'Not verified') + f('Published', checked && good(v.publication_date) ? v.publication_date : 'Not verified') + f('Last checked', v.last_checked) + f('Status', T.words(v.verification_status)) + '</dl>' +
    '<p>' + (link(v.related_official_doc_url, 'Official written instructions') || '<span class="muted">No official written guide recorded</span>') + '</p></article>';
}
function library() {
  var uniq = function (k) { return db.videos.map(function (v) { return v[k]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (x) { return [x, x]; }); };
  var sel = function (k, label, opts) { return '<label>' + label + '<select data-vf="' + k + '"><option value="">All</option>' + T.options(opts, vf[k]) + '</select></label>'; };
  var list = vids === null ? db.videos : vids;
  return '<section class="card dirguide" id="ds-videos"><h2>Video tutorials</h2><p>Searches ReLoop’s stored list of ' + db.videos.length + ' videos, not YouTube.</p><div class="filters"><label>Search words<input type="search" data-vf="q" value="' + esc(vf.q) + '"></label>' + sel('brand', 'Device brand', uniq('device_brand')) + sel('cat', 'Device category', [['smartphone', 'Smartphones'], ['tablet', 'Tablets']]) + sel('lang', 'Language', uniq('language')) + sel('kind', 'Publisher type', [['OFFICIAL_MANUFACTURER', 'Official manufacturer'], ['THIRD_PARTY', 'Third party']]) + '</div>' +
    '<p class="actionrow"><button type="button" class="btn btn-primary" data-dsact="videos">Search videos</button> <button type="button" class="btn btn-ghost" data-dsact="videoreset">Clear filters</button></p><div id="ds-vids" aria-live="polite">' +
    (list.length ? '<p class="muted">' + list.length + ' video(s)</p><div class="provgrid">' + list.map(function (v) { return videoCard(v, false); }).join('') + '</div>' : '<p class="empty"><b>No videos match.</b> Change a filter or clear them.</p>') + '</div></section>';
}
function filterVideos() {
  var q = vf.q.trim().toLowerCase();
  return db.videos.filter(function (v) {
    return (!q || (v.title + ' ' + v.channel + ' ' + v.compatible_models + ' ' + v.procedure_covered).toLowerCase().indexOf(q) >= 0) && (!vf.brand || v.device_brand === vf.brand) && (!vf.cat || videoCats(v).indexOf(vf.cat) >= 0) && (!vf.lang || v.language === vf.lang) && (!vf.kind || v.official_status === vf.kind);
  });
}
/* ---------- results ---------- */
function providerCard(p) {
  var cross = /^VERIFIED/.test(p.verification_status), line = function (k, v) { return '<div><dt>' + k + '</dt><dd>' + esc(good(v) ? v : 'Not stated') + '</dd></div>'; };
  return '<article class="card prov"><h3>' + esc(p.provider_name) + '</h3><dl class="facts">' + line('Services', p.services) + line('Data destruction (company’s claim)', p.data_destruction_methods) + line('Supported device or media', 'Not stated. Ask before handover.') + line('Location', p.locations) +
    line('Verification', T.words(p.verification_status) + (cross ? ' (details cross-checked, not endorsed by ReLoop)' : '')) + line('Contact', cross ? p.contact : 'Not verified. Use the source.') + '</dl><p>' + link(p.source_url, 'Source') + '</p></article>';
}
function locator() {
  var b = db.brands.filter(function (x) { return x.brand && x.brand.toLowerCase() === s.brand.toLowerCase(); })[0];
  return b ? link(b.serviceLocatorUrl || b.supportUrl, 'Official ' + b.brand + ' service and support') : '';
}
function guideBlock(g, r) {
  var fields = { self: [['Reset steps', g.factory_reset_path]], computer: [['Using a computer', g.computer_assisted_option], ['Reset steps', g.factory_reset_path]], maker: [['If it is locked', g.device_lock_note], ['Using a computer', g.computer_assisted_option]] }[r] || [];
  fields = [['Back up', g.backup_requirement], ['Accounts', g.account_removal]].concat(fields, [['Memory card', g.removable_storage_note], ['SIM and eSIM', g.sim_esim_note]]);
  return '<details open><summary>' + esc(g.manufacturer + ': ' + g.device_scope) + '</summary>' + fields.filter(function (x) { return good(x[1]); }).map(function (x) { return '<p><b>' + x[0] + ':</b> ' + esc(x[1]) + '</p>'; }).join('') + '</details>';
}
function scenario() {
  var c = s.cond, a = s.ask;
  if (s.cat !== 'smartphone') return null;
  var id = c.swollen ? 'G' : c.water ? 'F' : c.dead || a.power === 'no' ? 'E' : c.locked || a.unlock === 'no' ? 'J' : c.screen && c.touch ? 'D' : c.screen ? 'C' : c.working && a.unlock === 'yes' ? 'A' : '';
  return (db.matrix || []).filter(function (m) { return m.scenario_id === 'SCN-' + id; })[0];
}
function matrixCard() {
  var m = scenario();
  if (!m) return '';
  return '<div class="card dirguide"><h2>' + esc(m.scenario_label) + '</h2>' + [['Safest route', m.safest_recommended_route], ['Before you start', m.prerequisites], ['Avoid', m.must_avoid], ['Can erasure be checked?', m.erasure_verifiable]].filter(function (x) { return good(x[1]); }).map(function (x) { return '<p><b>' + x[0] + ':</b> ' + esc(x[1]) + '</p>'; }).join('') + '</div>';
}
function results() { return results0() + matrixCard(); }
function results0() {
  var o = out, r = o.route, info = ROUTES[r], self = r === 'self' || r === 'computer' || r === 'maker';
  var guides = o.guides, videos = self ? db.videos.filter(function (v) { return v.device_brand.toLowerCase() === s.brand.toLowerCase() && videoCats(v).indexOf(s.cat) >= 0 && !isRepair(v); }) : [];
  var warnings = [];
  if (s.cond.water) warnings.push('Do not charge or power a wet or corroded device.');
  if (s.cond.swollen) warnings.push('Do not remove or handle the battery yourself.');
  if (s.ask.backup === 'no' && self) warnings.push('You have no backup. Erasure cannot be undone, so back up first.');
  if (isStorage(s.cat) || s.media) warnings.push('Deleting files or a quick format does not sanitise a drive.');
  if (s.cond.screen || s.cond.touch) warnings.push('Do not tap blindly through a reset. It can leave the erase incomplete or the device locked.');
  warnings.push('If a company or school manages this device, return it to their IT team. Do not try to remove the management yourself.');
  guides.forEach(function (g) { if (good(g.limitations)) warnings.push(g.manufacturer + ': ' + g.limitations); });
  warnings.push('Never share passwords, PINs, OTPs, recovery keys or personal files with ReLoop or a provider.');
  var checks = guides.filter(function (g) { return good(g.verification_method); }).map(function (g) { return g.verification_method; });
  if (!checks.length) checks = [self ? 'Confirm the device starts at its setup screen and no longer shows your accounts or files.' : 'Ask for written evidence naming the device, the method and the date.'];
  var list = function (a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; };
  var sec = function (t, h) { return '<section class="card dirguide"><h2>' + t + '</h2>' + h + '</section>'; };
  var docs = guides.map(function (g) { return '<li>' + link(g.source_url, g.manufacturer + ': ' + g.device_scope) + ' <span class="muted">(' + esc(T.words(g.verification_status)) + ', ' + esc(T.words(g.scope_type)) + ' level)</span></li>'; }).join('');
  var pros = '<div class="provgrid">' + db.providers.map(providerCard).join('') + '</div><p>Claims are the companies’ own, mostly aimed at businesses. No certificate has been checked by ReLoop. Confirm they accept your device.</p>';
  return '<div class="reveal" id="ds-result" tabindex="-1">' +
    '<div class="method method-' + r + '"><span class="kicker">Recommended route</span><h2>' + info[0] + '</h2><p><b>Why:</b> ' + esc(o.why) + '</p><p class="muted">' + esc([s.brand, s.model, s.code].filter(Boolean).join(' ')) + ' · ' + esc(category().name) + '</p></div>' +
    (self && !guides.length ? '<div class="card notice"><h2>No matching guide</h2><p>ReLoop has no stored guide for this combination. Use the maker’s official support page before erasing.</p><p>' + locator() + '</p><p><button type="button" class="btn btn-ghost" data-dsact="edit">Change my answers</button></p></div>' : '') +
    sec('Step-by-step', '<ol>' + info[1].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' + (self && guides.length ? '<p class="muted">Guides below are for a maker or family, not necessarily your exact model.</p>' + guides.map(function (g) { return guideBlock(g, r); }).join('') : '')) +
    sec('Official documentation', docs ? '<ul>' + docs + '</ul>' : '<p>No official document is stored for this combination. ' + locator() + '</p>') +
    (self ? sec('Video tutorials', videos.length ? '<div class="provgrid">' + videos.map(function (v) { return videoCard(v, true); }).join('') + '</div>' : '<p>No erase tutorial is stored for this brand and category.</p>') : '') +
    sec('Important warnings', list(warnings)) +
    sec('Check that it worked', list(checks) + '<p><b>A factory reset screen or a ticked checklist is not proof of forensic sanitisation.</b></p>') +
    sec('Professional help', '<p>' + locator() + '</p>' + (self ? '<details><summary>Show ' + db.providers.length + ' data destruction companies</summary>' + pros + '</details>' : pros)) + '</div>';
}
/* ---------- page ---------- */
function field(k, label) { return '<label>' + label + '<input data-ds="' + k + '" value="' + esc(s[k]) + '"></label>'; }
function sel(k, label, opts, value, attr) { return '<label>' + label + '<select ' + attr + '="' + k + '"><option value="">Choose</option>' + T.options(opts, value) + '</select></label>'; }
function step(n, t, h) { return '<div class="card dirguide"><span class="stepno">Step ' + n + '</span><h2>' + t + '</h2>' + h + '</div>'; }
function form() {
  var cat = category();
  var html = step(1, 'Identify your device', '<div class="filters"><label>Category<select data-ds="cat"><option value="">Choose</option>' + T.categoryOptions(db.cats, s.cat) + '</select></label>' + sel('brand', 'Manufacturer', BRANDS.map(function (b) { return [b, b]; }), s.brand, 'data-ds') + field('model', 'Model') + field('code', 'Model number (if known)') + field('os', 'Operating system or version (optional)') +
    (isComputer(s.cat) || isStorage(s.cat) ? sel('media', 'Storage type (optional)', MEDIA, s.media, 'data-ds') : '') + '</div>');
  if (cat && !cat.dataBearing) return html + '<div class="card notice"><h2>No personal storage expected</h2><p>This category usually holds no personal data. Remove any memory card and check for paired accounts.</p></div>';
  html += step(2, 'Describe its condition', '<p>Choose all that apply.</p><div class="pills">' + Object.keys(COND).map(function (k) { return '<label class="pill"><input type="checkbox" data-dsc="' + k + '"' + (s.cond[k] ? ' checked' : '') + '><span>' + COND[k] + '</span></label>'; }).join('') + '</div>');
  html += step(3, 'Access and storage', '<div class="filters">' + asked().map(function (q) { return sel(q[0], q[1], q[2], s.ask[q[0]], 'data-dsa'); }).join('') + '</div><p>Do not type passwords, PINs, OTPs, recovery keys or personal files anywhere here.</p>');
  html += '<div class="findbar">' + (errors.length ? '<div class="alert danger" role="alert"><div><b>Please check these:</b><ul>' + errors.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></div></div>' : '') + '<button type="button" class="btn btn-primary btn-wide" data-dsact="find">Find my safest data removal method</button><p class="muted">Matches your answers against ReLoop’s stored research. This is not a live internet search.</p></div>';
  return html;
}
var REC = [['device', 'Device'], ['model', 'Model'], ['storage', 'Storage type'], ['provider', 'Provider'], ['method', 'Method used'], ['date', 'Date'], ['result', 'Result'], ['ref', 'Certificate or reference number']];
function recordText() { return 'ReLoop data handover record\n' + REC.map(function (f) { return f[1] + ': ' + (rec[f[0]] || ''); }).join('\n'); }
function record() {
  return '<section class="card dirguide"><h2>Verification and handover record</h2><p>A checklist or factory reset screen alone is not proof of forensic sanitisation. Keep the provider’s evidence or certificate. Never enter passwords, PINs or OTPs.</p><div class="filters">' +
    REC.map(function (f) { return '<label>' + f[1] + '<input data-rec="' + f[0] + '"' + (f[0] === 'date' ? ' type="date"' : '') + ' value="' + esc(rec[f[0]]) + '"></label>'; }).join('') + '</div><p class="actionrow"><button type="button" class="btn btn-primary" data-dsact="save">Save on this device</button> <button type="button" class="btn btn-ghost" data-dsact="copy">Copy record</button> <span id="rec-msg" role="status"></span></p><textarea class="modelbox" id="rec-text" rows="9" readonly aria-label="Record text">' + esc(recordText()) + '</textarea></section>';
}
function draw() {
  var box = document.getElementById('ds');
  if (!box) return;
  if (failed) { box.innerHTML = '<div class="card"><h2>DataSafe could not load</h2><p>Check your connection and try again.</p><p><button type="button" class="btn btn-primary" data-dsact="retry">Retry</button></p></div>'; return; }
  if (!db) { box.innerHTML = T.busy('Loading DataSafe research data…'); return; }
  var f = document.activeElement, key = f && box.contains(f) ? ['data-ds', 'data-dsc', 'data-dsa'].filter(function (a) { return f.hasAttribute(a); }).map(function (a) { return '[' + a + '="' + f.getAttribute(a) + '"]'; })[0] : null;
  box.innerHTML = '<div id="ds-form">' + form() + '</div><div id="ds-out" aria-live="polite">' + (out ? results() : '') + '</div>' + library() + record();
  if (key) { var el = box.querySelector(key); if (el) el.focus({ preventScroll: true }); }
}
function smooth() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }
function find() {
  errors = validate(); out = null;
  if (errors.length) { draw(); var a = document.querySelector('#ds [role=alert]'); if (a) a.scrollIntoView({ behavior: smooth(), block: 'center' }); return; }
  draw();
  var area = document.getElementById('ds-out'), button = document.querySelector('[data-dsact=find]');
  button.disabled = true;
  area.innerHTML = T.busy('Checking device compatibility and available manufacturer guidance…');
  T.painted().then(function () {
    try { var r = route(s.cond, s.ask, s.cat); out = { route: r[0], why: r[1], guides: matchGuides() }; area.innerHTML = results(); }
    catch (e) { out = null; area.innerHTML = '<div class="card"><p><b>The search could not be completed.</b></p><p><button type="button" class="btn btn-primary" data-dsact="find">Try again</button></p></div>'; }
    button.disabled = false;
    var res = document.getElementById('ds-result'); if (res) { res.focus({ preventScroll: true }); res.scrollIntoView({ behavior: smooth(), block: 'start' }); }
  });
}
/* an edited answer makes the old result stale */
function stale() { out = null; errors = []; var a = document.getElementById('ds-out'); if (a) a.innerHTML = ''; }
document.addEventListener('change', function (e) {
  var t = e.target, get = function (a) { return t.getAttribute && t.getAttribute(a); };
  if (get('data-ds')) { var k = get('data-ds'); s[k] = t.value; stale(); if (k === 'cat') { s.media = ''; s.cond = {}; s.ask = {}; draw(); } }
  else if (get('data-dsc')) { s.cond[get('data-dsc')] = t.checked; stale(); }
  else if (get('data-dsa')) { s.ask[get('data-dsa')] = t.value; stale(); }
  else if (get('data-vf')) vf[get('data-vf')] = t.value;
});
document.addEventListener('input', function (e) {
  var t = e.target, get = function (a) { return t.getAttribute && t.getAttribute(a); };
  if (get('data-vf') === 'q') vf.q = t.value;
  if (get('data-rec')) { rec[get('data-rec')] = t.value; var box = document.getElementById('rec-text'); if (box) box.value = recordText(); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-vf') === 'q') { e.preventDefault(); searchVideos(); } });
function searchVideos() {
  var area = document.getElementById('ds-vids');
  area.innerHTML = T.busy('Searching the stored video list…');
  T.painted().then(function () { vids = filterVideos(); document.getElementById('ds-videos').outerHTML = library(); });
}
function message(t) { var m = document.getElementById('rec-msg'); if (m) m.textContent = t; }
document.addEventListener('click', function (e) {
  var x = e.target.closest('[data-dsact]');
  if (!x) return;
  var act = x.getAttribute('data-dsact');
  if (act === 'find') find();
  else if (act === 'edit') { stale(); document.getElementById('ds-form').scrollIntoView({ behavior: smooth() }); }
  else if (act === 'retry') { draw(); load().then(draw); }
  else if (act === 'videos') searchVideos();
  else if (act === 'videoreset') { vf = { brand: '', cat: '', lang: '', kind: '', q: '' }; vids = null; document.getElementById('ds-videos').outerHTML = library(); }
  else if (act === 'save') { try { localStorage.setItem('reloop-datasafe-record', JSON.stringify(rec)); message('Saved on this device.'); } catch (err) { message('Could not save. Copy it instead.'); } }
  else if (act === 'copy') { var ta = document.getElementById('rec-text'); var done = function () { message('Copied.'); }, manual = function () { ta.select(); message('Select and copy the text below.'); }; if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, manual); else manual(); }
});
window.DataSafe = { route: route, view: function () { return '<div class="page"><div class="wrap"><span class="kicker">DataSafe</span><h1 tabindex="-1" data-focus>Protect your data</h1><p class="dirnote">Answer three short steps to find the safest way to remove your data.</p><div id="ds"></div></div></div>'; }, mount: function () { draw(); load().then(draw); } };
})();
