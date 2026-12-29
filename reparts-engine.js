/* ReParts: rule-based component classification. A questionnaire never proves a part works. */
(function () {
'use strict';
var YN = [['ok', 'Yes'], ['bad', 'No'], ['unsure', 'Not sure']];
var Q = [['power', 'Does it power on?', YN], ['screen', 'Is the screen intact and working?', YN], ['battery', 'Battery condition', [['ok', 'No swelling or overheating'], ['bad', 'Swollen, overheating, leaking or smells burnt'], ['unsure', 'Not sure']]],
  ['water', 'Any water damage?', [['ok', 'No'], ['bad', 'Yes'], ['unsure', 'Not sure']]], ['port', 'Does the charging port work?', YN], ['health', 'Does the battery hold a reasonable charge?', YN], ['camera', 'Do the cameras work?', YN], ['speaker', 'Do the speakers work?', YN],
  ['board', 'Has a technician reported motherboard damage?', [['ok', 'No'], ['bad', 'Yes'], ['unsure', 'Not checked']]], ['cover', 'Is the body free of cracks and bends?', YN]];
var LABEL = { reusable: 'Potentially reusable — not physically tested.', testing: 'Requires professional testing.', damaged: 'Likely damaged — based on reported condition.', missing: 'Missing.', na: 'Not applicable', hold: 'Safety hold' };
function classify(part, a) {
  function r(s, why, conf) { return { status: s, label: LABEL[s], reason: why, confidence: conf || 'low' }; }
  var k = part.kind, unsafe = a.battery === 'bad';
  if (k === 'adhesive') return r('na', 'Single-use material, replaced during repair.');
  if (unsafe && (k === 'battery' || k === 'assembly-front')) return r('hold', 'Unsafe battery reported. Do not sell, charge or open it. Take it to a qualified handler.', 'medium');
  if (unsafe) return r('testing', 'The unsafe battery must be handled by a professional first.');
  var key = k === 'assembly-front' ? 'screen' : k;
  if (k === 'battery' && a.health === 'bad') return r('damaged', 'You reported that it no longer holds a reasonable charge.', 'medium');
  if (a[key] === 'bad' && k !== 'battery') return r('damaged', 'You reported a fault in this area.', 'medium');
  if (k === 'board') return r('testing', 'Needs bench testing. It may hold personal data: do not sell it before sanitisation or destruction.');
  if (a.water !== 'ok') return r('testing', 'Water damage is possible; corrosion may be hidden.');
  if (k === 'battery') return r('testing', 'Battery health needs measuring.');
  if (k === 'cover' || k === 'sim') return a.cover === 'ok' ? r('reusable', 'No body damage reported. A visual check is still needed.') : r('testing', 'Body condition is uncertain.');
  if (a.power !== 'ok') return r('testing', 'It cannot be checked while the device does not reliably power on.');
  if (a[key] === 'ok') return r('reusable', 'You reported it works. A technician still has to confirm this.', 'medium');
  return r('testing', 'Your answers cannot show the condition of this part.');
}
/* the user's own view of a part can lower a result, never lift a safety hold */
function assess(part, a, own) {
  var c = classify(part, a);
  if (c.status !== 'hold' && c.status !== 'na') {
    if (own === 'damaged') c = { status: 'damaged', label: LABEL.damaged, reason: 'You marked this part as damaged.', confidence: 'medium' };
    else if (own === 'missing') c = { status: 'missing', label: LABEL.missing, reason: 'You marked this part as missing.', confidence: 'medium' };
    else if ((own === 'untested' || own === 'unknown') && c.status === 'reusable') c = { status: 'testing', label: LABEL.testing, reason: 'You have not confirmed this part.', confidence: 'low' };
  }
  c.grade = c.status === 'reusable' ? 'A: reuse candidate (provisional)' : c.status === 'hold' ? 'D: controlled disposal or rejection' : c.status === 'damaged' ? (/screen|port|board|assembly-front/.test(part.kind) ? 'B: repair candidate (provisional)' : 'C: material recovery candidate (provisional)') : part.kind === 'adhesive' ? 'C: material recovery candidate' : 'Not graded until tested';
  return c;
}
/* typical part of a category with no model research: only what the user reports about it */
function general(part, a, own) {
  var c = assess(part, a, own);
  if (own === 'working' && c.status === 'testing' && part.kind !== 'battery' && part.kind !== 'board' && a.battery !== 'bad' && (!a.water || a.water === 'ok') && (!a.power || a.power === 'ok') && a[part.kind] !== 'bad') {
    c = { status: 'reusable', label: LABEL.reusable, reason: 'You reported it works. A technician still has to confirm this.', confidence: 'low', grade: 'A: reuse candidate (provisional)' };
  }
  return c;
}
function net(revenue, costs) { return revenue > 0 ? revenue - costs.reduce(function (t, x) { return t + (x > 0 ? x : 0); }, 0) : null; }
window.RePartsEngine = { questions: Q, classify: classify, assess: assess, general: general, net: net };
})();
