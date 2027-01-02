// التاريخ الهجري: من تقويم أم القرى الموجود في المتصفح، ومعه تصحيح بداية الشهر بعد إعلان الرؤية (moon في nassr.json).
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const F = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
const works = F.resolvedOptions().calendar === 'islamic-umalqura'; // متصفح ما يعرف التقويم: ما نعطي تاريخ غلط
const kept = new Map();
let fix = {};
export const setMoon = x => { fix = x || {}; kept.clear(); };

const read = d => { const p = Object.fromEntries(F.formatToParts(d).map(x => [x.type, x.value])); return [parseInt(p.year), +p.month, +p.day]; };
// أول يوم في الشهر. نقدّره من طول السنة القمرية، ونعدله من التقويم نفسه
function start(y, m) {
  const key = y + '/' + m;
  if (kept.has(key)) return kept.get(key);
  let out = null;
  const d = new Date(622, 6, 19 + Math.round((y - 1) * 354.36707 + (m - 1) * 29.530588), 12);
  for (let i = 0; i < 6 && !out; i++) {
    const [a, b, c] = read(d), off = (y - a) * 12 + m - b;
    if (!off && c === 1) out = new Date(d); else d.setDate(d.getDate() + (off > 0 ? 30 - c + 1 : off < 0 ? -c : 1 - c));
  }
  if (out) out.setDate(out.getDate() + (+fix[key] || 0));
  kept.set(key, out);
  return out;
}
// d = 0 آخر يوم في الشهر. والسنة إذا ما انكتبت ناخذ أقرب مرة ما فاتت
export function fromHijri(d, m, y, from = new Date()) {
  if (!works || !(m >= 1 && m <= 12 && d >= 0 && d <= 30)) return null;
  const at = y => { const a = d ? start(y, m) : start(m === 12 ? y + 1 : y, m % 12 + 1); return a && iso(new Date(a.getFullYear(), a.getMonth(), a.getDate() + d - 1)); };
  if (y) return at(y < 100 ? 1400 + y : y);
  const [now] = read(new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12)), x = at(now);
  return x && x < iso(from) ? at(now + 1) : x;
}
export const inRamadan = s => { const [y, m, d] = s.split('-').map(Number), now = new Date(y, m - 1, d, 12), [h] = read(now), a = works && start(h, 9), z = works && start(h, 10); return !!(a && z) && s >= iso(a) && s < iso(z); };
