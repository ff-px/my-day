// كل حسابات الأيام والأوقات: الكتابة، والتكرار، والتعارض، والأوقات الفاضية. ما فيها شي من الصفحة ولا من الحفظ.
export const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export const pad = n => String(n).padStart(2, '0');
export const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const D = s => { const [y, m, d] = String(s).split('-'); return new Date(+y, m - 1, +d); };
export const plus = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
export const diff = (a, b) => Math.round((D(b) - D(a)) / 864e5);
// الرسمة الوحدة تسأل عن اليوم والساعة آلاف المرات، فنحسبهم مرة كل دقيقة
export const minute = () => Math.floor(Date.now() / 6e4);
let at = 0, day = '', time = '';
const clock = () => { const m = minute(); if (m === at) return; const n = new Date(); at = m; day = iso(n); time = pad(n.getHours()) + ':' + pad(n.getMinutes()); };
export const today = () => { clock(); return day; };
export const nowTime = () => { clock(); return time; };
export const t12 = t => { if (!t) return ''; const [h, m] = t.split(':'); return (h % 12 || 12) + ':' + m + (h < 12 ? '\u00a0ص' : '\u00a0م'); };
export const span = (a, b) => a ? t12(a) + (b ? ' - ' + t12(b) : '') : 'طول اليوم';
export const dlong = s => { const d = D(s); return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); };
export const dshort = s => D(s).getDate() + ' ' + MON[D(s).getMonth()];
export const days = n => n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? n + ' أيام' : n + ' يوم';
export const away = n => n === 0 ? 'اليوم' : n === 1 ? 'بكرة' : n > 0 ? 'بعد ' + days(n) : n === -1 ? 'أمس' : 'قبل ' + days(-n);
export const weekStart = s => plus(s, -D(s).getDay()); // الأسبوع يبدأ الأحد
const wd = s => D(s).getDay();

/* ---------- التكرار ---------- */
// days: أيام الأسبوع، و stop: آخر يوم، و skip: مرات ملغية. و until شي ثاني: فترة وحدة لها نهاية
export const REP = { none: 'ما يتكرر', daily: 'كل يوم', weekly: 'كل أسبوع', biweekly: 'كل أسبوعين', monthly: 'كل شهر', yearly: 'كل سنة' };
export const repeats = e => !!e.repeat && e.repeat !== 'none' && !e.until;
export const inWeeks = r => r === 'weekly' || r === 'biweekly';
const daysOf = e => e.days?.length ? e.days : [wd(e.date)];

export function occurs(e, s) {
  if (!e.date || s < e.date || e.skip?.includes(s)) return false;
  if (e.until) return s <= e.until;
  if (!repeats(e)) return s === e.date;
  if (e.stop && s > e.stop) return false;
  if (e.repeat === 'daily') return true;
  if (inWeeks(e.repeat)) return daysOf(e).includes(wd(s)) && (e.repeat === 'weekly' || diff(weekStart(e.date), weekStart(s)) / 7 % 2 === 0);
  // اليوم 31 يصير آخر يوم في الشهر القصير
  const a = D(e.date), b = D(s), last = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate();
  return Math.min(a.getDate(), last) === b.getDate() && (e.repeat === 'monthly' || a.getMonth() === b.getMonth());
}
// أول n مرات من يوم from. all: معها الملغية، عشان تقدر ترجعها
export function times(e, from, n, all) {
  const x = all ? { ...e, skip: [] } : e, out = [];
  for (let i = 0, s = e.date > from ? e.date : from; i < 800 && out.length < n; i++, s = plus(s, 1)) {
    if (e.stop && s > e.stop) break;
    if (occurs(x, s)) out.push(s);
  }
  return out;
}
const list = l => l.length < 2 ? l.join('') : l.slice(0, -1).join('، ') + ' و' + l.at(-1);
export function repText(e) {
  if (!repeats(e)) return '';
  const l = e.days?.length > 1 ? [...e.days].sort((a, b) => a - b).map(d => DAYS[d].replace(/^ال/, '')) : null;
  const t = l ? (l.length === 7 && e.repeat === 'weekly' ? 'كل يوم' : 'كل ' + list(l) + (e.repeat === 'biweekly' ? '، أسبوع إيه وأسبوع لا' : '')) : REP[e.repeat] || '';
  return t + (e.stop ? ' لين ' + dshort(e.stop) : '');
}

/* ---------- الدقايق والتعارض ---------- */
export const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const clockOf = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const HOUR = 60;
// الموعد اللي بدون نهاية نحسبه ساعة
export const slot = x => { const a = mins(x.time || x.start), z = x.end ? mins(x.end) : 0; return [a, z > a ? z : Math.min(1440, a + HOUR)]; };
export const clash = (a, list) => { const [s, z] = slot(a); return list.filter(x => { const [p, q] = slot(x); return s < q && p < z; }); };

// أوقات فاضية بطول len دقيقة، الأقرب للوقت اللي تبيه أول. بين 8 الصباح و10 الليل
export function free(list, len, want, from = 0, n = 4) {
  const busy = list.map(slot), ok = m => m >= from && m + len <= 22 * 60 && busy.every(([a, z]) => m >= z || m + len <= a), out = [];
  const all = [];
  for (let m = 8 * 60; m + len <= 22 * 60; m += 15) if (ok(m)) all.push(m);
  all.sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || a - b);
  for (const m of all) { if (out.every(x => Math.abs(x - m) >= Math.max(30, Math.min(len, 60)))) out.push(m); if (out.length === n) break; }
  return out.sort((a, b) => a - b).map(clockOf);
}
// يوزع المواعيد المتداخلة على أعمدة جنب بعض: [البند، رقم العمود، عدد الأعمدة]
export function lanes(list) {
  const out = [];
  let group = [], end = -1;
  const close = () => { const n = Math.max(0, ...group.map(g => g[1])) + 1; group.forEach(g => out.push([g[0], g[1], n])); group = []; };
  for (const x of [...list].sort((a, b) => slot(a)[0] - slot(b)[0] || slot(b)[1] - slot(a)[1])) {
    const [a, z] = slot(x);
    if (a >= end) { close(); end = -1; }
    const used = new Set(group.filter(g => slot(g[0])[1] > a).map(g => g[1]));
    let i = 0;
    while (used.has(i)) i++;
    group.push([x, i]);
    end = Math.max(end, z);
  }
  close();
  return out;
}
// يوزع خطوات على الأيام من a إلى z بالتساوي، وآخرها يوم z
export const spread = (n, a, z) => { const all = Math.max(0, diff(a, z)); return Array.from({ length: n }, (_, i) => plus(a, Math.round(all * (i + 1) / n))); };
