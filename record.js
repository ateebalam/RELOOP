/* Data Removal Verification & Handover Record. Kept only in this browser; nothing is sent anywhere. */
(function () {
'use strict';
var T = window.ReLoopTax, esc = T.esc;
var KEY = 'reloop-datasafe-record';
var TITLE = 'Data Removal Verification & Handover Record';
var INTRO = 'Use this record to document what happened to your device and its storage before it was sold, donated, repaired or recycled. It helps you keep track of who received the device, which data-removal method was used and what evidence was provided. Completing this form does not itself erase data or certify secure sanitisation.';
var RESULTS = ['Reset performed by device owner', 'Provider confirmed reset', 'Sanitisation evidence provided', 'Physical destruction confirmed', 'Method requested but not completed', 'Not verified', 'Unknown'];
var FIELDS = [
  ['category', 'Device category', 'For example smartphone or laptop.'],
  ['device', 'Manufacturer and model', 'Identifies the equipment being handed over.'],
  ['storage', 'Storage type', 'Helps establish which storage media may contain personal data.'],
  ['date', 'Handover date', 'Creates a timeline of the handover.'],
  ['provider', 'Provider or recipient name', 'Records who accepted responsibility for the device.'],
  ['method', 'Method used', 'Records how data was intended to be removed.'],
  ['result', 'Result', 'Distinguishes a completed action from an unverified claim.'],
  ['evidence', 'Verification evidence', 'What you saw or received, such as a setup-screen photo, email or report.'],
  ['ref', 'Certificate or reference number (if available)', 'Helps locate supporting evidence later.'],
  ['notes', 'Notes', 'Record relevant details without entering sensitive information.']
];
var rec = read();
function read() {
  var old = {};
  try { old = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  /* records saved before 2.4 kept the model separately and the result as free text */
  if (old.model) { old.device = [old.device, old.model].filter(Boolean).join(' '); delete old.model; }
  if (old.result && RESULTS.indexOf(old.result) < 0) { old.notes = [old.notes, 'Earlier result note: ' + old.result].filter(Boolean).join('. '); delete old.result; }
  return old;
}
function text() { return 'ReLoop: ' + TITLE + '\n\n' + FIELDS.map(function (f) { return f[1] + ': ' + (rec[f[0]] || 'Not filled in'); }).join('\n') + '\n\nThis record does not itself erase data or certify secure sanitisation.'; }
function control(f) {
  var k = f[0], v = rec[k] || '', common = ' data-rec="' + k + '" id="rec-' + k + '" aria-describedby="rec-' + k + '-why"';
  if (k === 'result') return '<select' + common + '><option value="">Choose</option>' + T.options(RESULTS.map(function (r) { return [r, r]; }), v) + '</select>';
  if (k === 'notes' || k === 'evidence') return '<textarea class="modelbox" rows="3"' + common + '>' + esc(v) + '</textarea>';
  return '<input' + common + (k === 'date' ? ' type="date"' : '') + ' value="' + esc(v) + '">';
}
function view() {
  return '<section class="card dirguide" id="ds-record"><h2 tabindex="-1">Data Removal Verification &amp; Handover Record</h2><p>' + INTRO + '</p><p class="muted">Stored only in this browser on this device when you select “Save”. Do not enter passwords, PINs or OTPs.</p><div class="recgrid">' +
    FIELDS.map(function (f) { return '<div class="recfield"><label for="rec-' + f[0] + '">' + f[1] + '</label><p class="why-field" id="rec-' + f[0] + '-why">' + f[2] + '</p>' + control(f) + '</div>'; }).join('') +
    '</div><p class="actionrow"><button type="button" class="btn btn-primary" data-recact="save">Save on this device</button> <button type="button" class="btn btn-ghost" data-recact="print">Print</button> <button type="button" class="btn btn-ghost" data-recact="copy">Copy</button> <button type="button" class="btn btn-ghost" data-recact="download">Download</button> <button type="button" class="btn btn-ghost" data-recact="clear">Clear</button></p><p id="rec-msg" role="status"></p>' +
    '<details><summary>Preview the record text</summary><textarea class="modelbox" id="rec-text" rows="14" readonly aria-label="Record text">' + esc(text()) + '</textarea></details></section>';
}
function message(t) { var m = document.getElementById('rec-msg'); if (m) m.textContent = t; }
function refresh() { var box = document.getElementById('rec-text'); if (box) box.value = text(); }
function redraw() { var box = document.getElementById('ds-record'); if (box) box.outerHTML = view(); }
function print() {
  var sheet = document.getElementById('rec-sheet') || document.body.appendChild(document.createElement('div'));
  sheet.id = 'rec-sheet';
  sheet.innerHTML = '<h1>' + esc(TITLE) + '</h1><p>' + INTRO + '</p><table>' + FIELDS.map(function (f) { return '<tr><th>' + f[1] + '</th><td>' + esc(rec[f[0]] || 'Not filled in') + '</td></tr>'; }).join('') + '</table>';
  document.body.classList.add('print-record');
  window.addEventListener('afterprint', function () { document.body.classList.remove('print-record'); }, { once: true });
  window.print();
}
function download() {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text() + '\n'], { type: 'text/plain' }));
  a.download = 'reloop-handover-record.txt';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
}
function input(e) { var k = e.target.getAttribute && e.target.getAttribute('data-rec'); if (k) { rec[k] = e.target.value; refresh(); } }
document.addEventListener('input', input);
document.addEventListener('change', input);
document.addEventListener('click', function (e) {
  var x = e.target.closest('[data-recact]');
  if (!x) return;
  var act = x.getAttribute('data-recact');
  if (act === 'save') {
    var empty = FIELDS.filter(function (f) { return !/^(ref|notes)$/.test(f[0]) && !rec[f[0]]; }).map(function (f) { return f[1].toLowerCase(); });
    try { localStorage.setItem(KEY, JSON.stringify(rec)); message('Saved in this browser.' + (empty.length ? ' Still empty: ' + empty.join(', ') + '.' : '')); }
    catch (err) { message('This browser would not save it. Copy or download the record instead.'); }
  } else if (act === 'print') print();
  else if (act === 'download') { download(); message('Download started.'); }
  else if (act === 'copy') {
    var ta = document.getElementById('rec-text'), manual = function () { ta.closest('details').open = true; ta.select(); message('Select and copy the text below.'); };
    if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { message('Copied.'); }, manual); else manual();
  } else if (act === 'clear') {
    if (!window.confirm('Clear this record from the form and this browser?')) return;
    rec = {};
    try { localStorage.removeItem(KEY); } catch (err) {}
    redraw(); message('Record cleared.');
  }
});
/* fills only the fields that are still empty, then brings the record into view */
function prefill(values) {
  Object.keys(values).forEach(function (k) { if (values[k] && !rec[k]) rec[k] = values[k]; });
  redraw();
  var box = document.getElementById('ds-record');
  if (box) { box.querySelector('h2').focus({ preventScroll: true }); box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
}
window.ReLoopRecord = { view: view, prefill: prefill, results: RESULTS };
})();
