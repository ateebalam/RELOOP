/* ReLoop. Vanilla JS, no backend. Assessment guidance is rule-based. */
(function () {
'use strict';

/* ---------- icons (24px grid, stroke) ---------- */
var ICONS = {
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
  laptop: '<rect x="4.5" y="5" width="15" height="11" rx="1.6"/><path d="M2.5 19h19"/>',
  tablet: '<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M11 18h2"/>',
  audio: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.4"/><rect x="17" y="14" width="4" height="6" rx="1.4"/>',
  watch: '<rect x="7" y="6.5" width="10" height="11" rx="3"/><path d="M9 6.5l.7-3.5h4.6l.7 3.5M9 17.5l.7 3.5h4.6l.7-3.5"/>',
  plug: '<path d="M9 3v5M15 3v5"/><path d="M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0z"/><path d="M12 17v4"/>',
  repair: '<path d="M14.7 6.3a4.2 4.2 0 0 0-5.4 5.2L3.9 17a1.9 1.9 0 0 0 2.7 2.7l5.4-5.4a4.2 4.2 0 0 0 5.2-5.4l-2.6 2.6-2.3-.6-.6-2.3z"/>',
  reuse: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 20v-4.5h4.5"/>',
  resell: '<path d="M20.6 13.4l-7.2 7.2a1.7 1.7 0 0 1-2.4 0L3 12.6V3h9.6l8 8a1.7 1.7 0 0 1 0 2.4z"/><circle cx="7.6" cy="7.6" r="1.2"/>',
  donate: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  recycle: '<path d="M5 19c0-8.5 5.4-13.6 15-14.5 0 9.3-4.2 14.5-12 14.5-1 0-2-.1-3 0z"/><path d="M5 19c2.2-5 5-8 9.5-10"/>',
  shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10.5v3"/><path d="M7 10v4"/>',
  alert: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.4v.1"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/>',
  list: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 9l1.5 1.5L13 8M9 15l1.5 1.5L13 14M15 9.5h1.5M15 15.5h1.5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="12" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
  restart: '<path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  leaf: '<path d="M5 19c0-8.5 5.4-13.6 15-14.5 0 9.3-4.2 14.5-12 14.5-1 0-2-.1-3 0z"/><path d="M5 19c2.2-5 5-8 9.5-10"/>',
  data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>'
};
function ico(name, extra) {
  return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"' + (extra || '') + '>' + (ICONS[name] || '') + '</svg>';
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

/* ---------- data ---------- */
var DEVICES = [
  { id: 'phone', name: 'Smartphone', hint: 'Phones and feature phones', icon: 'phone', battery: true, data: true },
  { id: 'laptop', name: 'Laptop', hint: 'Notebooks and ultrabooks', icon: 'laptop', battery: true, data: true },
  { id: 'tablet', name: 'Tablet', hint: 'Tablets and e-readers', icon: 'tablet', battery: true, data: true },
  { id: 'audio', name: 'Earphones & headphones', hint: 'Wired, wireless and earbuds', icon: 'audio', battery: true, data: false },
  { id: 'watch', name: 'Smartwatch & band', hint: 'Watches and fitness bands', icon: 'watch', battery: true, data: true },
  { id: 'charger', name: 'Chargers & cables', hint: 'Adapters, cables and chargers', icon: 'plug', battery: false, data: false }
];
var DEV = {}; DEVICES.forEach(function (d) { DEV[d.id] = d; });

var CONDITIONS = [
  { id: 'works_well', name: 'Works well', hint: 'Everything works. I just do not use it any more.' },
  { id: 'works_slow', name: 'Works, but slow or outdated', hint: 'It runs, but it feels old or struggles with everyday use.' },
  { id: 'partly', name: 'Partly working', hint: 'One specific problem, such as a weak battery or a faulty button.' },
  { id: 'dead', name: 'Does not turn on', hint: 'It will not start or charge at all.' },
  { id: 'damaged', name: 'Physically damaged', hint: 'Cracked, bent, or exposed to liquid.' }
];
var COND = {}; CONDITIONS.forEach(function (c) { COND[c.id] = c; });

var AGE = [['lt2', 'Under 2 years'], ['2to4', '2 to 4 years'], ['gt4', 'Over 4 years']];
var FAULT = [['screen', 'Screen or body'], ['battery', 'Battery or charging'], ['port', 'Port or connector'], ['liquid', 'Liquid exposure'], ['unknown', 'Not sure']];
var BATTERY = [['ok', 'No, it looks normal'], ['bad', 'Yes: swollen, overheating, leaking or a burning smell'], ['unsure', 'Not sure']];
var DATA = [['backed', 'Yes, and it is backed up'], ['unbacked', 'Yes, not backed up yet'], ['none', 'No personal data left']];
var PRIORITY = [['money', 'Get some money back'], ['easy', 'Lowest effort'], ['help', 'Help someone else'], ['planet', 'Keep it in use longest']];
var LABEL = {};
[AGE, FAULT, BATTERY, DATA, PRIORITY].forEach(function (list) { list.forEach(function (p) { LABEL[p[0]] = p[1]; }); });

var PATHS = ['repair', 'reuse', 'resell', 'donate', 'recycle'];
var PATH_NAME = { repair: 'Repair', reuse: 'Reuse', resell: 'Resell', donate: 'Donate', recycle: 'Recycle' };
var PATH_ONE = {
  repair: 'Fix a specific fault so the device lasts longer.',
  reuse: 'Keep it and give it a second job at home.',
  resell: 'Pass a working device to a new owner and recover some value.',
  donate: 'Give a working device to someone who can use it.',
  recycle: 'Send it to an authorised channel so materials are recovered safely.'
};
var LINKS = {
  r2r: { t: 'Right to Repair Portal India (Department of Consumer Affairs)', u: 'https://righttorepairindia.gov.in/' },
  epr: { t: 'CPCB E-Waste EPR portal (registered recyclers)', u: 'https://eprewastecpcb.in/' },
  apple: { t: 'Apple: before you sell, give away or trade in', u: 'https://support.apple.com/en-us/HT201351' },
  google: { t: 'Google: reset your Android device', u: 'https://support.google.com/android/answer/6088915' },
  ms: { t: 'Microsoft: before you recycle, sell or gift a Windows PC', u: 'https://support.microsoft.com/en-us/help/10547/microsoft-account-remove-deregister-device' },
  battery: { t: 'iFixit: what to do with a swollen battery', u: 'https://www.ifixit.com/Wiki/What_to_do_with_a_swollen_battery' },
  rules: { t: 'MoEFCC via PIB: E-Waste (Management) Rules, 2022', u: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2155124' }
};

var OPTIONS = {
  repair: {
    pros: ['Keeps the device, and the materials inside it, in use for longer', 'Can cost less than replacing the device when the fault is a common one, such as a screen or battery', 'You keep a device you already know and use'],
    cons: ['Cost and parts availability vary by model and shop, so get a written quote first', 'Older devices may have limited parts or software support', 'A repair may not be worth it if several things are wrong'],
    prec: ['Back up your data before handing the device over', 'Ask whether the repair carries a warranty, and keep the invoice', 'Do not open a device with a swollen battery yourself'],
    where: 'Manufacturer-authorised service centres, local repair shops that give written quotes, and the Right to Repair Portal India for brand contacts and product information.',
    link: 'r2r'
  },
  reuse: {
    pros: ['No cost and no handover of personal data', 'Delays buying something new', 'Works well as a spare, a media player or a study aid'],
    cons: ['Takes up space and can end up forgotten in a drawer', 'Old software may stop receiving security updates', 'Batteries slowly age even when a device is unused'],
    prec: ['Remove accounts you no longer need', 'Store it cool and dry, and check the battery now and then', 'Do not leave an old device charging unattended'],
    where: 'At home: a spare device, alarm clock, e-reader, music player or camera.',
    link: null
  },
  resell: {
    pros: ['Can bring some money back', 'Extends the life of a working device', 'Helps another person afford a device'],
    cons: ['Prices vary; ReParts lists recorded quotes for some models', 'Takes time to list, answer buyers and hand over', 'Faults and scratches must be described honestly'],
    prec: ['Back up, sign out of accounts and erase the device before handing it over', 'Confirm payment has arrived before you hand the device over', 'Meet in a public place or use a platform you trust', 'Keep a note of the buyer and the device identifier'],
    where: 'Trusted resale platforms or buy-back programmes, friends and campus groups, and local shops that buy used devices.',
    link: null
  },
  donate: {
    pros: ['Puts a working device to use for someone else', 'Keeps it out of storage and out of the waste stream', 'Can support students and community groups'],
    cons: ['Only suitable for devices that work and are safe', 'Recipients may need a compatible charger or software', 'No money back, and not every group accepts every device type'],
    prec: ['Erase your data and sign out of all accounts first', 'Include the charger or cable if you have one', 'Check the group is genuine and ask what it accepts', 'Never donate a device with a swollen or damaged battery'],
    where: 'Registered NGOs, schools and community learning centres, or friends and family who need a spare.',
    link: null
  },
  recycle: {
    pros: ['The safest route for dead, damaged or unsafe devices', 'Helps recover valuable materials and keeps hazardous parts out of landfill', 'Can be done with little effort'],
    cons: ['Usually no payment', 'Collection points and rules differ by city', 'You must check that the channel is authorised'],
    prec: ['Erase your data first', 'Use authorised channels, not informal scrap dealers', 'Never throw electronics or batteries in household waste', 'Tell the collector if a battery is swollen or damaged'],
    where: 'Producer take-back and authorised collection centres, recyclers registered with the Central Pollution Control Board, and college or neighbourhood e-waste drives.',
    link: 'epr'
  }
};

/* ---------- recommendation rules (transparent, rule-based) ---------- */
var BASE = {
  works_well: { repair: [10, 'Nothing needs fixing right now.'], reuse: [45, 'It works, so it can take on a second role at home.'], resell: [70, 'A working device can still hold resale value.'], donate: [60, 'A working device can help someone who needs one.'], recycle: [10, 'It still works, so recycling would waste its remaining life.'] },
  works_slow: { repair: [40, 'Slowness is sometimes fixable, for example with a new battery.'], reuse: [40, 'It can still do lighter jobs at home.'], resell: [45, 'Slower or older devices usually sell for less.'], donate: [45, 'It may still suit someone with simpler needs.'], recycle: [20, 'It still works, so other routes come first.'] },
  partly: { repair: [60, 'One specific fault is often the best case for repair.'], reuse: [20, 'A partial fault limits how it can be reused.'], resell: [25, 'Buyers usually pay less for a device with a fault.'], donate: [20, 'Donated devices should be fully working and safe.'], recycle: [30, 'Recycling is the fallback if repair is not worthwhile.'] },
  dead: { repair: [40, 'A dead device needs inspection first, so repair is uncertain.'], reuse: [5, 'A device that will not start cannot be reused as it is.'], resell: [10, 'Non-working devices are hard to resell safely.'], donate: [5, 'Only working devices should be donated.'], recycle: [60, 'Recycling is the safest route if it cannot be revived.'] },
  damaged: { repair: [45, 'Some damage, such as a cracked screen, is commonly repaired.'], reuse: [5, 'Damage makes everyday reuse unsafe or impractical.'], resell: [15, 'Damaged devices are hard to resell.'], donate: [5, 'Damaged devices should not be donated.'], recycle: [55, 'Recycling is the safest route for badly damaged devices.'] }
};

function assess(a) {
  var s = { repair: 0, reuse: 0, resell: 0, donate: 0, recycle: 0 };
  var why = { repair: [], reuse: [], resell: [], donate: [], recycle: [] };
  function add(p, pts, text) { s[p] += pts; if (text) { why[p].push({ pts: pts, text: text }); } }
  var b = BASE[a.cond];
  PATHS.forEach(function (p) { s[p] = b[p][0]; why[p].push({ pts: b[p][0] >= 40 ? 99 : -99, text: b[p][1], base: true }); });

  if (a.age === 'lt2') { add('repair', 20, 'Newer device: repair is more likely to be worth it.'); add('resell', 15, 'Newer devices generally keep more value.'); add('donate', 5); add('recycle', -10, 'Newer device: recycling would be premature.'); }
  if (a.age === '2to4') { add('repair', 10); add('resell', 5); }
  if (a.age === 'gt4') { add('repair', -15, 'Older device: parts and support can be harder to find.'); add('resell', -15, 'Older devices usually keep less value.'); add('donate', -5); add('reuse', 5, 'Older devices suit a simple second role.'); add('recycle', 15, 'Older device nearing the end of its life.'); }

  var d = a.device;
  if (d === 'phone') { add('resell', 10, 'Used smartphones are commonly resold.'); add('repair', 5, 'Phones are widely serviced by repair shops.'); }
  if (d === 'laptop') { add('repair', 10, 'Laptops often have replaceable parts.'); add('reuse', 10, 'A laptop can serve as a spare study or media machine.'); add('resell', 5); }
  if (d === 'tablet') { add('reuse', 10, 'Tablets make good e-readers, recipe screens or controllers.'); }
  if (d === 'audio') { add('repair', -25, 'Earphones are rarely worth repairing.'); add('resell', -25, 'Used earphones are hard to resell for hygiene reasons.'); add('donate', -20, 'Used earphones are rarely suitable to donate.'); add('recycle', 15, 'Small accessories like these are best sent to proper recycling.'); }
  if (d === 'watch') { add('repair', -10, 'Wearables are harder to service.'); add('resell', 5); }
  if (d === 'charger') { add('repair', -35, 'Chargers are not worth repairing, and faulty ones can be unsafe.'); add('resell', -30, 'Chargers have little resale value.'); add('donate', 10, 'A working charger helps someone with a matching device.'); add('reuse', 20, 'A spare charger is always useful.'); add('recycle', 10); }

  if (a.cond === 'partly' || a.cond === 'dead' || a.cond === 'damaged') {
    if (a.fault === 'screen') { add('repair', 10, 'Screen faults are among the most common repairs.'); }
    if (a.fault === 'battery') { add('repair', 15, 'Battery faults can often be fixed by replacing the battery.'); }
    if (a.fault === 'port') { add('repair', 10, 'Port faults can often be cleaned or replaced.'); }
    if (a.fault === 'liquid') { add('repair', -20, 'Liquid damage is unpredictable and often spreads.'); add('recycle', 15, 'After liquid damage, recycling is often the safest step.'); }
    if (a.fault === 'unknown') { add('repair', -5, 'The fault needs inspection before a repair can be quoted.'); add('recycle', 5); }
  }

  var safety = false;
  if (DEV[d].battery && a.battery === 'bad') {
    safety = true;
    add('recycle', 40, 'A swollen, hot or leaking battery needs proper handling.');
    add('repair', -25, 'Only a professional should open a device with a damaged battery.');
    add('resell', -50, 'A damaged battery makes the device unsafe to pass on.');
    add('donate', -50, 'A damaged battery makes the device unsafe to pass on.');
    add('reuse', -50, 'Do not keep using or storing a damaged battery.');
  } else if (DEV[d].battery && a.battery === 'unsure') {
    add('resell', -10, 'Check the battery is not swollen before passing the device on.');
    add('donate', -10, 'Check the battery is not swollen before passing the device on.');
  }

  if (a.priority === 'money') { add('resell', 15, 'You want some money back.'); add('repair', 5); add('donate', -10, 'Donating does not return money.'); }
  if (a.priority === 'easy') { add('recycle', 10, 'Recycling takes the least effort.'); add('donate', 5); add('resell', -5, 'Selling takes time and effort.'); add('repair', -10, 'Repair takes time and coordination.'); }
  if (a.priority === 'help') { add('donate', 20, 'You want to help someone else.'); add('reuse', 5); add('resell', -5); }
  if (a.priority === 'planet') { add('repair', 12, 'Repair keeps the device and its materials in use.'); add('reuse', 10, 'Keeping it in use avoids new manufacturing.'); add('resell', 5); add('donate', 5); }

  /* decision rules: preferences add weight, unsuitable routes are blocked */
  var blocked = {};
  function block(p, text) { if (!blocked[p]) blocked[p] = text; }
  if (a.want === 'keep') { add('reuse', 30, 'You want to keep using it.'); block('resell', 'You want to keep it.'); block('donate', 'You want to keep it.'); }
  if (a.want === 'sell') add('resell', 30, 'You are willing to sell it.');
  if (a.want === 'give') add('donate', 35, 'You would like to donate it.');
  if (a.fixable === 'yes') add('repair', 30, 'You expect a repair to be practical.');
  if (a.fixable === 'no') block('repair', 'Repair is not practical according to your answer.');
  if (a.cond === 'works_well') block('repair', 'Nothing needs repairing.');
  if (a.cond === 'dead' || a.cond === 'damaged') ['reuse', 'resell', 'donate'].forEach(function (p) { block(p, 'The device is not usable in its current state.'); });
  if (a.cond === 'partly') block('donate', 'A faulty device should not be donated.');
  if (a.battery === 'bad') ['repair', 'reuse', 'resell', 'donate'].forEach(function (p) { block(p, 'The battery must be assessed by a qualified handler first.'); });
  PATHS.forEach(function (p) { s[p] = Math.max(0, Math.min(100, s[p])); if (blocked[p]) s[p] = 0; });
  if (safety) { PATHS.forEach(function (p) { if (p !== 'recycle') { s[p] = Math.min(s[p], 60); } }); s.recycle = Math.max(s.recycle, 90); }

  var rows = PATHS.map(function (p, i) {
    var label = s[p] >= 65 ? 'Strong fit' : s[p] >= 40 ? 'Possible fit' : s[p] >= 20 ? 'Weak fit' : 'Not advised now';
    var tone = s[p] >= 40 ? '' : 'low';
    if (safety && p === 'recycle') { label = 'Safest route'; tone = 'safe'; }
    var pos = why[p].filter(function (w) { return w.pts > 0 && w.text; }).sort(function (x, y) { return y.pts - x.pts; }).slice(0, 3);
    var neg = why[p].filter(function (w) { return w.pts < 0 && w.text; }).sort(function (x, y) { return x.pts - y.pts; }).slice(0, 2);
    return { id: p, score: s[p], pips: Math.max(s[p] > 0 ? 1 : 0, Math.round(s[p] / 20)), label: label, tone: tone, pos: pos, neg: neg, order: i, blocked: blocked[p] || '' };
  });
  rows.sort(function (x, y) { return !!x.blocked - !!y.blocked || y.score - x.score || x.order - y.order; });
  return { rows: rows, safety: safety, unsure: DEV[d].battery && a.battery === 'unsure' };
}

/* ---------- questions for the details step ---------- */
function questionsFor(a) {
  var d = DEV[a.device], q = [];
  q.push({ id: 'age', label: 'How old is the device?', opts: AGE });
  if (a.cond === 'partly' || a.cond === 'dead' || a.cond === 'damaged') { q.push({ id: 'fault', label: 'What seems to be the main problem?', opts: FAULT }); }
  if (d.battery) { q.push({ id: 'battery', label: 'Is the battery swollen, very hot or leaking?', help: d.id === 'audio' ? 'Answer "No" if your earphones are wired.' : 'A bulging case or a gap in the screen can be a sign.', opts: BATTERY }); }
  if (d.data) { q.push({ id: 'data', label: 'Does it still hold your personal data?', help: 'Photos, messages, logins and saved files all count.', opts: DATA }); }
  if (a.cond === 'partly' || a.cond === 'dead' || a.cond === 'damaged') q.push({ id: 'fixable', label: 'Do you think it can be repaired at a sensible cost?', opts: [['yes', 'Yes, or a technician said so'], ['no', 'No, or a technician said not'], ['unsure', 'Not sure']] });
  q.push({ id: 'want', label: 'What would you like to happen to it?', opts: [['keep', 'Keep using it'], ['sell', 'Sell it'], ['give', 'Donate it'], ['open', 'No preference']] });
  q.push({ id: 'priority', label: 'What matters most to you?', opts: PRIORITY });
  return q;
}
function detailsComplete(a) { return questionsFor(a).every(function (q) { return !!a[q.id]; }); }

/* ---------- checklist builder ---------- */
function wipeHelp(a) {
  if (a.device === 'phone' || a.device === 'tablet') return 'Android: Settings, System, Reset options, Erase all data. iPhone and iPad: use Erase All Content and Settings.';
  if (a.device === 'laptop') return 'Windows: Settings, System, Recovery, Reset this PC, Remove everything. Choose the option that also cleans the drive if it is offered.';
  return 'Use the reset or erase option in the device settings, or the companion app.';
}
function dataItems(a, mode) {
  var items = [];
  if (!DEV[a.device].data) return items;
  items.push({ id: 'backup', t: 'Back up the photos, contacts and files you want to keep', help: a.data === 'unbacked' ? 'You said it is not backed up yet, so do this first.' : 'Check the backup opens on another device before you erase anything.' });
  if (mode !== 'repair') {
    items.push({ id: 'signout', t: 'Sign out of your accounts and turn off device locks', help: 'This covers Apple Account and Find My, your Google account, or your Microsoft account. A locked device can be unusable for the next owner.', links: ['apple', 'google', 'ms'] });
    items.push({ id: 'sim', t: 'Remove the SIM card and any memory card', help: 'A factory reset does not erase a memory card.' });
    if (a.cond === 'dead') items.push({ id: 'wipe', t: 'Plan data removal: a device that will not power on cannot be factory reset', help: 'Your data may still be on it. Either have it repaired so you can recover and erase, use a professional sanitisation service that gives written proof, or ask a qualified handler to destroy the storage. Do not open the battery yourself.' });
    else items.push({ id: 'wipe', t: 'Erase the device with its built-in reset option', help: wipeHelp(a) });
  } else {
    items.push({ id: 'signout', t: 'Ask the shop whether account locks need to be switched off', help: 'Some repairs need Find My or a screen lock turned off. Note down what you change so you can turn it back on.' });
    items.push({ id: 'sim', t: 'Remove the SIM card and any memory card before handing it over', help: '' });
  }
  return items;
}
function batteryHazard(mode) {
  return { id: 'hazard', safety: true, t: 'Treat the battery as a hazard', help: (mode === 'recycle' ? 'Do not charge, crush, puncture or open it. Keep it away from heat and store it on a non-flammable surface until you hand it over. Tell the collector the battery is damaged.' : 'Stop charging and using the device. Do not crush, puncture or open it, and keep it away from heat.'), links: ['battery'] };
}
function buildChecklist(path, a) {
  var d = a.device, hz = DEV[d].battery && a.battery === 'bad';
  var S = [];
  function sec(title, icon, items) { items = items.filter(Boolean); if (items.length) S.push({ title: title, icon: icon, items: items }); }

  if (path === 'repair') {
    sec('Before you start', 'info', [
      hz ? batteryHazard('repair') : null,
      { id: 'fault', t: 'Write down the model name and the exact fault', help: 'For phones the model is usually under Settings, About. A photo or short video of the problem helps the repairer.' },
      { id: 'warranty', t: 'Check warranty, insurance and your original receipt', help: 'Repair may be free or discounted if the device is still covered.' }
    ]);
    sec('Protect your data', 'data', dataItems(a, 'repair'));
    sec('Get quotes', 'repair', [
      { id: 'quotes', t: 'Ask two or three service options for a written quote', help: 'Include a manufacturer-authorised centre and a local shop. Ask what the quote covers, how long it takes, and whether the repair has a warranty.', links: ['r2r'] },
      { id: 'compare', t: 'Compare the quote with the value of the device', help: 'If the cost is close to the price of a similar used device, another path may suit you better.' }
    ]);
    sec('Hand over and check', 'check', [
      { id: 'test', t: 'Test the repaired function before you leave the shop', help: '' },
      { id: 'invoice', t: 'Keep the invoice and the repair warranty details', help: '' },
      { id: 'fallback', t: 'If repair is not worthwhile, switch to another path', help: 'Use the switcher on this page. Your answers are kept.' }
    ]);
  }
  if (path === 'reuse') {
    var role = { phone: 'a music player, alarm clock, travel spare or camera', laptop: 'a media player, notes machine or spare for guests', tablet: 'an e-reader, recipe screen or home controller', audio: 'a spare pair for your bag or desk', watch: 'a clock, stopwatch or spare band', charger: 'a spare for your bag, desk or travel kit' }[d];
    sec('Give it a new job', 'reuse', [
      hz ? batteryHazard('reuse') : null,
      { id: 'role', t: 'Pick a new role for it', help: 'Ideas for this device: ' + role + '.' },
      { id: 'clean', t: 'Clean it and check that it works as expected', help: '' }
    ]);
    sec('Keep it safe', 'shield', [
      DEV[d].data ? { id: 'accounts', t: 'Remove the accounts you no longer need', help: 'Keep only what the new role needs. Avoid sensitive logins if the device no longer receives security updates.' } : null,
      DEV[d].battery ? { id: 'battery', t: 'Check the battery and charger for swelling, heat or frayed cables', help: '' } : { id: 'cable', t: 'Check the cable and plug for fraying or heat marks', help: '' },
      { id: 'store', t: 'Store it somewhere cool and dry', help: 'Do not leave it charging unattended.' },
      { id: 'remind', t: 'Set a reminder for six months from now to decide again', help: 'If it has not been used by then, move to donate or recycle.' }
    ]);
  }
  if (path === 'resell') {
    sec('Prepare the device', 'data', [DEV[d].battery ? { id: 'bat', t: 'Check the battery is not swollen, hot or leaking', help: 'If it is, stop and switch to the recycle path.' } : null].concat(dataItems(a, 'resell')).concat([
      { id: 'clean', t: 'Clean it and gather the charger, box and invoice', help: 'Complete sets usually attract buyers more easily.' }]));
    sec('Create the listing', 'resell', [
      { id: 'honest', t: 'Describe the condition honestly, including faults and scratches', help: '' },
      { id: 'photos', t: 'Take clear photos in good light', help: 'Show every side and any damage.' },
      { id: 'compare', t: 'Compare two or three selling options and similar listings', help: 'Prices change often. ReLoop does not estimate values or take payments.' }
    ]);
    sec('Hand over safely', 'shield', [
      { id: 'meet', t: 'Meet in a public place, or use a platform you trust', help: '' },
      { id: 'pay', t: 'Confirm the payment has arrived before the device leaves your hands', help: 'Be careful with refund and overpayment requests.' },
      { id: 'note', t: 'Keep a handover note with the date, buyer details and device identifier', help: 'For phones the identifier is the IMEI number.' }
    ]);
  }
  if (path === 'donate') {
    sec('Check the device', 'info', [
      { id: 'works', t: 'Confirm it works and is safe to pass on', help: 'Only donate devices that work. If the battery is swollen or damaged, switch to the recycle path.' },
      { id: 'cable', t: 'Pack the charger or cable, if you have one', help: 'A device without a matching charger is hard to use.' }
    ].concat([]));
    sec('Protect your data', 'data', dataItems(a, 'donate'));
    sec('Find a genuine recipient', 'donate', [
      { id: 'find', t: 'Choose a school, NGO or community group', help: 'Ask what device types they accept and whether they need it erased.' },
      { id: 'check', t: 'Check the group is genuine', help: 'Look for a known organisation and ask who will use the device.' },
      { id: 'ack', t: 'Hand it over in person and note down who received it', help: '' }
    ]);
  }
  if (path === 'recycle') {
    sec('Prepare the device', 'data', [hz ? batteryHazard('recycle') : null].concat(dataItems(a, 'recycle')).concat([
      { id: 'accessories', t: 'Take out accessories you can reuse', help: 'Keep working cables, cases and memory cards.' }]));
    sec('Find an authorised channel', 'recycle', [
      { id: 'channel', t: 'Choose producer take-back, a registered recycler or a collection drive', help: 'In India, producers, refurbishers and recyclers must register with the Central Pollution Control Board under the E-Waste (Management) Rules, 2022. Avoid informal scrap dealers.', links: ['epr', 'rules'] },
      { id: 'ask', t: 'Ask what will happen to the device', help: 'A genuine collector can tell you where it goes next.' },
      { id: 'receipt', t: 'Keep an acknowledgement or receipt', help: '' },
      { id: 'bin', t: 'Never put electronics or batteries in household waste', help: '' }
    ]);
  }
  return S;
}

/* ---------- state ---------- */
var state = { a: {}, path: null, checks: {} };
var view = 'home';
var VIEWS = ['home', 'device', 'brand', 'model', 'condition', 'details', 'results', 'checklist', 'learn', 'about', 'directory', 'reparts', 'datasafe', 'missing'];
var learnTab = 'phone';
var toastTimer = null;

function isDone(a) { return !!(a && DEV[a.device] && COND[a.cond] && detailsComplete(a)); }
function keep() {
  if (!state.a.device) return;
  state.id = state.id || String(Date.now());
  if (!isDone(state.a)) return;
  var item = { id: state.id, a: Object.assign({}, state.a), path: state.path, checks: state.checks };
  state.done = [item].concat((state.done || []).filter(function (x) { return x.id !== item.id; })).slice(0, 5);
  if (state.last && (state.last.id === state.id || isDone(state.last.a))) state.last = null;
}
function openSaved(x) { state.id = x.id; state.a = Object.assign({}, x.a); state.path = x.path || null; state.checks = Object.assign({}, x.checks); save(); go(state.path ? 'checklist' : 'results'); }
function homeButtons() {
  var done = state.done || [];
  return (state.last ? '<button type="button" class="btn btn-ghost-light" data-action="resume">Continue assessment</button>' : '') + done.map(function (x, i) {
    return '<button type="button" class="btn btn-ghost-light" data-action="view" data-id="' + esc(x.id) + '">' + (i ? 'Earlier: ' + DEV[x.a.device].name : 'View previous results') + '</button>';
  }).join('');
}
function save() {
  keep();
  try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(function () { return state; }); } catch (e) {}
  try { localStorage.setItem('reloop-demo', JSON.stringify({ v: 4, id: state.id, done: state.done, a: state.a, path: state.path, checks: state.checks, last: state.last })); } catch (e) {}
}
function load(d) {
  var s = d && d.a ? d : null;
  if (!s) { try { var raw = localStorage.getItem('reloop-demo'); if (raw) { s = JSON.parse(raw); } } catch (e) {} }
  if (s && s.a) { state = { a: s.a || {}, path: s.path || null, checks: s.checks || {}, last: s.last && s.last.a ? s.last : null, id: s.id || null, done: Array.isArray(s.done) ? s.done : [] }; }
  if (state.path && PATHS.indexOf(state.path) < 0) state.path = null;
  Object.keys(state.a).forEach(function (k) { if (typeof state.a[k] !== 'string') delete state.a[k]; });
  if ((state.a.device && !DEV[state.a.device]) || (state.a.cond && !COND[state.a.cond])) { state = { a: {}, path: null, checks: {} }; }
}
function sampleAnswers() { return { device: 'phone', cond: 'partly', age: '2to4', fault: 'screen', battery: 'ok', data: 'backed', priority: 'planet' }; }

/* ---------- loop ring graphic ---------- */
function ring(opts) {
  opts = opts || {};
  var cx = 180, cy = 180, R = 118, nodes = '', labels = '';
  var fit = opts.fit || {};
  PATHS.forEach(function (p, i) {
    var ang = (-90 + i * 72) * Math.PI / 180;
    var x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
    var top = opts.best === p;
    var light = !!opts.dark;
    var fill = top ? '#BCD26C' : (light ? '#F6F4EE' : '#E5EEE7');
    var op = fit[p] !== undefined ? (0.45 + 0.55 * (fit[p] / 100)) : 1;
    var s = 1.25;
    nodes += '<g opacity="' + op.toFixed(2) + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (top ? 34 : 30) + '" fill="' + fill + '"/>' +
      '<g transform="translate(' + (x - 12 * s).toFixed(1) + ',' + (y - 12 * s).toFixed(1) + ') scale(' + s + ')" fill="none" stroke="#17402D" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICONS[p] + '</g></g>';
    var ly = y + (i === 0 ? -42 : 50);
    if (i === 2 || i === 3) { ly = y + 52; }
    var lc = opts.dark ? '#DCE8DF' : '#22272A';
    labels += '<text x="' + x.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + (top ? (opts.dark ? '#BCD26C' : '#17402D') : lc) + '" font-family="inherit">' + PATH_NAME[p] + '</text>';
  });
  var stroke = opts.dark ? 'rgba(188,210,108,.55)' : 'rgba(23,64,45,.35)';
  var arrows = '';
  for (var k = 0; k < 5; k++) {
    var a0 = (-90 + k * 72 + 36) * Math.PI / 180;
    var ax = cx + R * Math.cos(a0), ay = cy + R * Math.sin(a0);
    var rot = (-90 + k * 72 + 36 + 90);
    arrows += '<path d="M-6 -5 L2 0 L-6 5" fill="none" stroke="' + stroke + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(' + ax.toFixed(1) + ',' + ay.toFixed(1) + ') rotate(' + (rot - 90 + 0) + ')"/>';
  }
  var centre = opts.dark ? '#FFFFFF' : '#17402D';
  return '<svg viewBox="0 0 360 372" role="img" aria-label="Loop of five paths: repair, reuse, resell, donate, recycle" style="width:100%;height:auto">' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="' + stroke + '" stroke-width="2" stroke-dasharray="3 7"/>' + arrows + nodes + labels +
    '<text x="180" y="176" text-anchor="middle" font-size="22" font-weight="800" fill="' + centre + '" font-family="inherit" letter-spacing="-0.5">ReLoop</text>' +
    '<text x="180" y="198" text-anchor="middle" font-size="11.5" font-weight="600" fill="' + (opts.dark ? '#B9CDBF' : '#667075') + '" font-family="inherit">keep it in the loop</text></svg>';
}
var LOGO = '<svg class="mark" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="10" fill="#17402D"/><g transform="translate(5,5) scale(1.0)" fill="none" stroke="#BCD26C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 20v-4.5h4.5"/></g></svg>';

/* ---------- views ---------- */
function header() {
  var cur = /^(learn|about|directory|reparts|datasafe|home|missing)$/.test(view) ? view : 'assess';
  function nb(v, label, extra) { return '<button type="button" data-go="' + v + '"' + (cur === (extra || v) ? ' aria-current="page"' : '') + '>' + label + '</button>'; }
  return '<a class="skip" href="#main" data-skip>Skip to content</a><header class="top"><div class="wrap">' +
    '<button type="button" class="brand" data-go="home" aria-label="ReLoop home">' + LOGO + 'ReLoop</button>' +
    '<button type="button" class="menu" data-menu aria-expanded="false" aria-controls="mainnav" aria-label="Menu"><span></span><span></span><span></span></button>' +
    '<nav class="nav" id="mainnav" aria-label="Main">' + nb('home', 'Home') + nb('reparts', 'ReParts') + nb('datasafe', 'DataSafe') + nb('directory', 'Service Directory') + nb('learn', 'Learn') + nb('about', 'About') +
    '<button type="button" class="cta" data-go="device">' + (state.a.device && !detailsComplete(state.a) ? 'Continue assessment' : 'Assessment') + '</button></nav></div></header>';
}
function footer() {
  return '<footer class="foot"><div class="wrap"><p><b>ReLoop</b> gives general guidance. It does not inspect your device, guarantee a price or certify any provider.</p><p>Give Your Old Technology a New Life.</p><p class="footnav">' + ['reparts|ReParts', 'datasafe|DataSafe', 'directory|Service Directory', 'missing|Can’t find your device?', 'learn|Learn', 'about|About'].map(function (x) { var v = x.split('|'); return '<button type="button" class="linkbtn" data-go="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</p></div></footer>';
}

function homeView() {
  var tiles = PATHS.map(function (p) {
    return '<div class="path-tile"><div class="iconbadge lime">' + ico(p) + '</div><h3>' + PATH_NAME[p] + '</h3><p>' + PATH_ONE[p] + '</p></div>';
  }).join('');
  var pick = DEVICES.map(function (d) {
    return '<button type="button" class="devtile" data-device="' + d.id + '"><span class="iconbadge">' + ico(d.icon) + '</span><b>' + d.name + '</b><span>' + d.hint + '</span></button>';
  }).join('');
  var tool = function (view, icon, name, text, cta) { return '<div class="card toolcard"><div class="iconbadge">' + ico(icon) + '</div><h3>' + name + '</h3><p>' + text + '</p><button type="button" class="btn btn-primary btn-sm" data-go="' + view + '">' + cta + ' ' + ico('arrow') + '</button></div>'; };
  return '<section class="hero"><div class="wrap"><div>' +
    '<span class="eyebrow">' + ico('leaf') + 'E-waste decision support</span>' +
    '<h1>Give Your Old Technology a <em>New Life.</em></h1>' +
    '<p class="lead">Decide what to do with an old device: repair, reuse, resell, donate or recycle it. Check what its parts and resale may be worth, and remove your data before it leaves your hands.</p>' +
    '<div class="actions"><button type="button" class="btn btn-lime" data-action="restart">' + (state.done && state.done.length ? 'Start new assessment ' : 'Start assessment ') + ico('arrow') + '</button>' + homeButtons() + '<button type="button" class="btn btn-ghost-light" data-go="reparts">Check parts and prices</button><button type="button" class="btn btn-ghost-light" data-go="datasafe">Remove my data</button></div>' +
    '<p class="note">' + ico('shield') + 'Your answers stay in this browser.</p></div>' +
    '<div class="ringbox">' + ring({ dark: true }) + '</div></div></section>' +

    '<section class="block"><div class="wrap"><div class="sec-head"><span class="kicker">Start here</span><h2>Which device are you deciding about?</h2></div><div class="devgrid">' + pick + '</div>' +
    '<div class="grid2 tools">' + tool('reparts', 'repair', 'ReParts', 'Find your model, check which parts may be reusable, see compatibility research, and compare repair, resale and recycling with recorded prices.', 'Open ReParts') +
    tool('datasafe', 'shield', 'DataSafe', 'Get a data removal method that fits your device and its condition, the maker’s instructions, and a handover record to keep.', 'Open DataSafe') + '</div></div></section>' +

    '<section class="block" id="how"><div class="wrap"><div class="sec-head"><span class="kicker">How it works</span><h2>From a drawer full of devices to one clear next step</h2><p>ReLoop turns an unfamiliar decision into three short steps.</p></div>' +
    '<div class="grid3">' +
    '<div class="card step-card"><div class="iconbadge">' + ico('phone') + '</div><div class="num" style="margin-top:18px">STEP 1</div><h3>Pick your device</h3><p>Choose what you are holding: a phone, laptop, tablet, earphones, watch or charger.</p></div>' +
    '<div class="card step-card"><div class="iconbadge">' + ico('list') + '</div><div class="num" style="margin-top:18px">STEP 2</div><h3>Describe its condition</h3><p>Say how it behaves today, then answer up to five short questions.</p></div>' +
    '<div class="card step-card"><div class="iconbadge">' + ico('check') + '</div><div class="num" style="margin-top:18px">STEP 3</div><h3>Get a clear next step</h3><p>See all five paths ranked for your situation, with benefits, cautions and a checklist.</p></div>' +
    '</div></div></section>' +

    '<section class="block" style="padding-top:0"><div class="wrap"><div class="sec-head"><span class="kicker">Five paths</span><h2>Every old device has a next step</h2><p>ReLoop compares all five and tells you why one may fit better than another.</p></div><div class="grid5">' + tiles + '</div></div></section>' +

    '<section class="block band"><div class="wrap"><div class="sec-head"><span class="kicker">Why it matters</span><h2>E-waste is growing faster than recycling</h2></div>' +
    '<div class="stats"><div class="stat"><b>62 Mt</b><span>of e-waste generated worldwide in 2022, a record.</span></div><div class="stat"><b>22.3%</b><span>of it documented as formally collected and recycled.</span></div><div class="stat"><b>82 Mt</b><span>projected for 2030 on current trends.</span></div></div>' +
    '<p class="src">Source: UNITAR and ITU, <a href="https://unitar.org/about/news-stories/press/global-e-waste-monitor-2024-electronic-waste-rising-five-times-faster-documented-e-waste-recycling" target="_blank" rel="noopener">Global E-waste Monitor 2024</a> (Mt = million tonnes). See the Learn page for more sources.</p></div></section>' +

    '<section class="block"><div class="wrap"><div class="two"><div class="card"><div class="iconbadge">' + ico('check') + '</div><h3 style="margin-top:16px;font-size:1.3rem">What ReLoop does</h3><ul class="is-list"><li>' + ico('check') + 'Compares repair, reuse, resell, donate and recycle for your device</li><li>' + ico('check') + 'Explains advantages, considerations and precautions</li><li>' + ico('check') + 'Builds a checklist for the path you choose</li><li>' + ico('check') + 'Shows recorded prices with their source and date</li><li>' + ico('check') + 'Reminds you to protect your data first</li></ul></div>' +
    '<div class="card"><div class="iconbadge" style="background:var(--warn-bg);color:var(--warn)">' + ico('info') + '</div><h3 style="margin-top:16px;font-size:1.3rem">What it does not do</h3><ul class="not-list"><li>' + ico('info') + 'Diagnose hardware faults or guarantee repair costs</li><li>' + ico('info') + 'Guarantee a price, buy your device or process payments</li><li>' + ico('info') + 'Book repairs or certify any recycler</li><li>' + ico('info') + 'Replace advice from the manufacturer or a qualified technician</li></ul></div></div>' +
    '<div class="ctaband" style="margin-top:40px"><div><h2>Ready to decide what to do with yours?</h2><p>Two minutes, five questions or fewer.</p></div><button type="button" class="btn btn-lime" data-go="device">Start assessment ' + ico('arrow') + '</button></div></div></section>';
}

function stepper(n) {
  var labels = ['Device', 'Brand', 'Model', 'Condition', 'Details', 'Results'];
  return '<ol class="stepper" aria-label="Progress">' + labels.map(function (l, i) {
    var cls = i + 1 < n ? 'done' : (i + 1 === n ? 'now' : '');
    return '<li class="' + cls + '"' + (i + 1 === n ? ' aria-current="step"' : '') + '><span class="n">' + (i + 1 < n ? ico('check', ' style="font-size:14px"') : (i + 1)) + '</span><span class="l">' + l + '</span></li>';
  }).join('') + '</ol>';
}

function deviceView() {
  var cards = DEVICES.map(function (d) {
    return '<label class="choice"><input type="radio" name="device" value="' + d.id + '"' + (state.a.device === d.id ? ' checked' : '') + '><span class="body"><span class="ib">' + ico(d.icon) + '</span><b>' + d.name + '</b><span class="h">' + d.hint + '</span></span></label>';
  }).join('');
  return '<div class="page"><div class="wrap">' + stepper(1) + '<div class="card q-card"><h1 tabindex="-1" data-focus>What device are you deciding about?</h1><p class="sub">Pick one device at a time. You can run the assessment again for the next one.</p>' +
    '<div class="choices" role="radiogroup" aria-label="Device">' + cards + '</div>' +
    '<div class="q-nav"><button type="button" class="btn btn-ghost btn-sm" data-go="home">' + ico('back') + 'Back</button><button type="button" class="btn btn-primary" data-go="brand" id="next"' + (state.a.device ? '' : ' disabled') + '>Continue ' + ico('arrow') + '</button></div></div></div></div>';
}
function conditionView() {
  var cards = CONDITIONS.map(function (c) {
    return '<label class="choice"><input type="radio" name="cond" value="' + c.id + '"' + (state.a.cond === c.id ? ' checked' : '') + '><span class="body"><span class="txt"><b>' + c.name + '</b><span class="h">' + c.hint + '</span></span><span class="tick">' + ico('check') + '</span></span></label>';
  }).join('');
  return '<div class="page"><div class="wrap">' + stepper(4) + '<div class="card q-card"><h1 tabindex="-1" data-focus>What condition is your ' + esc(DEV[state.a.device].name.toLowerCase().replace(' & ', ' and ')) + ' in?</h1><p class="sub">Choose the closest match. You are not diagnosing it, only describing how it behaves.</p>' +
    '<div class="choices one" role="radiogroup" aria-label="Condition">' + cards + '</div>' +
    '<div class="q-nav"><button type="button" class="btn btn-ghost btn-sm" data-go="model">' + ico('back') + 'Back</button><button type="button" class="btn btn-primary" data-go="details" id="next"' + (state.a.cond ? '' : ' disabled') + '>Continue ' + ico('arrow') + '</button></div></div></div></div>';
}
function detailsView() {
  var qs = questionsFor(state.a);
  var groups = qs.map(function (q) {
    return '<fieldset class="qgroup"><legend>' + q.label + '</legend>' + (q.help ? '<p class="qhelp">' + q.help + '</p>' : '') + '<div class="pills">' +
      q.opts.map(function (o) { return '<label class="pill"><input type="radio" name="' + q.id + '" value="' + o[0] + '"' + (state.a[q.id] === o[0] ? ' checked' : '') + '><span>' + o[1] + '</span></label>'; }).join('') + '</div></fieldset>';
  }).join('');
  return '<div class="page"><div class="wrap">' + stepper(5) + '<div class="card q-card"><h1 tabindex="-1" data-focus>A few quick details</h1><p class="sub">' + qs.length + ' short questions so the options fit your situation.</p>' + groups +
    '<div class="q-nav"><button type="button" class="btn btn-ghost btn-sm" data-go="condition">' + ico('back') + 'Back</button><button type="button" class="btn btn-primary" data-go="results" id="next"' + (detailsComplete(state.a) ? '' : ' disabled') + '>See my options ' + ico('arrow') + '</button></div></div></div></div>';
}

function summaryChips(a) {
  var c = [DEV[a.device].name, a.brand, a.model, COND[a.cond].name].filter(Boolean);
  if (a.age) c.push(LABEL[a.age]);
  if (a.fault && (a.cond === 'partly' || a.cond === 'dead' || a.cond === 'damaged')) c.push('Problem: ' + LABEL[a.fault].toLowerCase());
  if (a.priority) c.push('Priority: ' + LABEL[a.priority].toLowerCase());
  return '<div class="chips">' + c.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join('') + '</div>';
}

function resultsView() {
  save();
  var a = state.a, r = assess(a), best = r.rows[0], fitMap = {};
  r.rows.forEach(function (x) { fitMap[x.id] = x.score; });
  var alert = '';
  if (r.safety) alert = '<div class="alert danger" role="alert">' + ico('alert') + '<div><b>Safety first: handle the battery with care</b>A swollen, hot or leaking battery can catch fire. Stop charging the device, do not press or open it, keep it away from heat and take it to an authorised recycling channel.</div></div>';
  else if (r.unsure) alert = '<div class="alert warn">' + ico('battery') + '<div><b>Check the battery before you pass the device on</b>If the case is bulging or the screen is lifting, treat it as swollen and choose recycling.</div></div>';
  if (a.fixable === 'unsure' || a.battery === 'unsure' || a.fault === 'unknown') alert += '<div class="alert warn">' + ico('info') + '<div><b>Provisional recommendation</b>Some details are unknown. A technician’s check could change it.</div></div>';
  var bestReasons = best.pos.slice(0, 3).map(function (w) { return '<li>' + ico('check') + '<span>' + esc(w.text) + '</span></li>'; }).join('');
  var bestCard = '<div class="bestcard"><span class="lab">' + ico('leaf') + (r.safety ? 'Safest route' : 'Best suitable option') + '</span><h2>' + ico(best.id) + PATH_NAME[best.id] + '</h2><p class="sum">' + PATH_ONE[best.id] + '</p><ul>' + bestReasons + '</ul>' +
    '<div class="actions"><button type="button" class="btn btn-lime" data-path="' + best.id + '">Open my ' + PATH_NAME[best.id].toLowerCase() + ' checklist ' + ico('arrow') + '</button><button type="button" class="btn btn-ghost-light" data-open="' + best.id + '">Read the details</button></div></div>';

  var opts = r.rows.slice(1).filter(function (x) { return !x.blocked; }).map(function (x, i) {
    var o = OPTIONS[x.id];
    var li = function (arr) { return arr.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join(''); };
    var posL = x.pos.map(function (w) { return '<li>' + esc(w.text) + '</li>'; }).join('');
    var negL = x.neg.map(function (w) { return '<li>' + esc(w.text) + '</li>'; }).join('');
    var pips = ''; for (var k = 1; k <= 5; k++) pips += '<i class="' + (k <= x.pips ? 'on' : '') + '"></i>';
    return '<details class="opt' + '" id="opt-' + x.id + '"' + '><summary><span class="ib">' + ico(x.id) + '</span><span><h3>' + PATH_NAME[x.id] + '</h3><p class="one">' + PATH_ONE[x.id] + '</p></span>' +
      '<span class="fit ' + x.tone + '"><b>' + x.label + '</b><span class="pips" aria-hidden="true">' + pips + '</span></span><span class="chev">' + ico('chev') + '</span></summary>' +
      '<div class="inner"><div class="cols3"><div class="col"><h4>' + ico('check') + 'Advantages</h4><ul>' + li(o.pros) + '</ul></div><div class="col warn"><h4>' + ico('info') + 'Considerations</h4><ul>' + li(o.cons) + '</ul></div><div class="col prec"><h4>' + ico('shield') + 'Precautions</h4><ul>' + li(o.prec) + '</ul></div></div>' +
      '<div class="why"><b>Why this fit for your answers</b><ul>' + posL + negL + '</ul></div>' +
      '<p class="where"><b>Where to look:</b> ' + esc(o.where) + (o.link ? ' <a href="' + LINKS[o.link].u + '" target="_blank" rel="noopener">' + esc(LINKS[o.link].t) + '</a>' : '') + '</p>' +
      '<div class="go"><button type="button" class="btn btn-primary btn-sm" data-path="' + x.id + '">Use the ' + PATH_NAME[x.id].toLowerCase() + ' path ' + ico('arrow') + '</button></div></div></details>';
  }).join('');

  return '<div class="page"><div class="wrap">' + stepper(6) +
    '<div class="res-head"><div><h1 tabindex="-1" data-focus>Your options</h1>' + summaryChips(a) + '</div><div><button type="button" class="btn btn-ghost btn-sm" data-go="details">Edit answers</button> <button type="button" class="btn btn-ghost btn-sm" data-action="restart">' + ico('restart') + 'Start over</button></div></div>' +
    alert + '<div class="best">' + bestCard + '<div class="loopcard">' + ring({ best: best.id, fit: fitMap }) + '<small>Brighter circles fit your answers better. Guidance, not a measurement.</small></div></div>' +
    window.ReLoopFlow.next(a, best.id, r.rows) +
    (opts ? '<h2 style="font-size:1.5rem;margin:24px 0 14px">Alternative options</h2><div class="optlist">' + opts + '</div>' : '') +
    '<details class="card"><summary>Why not the others?</summary><ul>' + r.rows.slice(1).map(function (x) { return '<li><b>' + PATH_NAME[x.id] + ':</b> ' + esc(x.blocked || (x.neg[0] && x.neg[0].text) || 'Possible, but fits your answers less well.') + '</li>'; }).join('') + '</ul></details>' + '<div class="disclaimer">' + ico('info') + '<p>These rankings come from fixed rules applied to your answers. ReLoop does not inspect your device or certify any recycler. See ReParts for recorded prices. Check details with the manufacturer or a qualified technician.</p></div></div></div>';
}

function checklistView() {
  var a = state.a, path = state.path, S = buildChecklist(path, a);
  var total = 0; S.forEach(function (s) { total += s.items.length; });
  var sections = S.map(function (s) {
    return '<div class="cl-sec"><h2>' + ico(s.icon) + s.title + '</h2><div class="items">' + s.items.map(function (it) {
      var key = path + ':' + it.id, on = !!state.checks[key];
      var links = (it.links || []).map(function (k) { return '<a href="' + LINKS[k].u + '" target="_blank" rel="noopener">' + esc(LINKS[k].t) + '</a>'; }).join(' · ');
      return '<label class="item' + (it.safety ? ' safety' : '') + '"><input type="checkbox" data-key="' + key + '"' + (on ? ' checked' : '') + '><span class="body"><span class="box">' + ico('check') + '</span><span><span class="t">' + esc(it.t) + '</span>' + ((it.help || links) ? '<span class="help">' + esc(it.help || '') + (links ? (it.help ? ' ' : '') + links : '') + '</span>' : '') + '</span></span></label>';
    }).join('') + '</div></div>';
  }).join('');
  var r = assess(a);
  var switcher = r.rows.filter(function (x) { return x.id !== path && !x.blocked; }).map(function (x) { return '<button type="button" data-path="' + x.id + '"><span style="display:flex;gap:10px;align-items:center">' + ico(x.id) + PATH_NAME[x.id] + '</span><small>' + x.label + '</small></button>'; }).join('');
  var helpLinks = {};
  S.forEach(function (s) { s.items.forEach(function (it) { (it.links || []).forEach(function (k) { helpLinks[k] = true; }); }); });
  var linkHtml = Object.keys(helpLinks).map(function (k) { return '<li>' + ico('ext') + '<a href="' + LINKS[k].u + '" target="_blank" rel="noopener">' + esc(LINKS[k].t) + '</a></li>'; }).join('');
  return '<div class="page"><div class="wrap"><div class="cl"><div>' +
    '<div class="cl-head"><button type="button" class="linkbtn" data-go="results" style="margin-bottom:14px">' + ico('back', ' style="display:inline;vertical-align:-3px"') + ' Back to options</button><h1 tabindex="-1" data-focus>' + ico(path) + 'Your ' + PATH_NAME[path].toLowerCase() + ' checklist</h1><p>' + esc(DEV[a.device].name) + ' · ' + esc(COND[a.cond].name) + '. Tick items off as you go. Your ticks stay in this browser only.</p></div>' +
    '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="0" id="pbar"><i id="pfill"></i></div><div class="progress-t" id="ptext" aria-live="polite"></div>' + sections +
    '<div class="disclaimer">' + ico('info') + '<p>This checklist is general guidance. Follow the manufacturer\'s instructions for your exact model, and ask a qualified technician if you are unsure.</p></div></div>' +
    '<aside class="side"><div class="card sidebtns"><h3>Your plan</h3><button type="button" class="btn btn-primary" data-action="copy">' + ico('copy') + 'Copy checklist</button><button type="button" class="btn btn-ghost" data-action="restart">' + ico('restart') + 'Start over</button><div id="copyarea"></div></div>' +
    '<div class="card"><h3>Switch path</h3><div class="sw">' + switcher + '</div></div>' +
    (linkHtml ? '<div class="card"><h3>Helpful links</h3><ul class="links">' + linkHtml + '</ul></div>' : '') + '</aside></div></div></div>';
}

function learnView() {
  var tabs = { phone: 'Android or iPhone', laptop: 'Windows laptop', other: 'Other devices' };
  var steps = {
    phone: ['Back up what you want to keep to your account or a computer.', 'Sign out of your Apple Account, Google account and any other accounts, and turn off Find My or device protection.', 'Remove the SIM card and any memory card.', 'Use the built-in erase option. Android: Settings, System, Reset options, Erase all data. iPhone and iPad: Erase All Content and Settings.', 'If you use an eSIM, choose the option that erases the eSIM profile, or ask your mobile provider to suspend the plan.'],
    laptop: ['Back up your files and find your BitLocker recovery key if the drive is encrypted.', 'Open Settings, System, Recovery, Reset this PC and choose Remove everything.', 'When asked, choose the option that cleans the drive if you are handing the laptop to someone else.', 'After the reset, remove the device from your Microsoft account at account.microsoft.com/devices.'],
    other: ['Check the app or settings menu for a reset or unpair option.', 'Remove the device from the companion app and from your account.', 'Remove any memory cards or SIM cards.', 'If you cannot reset it, ask the manufacturer for instructions before passing it on.']
  };
  var guide = { phone: ['apple', 'google'], laptop: ['ms'], other: [] };
  var tabBtns = Object.keys(tabs).map(function (k) { return '<button type="button" role="tab" data-tab="' + k + '" aria-selected="' + (learnTab === k) + '">' + tabs[k] + '</button>'; }).join('');
  var stepsHtml = '<ol>' + steps[learnTab].map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' + (guide[learnTab].length ? '<p>Official guides: ' + guide[learnTab].map(function (k) { return '<a href="' + LINKS[k].u + '" target="_blank" rel="noopener">' + esc(LINKS[k].t) + '</a>'; }).join(' · ') + '</p>' : '');
  var defs = PATHS.map(function (p) { return '<div><span class="iconbadge lime">' + ico(p) + '</span><p style="margin:0"><b>' + PATH_NAME[p] + '</b><span>' + PATH_ONE[p] + '</span></p></div>'; }).join('');
  return '<div class="page"><div class="wrap"><div class="prose"><span class="kicker">Learn</span><h1 style="font-size:clamp(2rem,4vw,3rem)" tabindex="-1" data-focus>Know your options before you decide</h1><p style="font-size:1.1rem">Short, practical guides that sit behind the assessment.</p>' +
    '<div class="toc"><a href="#learn" data-scroll="paths">The five paths</a><a href="#learn" data-scroll="data">Protect your data</a><a href="#learn" data-scroll="battery">Battery safety</a><a href="#learn" data-scroll="facts">Facts and sources</a></div>' +
    '<h2 id="paths">The five paths</h2><div class="def">' + defs + '</div>' +
    '<h2 id="data">Protect your data before you hand a device over</h2><p>Erase personal data and sign out of accounts for any device that stores them, even if you plan to recycle it. Methods differ by device, so use the maker\'s own instructions.</p><div class="tabs" role="tablist">' + tabBtns + '</div>' + stepsHtml +
    '<h2 id="battery">Battery safety</h2><p>Phones, laptops, tablets, earphones and watches contain lithium-ion batteries. A bulging case, a lifting screen, heat, a sweet chemical smell or leaking fluid are warning signs.</p><ul><li>Stop charging and using the device.</li><li>Do not press, puncture, bend or open it.</li><li>Keep it away from heat and flammable items, on a hard non-flammable surface.</li><li>Take it to an authorised recycler or service centre and say the battery is damaged.</li></ul><p><a href="' + LINKS.battery.u + '" target="_blank" rel="noopener">' + LINKS.battery.t + '</a></p>' +
    '<h2 id="facts">Facts and sources</h2><p>These published figures explain why the decision matters.</p></div>' +
    '<div class="factgrid">' +
    '<div class="fact"><b>62 Mt</b><p>of e-waste generated worldwide in 2022, with 22.3% documented as formally collected and recycled.</p><a href="https://www.itu.int/en/ITU-D/Environment/Pages/Publications/The-Global-e-waste-monitor-2024.aspx" target="_blank" rel="noopener">UNITAR and ITU, Global E-waste Monitor 2024</a></div>' +
    '<div class="fact"><b>82 Mt</b><p>projected for 2030. E-waste is rising about five times faster than documented recycling.</p><a href="https://unitar.org/about/news-stories/press/global-e-waste-monitor-2024-electronic-waste-rising-five-times-faster-documented-e-waste-recycling" target="_blank" rel="noopener">UNITAR press release, 2024</a></div>' +
    '<div class="fact"><b>1.4 Mt</b><p>of e-waste generated in India in FY 2024-25, as estimated by the Central Pollution Control Board.</p><a href="https://pib.gov.in/PressReleasePage.aspx?PRID=2155124" target="_blank" rel="noopener">MoEFCC via PIB, August 2025</a></div>' +
    '<div class="fact"><b>18 million+</b><p>children and adolescents are engaged in industries of which waste processing is a subsector, WHO reports.</p><a href="https://www.who.int/publications/i/item/9789240023901" target="_blank" rel="noopener">WHO, Children and digital dumpsites, 2021</a></div>' +
    '<div class="fact"><b>46%</b><p>of European households keeping unused or broken electronics said they might use them again one day.</p><a href="https://www.weforum.org/stories/2022/10/global-phone-technology-waste/" target="_blank" rel="noopener">WEEE Forum survey, reported by WEF, 2022</a></div>' +
    '<div class="fact"><b>Rules 2022</b><p>India\'s E-Waste (Management) Rules require producers, refurbishers and recyclers to register with the CPCB.</p><a href="https://pib.gov.in/PressReleasePage.aspx?PRID=2155124" target="_blank" rel="noopener">MoEFCC via PIB</a></div>' +
    '</div></div></div>';
}

function aboutView() {
  var rows = [['Condition', 'Sets a starting score for each path. A working device favours resell and donate. A dead one favours recycling.'], ['Age', 'Newer devices favour repair and resale. Older ones favour reuse and recycling.'], ['Device type', 'For example, earphones are rarely repaired, and chargers make good spares.'], ['Main problem', 'Common faults such as screens and batteries favour repair. Liquid damage favours recycling.'], ['Battery safety', 'A swollen, hot or leaking battery makes recycling the safest route and rules out passing the device on.'], ['Your priority', 'Money, low effort, helping someone or keeping it in use longest nudge the order.']];
  return '<div class="page"><div class="wrap"><div class="prose"><span class="kicker">About</span><h1 style="font-size:clamp(2rem,4vw,3rem)" tabindex="-1" data-focus>About ReLoop</h1>' +
    '<p style="font-size:1.1rem">ReLoop helps you choose a responsible next step for old electronics, so fewer devices sit unused in drawers or end up in the wrong waste stream.</p>' +
    '<h2>How the options are ranked</h2><p>The ranking is a set of plain rules. Each answer adds or removes points for each path, and the results page lists the reasons.</p>' +
    '<div class="tscroll"><table class="t"><thead><tr><th>Input</th><th>How it affects the ranking</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
    '<h2>Where the information comes from</h2><p>Device, price, compatibility and data-removal records are researched from manufacturer pages, standards bodies and market listings. Each carries its source and a verification label. A record that is not researched says so.</p>' +
    '<h2>What to keep in mind</h2><ul><li>Prices are recorded quotes and asking prices, not offers. Check the date and source.</li><li>Directory listings marked pending have not been confirmed. Contact the provider first.</li><li>Nothing here tests your device. A technician has to confirm the condition of any part.</li></ul>' +
    '<h2>Your privacy</h2><p>Assessments and records are kept in this browser. ReLoop has no account system and does not upload your answers.</p>' +
    '<p><button type="button" class="btn btn-primary" data-go="device">Start assessment ' + ico('arrow') + '</button></p></div></div></div>';
}

/* ---------- routing and rendering ---------- */
function parseHash() {
  var h = (location.hash || '').replace('#', '');
  return VIEWS.indexOf(h) >= 0 ? h : 'home';
}
function guard(v) {
  var a = state.a;
  if ((v === 'brand' || v === 'model' || v === 'condition') && !a.device) return 'device';
  if ((v === 'details') && !(a.device && a.cond)) return a.device ? 'condition' : 'device';
  if (v === 'results' && !(a.device && a.cond && detailsComplete(a))) return a.device ? (a.cond ? 'details' : 'condition') : 'device';
  if (v === 'checklist' && !(state.path && a.device && a.cond && detailsComplete(a))) return (a.device && a.cond && detailsComplete(a)) ? 'results' : (a.device ? (a.cond ? 'details' : 'condition') : 'device');
  return v;
}
function go(v) {
  v = guard(v);
  if (location.hash.replace('#', '') !== v) { try { location.hash = v; } catch (e) { view = v; render(); } } else { view = v; render(); }
}
function missing() { return '<div class="page"><div class="wrap"><div class="card"><h1 tabindex="-1" data-focus>This page did not load</h1><p>A part of ReLoop is missing. Reload the page to try again.</p></div></div></div>'; }
function setMenu(open) { var m = document.querySelector('[data-menu]'); if (!m) return; m.setAttribute('aria-expanded', open); document.getElementById('mainnav').classList.toggle('open', open); }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
function render() {
  view = guard(view);
  var app = document.getElementById('app');
  var body = ({ home: homeView, device: deviceView, brand: function () { return window.ReLoopFlow.brand(state.a, stepper(2)); }, model: function () { return window.ReLoopFlow.model(state.a, stepper(3)); }, condition: conditionView, details: detailsView, results: resultsView, checklist: checklistView, learn: learnView, about: aboutView, reparts: window.RePartsPage ? window.RePartsPage.view : missing, datasafe: window.DataSafe && window.ReLoopRecord ? window.DataSafe.view : missing, directory: window.ReLoopDirectory.view, missing: window.ReLoopMissing ? window.ReLoopMissing.view : missing })[view]();
  app.innerHTML = header() + '<main id="main">' + body + '</main>' + footer();
  document.title = view === 'home' ? 'ReLoop' : 'ReLoop · ' + ({ device: 'Choose device', brand: 'Brand', model: 'Model', condition: 'Condition', details: 'Details', results: 'Your options', checklist: 'Checklist', learn: 'Learn', about: 'About', reparts: 'ReParts', datasafe: 'DataSafe', directory: 'Service Directory', missing: 'Missing device' })[view];
  if (view === 'checklist') { updateProgress(); }
  if (view === 'reparts' && window.RePartsPage) { window.RePartsPage.mount(); }
  if (view === 'datasafe' && window.DataSafe) { window.DataSafe.mount(); }
  if (view === 'directory') { window.ReLoopDirectory.mount(); }
  if (view === 'missing' && window.ReLoopMissing) { window.ReLoopMissing.mount(); }
  var f = app.querySelector('[data-focus]');
  if (f && window.__navigated) { try { f.focus({ preventScroll: true }); } catch (e) {} }
  if (window.__navigated) { window.scrollTo(0, 0); }
}
function updateProgress() {
  var boxes = document.querySelectorAll('.item input'), n = 0;
  boxes.forEach(function (b) { if (b.checked) n++; });
  var pct = boxes.length ? Math.round(100 * n / boxes.length) : 0;
  var fill = document.getElementById('pfill'), t = document.getElementById('ptext'), bar = document.getElementById('pbar');
  if (fill) fill.style.width = pct + '%';
  if (bar) bar.setAttribute('aria-valuenow', n);
  if (t) t.textContent = n + ' of ' + boxes.length + ' done' + (n === boxes.length && boxes.length ? '. Nicely done.' : '');
}
function toast(msg) {
  var old = document.querySelector('.toast'); if (old) old.remove();
  var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.remove(); }, 2400);
}
function checklistText() {
  var a = state.a, S = buildChecklist(state.path, a), out = [];
  out.push('ReLoop checklist: ' + PATH_NAME[state.path] + ' for ' + DEV[a.device].name);
  out.push(COND[a.cond].name + (a.age ? ', ' + LABEL[a.age].toLowerCase() : ''));
  S.forEach(function (s) {
    out.push(''); out.push(s.title.toUpperCase());
    s.items.forEach(function (it) { out.push((state.checks[state.path + ':' + it.id] ? '[x] ' : '[ ] ') + it.t + (it.help ? ' (' + it.help + ')' : '')); });
  });
  out.push(''); out.push('General guidance only. Follow the manufacturer\'s instructions for your exact model.');
  return out.join('\n');
}
function copyChecklist() {
  var text = checklistText();
  function fallback() {
    var area = document.getElementById('copyarea');
    if (area) { area.innerHTML = '<textarea class="copybox" id="copytext" aria-label="Checklist text" readonly></textarea><p style="font-size:.85rem;color:var(--ink-mute);margin-top:6px">Select all and copy the text above.</p>'; var ta = document.getElementById('copytext'); ta.value = text; ta.focus(); ta.select(); }
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { toast('Checklist copied'); }, fallback); } else { fallback(); }
  } catch (e) { fallback(); }
}

/* ---------- events ---------- */
document.addEventListener('click', function (e) {
  var mb = e.target.closest('[data-menu]');
  if (mb) { setMenu(mb.getAttribute('aria-expanded') !== 'true'); return; }
  if (e.target.closest('#mainnav [data-go]') || !e.target.closest('#mainnav')) setMenu(false);
  var t = e.target.closest('[data-go],[data-path],[data-action],[data-scroll],[data-tab],[data-open],[data-skip],[data-device]');
  if (!t) return;
  window.__navigated = true;
  if (t.hasAttribute('data-skip')) { e.preventDefault(); var m = document.getElementById('main'); if (m) { m.setAttribute('tabindex', '-1'); m.focus(); } return; }
  if (t.hasAttribute('data-go')) { e.preventDefault(); if (t.disabled) return; go(t.getAttribute('data-go')); return; }
  /* a home page device tile starts a fresh assessment with that device chosen */
  if (t.hasAttribute('data-device')) { if (state.a.device && !isDone(state.a)) state.last = { id: state.id, a: state.a, path: state.path, checks: state.checks };
    state = { a: { device: t.getAttribute('data-device') }, path: null, checks: {}, last: state.last, done: state.done }; save(); go('brand'); return; }
  if (t.hasAttribute('data-path')) { state.path = t.getAttribute('data-path'); save(); go('checklist'); return; }
  if (t.hasAttribute('data-open')) { var d = document.getElementById('opt-' + t.getAttribute('data-open')); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
  if (t.hasAttribute('data-scroll')) { e.preventDefault(); var el = document.getElementById(t.getAttribute('data-scroll')); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (t.hasAttribute('data-tab')) { learnTab = t.getAttribute('data-tab'); render(); return; }
  if (t.getAttribute('data-action') === 'restart') { if (state.a.device && !isDone(state.a)) state.last = { id: state.id, a: state.a, path: state.path, checks: state.checks };
    state = { a: {}, path: null, checks: {}, last: state.last, done: state.done }; save(); go('device'); return; }
  if (t.getAttribute('data-action') === 'view') { var hit = (state.done || []).filter(function (x) { return x.id === t.getAttribute('data-id'); })[0]; if (hit) openSaved(hit); return; }
  if (t.getAttribute('data-action') === 'resume' && state.last) { openSaved(state.last); return; }
  if (t.getAttribute('data-action') === 'find') { window.ReLoopDirectory.prefill(t.getAttribute('data-for'), state.a, window.ReLoopFlow.pin()); go('directory'); return; }
  if (t.getAttribute('data-action') === 'model') { state.a.model = t.getAttribute('data-value'); save(); go('condition'); return; }
  if (t.getAttribute('data-action') === 'parts' && window.RePartsPage) { window.RePartsPage.prefill(t.getAttribute('data-category'), state.a.brand, t.getAttribute('data-model')); go('reparts'); return; }
  if (t.getAttribute('data-action') === 'missing' && window.ReLoopMissing) { window.ReLoopMissing.prefill({ category: { phone: 'smartphone', watch: 'smartwatch', audio: 'headphones' }[state.a.device] || state.a.device, brand: /^(Other|I don)/.test(state.a.brand || '') ? '' : state.a.brand, model: state.a.model }); go('missing'); return; }
  if (t.getAttribute('data-action') === 'copy') { copyChecklist(); return; }
});
document.addEventListener('change', function (e) {
  var el = e.target;
  if (el.matches('input[type=radio]')) {
    var n = el.name, v = el.value;
    state.a[n] = v;
    if (n === 'brand') { delete state.a.model; }
    if (n === 'device') { state.id = null; state.checks = {}; delete state.a.fixable; delete state.a.brand; delete state.a.model; delete state.a.battery; delete state.a.data; delete state.a.fault; }
    if (n === 'cond') { delete state.a.fault; }
    save();
    var next = document.getElementById('next');
    if (next) { var ok = view === 'device' ? !!state.a.device : view === 'brand' ? !!state.a.brand : view === 'condition' ? !!state.a.cond : detailsComplete(state.a); next.disabled = !ok; }
  }
  if (el.matches('.item input')) { state.checks[el.getAttribute('data-key')] = el.checked; save(); updateProgress(); }
});
document.addEventListener('input', function (e) { if (e.target.id === 'model') { state.a.model = e.target.value; save(); } });
window.addEventListener('hashchange', function () { view = parseHash(); window.__navigated = true; render(); });

/* ---------- boot ---------- */
function start(data) {
  load(data);
  /* bring older saves into the completed list; keep unfinished work as a draft */
  if (state.last && isDone(state.last.a)) { var old = { id: state.last.id || 'old', a: state.last.a, path: state.last.path, checks: state.last.checks || {} }; state.done = (state.done || []).concat(old); state.last = null; }
  keep();
  if (state.a.device && !isDone(state.a)) state.last = { id: state.id, a: state.a, path: state.path, checks: state.checks };
  state.id = null; state.checks = {};
  state.done = (state.done || []).filter(function (x) { return x && x.a && isDone(x.a); }).slice(0, 5);
  state.a = {}; state.path = null; save();
  view = parseHash();
  var nav = window.performance && performance.getEntriesByType('navigation')[0];
  if ((nav && nav.type === 'reload') || ['learn', 'about', 'directory', 'reparts', 'datasafe', 'missing'].indexOf(view) < 0) { view = 'home'; try { history.replaceState(null, '', '#home'); } catch (e) {} }
  render();
  window.__navigated = true;
}
window.__reloop = { assess: assess, DEVICES: DEVICES, CONDITIONS: CONDITIONS, questionsFor: questionsFor, buildChecklist: buildChecklist, state: function () { return state; } };
if (window.claude && window.claude.hot && window.claude.hot.ready) { window.claude.hot.ready(start); } else { start((window.claude && window.claude.hot && window.claude.hot.data) || {}); }
})();
