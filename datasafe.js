/* DataSafe: guided, device-aware data erasure. Nothing typed here is stored or sent. */
(function () {
'use strict';
var db = null, failed = false, s = { cat: '', brand: '', model: '', media: '', cond: {}, ok: '', q: '' };
var COND = { working: 'Fully working', screen: 'Broken screen, still powers on', touch: 'Touch not working', dead: 'Cannot power on', water: 'Water damaged', board: 'Motherboard damaged', swollen: 'Battery swollen', locked: 'Locked or forgotten PIN', removed: 'Storage or motherboard removed', unknown: 'Condition unknown' };
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function good(v) { return v && !/^(PENDING_VERIFICATION|NOT_FOUND|NOT_APPLICABLE|N\/A)$/.test(v); }
function link(u, t) { return /^https:\/\//.test(u || '') ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + '</a>' : ''; }
function route(c, cat, boots) {
  if (c.swollen) return ['F', 'Safety hold: professional assessment', 'Do not charge, open or remove the battery. Take the device to a qualified handler and mention the data.'];
  if (c.removed || c.unknown) return ['F', 'Cannot determine a safe method yet', 'Ask a professional where the storage is before assuming anything.'];
  if (c.dead || c.board || (c.water && boots !== 'yes')) return /hdd|ssd|storage|desktop|laptop/.test(cat) ? ['D', 'Storage removal and qualified sanitisation', 'If the drive is removable, have it sanitised separately. If soldered, ask for specialist sanitisation or destruction.'] : ['C', 'Professional sanitisation or destruction', 'A factory reset may be impossible. If data cannot be accessed or erased, ask about physical destruction. Removing a board does not destroy its data.'];
  if (c.locked) return ['B', 'Manufacturer-assisted erasure', 'Use the maker’s official recovery or service centre with proof of ownership. Do not use bypass tools.'];
  if (c.touch || boots === 'no') return ['B', 'Manufacturer-assisted or professional erasure', 'Ask an authorised technician for a supported process, or use a computer-based restore where the maker offers one.'];
  if (boots !== 'yes') return ['F', 'Answer the access question', 'Choose whether you can start, unlock and open Settings.'];
  return ['A', 'Erase it yourself', 'Back up first, then follow the maker’s steps below.'];
}
function match(g) {
  if (s.media) return g.platform === 'Storage';
  var b = s.brand.toLowerCase(), m = g.manufacturer.toLowerCase(), scope = g.device_scope.toLowerCase();
  if (s.cat === 'laptop' || s.cat === 'desktop' || s.cat === 'all-in-one') return g.platform === (b === 'apple' ? 'macOS' : 'Windows') && (m.indexOf('microsoft') === 0 || m === b);
  var word = { tablet: /tablet|ipad/, smartwatch: /watch/, earbuds: /buds|airpods/, smartphone: /phone|iphone|pixel|devices|miui|realme ui|oxygen/ }[s.cat];
  if (!word || !b) return false;
  return (m.indexOf(b) >= 0 || (b === 'redmi' && m.indexOf('xiaomi') >= 0)) && word.test(scope + ' ' + g.platform.toLowerCase());
}
function sel(k, label, opts) { return '<label>' + label + '<select data-ds="' + k + '"><option value="">Choose</option>' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (s[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
function card(t, body) { return '<div class="card dirguide"><h2>' + t + '</h2>' + body + '</div>'; }
function video(v) { return '<p>' + link(v.url, v.title) + '<br>' + esc([v.channel, v.official_status.replace(/_/g, ' ').toLowerCase(), v.language, v.duration, 'checked ' + v.last_checked].join(' · ')) + '</p>'; }
function draw() {
  var box = document.getElementById('ds');
  if (!box) return;
  if (failed) { box.innerHTML = card('DataSafe could not load', '<p>Check your connection and reload.</p>'); return; }
  if (!db) { box.innerHTML = '<p role="status">Loading…</p>'; return; }
  var brands = ['Apple', 'Samsung', 'Google', 'OnePlus', 'Xiaomi', 'Redmi', 'POCO', 'realme', 'vivo', 'iQOO', 'OPPO', 'Motorola', 'Nothing', 'HONOR', 'TECNO', 'Infinix', 'Lava', 'Microsoft', 'Dell', 'HP', 'Lenovo', 'ASUS', 'Acer', 'Other'];
  var cat = db.cats.filter(function (c) { return c.id === s.cat; })[0];
  var html = card('1. Identify the device', '<div class="filters">' + sel('cat', 'Category', db.cats.map(function (c) { return [c.id, c.name]; })) + sel('brand', 'Manufacturer', brands.map(function (b) { return [b, b]; })) + '<label>Model or model number<input data-ds="model" value="' + esc(s.model) + '"></label>' + sel('media', 'Separate drive? (optional)', [['hdd', 'Hard disk'], ['sata', 'SATA SSD'], ['nvme', 'NVMe SSD']]) + '</div>');
  if (cat && !cat.dataBearing) html += card('No personal storage expected', '<p>This category usually holds no personal data. Remove any memory card and check for paired accounts.</p>');
  else if (cat) {
    html += card('2. Condition (choose all that apply)', Object.keys(COND).map(function (k) { return '<label class="pill"><input type="checkbox" data-dsc="' + k + '"' + (s.cond[k] ? ' checked' : '') + '><span>' + COND[k] + '</span></label>'; }).join(' '));
    html += card('3. Access and storage', '<div class="filters">' + sel('ok', 'Can you start it, unlock it and open Settings?', [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']]) + '</div><p>Also check SIM, eSIM, memory card, cloud accounts and paired devices. Unpairing or deleting apps does not securely erase data. Never share passwords, PINs, OTPs or recovery keys.</p>');
    if (Object.keys(s.cond).some(function (k) { return s.cond[k]; })) {
      var r = route(s.cond, s.media || s.cat, s.ok), found = db.guides.filter(match);
      var steps = r[0] === 'A' || r[0] === 'B' ? (found.length ? found.map(function (g) {
        return '<details><summary>' + esc(g.manufacturer + ': ' + g.device_scope) + '</summary>' + [['Back up', g.backup_requirement], ['Accounts', g.account_removal], ['Reset steps', g.factory_reset_path], ['Using a computer', g.computer_assisted_option], ['Memory card', g.removable_storage_note], ['SIM and eSIM', g.sim_esim_note], ['How to check', g.verification_method], ['Limits', g.limitations]].filter(function (x) { return good(x[1]); }).map(function (x) { return '<p><b>' + x[0] + ':</b> ' + esc(x[1]) + '</p>'; }).join('') + '<p>' + link(g.source_url, 'Source') + ' · ' + esc(g.verification_status.replace(/_/g, ' ').toLowerCase()) + ', ' + esc(g.scope_type.replace(/_/g, ' ').toLowerCase()) + ' level</p></details>';
      }).join('') : '<p>No guide for this device yet. Use the maker’s official support page.</p>') : '';
      var vids = db.videos.filter(function (v) { return v.device_brand.toLowerCase().indexOf(s.brand.toLowerCase() || '?') >= 0; });
      html += card('4. Recommended route ' + r[0] + ': ' + r[1], '<p>' + r[2] + '</p><p>Guides are for a maker or family, not your exact model.</p>' + steps + (r[0] === 'A' || r[0] === 'B' ? '<h3>Watch first</h3>' + (vids.map(video).join('') || '<p>No tutorial for this brand yet.</p>') : ''));
      html += card('5. Professional help', db.providers.map(function (p) { return '<p><b>' + esc(p.provider_name) + '</b> · ' + esc(p.locations) + '<br>Claims: ' + esc(p.data_destruction_methods) + '<br>' + link(p.source_url, 'Source') + ' · ' + esc(p.verification_status.replace(/_/g, ' ').toLowerCase()) + '</p>'; }).join('') + '<p>Company claims, mostly for businesses. Confirm they accept your device.</p>');
    }
  }
  html += card('Verification and handover record', '<p>Ticking a box or watching a video is not proof of erasure. Keep the provider’s evidence or certificate.</p><textarea class="modelbox" rows="10" readonly>Device: ' + esc([s.brand, s.model].join(' ').trim()) + '\nSerial or asset reference (optional):\nMedia type:\nProvider:\nDate:\nMethod used:\nResult (viewed / I reset it / checked / provider confirmed / not verified):\nPerson responsible:\nCertificate reference:</textarea>');
  var q = s.q.toLowerCase();
  html += card('Video library', '<label>Search videos<input data-ds="q" value="' + esc(s.q) + '"></label>' + db.videos.filter(function (v) { return (v.title + v.device_brand).toLowerCase().indexOf(q) >= 0; }).map(video).join(''));
  box.innerHTML = html;
}
function load() {
  if (db) return draw();
  failed = false;
  Promise.all(['categories', 'guides', 'videos', 'providers'].map(function (n) { return fetch('data/intel/' + n + '.json').then(function (r) { return r.json(); }); }))
    .then(function (d) { db = { cats: d[0], guides: d[1], videos: d[2], providers: d[3] }; }).catch(function () { failed = true; }).then(draw);
}
document.addEventListener('change', function (e) {
  var k = e.target.getAttribute('data-ds'), c = e.target.getAttribute('data-dsc');
  if (k) s[k] = e.target.value; else if (c) s.cond[c] = e.target.checked; else return;
  draw();
});
window.DataSafe = { route: route, view: function () { return '<div class="page"><div class="wrap"><span class="kicker">DataSafe</span><h1 tabindex="-1" data-focus>Protect your data</h1><div id="ds"></div></div></div>'; }, mount: load };
})();
