/* "Can't find your device?" ReLoop has no server, so this prepares a request the user sends themselves. */
(function () {
'use strict';
var T = window.ReLoopTax, esc = T.esc;
var ISSUES = 'https://github.com/ateebalam/RELOOP/issues/new';
var NEEDS = ['Component and price information', 'Data removal instructions', 'Repair guide', 'Recycling or recovery options', 'Something else'];
var FIELDS = [['category', 'Device category', true], ['brand', 'Brand', true], ['model', 'Model name', true], ['code', 'Model number (if known)'], ['year', 'Approximate release year'], ['region', 'Region'], ['info', 'What information do you need?', true], ['detail', 'Anything else (optional)']];
var cats = null, req = {}, errors = [], ready = false;
function value(k) { return String(req[k] || '').trim(); }
function requestText() { return 'ReLoop missing device request\n\n' + FIELDS.map(function (f) { return f[1].replace('?', '') + ': ' + (value(f[0]) || '-'); }).join('\n'); }
function issueUrl() { return ISSUES + '?title=' + encodeURIComponent('Missing model: ' + value('brand') + ' ' + value('model')) + '&body=' + encodeURIComponent(requestText()); }
function validate() {
  var e = FIELDS.filter(function (f) { return f[2] && !value(f[0]); }).map(function (f) { return 'Fill in: ' + f[1].replace('?', '').toLowerCase() + '.'; });
  if (value('year') && !/^(19|20)\d\d$/.test(value('year'))) e.push('Enter the year as four digits, such as 2021, or leave it empty.');
  if (FIELDS.some(function (f) { return /\d[\d \-]{13,}\d/.test(value(f[0])); })) e.push('Remove the long number. Do not include IMEI or serial numbers.');
  return e;
}
function control(f) {
  var k = f[0], common = ' data-miss="' + k + '" id="miss-' + k + '"';
  if (k === 'category' && cats) return '<select' + common + '><option value="">Choose</option>' + T.categoryOptions(cats, req.category) + '</select>';
  if (k === 'info') return '<select' + common + '><option value="">Choose</option>' + T.options(NEEDS.map(function (n) { return [n, n]; }), req.info) + '</select>';
  if (k === 'detail') return '<textarea class="modelbox" rows="3"' + common + '>' + esc(req.detail) + '</textarea>';
  return '<input' + common + (k === 'year' ? ' inputmode="numeric" maxlength="4"' : '') + ' value="' + esc(req[k]) + '">';
}
function body() {
  var html = '<div class="card dirguide"><div class="recgrid">' + FIELDS.map(function (f) { return '<div class="recfield"><label for="miss-' + f[0] + '">' + f[1] + '</label>' + control(f) + '</div>'; }).join('') + '</div>' +
    '<p class="muted">Do not include passwords, serial numbers, IMEI numbers, OTPs or personal files.</p>' +
    (errors.length ? '<div class="alert danger" role="alert"><div><b>Please check these:</b><ul>' + errors.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></div></div>' : '') +
    '<p class="actionrow"><button type="button" class="btn btn-primary" data-missact="prepare">Prepare my request</button></p></div>';
  if (ready) html += '<div class="card dirguide reveal" id="miss-done" tabindex="-1"><h2>Your request is ready</h2><p><b>Nothing has been sent yet.</b> Send it with one of these options.</p><textarea class="modelbox" id="miss-text" rows="10" readonly aria-label="Request text">' + esc(requestText()) + '</textarea>' +
    '<p class="actionrow"><a class="btn btn-primary" href="' + esc(issueUrl()) + '" target="_blank" rel="noopener">Open a GitHub issue</a> <button type="button" class="btn btn-ghost" data-missact="copy">Copy request</button> <button type="button" class="btn btn-ghost" data-missact="download">Download</button></p><p class="muted">A GitHub issue is public and needs a GitHub account. It is submitted only when you press submit on GitHub.</p><p id="miss-msg" role="status"></p></div>';
  return html;
}
function draw() { var box = document.getElementById('miss'); if (box) box.innerHTML = body(); }
function view() {
  return '<div class="page"><div class="wrap"><span class="kicker">Missing device</span><h1 tabindex="-1" data-focus>Can’t find your device?</h1><p class="dirnote">Submit its details so the ReLoop research team can review it and add verified information in a future update.</p><div id="miss"></div></div></div>';
}
function mount() {
  draw();
  if (!cats) T.json('data/intel/categories.json').then(function (c) { cats = c; draw(); }).catch(function () {});
}
function message(t) { var m = document.getElementById('miss-msg'); if (m) m.textContent = t; }
function input(e) {
  var k = e.target.getAttribute && e.target.getAttribute('data-miss');
  if (!k || req[k] === e.target.value) return;
  req[k] = e.target.value;
  if (ready) { ready = false; var done = document.getElementById('miss-done'); if (done) done.remove(); }
}
document.addEventListener('input', input);
document.addEventListener('change', input);
document.addEventListener('click', function (e) {
  var x = e.target.closest('[data-missact]');
  if (!x) return;
  var act = x.getAttribute('data-missact');
  if (act === 'prepare') {
    errors = validate(); ready = !errors.length; draw();
    var el = document.querySelector(ready ? '#miss-done' : '#miss [role=alert]');
    if (el) { if (ready) el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' }); }
  } else if (act === 'copy') {
    var ta = document.getElementById('miss-text'), manual = function () { ta.select(); message('Select and copy the text above.'); };
    if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { message('Copied. Nothing has been sent.'); }, manual); else manual();
  } else if (act === 'download') {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([requestText() + '\n'], { type: 'text/plain' }));
    a.download = 'reloop-missing-device.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    message('Download started. Nothing has been sent.');
  }
});
window.ReLoopMissing = {
  view: view, mount: mount,
  prefill: function (v) { req = { category: v.category || '', brand: v.brand || '', model: v.model || '', code: v.code || '', info: v.info || '', region: 'India' }; errors = []; ready = false; }
};
})();
