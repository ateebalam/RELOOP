/* DataSafe: guided, device-aware data removal. The recommended method comes from data/v24/datasafe_condition_matrix.json;
   instructions come from the stored device guides. Everything is matched in the browser; this is not a live internet search. */
(function () {
'use strict';
var T = window.ReLoopTax, esc = T.esc, link = T.link;
var COND = { working: 'Fully working', screen: 'Broken screen but powers on', touch: 'Touch not working', dead: 'Cannot power on', water: 'Water damaged', board: 'Motherboard damaged', swollen: 'Battery swollen', locked: 'Locked or forgotten PIN', removed: 'Storage removed', soldered: 'Storage soldered', unknown: 'Unknown condition' };
var MORE = { nodisplay: 'Screen shows nothing at all', loop: 'Stuck restarting or will not finish starting', prevlock: 'Asks for a previous owner’s account', managed: 'Managed by a company or school', reset: 'Already reset, but not checked', destroy: 'I want it destroyed, not reused' };
var YN = [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']];
var ASK = [['power', 'Can the device power on?', YN], ['unlock', 'Can you unlock it?', YN.concat([['none', 'It has no lock']])], ['settings', 'Can you open Settings?', YN], ['computer', 'Can you connect it to a computer?', YN],
  ['storage', 'Is the storage removable or soldered?', [['removable', 'Removable card or drive'], ['soldered', 'Soldered'], ['unsure', 'Not known']]], ['backup', 'Have you made a backup?', [['yes', 'Yes'], ['no', 'No'], ['none', 'Nothing to keep']]]];
var BRANDS = {
  smartphone: ['Apple', 'Samsung', 'Google', 'OnePlus', 'Xiaomi', 'Redmi', 'POCO', 'realme', 'vivo', 'iQOO', 'OPPO', 'Motorola', 'Nothing', 'HONOR', 'TECNO', 'Infinix', 'Lava', 'Micromax'],
  'feature-phone': ['Nokia', 'Jio', 'Samsung', 'Lava', 'Micromax'],
  computer: ['Apple', 'Dell', 'HP', 'Lenovo', 'ASUS', 'Acer', 'Microsoft', 'Samsung'],
  tablet: ['Apple', 'Samsung', 'Xiaomi', 'Redmi', 'OPPO', 'OnePlus', 'Lenovo'],
  'e-reader': ['Amazon', 'Kobo'],
  wearable: ['Apple', 'Samsung', 'Xiaomi', 'OnePlus', 'Google', 'boAt', 'Noise', 'Fire-Boltt'],
  audio: ['Apple', 'Samsung', 'Sony', 'JBL', 'boAt', 'OnePlus'],
  console: ['Sony', 'Microsoft', 'Nintendo', 'Valve'],
  camera: ['Canon', 'Nikon', 'Sony', 'Fujifilm', 'Panasonic', 'GoPro'],
  storage: ['Seagate', 'Western Digital', 'Samsung', 'SanDisk', 'Kingston', 'Crucial', 'Toshiba'],
  network: ['TP-Link', 'D-Link', 'Netgear', 'JioFiber', 'Airtel'],
  display: ['Samsung', 'LG', 'Sony', 'Xiaomi', 'TCL', 'OnePlus'],
  office: ['HP', 'Canon', 'Epson', 'Brother']
};
var GROUP = { smartphone: 'smartphone', 'feature-phone': 'feature-phone', laptop: 'computer', desktop: 'computer', 'all-in-one': 'computer', tablet: 'tablet', 'e-reader': 'e-reader', smartwatch: 'wearable', 'fitness-band': 'wearable', earbuds: 'audio', console: 'console', camera: 'camera', 'video-camera': 'camera', 'ext-hdd': 'storage', 'ext-ssd': 'storage', 'usb-storage': 'storage', 'memory-card': 'storage', router: 'network', modem: 'network', switch: 'network', television: 'display', printer: 'office', scanner: 'office' };
/* short headings; the method itself is read from the matrix */
var TITLE = { 'SCN-A': 'Factory reset on the device', 'SCN-B': 'Unlock, then reset', 'SCN-C': 'Restore the display, then reset', 'SCN-D': 'Service centre or certified destruction', 'SCN-E': 'Professional assessment, or destruction if unrepairable', 'SCN-F': 'Do not charge: get a professional assessment', 'SCN-G': 'Safety hold', 'SCN-H': 'Recovery-mode wipe or service', 'SCN-I': 'Only the rightful owner can release it', 'SCN-J': 'Official account recovery first', 'SCN-K': 'Remove the card and SIM, then erase the card', 'SCN-L': 'Return it to the organisation’s IT team', 'SCN-M': 'Treat the reset as unverified', 'SCN-N': 'Certified destruction' };
var MODE = { 'SCN-A': 'self', 'SCN-B': 'self', 'SCN-C': 'self', 'SCN-H': 'self', 'SCN-I': 'account', 'SCN-J': 'account', 'SCN-K': 'self', 'SCN-M': 'record', 'SCN-D': 'pro', 'SCN-E': 'pro', 'SCN-F': 'pro', 'SCN-G': 'hold', 'SCN-L': 'pro', 'SCN-N': 'pro' };
var SCOPE = { EXACT_MODEL: 'Exact model guide', MODEL_GUIDE: 'Guide written for one model; others may differ', MODEL_FAMILY: 'Model family guidance', DEVICE_FAMILY: 'Device family guidance', MANUFACTURER_LEVEL: 'Manufacturer-level guidance, not specific to your model', OS_GENERAL: 'General operating system guidance', STANDARD: 'Industry standard for this storage type' };
var db = null, failed = false, loading = null, out = null, errors = [], vids = null;
var vf = blankFilter(), s = blank();
function blank() { return { cat: '', sub: '', brand: '', model: '', code: '', os: '', media: '', cond: {}, ask: {} }; }
function blankFilter() { return { q: '', cat: '', brand: '', family: '', lang: '', kind: '', proc: '' }; }
function good(v) { return v && !/^(PENDING_VERIFICATION|NOT_FOUND|NOT_APPLICABLE|NOT_RESEARCHED|NOT_RECORDED|N\/A)/.test(v); }
function load() {
  if (db) return Promise.resolve();
  if (loading) return loading;
  failed = false;
  var files = { cats: 'intel/categories', matrix: 'v24/datasafe_condition_matrix', guides: 'v24/datasafe_device_guides', videos: 'v24/datasafe_video_tutorials', providers: 'v24/datasafe_providers', brands: 'db/brands', devices: 'v24/devices' }, keys = Object.keys(files);
  loading = Promise.all(keys.map(function (k) { return T.json('data/' + files[k] + '.json'); }))
    .then(function (d) { db = {}; keys.forEach(function (k, i) { db[k] = d[i]; }); })
    .catch(function () { failed = true; }).then(function () { loading = null; });
  return loading;
}
function category() { return db.cats.filter(function (c) { return c.id === s.cat; })[0]; }
function isStorage(c) { return /^(ext-hdd|ext-ssd|usb-storage|memory-card)$/.test(c); }
function isComputer(c) { return /^(laptop|desktop|all-in-one)$/.test(c); }
function otherBrand() { return /^Other/.test(s.brand) ? '' : s.brand; }
function asked() {
  if (isStorage(s.cat)) return ASK.filter(function (q) { return /power|computer|backup/.test(q[0]); });
  return ASK;
}
/* a SATA or NVMe choice only makes sense for some categories */
function mediaOptions() { return s.cat === 'ext-hdd' ? [] : s.cat === 'ext-ssd' ? [['sata', 'SATA SSD'], ['nvme', 'NVMe SSD'], ['unsure', 'Not sure']] : T.storage.concat([['unsure', 'Not sure']]); }
function validate() {
  var e = [], c = s.cond, chosen = Object.keys(c).filter(function (k) { return c[k]; });
  if (!s.cat) e.push('Choose a device category.');
  if (!s.brand) e.push('Choose a manufacturer (or “Other”).');
  if (!chosen.length) e.push('Select at least one condition.');
  if (c.working && chosen.some(function (k) { return k !== 'working' && k !== 'soldered' && !MORE[k]; })) e.push('“Fully working” cannot be combined with a fault.');
  if (c.dead && (c.screen || c.touch)) e.push('“Cannot power on” cannot be combined with a screen or touch fault seen while powered on.');
  if (c.working && (c.nodisplay || c.loop)) e.push('“Fully working” cannot be combined with a blank screen or a restart fault.');
  if (c.removed && c.soldered) e.push('Soldered storage cannot also be removed. Choose one.');
  if (!s.ask.power) e.push(isStorage(s.cat) ? 'Say whether the drive or card can be read or powered.' : 'Say whether the device can power on.');
  if (c.dead && s.ask.power === 'yes') e.push('You selected “Cannot power on” but also answered that it powers on.');
  if (s.ask.power === 'yes' && !isStorage(s.cat)) { if (!s.ask.unlock) e.push('Say whether you can unlock it.'); if (!s.ask.settings) e.push('Say whether you can open Settings.'); }
  if (isStorage(s.cat) && s.ask.power === 'yes' && !s.ask.computer) e.push('Say whether you can connect it to a computer.');
  return e;
}
/* which matrix scenarios describe the answers; the most restrictive comes first */
function scenarios(c, a, cat) {
  var ids = [], add = function (id) { if (ids.indexOf(id) < 0) ids.push(id); };
  var dead = c.dead || a.power === 'no', soft = !isStorage(cat);
  if (c.swollen) add('SCN-G');
  if (c.water) add('SCN-F');
  if (c.prevlock) add('SCN-I');
  if (c.managed) add('SCN-L');
  if (dead) add('SCN-E');
  if (c.destroy && !c.prevlock && !c.managed) add('SCN-N');
  if (soft && !dead) {
    if (c.nodisplay) add('SCN-D');
    if (c.loop) add('SCN-H');
    if ((c.screen || c.touch) && !c.nodisplay) add('SCN-C');
    if (c.locked || a.unlock === 'no') add('SCN-J');
    if (c.reset) add('SCN-M');
    if (!ids.length && !c.board && !c.unknown && !c.removed && a.power === 'yes' && (a.unlock === 'yes' || a.unlock === 'none')) add(a.settings === 'yes' ? 'SCN-A' : 'SCN-B');
  }
  if (cat === 'memory-card' && !ids.length && !c.unknown && a.power === 'yes') add('SCN-K');
  else if (a.storage === 'removable' && /^(smartphone|feature-phone|tablet|camera)$/.test(cat)) add('SCN-K');
  /* removed storage and unknown condition have no matrix row: do not borrow a self-service one */
  if ((c.removed || c.unknown) && !ids.some(function (id) { return /SCN-[GFILEN]/.test(id); })) ids = ids.filter(function (id) { return id === 'SCN-K' && !c.unknown; });
  return ids;
}
/* ---------- guides ---------- */
function bare(v) { return T.modelKey(otherBrand(), String(v || '').replace(/\(.*?\)/g, '')); }
function matchGuides() {
  var b = otherBrand().toLowerCase(), media = s.media === 'unsure' ? '' : s.media, c = s.cat;
  var drive = media === 'hdd' || c === 'ext-hdd' ? /hdd/i : media === 'sata' ? /sata/i : media === 'nvme' ? /nvme/i : null;
  var usable = db.guides.filter(function (g) { return g.verification_status !== 'NOT_FOUND'; });
  var list = usable.filter(function (g) {
    var m = g.manufacturer.toLowerCase(), scope = g.device_scope.toLowerCase();
    if (g.platform === 'Storage') return !!drive && (isStorage(c) || (isComputer(c) && b !== 'apple')) && drive.test(scope);
    if (!b) return false;
    if (g.scope_type === 'EXACT_MODEL' && bare(g.device_scope) !== bare(s.model)) return false;
    if (isComputer(c)) {
      if (/linux|chrome/i.test(s.sub + ' ' + s.os)) return false;
      if (g.platform !== (b === 'apple' ? 'macOS' : 'Windows')) return false;
      if (/surface/.test(scope)) return b === 'microsoft';
      return m.indexOf('microsoft') === 0 || m === b;
    }
    if (c === 'e-reader') return b === 'amazon' && /kindle/i.test(g.platform);
    if (c === 'feature-phone') return b === 'nokia' && /nokia/i.test(g.platform);
    var word = { tablet: /tablet|ipad/, smartwatch: /watch/, 'fitness-band': /galaxy fit/, earbuds: /buds|airpods/, smartphone: /phone|iphone|pixel|devices|miui|realme ui|oxygen/ }[c];
    if (!word) return false;
    return (m.indexOf(b) >= 0 || (b === 'redmi' && m.indexOf('xiaomi') >= 0)) && word.test(scope + ' ' + g.platform.toLowerCase());
  });
  /* Android phones without a maker guide get the general Android one, labelled as general */
  if (c === 'smartphone' && b !== 'apple' && !list.length) list = usable.filter(function (g) { return g.scope_type === 'OS_GENERAL' && g.platform === 'Android' && /generic/i.test(g.device_scope); });
  var rank = { EXACT_MODEL: 0, MODEL_GUIDE: 1, MODEL_FAMILY: 1, DEVICE_FAMILY: 1, MANUFACTURER_LEVEL: 2, OS_GENERAL: 3, STANDARD: 4 };
  return list.sort(function (x, y) { return rank[x.scope_type] - rank[y.scope_type]; });
}
/* ---------- videos ---------- */
function videoCats(v) { var t = v.compatible_models.toLowerCase(), list = []; if (/phone|s\d\d/.test(t)) list.push('smartphone'); if (/tablet|ipad/.test(t)) list.push('tablet'); if (/samsung galaxy devices|galaxy samsung devices/.test(t)) list.push('smartphone', 'tablet'); return list; }
function isRepair(v) { return /hardware repair/i.test(v.os_version) || /battery replacement|teardown/i.test(v.procedure_covered); }
function procedure(v) { return isRepair(v) ? 'Hardware repair' : /trade.?in/i.test(v.title + ' ' + v.procedure_covered) && !/factory/i.test(v.title) ? 'Prepare for trade-in' : 'Erase or factory reset'; }
/* a video that names one model, as opposed to a whole range */
function specific(v) { return /\b([sam]\d{2}|note ?\d+|iphone \d+|pixel \d+)\b/i.test(v.compatible_models); }
function listsModel(v) {
  var model = bare(s.model);
  if (!model || model.length < 2) return false;
  var re = new RegExp('(^|[^a-z0-9])' + model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?!\\s*(plus|pro|ultra|fe|max|\\+))($|[^a-z0-9])', 'i');
  return re.test(v.compatible_models);
}
function videoCard(v, matching) {
  var id = (v.url.match(/[?&]v=([\w-]{11})/) || [])[1], checked = v.verification_status === 'VERIFIED_OFFICIAL';
  var fit = isRepair(v) ? 'Hardware repair, not data removal' : matching && listsModel(v) ? 'Lists your model' : specific(v) ? 'Made for one model' : 'General manufacturer guidance';
  var f = function (k, val) { return '<div><dt>' + k + '</dt><dd>' + esc(val) + '</dd></div>'; };
  var cats = videoCats(v).map(function (c) { return c === 'tablet' ? 'Tablet' : 'Smartphone'; }).join(', ');
  return '<article class="card video">' + (id ? '<a class="thumb" href="' + esc(v.url) + '" target="_blank" rel="noopener" aria-label="Watch: ' + esc(v.title) + '"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><span>Watch on YouTube</span></a>' : '') +
    '<h3>' + link(v.url, v.title) + '</h3><p><span class="chip">' + (v.official_status === 'OFFICIAL_MANUFACTURER' ? 'Official manufacturer' : 'Independent, third party') + '</span> <span class="chip">' + esc(fit) + '</span></p><dl class="facts">' +
    f('Channel', v.channel) + f('Device', cats || 'Not stated') + f('Brand', v.device_brand) + f('Model family', v.compatible_models) + f('Operating system', good(v.os_version) ? v.os_version : 'Not stated') + f('Procedure', v.procedure_covered) + f('Language', v.language) +
    f('Duration', checked && good(v.duration) ? v.duration : 'Not verified') + f('Published', checked && good(v.publication_date) ? v.publication_date : 'Not verified') + f('Last checked', v.last_checked) + f('Status', T.words(v.verification_status)) + '</dl>' +
    '<p>' + (link(v.related_official_doc_url, 'Official written instructions') || '<span class="muted">No official written guide recorded</span>') + '</p></article>';
}
function library() {
  var uniq = function (get) { return db.videos.map(get).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).sort().map(function (x) { return [x, x]; }); };
  var sel = function (k, label, opts) { return '<label>' + label + '<select data-vf="' + k + '"><option value="">All</option>' + T.options(opts, vf[k]) + '</select></label>'; };
  var list = vids === null ? db.videos : vids;
  return '<section class="card dirguide" id="ds-videos"><h2>Video tutorials</h2><p>' + db.videos.length + ' stored videos. This searches ReLoop’s list, not YouTube.</p><div class="filters"><label>Search words<input type="search" data-vf="q" value="' + esc(vf.q) + '"></label>' +
    sel('cat', 'Category', [['smartphone', 'Smartphones'], ['tablet', 'Tablets']]) + sel('brand', 'Brand', uniq(function (v) { return v.device_brand; })) + sel('family', 'Model family', uniq(function (v) { return v.compatible_models; })) + sel('lang', 'Language', uniq(function (v) { return v.language; })) +
    sel('kind', 'Publisher type', [['OFFICIAL_MANUFACTURER', 'Official manufacturer'], ['THIRD_PARTY', 'Third party']]) + sel('proc', 'Procedure', uniq(procedure)) + '</div>' +
    '<p class="actionrow"><button type="button" class="btn btn-primary" data-dsact="videos">Search videos</button> <button type="button" class="btn btn-ghost" data-dsact="videoreset">Clear filters</button></p><div id="ds-vids" aria-live="polite">' +
    (list.length ? '<p class="muted">' + list.length + ' video(s)</p><div class="provgrid">' + list.map(function (v) { return videoCard(v, false); }).join('') + '</div>' : '<p class="empty"><b>No videos match.</b> Change a filter or clear them.</p>') + '</div></section>';
}
function filterVideos() {
  var q = vf.q.trim().toLowerCase();
  return db.videos.filter(function (v) {
    return (!q || (v.title + ' ' + v.channel + ' ' + v.compatible_models + ' ' + v.procedure_covered).toLowerCase().indexOf(q) >= 0) && (!vf.brand || v.device_brand === vf.brand) && (!vf.cat || videoCats(v).indexOf(vf.cat) >= 0) && (!vf.family || v.compatible_models === vf.family) && (!vf.lang || v.language === vf.lang) && (!vf.kind || v.official_status === vf.kind) && (!vf.proc || procedure(v) === vf.proc);
  });
}
/* ---------- results ---------- */
function list(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
function sec(t, h) { return '<section class="card dirguide"><h2>' + t + '</h2>' + h + '</section>'; }
function providerCard(p) {
  var cross = /^VERIFIED/.test(p.verification_status), line = function (k, v) { return '<div><dt>' + k + '</dt><dd>' + esc(good(v) ? v : 'Not stated') + '</dd></div>'; };
  return '<article class="card prov"><h3>' + esc(p.provider_name) + '</h3><dl class="facts">' + line('Services', p.services) + line('Data destruction (company’s claim)', p.data_destruction_methods) + line('Location', p.locations) +
    line('Verification', T.words(p.verification_status) + (cross ? ' (details cross-checked, not an endorsement)' : '')) + line('Contact', cross ? p.contact : 'Not verified. Use the source.') + '</dl><p>' + link(p.source_url, 'Source') + '</p></article>';
}
function locator() {
  var b = db.brands.filter(function (x) { return x.brand && x.brand.toLowerCase() === s.brand.toLowerCase(); })[0];
  return b ? link(b.serviceLocatorUrl || b.supportUrl, 'Official ' + b.brand + ' service and support') : '';
}
function guideBlock(g, mode) {
  var fields = mode === 'self' ? [['Back up', g.backup_requirement], ['Accounts', g.account_removal], ['Reset steps', g.factory_reset_path], ['Using a computer', g.computer_assisted_option], ['Memory card', g.removable_storage_note], ['SIM and eSIM', g.sim_esim_note], ['Encryption', g.encryption_note]]
    : [['If it is locked', g.device_lock_note], ['Accounts', g.account_removal]];
  var body = fields.filter(function (x) { return good(x[1]); }).map(function (x) { return '<p><b>' + x[0] + ':</b> ' + esc(x[1]) + '</p>'; }).join('');
  return body ? '<details open><summary>' + esc(g.manufacturer + ': ' + g.device_scope) + '</summary><p><span class="chip">' + SCOPE[g.scope_type] + '</span></p>' + body + '</details>' : '';
}
function chosenDevice() { return [otherBrand(), s.model, s.code].filter(Boolean).join(' '); }
function results() {
  var o = out, rows = o.ids.map(function (id) { return db.matrix.filter(function (m) { return m.scenario_id === id; })[0]; }), main = rows[0] && rows[0].scenario_id !== 'SCN-K' ? rows[0] : (rows.length === 1 && s.cat === 'memory-card' ? rows[0] : null);
  var c = s.cond, storage = isStorage(s.cat), drives = storage && !main && a11y();
  var mode = main ? MODE[main.scenario_id] : drives ? 'self' : 'none';
  var title, why, what = '';
  if (main) {
    title = TITLE[main.scenario_id];
    why = main.condition_summary;
    what = '<p><b>' + esc(main.safest_recommended_route) + '</b></p>' + (good(main.prerequisites) ? '<p><b>Before you start:</b> ' + esc(main.prerequisites) + '</p>' : '') + '<p><b>Can you erase it yourself?</b> ' + esc(plain(main.user_can_erase_self)) + '</p>' +
      (s.cat !== 'smartphone' && main.scenario_id !== 'SCN-K' ? '<p class="muted">This scenario was researched for smartphones. The same caution applies to your device; use its own guide for the exact steps.</p>' : '');
  } else if (drives) {
    title = 'Sanitise the drive from a computer';
    why = 'The drive can be read and connected to a computer. The method depends on the storage type.';
    what = o.guides.length ? '<p>Follow the storage guidance below for your drive type. Back up first; sanitisation cannot be undone.</p>' : '<p>Choose the storage type to see matching guidance, or ask a professional which sanitisation method suits this drive.</p>';
  } else {
    title = 'Ask a professional before doing anything';
    why = c.removed ? 'The storage has been removed. The device cannot be erased as a whole, and the removed part still holds data and needs its own sanitisation.' : c.unknown ? 'The condition is unknown, so no reset can be recommended.' : storage ? 'The drive cannot be confirmed as readable and connectable to a computer.' : 'No research scenario matches these answers, and ReLoop will not guess one.';
    what = '<p><b>Treat the device as still holding your data.</b> Ask a qualified service centre or sanitisation provider to assess it and to state the method in writing.</p>';
  }
  var others = rows.filter(function (r) { return r !== main; });
  var warnings = [];
  rows.forEach(function (r) { warnings.push(r.must_avoid); });
  if (c.swollen) warnings.push('Do not remove or handle the battery yourself.');
  if (c.water) warnings.push('Do not charge or power a wet or corroded device.');
  if (s.ask.backup === 'no' && mode === 'self') warnings.push('You have no backup. Erasure cannot be undone, so back up first.');
  if (storage || isComputer(s.cat)) warnings.push('Deleting files or a quick format does not sanitise a drive. Do not degauss an SSD or flash drive: it is not a reliable way to erase one.');
  warnings.push('Never share passwords, PINs, OTPs, recovery keys or personal files with ReLoop or a provider.');
  warnings = warnings.filter(function (w, i, a) { return a.indexOf(w) === i; });
  var guides = mode === 'self' || mode === 'account' ? o.guides : [];
  var steps = guides.map(function (g) { return guideBlock(g, mode); }).join('');
  var docs = guides.map(function (g) { return '<li>' + link(g.source_url, g.manufacturer + ': ' + g.device_scope) + ' <span class="muted">(' + SCOPE[g.scope_type] + ', ' + esc(T.words(g.verification_status)) + ')</span></li>'; }).join('');
  var videos = mode === 'self' ? db.videos.filter(function (v) { return v.device_brand === s.brand && videoCats(v).indexOf(s.cat) >= 0 && !isRepair(v) && (!specific(v) || listsModel(v)); }).sort(function (x, y) { return listsModel(y) - listsModel(x); }) : [];
  var checks = main && mode !== 'self' ? [] : guides.filter(function (g) { return good(g.verification_method); }).map(function (g) { return g.verification_method; });
  var pros = '<div class="provgrid">' + db.providers.map(providerCard).join('') + '</div><p class="muted">Service claims are the companies’ own, mostly aimed at businesses. Confirm they accept your device and ask for written proof.</p>';
  var sources = rows.reduce(function (all, r) { return all.concat(r.sources); }, []).filter(function (x, i, a) { return a.findIndex(function (y) { return y.id === x.id; }) === i; });
  return '<div class="reveal" id="ds-result" tabindex="-1">' +
    '<div class="method method-' + mode + '"><span class="kicker">Recommended method</span><h2>' + title + '</h2><p><b>Why:</b> ' + esc(why) + '</p><p class="muted">' + esc(chosenDevice() || 'Your device') + ' · ' + esc(category().name) + (main ? ' · ' + esc(main.scenario_label) : '') + '</p></div>' +
    sec('What to do', what + others.map(function (r) { return '<p><b>Also applies, ' + TITLE[r.scenario_id].toLowerCase() + ':</b> ' + esc(r.safest_recommended_route) + '</p>'; }).join('')) +
    ((mode === 'self' || mode === 'account') && !guides.length && !(main && main.scenario_id === 'SCN-K') ? '<div class="card notice" id="ds-nomatch"><h2>No matching guide</h2><p>ReLoop has no stored instructions for this device yet. Use the maker’s official support page.</p><p>' + locator() + '</p><p><button type="button" class="btn btn-ghost" data-dsact="edit">Change my answers</button> <button type="button" class="btn btn-ghost" data-dsact="missing">Can’t find your device?</button></p></div>' : '') +
    (steps ? sec('Instructions', steps) : '') +
    (docs ? sec('Manufacturer and standards documentation', '<ul>' + docs + '</ul>') : '') +
    (mode === 'self' && !storage ? sec('Video tutorials', videos.length ? '<div class="provgrid">' + videos.map(function (v) { return videoCard(v, true); }).join('') + '</div>' : '<p>No erase video is stored for this device. Use the written documentation.</p>') : '') +
    sec('Safety warnings', list(warnings)) +
    sec('Verification', (main ? '<p><b>Can erasure be checked?</b> ' + esc(plain(main.erasure_verifiable)) + '</p>' : '<p>Ask for written evidence naming the device, the method and the date.</p>') + (checks.length ? list(checks) : '') +
      '<p><b>A factory reset or a ticked checklist is not proof of forensic sanitisation.</b></p><p><button type="button" class="btn btn-ghost" data-dsact="record">Record this handover</button></p>') +
    sec('Professional assistance', (main ? '<p><b>Needed:</b> ' + esc(plain(main.professional_intervention_required)) + '</p>' + (good(main.manufacturer_assistance) ? '<p><b>Manufacturer:</b> ' + esc(main.manufacturer_assistance) + '</p>' : '') + (good(main.physical_destruction_appropriate_when) ? '<p><b>Physical destruction:</b> ' + esc(main.physical_destruction_appropriate_when) + '</p>' : '') : '') +
      '<p>' + locator() + '</p>' + (mode === 'self' ? '<details><summary>Show ' + db.providers.length + ' data destruction companies</summary>' + pros + '</details>' : pros)) +
    sec('Research status', rows.length ? rows.map(function (r) { return '<p>' + esc(r.scenario_label) + ': <span class="chip">' + esc(T.words(r.verification_status)) + '</span> <span class="chip">confidence ' + esc(T.words(r.confidence)) + '</span> <span class="muted">researched ' + esc(r.date_researched) + '. ' + esc(r.applicable_standards) + '</span></p>'; }).join('') + '<p>' + sources.map(function (x) { return link(x.url, x.title); }).join('<br>') + '</p>' : '<p>No research scenario covers these answers.</p>') + '</div>';
}
function a11y() { var c = s.cond; return s.ask.power === 'yes' && s.ask.computer === 'yes' && !c.removed && !c.unknown && !c.board; }
/* chargers, cables and other items that do not normally hold personal files */
function shortFlow(cat) {
  return '<div class="card notice reveal" id="ds-short"><h2>No personal storage expected</h2><p>' + esc(cat.name) + ' do not usually hold personal files, so a data erase is not needed.</p><h3>1. Check the item</h3><p>Look for heat damage, bent pins, frayed insulation or swelling. Do not use or pass on a damaged one.</p><h3>2. Look for storage exceptions</h3><p>Remove any memory card or USB drive. Docks, speakers, hubs and monitors with a card slot can hold one.</p><h3>3. Check connections and accounts</h3><p>If it pairs with a phone or has an app, unpair it, reset it and remove it from your account.</p><h3>4. Reuse or recycle</h3><p>Pass on only items that are safe and complete. Otherwise give it to an authorised e-waste collector. Keep batteries out of household waste.</p></div>';
}
/* ---------- page ---------- */
function field(k, label, hint) { return '<label>' + label + '<input data-ds="' + k + '" value="' + esc(s[k]) + '"' + (k === 'model' ? ' list="ds-models" autocomplete="off"' : '') + (hint ? ' placeholder="' + hint + '"' : '') + '></label>'; }
function sel(k, label, opts, value, attr, blankText) { return '<label>' + label + '<select ' + attr + '="' + k + '"><option value="">' + (blankText || 'Choose') + '</option>' + T.options(opts, value) + '</select></label>'; }
/* the matrix writes YES and NO in capitals */
function plain(v) { return String(v || '').replace(/^(YES|NO|PARTIALLY|PARTIAL|UNKNOWN)\b/, function (w) { return w.charAt(0) + w.slice(1).toLowerCase(); }); }
function step(n, t, h) { return '<div class="card dirguide"><span class="stepno">Step ' + n + ' of 3</span><h2>' + t + '</h2>' + h + '</div>'; }
function pills(set) { return '<div class="pills">' + Object.keys(set).map(function (k) { return '<label class="pill"><input type="checkbox" data-dsc="' + k + '"' + (s.cond[k] ? ' checked' : '') + '><span>' + set[k] + '</span></label>'; }).join('') + '</div>'; }
function form() {
  var cat = category(), subs = T.sub[s.cat], brands = (BRANDS[GROUP[s.cat]] || []).concat('Other');
  var models = db.devices.filter(function (d) { return d.category === s.cat && d.brand === s.brand; });
  var html = step(1, 'Identify your device', '<div class="filters"><label>Category<select data-ds="cat"><option value="">Choose</option>' + T.categoryOptions(db.cats, s.cat) + '</select></label>' +
    (subs ? sel('sub', 'Type (optional)', subs.map(function (x) { return [x, x]; }), s.sub, 'data-ds', 'Any') : '') +
    sel('brand', 'Manufacturer', brands.map(function (b) { return [b, b]; }), s.brand, 'data-ds') + field('model', 'Model') + '<datalist id="ds-models">' + models.map(function (d) { return '<option value="' + esc(d.model) + '">'; }).join('') + '</datalist>' +
    field('code', 'Model number (if known)') + field('os', 'Operating system and version', 'For example Android 14') +
    ((isComputer(s.cat) || isStorage(s.cat)) && mediaOptions().length ? sel('media', 'Storage type', mediaOptions(), s.media, 'data-ds') : '') + '</div>');
  if (cat && !cat.dataBearing) return html + shortFlow(cat);
  html += step(2, 'Describe its condition', '<p>Choose all that apply.</p>' + pills(COND) + '<h3>Anything else that applies</h3>' + pills(MORE));
  html += step(3, 'Access and storage', '<div class="filters">' + asked().map(function (q) { return sel(q[0], q[1], q[2], s.ask[q[0]], 'data-dsa'); }).join('') + '</div><p>Never type passwords, PINs, OTPs, recovery keys or personal files here.</p>');
  html += '<div class="findbar">' + (errors.length ? '<div class="alert danger" role="alert"><div><b>Please check these:</b><ul>' + errors.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></div></div>' : '') + '<button type="button" class="btn btn-primary btn-wide" data-dsact="find">Find my safest data removal method</button><p class="muted">Matches your answers against ReLoop’s stored research, not a live internet search.</p></div>';
  return html;
}
function draw() {
  var box = document.getElementById('ds');
  if (!box) return;
  if (failed) { box.innerHTML = '<div class="card"><h2>DataSafe could not load</h2><p>Check your connection and try again.</p><p><button type="button" class="btn btn-primary" data-dsact="retry">Retry</button></p></div>'; return; }
  if (!db) { box.innerHTML = T.busy('Loading DataSafe research data…'); return; }
  var f = document.activeElement, key = f && box.contains(f) ? ['data-ds', 'data-dsc', 'data-dsa'].filter(function (a) { return f.hasAttribute(a); }).map(function (a) { return '[' + a + '="' + f.getAttribute(a) + '"]'; })[0] : null;
  box.innerHTML = '<div id="ds-form">' + form() + '</div><div id="ds-out" aria-live="polite">' + (out ? results() : '') + '</div>' + library();
  if (key) { var el = box.querySelector(key); if (el) el.focus({ preventScroll: true }); }
}
function smooth() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }
function find() {
  errors = validate(); out = null;
  if (errors.length) { draw(); var a = document.querySelector('#ds [role=alert]'); if (a) a.scrollIntoView({ behavior: smooth(), block: 'center' }); return; }
  draw();
  var area = document.getElementById('ds-out'), button = document.querySelector('[data-dsact=find]');
  button.disabled = true;
  area.innerHTML = T.busy('Matching your answers with the research…');
  T.painted().then(function () {
    try { out = { ids: scenarios(s.cond, s.ask, s.cat), guides: matchGuides() }; area.innerHTML = results(); }
    catch (e) { out = null; area.innerHTML = '<div class="card"><p><b>The search could not be completed.</b></p><p><button type="button" class="btn btn-primary" data-dsact="find">Try again</button></p></div>'; }
    button.disabled = false;
    var res = document.getElementById('ds-result'); if (res) { res.focus({ preventScroll: true }); res.scrollIntoView({ behavior: smooth(), block: 'start' }); }
  });
}
/* an edited answer makes the old result stale */
function stale() { out = null; errors = []; var a = document.getElementById('ds-out'); if (a) a.innerHTML = ''; }
document.addEventListener('change', function (e) {
  var t = e.target, get = function (a) { return t.getAttribute && t.getAttribute(a); };
  if (get('data-ds')) {
    var k = get('data-ds'); s[k] = t.value; stale();
    if (k === 'cat') { s.sub = ''; s.brand = ''; s.model = ''; s.media = ''; s.cond = {}; s.ask = {}; draw(); }
    else if (k === 'brand') draw();
  }
  else if (get('data-dsc')) { s.cond[get('data-dsc')] = t.checked; stale(); }
  else if (get('data-dsa')) { s.ask[get('data-dsa')] = t.value; stale(); }
  else if (get('data-vf')) vf[get('data-vf')] = t.value;
});
document.addEventListener('input', function (e) {
  var t = e.target;
  if (t.getAttribute && t.getAttribute('data-vf') === 'q') vf.q = t.value;
  else if (t.getAttribute && /^(model|code|os)$/.test(t.getAttribute('data-ds') || '')) { s[t.getAttribute('data-ds')] = t.value; if (out) stale(); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-vf') === 'q') { e.preventDefault(); searchVideos(); } });
function searchVideos() {
  var area = document.getElementById('ds-vids');
  area.innerHTML = T.busy('Searching the stored video list…');
  T.painted().then(function () { vids = filterVideos(); document.getElementById('ds-videos').outerHTML = library(); });
}
document.addEventListener('click', function (e) {
  var x = e.target.closest('[data-dsact]');
  if (!x) return;
  var act = x.getAttribute('data-dsact');
  if (act === 'find') find();
  else if (act === 'edit') { stale(); document.getElementById('ds-form').scrollIntoView({ behavior: smooth() }); }
  else if (act === 'retry') { draw(); load().then(draw); }
  else if (act === 'videos') searchVideos();
  else if (act === 'videoreset') { vf = blankFilter(); vids = null; document.getElementById('ds-videos').outerHTML = library(); }
  else if (act === 'missing') { window.ReLoopMissing.prefill({ category: s.cat, brand: otherBrand(), model: s.model, code: s.code, info: 'Data removal instructions' }); location.hash = 'missing'; }
  else if (act === 'record') { window.ReLoopRecord.prefill({ category: category().name, device: chosenDevice(), storage: (T.storage.filter(function (m) { return m[0] === s.media; })[0] || [])[1] }); }
});
window.DataSafe = {
  scenarios: scenarios,
  view: function () { return '<div class="page"><div class="wrap"><span class="kicker">DataSafe</span><h1 tabindex="-1" data-focus>Remove your data safely</h1><p class="dirnote">Three short steps to the safest way to remove your data before you sell, donate, repair or recycle a device.</p><div id="ds"></div>' + window.ReLoopRecord.view() + '</div></div>'; },
  mount: function () { draw(); load().then(draw); }
};
})();
