import { onUser, enter, reset, leave, resetEmail, setPass, dbFor } from './store.js?v=8';
import { merge, parse } from './inbox.js?v=8';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- الثوابت ---------- */
const TABS = [['today', 'اليوم'], ['calendar', 'التقويم'], ['agenda', 'المواعيد'], ['replies', 'الردود'], ['people', 'الأشخاص'], ['exams', 'الاختبارات'], ['week', 'الجدول'], ['habits', 'العادات'], ['logs', 'سجل التدريب'], ['notes', 'الملاحظات'], ['links', 'الروابط'], ['prefs', 'التخصيص']];
const MAIN = 4; // أول أربعة تطلع تحت في الجوال، والباقي في "المزيد"
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const KIND = { appt: 'موعد', exam: 'اختبار', other: 'شخصي' };
const REP = { none: 'ما يتكرر', weekly: 'كل أسبوع', monthly: 'كل شهر', yearly: 'كل سنة' };
const TYPES = { appt: 'موعد', exam: 'اختبار', other: 'مناسبة شخصية', cls: 'حصة بالجدول', note: 'ملاحظة', link: 'رابط', person: 'شخص', reply: 'تذكير بالرد', wait: 'أنتظر ردهم', habit: 'عادة', log: 'يوم تدريب', cat: 'تصنيف' };
const COL = { appt: 'events', exam: 'events', other: 'events', cls: 'classes', note: 'notes', link: 'links', person: 'people', reply: 'replies', wait: 'replies', habit: 'habits', log: 'logs', cat: 'cats' };
const TYPE_OF = { classes: 'cls', notes: 'note', links: 'link', people: 'person', habits: 'habit', logs: 'log', cats: 'cat' };
const NEW_ON = { exams: 'exam', week: 'cls', notes: 'note', links: 'link', people: 'person', replies: 'reply', habits: 'habit', logs: 'log', prefs: 'cat' };
const COLORS = { orange: 'برتقالي', blue: 'أزرق', green: 'أخضر', purple: 'بنفسجي', rose: 'وردي', teal: 'فيروزي', amber: 'أصفر', gray: 'رمادي' };
const ACCENTS = ['orange', 'blue', 'green', 'purple', 'rose', 'teal'];
const GOAL = { 7: 'كل يوم', 6: '6 مرات بالأسبوع', 5: '5 مرات بالأسبوع', 4: '4 مرات بالأسبوع', 3: '3 مرات بالأسبوع', 2: 'مرتين بالأسبوع', 1: 'مرة بالأسبوع' };
const EVENT = [['title', 'العنوان', 'text', 1], ['date', 'التاريخ', 'date', 1], ['until', 'إلى تاريخ', 'date'], ['repeat', 'التكرار', REP], ['time', 'من الساعة', 'time'], ['end', 'إلى الساعة', 'time'], ['with', 'مع مين', 'person'], ['place', 'المكان', 'text'], ['cat', 'التصنيف', 'cat'], ['note', 'تفاصيل', 'area']];
const FORM = {
  appt: EVENT,
  other: EVENT,
  exam: [['title', 'المادة', 'text', 1], ['date', 'التاريخ', 'date', 1], ['time', 'من الساعة', 'time'], ['end', 'إلى الساعة', 'time'], ['place', 'المكان', 'text'], ['cat', 'التصنيف', 'cat'], ['note', 'المقرر أو تفاصيل', 'area']],
  cls: [['title', 'المادة', 'text', 1], ['day', 'اليوم', { ...DAYS }], ['start', 'من الساعة', 'time', 1], ['end', 'إلى الساعة', 'time'], ['place', 'القاعة أو المكان', 'text']],
  note: [['title', 'العنوان', 'text'], ['body', 'الملاحظة', 'area', 1], ['cat', 'التصنيف', 'cat'], ['pinned', 'ثبّتها فوق', 'chk']],
  link: [['title', 'الاسم', 'text', 1], ['url', 'الرابط', 'url', 1], ['group', 'التصنيف', 'text']],
  person: [['name', 'الاسم', 'text', 1], ['role', 'مين هو (صفته أو جهته)', 'text'], ['email', 'الإيميل', 'email'], ['phone', 'رقمه', 'tel'], ['social', 'حسابه (إنستقرام أو غيره)', 'text'], ['note', 'ملاحظات عنه', 'area']],
  reply: [['title', 'وش الموضوع', 'text', 1], ['from', 'ترد على مين', 'person'], ['email', 'إيميله', 'email'], ['due', 'ذكرني يوم', 'date', 1], ['note', 'ملخص الموضوع', 'area']],
  wait: [['title', 'وش تنتظر منهم', 'text', 1], ['from', 'من مين', 'person'], ['email', 'إيميله', 'email'], ['due', 'ذكرني أتابعهم يوم', 'date', 1], ['note', 'ملخص الموضوع', 'area']],
  habit: [['title', 'العادة', 'text', 1], ['goal', 'كم مرة', GOAL], ['color', 'اللون', 'color']],
  log: [['date', 'اليوم', 'date', 1], ['hours', 'كم ساعة', 'number'], ['dept', 'القسم أو المشرف', 'text'], ['did', 'وش سويت', 'area', 1], ['learned', 'وش تعلمت', 'area']],
  cat: [['name', 'اسم التصنيف', 'text', 1], ['color', 'اللون', 'color']]
};
const ICON = {
  today: 'M4 11.5 12 4.5l8 7V20h-5.5v-5.5h-5V20H4z',
  habits: 'M4 12.5 8.5 17 20 6',
  logs: 'M7 4h11v16H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M9.5 9h5M9.5 13h5',
  prefs: 'M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4',
  add: 'M12 5v14M5 12h14',
  calendar: 'M4 6.5h16v13H4zM4 10.5h16M8 4v4M16 4v4',
  agenda: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4.5l3 1.8',
  replies: 'M4 6h16v12H4zM4 7l8 6 8-6',
  people: 'M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11M3 19.5c.4-3.6 2.8-5.5 6-5.5s5.6 1.9 6 5.5M16 5a3 3 0 0 1 0 5.8M17.5 14.3c2 .7 3.2 2.5 3.5 5.2',
  exams: 'M3 9.5 12 5l9 4.5-9 4.5zM7 11.5V16c2.8 2.3 7.2 2.3 10 0v-4.5M21 9.5V15',
  week: 'M4 5h16v14H4zM4 10h16M9.3 5v14M14.7 5v14',
  notes: 'M6 4h8.5L19 8.5V20H6zM14 4v5h5M9 13h7M9 16.5h5',
  links: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  dark: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5',
  light: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4',
  out: 'M14 5H6v14h8M10.5 12H20M17 8.5l3.5 3.5-3.5 3.5'
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"${n === 'more' ? ' style="stroke-width:3.5"' : ''}><path d="${ICON[n]}"/></svg>`;

/* ---------- التاريخ والوقت ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const D = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const today = () => iso(new Date());
const nowTime = () => { const n = new Date(); return pad(n.getHours()) + ':' + pad(n.getMinutes()); };
const t12 = t => { if (!t) return ''; const [h, m] = t.split(':'); return (h % 12 || 12) + ':' + m + (h < 12 ? '\u00a0ص' : '\u00a0م'); };
const span = (a, b) => a ? t12(a) + (b ? ' - ' + t12(b) : '') : 'طول اليوم';
const dlong = s => { const d = D(s); return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); };
const days = n => n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? n + ' أيام' : n + ' يوم';
const away = n => n === 0 ? 'اليوم' : n === 1 ? 'بكرة' : n > 0 ? 'بعد ' + days(n) : n === -1 ? 'أمس' : 'قبل ' + days(-n);

/* ---------- البيانات ---------- */
const data = { events: [], classes: [], notes: [], links: [], people: [], replies: [], habits: [], logs: [], cats: [], prefs: [] };
const got = {}, gone = {}; // gone: بنود جت من الإيميل وانحذفت، نتذكرها عشان ما ترجع
let db = null, sel = today(), ym = sel.slice(0, 7);

const occurs = (e, s) => {
  if (!e.date || s < e.date) return false;
  if (s === e.date) return true;
  if (e.until) return s <= e.until;
  const a = D(e.date), b = D(s), last = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate();
  const sameDay = Math.min(a.getDate(), last) === b.getDate();
  return e.repeat === 'weekly' ? diff(e.date, s) % 7 === 0 : e.repeat === 'monthly' ? sameDay : e.repeat === 'yearly' ? sameDay && a.getMonth() === b.getMonth() : false;
};
const over = (e, s) => {
  const t = today();
  if (s !== t) return s < t;
  const x = e.end && e.end > e.time ? e.end : e.end ? '' : e.time;
  return !!x && x < nowTime();
};
const nextOf = e => {
  if (!e.date) return null;
  // الفترة الطويلة تطلع يوم بدايتها، وبعدها يوم نهايتها، وما تزاحم مواعيد كل يوم
  if (e.until) return e.date >= today() ? e.date : e.until >= today() ? e.until : null;
  if (!e.repeat || e.repeat === 'none') return over(e, e.date) ? null : e.date;
  let s = e.date > today() ? e.date : today();
  for (let i = 0; i < 370; i++, s = plus(s, 1)) if (occurs(e, s) && !over(e, s)) return s;
  return null;
};
const byTime = (a, b) => (a.time || a.start || '').localeCompare(b.time || b.start || '');
const eventsOn = s => data.events.filter(e => occurs(e, s)).sort(byTime);
const classesOn = n => data.classes.filter(c => +c.day === n).sort(byTime);
const coming = () => data.events.map(e => ({ e, s: nextOf(e) })).filter(x => x.s).sort((a, b) => a.s.localeCompare(b.s) || byTime(a.e, b.e));
const byDue = (a, b) => String(a.due || '').localeCompare(String(b.due || ''));
const waiting = () => data.replies.filter(r => !r.done && !r.wait).sort(byDue); // عليّ أرد
const awaiting = () => data.replies.filter(r => !r.done && r.wait).sort(byDue); // أنتظر ردهم
const repliesOn = s => [...waiting(), ...awaiting()].filter(r => s === today() ? r.due <= s : s > today() && r.due === s);
const catOf = o => o.cat ? data.cats.find(c => c.id === o.cat) : null;
const tint = c => 'c-' + (COLORS[c] ? c : 'gray');
const kindOf = e => KIND[e.kind] ? e.kind : 'other';
const tone = e => { const c = catOf(e); return c ? tint(c.color) : kindOf(e); };
const norm = s => String(s ?? '').toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
const isWith = (p, name, email) => !!(p.email && email && norm(p.email) === norm(email)) || !!(name && norm(p.name) === norm(name));
const between = p => ({
  replies: [...waiting(), ...awaiting()].filter(r => isWith(p, r.from, r.email)),
  events: coming().filter(x => isWith(p, x.e.with))
});

/* ---------- قطع الواجهة ---------- */
const btn = (col, id, cls, html) => `<button type="button" class="${cls}" data-edit="${col}" data-id="${esc(id)}">${html}</button>`;
const head = t => `<div class="head"><h2>${t}</h2></div>`;
const empty = (t, k) => `<div class="empty"><p>${t}</p><button type="button" data-new="${k}">أضف ${TYPES[k]}</button></div>`;
const join = a => a.filter(Boolean).join('، ');
const auto = x => x.mail && x.src !== 'chat' ? ' <span class="tag auto">من الإيميل</span>' : '';
const rich = s => esc(s).replace(/https:\/\/(?:(?!&#(?:34|39|60|62);)[^\s])+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);

const dshort = s => D(s).getDate() + ' ' + MON[D(s).getMonth()];
const range = e => e.until ? `من ${dshort(e.date)} إلى ${dshort(e.until)} ${e.until.slice(0, 4)}` : '';
const catTag = o => { const c = catOf(o); return c ? `<span class="tag ${tint(c.color)}">${esc(c.name)}</span> ` : ''; };
const kindTag = e => catTag(e) + (catOf(e) && e.kind !== 'exam' ? '' : `<span class="tag ${kindOf(e)}">${KIND[kindOf(e)]}</span>`);
const eventRow = (e, left) => '<li>' + btn('events', e.id, 'row', `<small>${esc(left ?? (e.until && !e.time ? 'فترة' : span(e.time, e.end)))}</small><span><strong>${esc(e.title)}</strong>${kindTag(e)}${auto(e)} <small>${esc(join([range(e), left != null && e.time ? span(e.time, e.end) : '', e.with ? 'مع ' + e.with : '', e.place, e.repeat && e.repeat !== 'none' ? REP[e.repeat] : '']))}</small>${e.note ? `<small style="display:block">${esc(e.note)}</small>` : ''}</span>`) + '</li>';
const classRow = c => '<li>' + btn('classes', c.id, 'row', `<small>${esc(span(c.start, c.end))}</small><span><strong>${esc(c.title)}</strong><small>${esc(join(['من الجدول', c.place]))}</small></span>`) + '</li>';
// إيميل الشخص من الرسالة نفسها، أو من خانة الأشخاص إذا أضفت الرد بيدك
const emailOf = r => r.email || (r.from && data.people.find(p => p.email && norm(p.name) === norm(r.from))?.email) || '';
const mailDay = r => r.received && r.src !== 'chat' ? iso(new Date(r.received)) : '';
const mailTime = r => { const n = new Date(r.received); return t12(pad(n.getHours()) + ':' + pad(n.getMinutes())); };
const replyRow = (r, left) => '<li>' + btn('replies', r.id, 'row', `<small>${esc(left ?? (r.wait ? 'تابع' : 'رد'))}</small><span><strong>${esc(r.title)}</strong><span class="tag ${r.wait ? 'auto' : 'reply'}">${r.wait ? (r.done ? 'ردوا' : 'تنتظر ردهم') : r.done ? 'رديت' : 'ينتظر ردك'}</span> <small>${esc(join([r.from, left == null && mailDay(r) && (r.wait ? 'أرسلت ' : 'وصلك ') + dlong(mailDay(r))]))}</small></span>`) + '</li>';
const noteCard = n => `<article class="card"><div class="cardtop"><div><h3>${esc(n.title || 'ملاحظة')}</h3>${catTag(n)}${n.pinned ? '<small>مثبتة</small>' : ''}</div>${btn('notes', n.id, 'edit', 'تعديل')}</div><p>${rich(n.body)}</p></article>`;
const linkCard = l => {
  const text = `${esc(l.title)}<small>${esc(String(l.url || '').replace(/^https:\/\/(www\.)?/i, '').slice(0, 48))}</small>`;
  return `<div class="link">${/^https:\/\//i.test(l.url || '') ? `<a href="${esc(l.url)}" target="_blank" rel="noopener">${text}</a>` : `<div>${text}</div>`}${btn('links', l.id, 'edit', 'تعديل')}</div>`;
};
const dueText = r => { const n = diff(today(), r.due); return n < 0 ? `<span class="late">${r.wait ? 'صار وقت تتابعهم' : 'متأخر ' + days(-n)}</span>` : away(n); };
const replyCard = r => {
  const mail = emailOf(r), rows = [];
  if (mail) rows.push(['الإيميل', `<span dir="ltr">${esc(mail)}</span><button type="button" class="edit" data-copy="${esc(mail)}">انسخ</button>`]);
  if (mailDay(r)) rows.push([r.wait ? 'أرسلته' : 'وصلك', `${dlong(mailDay(r))}، ${mailTime(r)}`]);
  if (r.subject) rows.push(['عنوانه', `<bdi>${esc(r.subject)}</bdi>`]);
  if (r.due) rows.push([r.wait ? 'المتابعة' : 'التذكير', dueText(r)]);
  return `<article class="card reply-card"><div class="cardtop"><div><h3>${esc(r.title)}</h3><small>${esc(r.from || '')}</small></div>${btn('replies', r.id, 'edit', 'تعديل')}</div>${r.note ? `<p>${rich(r.note)}</p>` : ''}${rows.length ? `<dl class="contact">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
<div class="acts"><button type="button" class="yes" data-done="${esc(r.id)}">${r.wait ? 'ردوا علي' : 'رديت'}</button>${/^https:\/\/mail\.google\.com\//.test(r.url || '') ? `<a class="sq" href="${esc(r.url)}" target="_blank" rel="noopener">افتح الإيميل</a>` : ''}<button type="button" class="sq" data-later="${esc(r.id)}">ذكرني بكرة</button></div></article>`;
};
const personCard = p => {
  const b = between(p), rows = [];
  if (p.email) rows.push(['الإيميل', `<a href="mailto:${esc(encodeURIComponent(p.email).replace(/%40/g, '@'))}" dir="ltr">${esc(p.email)}</a>`]);
  if (p.phone) rows.push(['رقمه', `<a href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}" dir="ltr">${esc(p.phone)}</a>`]);
  if (p.social) rows.push(['حسابه', /^https:\/\//i.test(p.social) ? `<a href="${esc(p.social)}" target="_blank" rel="noopener" dir="ltr">${esc(p.social.replace(/^https:\/\/(www\.)?/i, ''))}</a>` : `<span dir="ltr">${esc(p.social)}</span>`]);
  const open = [...b.replies.map(r => btn('replies', r.id, '', `<span class="tag ${r.wait ? 'auto' : 'reply'}">${r.wait ? 'تنتظره' : 'رد'}</span><span>${esc(r.title)}</span>`)), ...b.events.map(({ e, s }) => btn('events', e.id, '', `<span class="tag ${tone(e)}">${away(diff(today(), s))}</span><span>${esc(e.title)}</span>`))];
  return `<article class="card"><div class="cardtop"><span class="face" aria-hidden="true">${esc([...String(p.name || '؟').trim()][0])}</span><div><h3>${esc(p.name)}</h3><small>${esc(p.role || '')}</small></div>${btn('people', p.id, 'edit', 'تعديل')}</div>${rows.length ? `<dl class="contact">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}${p.note ? `<p>${rich(p.note)}</p>` : ''}${open.length ? `<div class="between">${open.join('')}</div>` : ''}</article>`;
};

/* العادات: كل عادة تحفظ أيامها، والأسبوع يبدأ الأحد */
const weekStart = s => plus(s, -D(s).getDay());
const inWeek = (h, start) => (h.done || []).filter(d => d >= start && d <= plus(start, 6)).length;
function streak(h) {
  const did = new Set(h.done || []), goal = +h.goal || 7;
  let n = 0;
  if (goal === 7) {
    let d = did.has(today()) ? today() : plus(today(), -1);
    while (did.has(d)) { n++; d = plus(d, -1); }
    return n > 1 ? 'متواصل ' + days(n) : '';
  }
  let w = weekStart(today());
  if (inWeek(h, w) < goal) w = plus(w, -7);
  while (inWeek(h, w) >= goal) { n++; w = plus(w, -7); }
  return n > 1 ? `متواصل ${n === 2 ? 'أسبوعين' : n + (n <= 10 ? ' أسابيع' : ' أسبوع')}` : '';
}
const tick = (h, day, label) => { const on = (h.done || []).includes(day); return `<button type="button" class="tick ${tint(h.color)}" data-tick="${esc(h.id)}" data-day-of="${day}" aria-pressed="${on}"${day > today() ? ' disabled' : ''} aria-label="${esc(h.title)}، ${dlong(day)}">${on ? icon('habits') : label}</button>`; };
const habitRow = h => `<li class="habit">${tick(h, today(), '')}<span><strong>${esc(h.title)}</strong><small>هالأسبوع ${inWeek(h, weekStart(today()))} من ${+h.goal || 7}</small></span></li>`;
const habitCard = h => {
  const start = weekStart(today());
  return `<article class="card"><div class="cardtop"><div><h3>${esc(h.title)}</h3><small>هالأسبوع ${inWeek(h, start)} من ${+h.goal || 7}${streak(h) ? '، ' + streak(h) : ''}</small></div>${btn('habits', h.id, 'edit', 'تعديل')}</div><div class="ticks">${DAYS.map((d, i) => { const s = plus(start, i); return `<span${s > today() ? ' class="off"' : ''}><small>${d.replace('ال', '')}</small>${tick(h, s, D(s).getDate())}</span>`; }).join('')}</div></article>`;
};
const logCard = l => `<article class="card"><div class="cardtop"><div><h3>${dlong(l.date)}</h3><small>${esc(join([l.dept, +l.hours ? hours(+l.hours) : '']))}</small></div>${btn('logs', l.id, 'edit', 'تعديل')}</div><p>${rich(l.did)}</p>${l.learned ? `<p><strong>تعلمت:</strong> ${rich(l.learned)}</p>` : ''}</article>`;
const hours = n => n === 1 ? 'ساعة' : n === 2 ? 'ساعتين' : n % 1 || n > 10 ? n + ' ساعة' : n + ' ساعات';
const logText = () => [...data.logs].sort((a, b) => String(a.date).localeCompare(String(b.date))).map(l => [join([dlong(l.date), l.dept, +l.hours ? hours(+l.hours) : '']), l.did, l.learned ? 'تعلمت: ' + l.learned : ''].filter(Boolean).join('\n')).join('\n\n');

const past = (label, items, row) => items.length ? `<details><summary>${label} (${items.length})</summary><ul class="list">${items.map(row).join('')}</ul></details>` : '';

function hero() {
  const d = new Date(), next = coming()[0], w = waiting(), exam = coming().find(x => x.e.kind === 'exam');
  let hijri = '';
  try { hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch {}
  const text = next
    ? `<h1>أقرب شي عندك ${away(diff(today(), next.s))}</h1><p class="next">${esc(next.e.title)}</p><p>${esc(join([dlong(next.s), span(next.e.time, next.e.end), next.e.place]))}</p>`
    : `<h1>${esc(hijri)}</h1><p class="next">${got.events ? 'ما عندك مواعيد جاية' : 'أهلًا'}</p>`;
  const chips = [
    w.length ? `<a href="#replies">${w.length === 1 ? 'رد واحد ينتظرك' : w.length === 2 ? 'ردين ينتظرونك' : w.length + ' ردود تنتظرك'}</a>` : '',
    exam && exam !== next ? `<a href="#exams">${/^اختبار/.test(exam.e.title) ? '' : 'اختبار '}${esc(exam.e.title)} ${away(diff(today(), exam.s))}</a>` : ''
  ].join('');
  return `<section class="hero"><div><div class="num">${d.getDate()}</div><p>${DAYS[d.getDay()]}، ${MON[d.getMonth()]}</p></div><div>${text}${chips ? `<div class="chips">${chips}</div>` : ''}</div></section>`;
}

const dayList = s => [...eventsOn(s).filter(e => !e.until || s === e.date || s === e.until).map(e => [e.time || '', eventRow(e)]), ...classesOn(D(s).getDay()).map(c => [c.start || '', classRow(c)])].sort((a, b) => a[0].localeCompare(b[0])).map(x => x[1]).join('');
const canInstall = () => !matchMedia('(display-mode:standalone)').matches && !navigator.standalone;
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const V = {
  today() {
    const t = today(), list = dayList(t), next = dayList(plus(t, 1)), due = repliesOn(t), pinned = data.notes.filter(n => n.pinned);
    const training = data.events.some(e => e.until && /تدريب/.test(e.title) && t >= e.date && t <= e.until), logged = data.logs.some(l => l.date === t);
    const box = (title, body) => `<section class="box"><h2>${title}</h2>${body}</section>`;
    return hero() + `<div class="cols"><div>${box('جدول اليوم', list ? `<ul class="list">${list}</ul>` : '<p class="calm">يومك فاضي.</p>')}${next ? box('بكرة', `<ul class="list">${next}</ul>`) : ''}${pinned.length ? box('ملاحظات مثبتة', `<div class="cards">${pinned.map(noteCard).join('')}</div>`) : ''}</div><div>`
      + (due.length ? box('ردود ومتابعات', `<ul class="list">${due.map(r => replyRow(r)).join('')}</ul>`) : '')
      + box('عاداتي', data.habits.length ? `<ul class="habits">${data.habits.map(habitRow).join('')}</ul>` : '<p class="calm">اختر عادة تتابعها كل يوم.</p><button type="button" class="sq" data-new="habit">أضف عادة</button>')
      + (training || logged || data.logs.length ? box('سجل التدريب', logged ? '<p class="calm">سجلت يومك.</p>' : `<p class="calm">ما سجلت يومك للحين.</p><button type="button" class="sq" data-new="log" data-on="${t}">سجّل اليوم</button>`) : '')
      + '</div></div>';
  },
  habits() {
    return head('عاداتي') + (data.habits.length ? `<p class="hint">كل عادة تضيفها تظهر لك كل يوم لين تحذفها من "تعديل".</p><div class="cards wide">${data.habits.map(habitCard).join('')}</div>` : empty('أضف العادة مرة وحدة، وتظهر لك كل يوم لين تحذفها.', 'habit'));
  },
  logs() {
    if (!data.logs.length) return head('سجل التدريب') + empty('اكتب كل يوم وش سويت ووش تعلمت، وتلقاه جاهز وقت التقرير.', 'log');
    const list = [...data.logs].sort((a, b) => String(b.date).localeCompare(String(a.date))), total = list.reduce((n, l) => n + (+l.hours || 0), 0), weeks = {};
    list.forEach(l => (weeks[weekStart(l.date)] ??= []).push(l));
    return `<div class="head"><h2>سجل التدريب</h2><small>${days(new Set(list.map(l => l.date)).size).replace(/^يوم$/, 'يوم واحد')}${total ? '، ' + hours(total) : ''}</small><button type="button" class="sq" id="copylog">انسخ للتقرير</button></div>` + Object.entries(weeks).map(([w, l]) => `<h3 class="group">أسبوع ${dshort(w)}</h3><div class="cards wide">${l.map(logCard).join('')}</div>`).join('');
  },
  prefs() {
    const now = accent();
    return head('التخصيص') + `<section class="box"><h3>لون الموقع</h3><div class="swatches">${ACCENTS.map(c => `<button type="button" class="swatch" data-accent="${c}" aria-pressed="${c === now}"><i class="dot a-${c}"></i>${COLORS[c]}</button>`).join('')}</div></section>
<section class="box"><h3>تصنيفاتي</h3><p class="calm">تختارها لأي موعد أو ملاحظة، ولونها يطلع في التقويم.</p>${data.cats.length ? `<div class="swatches">${data.cats.map(c => btn('cats', c.id, 'swatch', `<i class="dot ${tint(c.color)}"></i>${esc(c.name)}`)).join('')}</div>` : ''}<button type="button" class="sq" data-new="cat">أضف تصنيف</button></section>`
      + (canInstall() ? `<section class="box"><h3>ثبّته كتطبيق</h3>${installer ? '<p class="calm">يطلع لك مع تطبيقاتك ويفتح بدون شريط المتصفح.</p><button type="button" class="go" id="install">ثبّت</button>' : `<p class="calm">${isApple() ? 'افتح الموقع في Safari، اضغط زر المشاركة، ثم "إضافة إلى الشاشة الرئيسية".' : 'من جوالك: في iPhone افتحه في Safari، اضغط زر المشاركة ثم "إضافة إلى الشاشة الرئيسية". في أندرويد افتحه في Chrome، ومن القائمة اختر "تثبيت التطبيق".'} أول مرة تفتحه من الأيقونة ادخل برمزك وعلّم على "خلني داخل".</p>`}</section>` : '');
  },
  calendar() {
    const [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1), start = plus(iso(first), -first.getDay()), t = today();
    const cells = Math.ceil((first.getDay() + new Date(y, m, 0).getDate()) / 7) * 7;
    let grid = DAYS.map(d => `<div class="dow">${d.replace('ال', '')}</div>`).join('');
    for (let i = 0; i < cells; i++) {
      const s = plus(start, i);
      const items = [...eventsOn(s).map(e => e.until && s !== e.date && s !== e.until ? [tone(e) + ' stretch', '', 1] : [tone(e), s === e.until && s !== e.date ? 'ينتهي: ' + e.title : e.title]), ...repliesOn(s).map(r => r.wait ? ['other', 'تابع: ' + r.title] : ['reply', 'رد: ' + r.title])].sort((a, b) => (a[2] || 0) - (b[2] || 0));
      grid += `<button type="button" class="day${s.slice(0, 7) !== ym ? ' out' : ''}${s === t ? ' now' : ''}${s === sel ? ' sel' : ''}" data-day="${s}" aria-pressed="${s === sel}" aria-label="${dlong(s)}${items.length ? '، ' + items.length + (items.length > 2 ? ' بنود' : ' بند') : ''}"><b>${+s.slice(8)}</b>${items.slice(0, 3).map(([k, x]) => `<span class="pill ${k}">${esc(x)}</span>`).join('')}${items.length > 3 ? `<small>+${items.length - 3}</small>` : ''}</button>`;
    }
    const list = [...eventsOn(sel).map(e => [e.time || '', eventRow(e)]), ...classesOn(D(sel).getDay()).map(c => [c.start || '', classRow(c)]), ...repliesOn(sel).map(r => ['~', replyRow(r)])].sort((a, b) => a[0].localeCompare(b[0])).map(x => x[1]).join('');
    return `<div class="cal"><section><div class="head"><h2>${MON[m - 1]} ${y}</h2><button type="button" class="sq" data-mv="-1">السابق</button><button type="button" class="sq" data-mv="0">اليوم</button><button type="button" class="sq" data-mv="1">التالي</button></div><div class="grid" id="grid">${grid}</div></section><section><h3>${dlong(sel)}</h3><small>${away(diff(t, sel))}</small>${list ? `<ul class="list">${list}</ul>` : '<p style="padding-block:14px">ما عندك شي في هذا اليوم.</p>'}<button type="button" class="sq" style="margin-top:12px" data-new="appt" data-on="${sel}">إضافة في هذا اليوم</button></section></div>`;
  },
  agenda() {
    const next = coming(), old = data.events.filter(e => !nextOf(e)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    let h = head('مواعيدي الجاية'), day = '';
    if (!next.length) h += empty('ما عندك مواعيد جاية.', 'appt');
    for (const { e, s } of next) {
      if (s !== day) { h += (day ? '</ul>' : '') + `<h3 class="group">${dlong(s)} <small>${away(diff(today(), s))}</small></h3><ul class="list">`; day = s; }
      h += eventRow(e);
    }
    return h + (day ? '</ul>' : '') + past('اللي فات', old, e => eventRow(e, dlong(e.date)));
  },
  replies() {
    const w = waiting(), a = awaiting(), done = data.replies.filter(r => r.done).sort((a, b) => String(b.received || b.due).localeCompare(String(a.received || a.due)));
    return head('تنتظر ردك') + (w.length ? `<div class="cards">${w.map(replyCard).join('')}</div>` : empty('ما فيه أحد ينتظر ردك.', 'reply')) + '<div style="height:32px"></div>' + head('أنتظر ردهم') + (a.length ? `<div class="cards">${a.map(replyCard).join('')}</div>` : empty('ما تنتظر رد من أحد.', 'wait')) + past('خلصت', done, r => replyRow(r, r.received ? dlong(iso(new Date(r.received))) : ''));
  },
  people() {
    if (!data.people.length) return head('الأشخاص') + empty('ما أضفت أحد للحين.', 'person');
    const weight = p => { const b = between(p); return b.replies.length * 100 + b.events.length; };
    const list = data.people.map(p => [weight(p), p]).sort((a, b) => b[0] - a[0] || String(a[1].name).localeCompare(String(b[1].name), 'ar'));
    const cards = l => `<div class="cards">${l.map(x => personCard(x[1])).join('')}</div>`, busy = list.filter(x => x[0]), rest = list.filter(x => !x[0]);
    return head('الأشخاص') + (busy.length ? `<h3 class="group">بينكم شي مهم</h3>${cards(busy)}` : '') + (rest.length ? `<h3 class="group">${busy.length ? 'الباقين' : 'ما فيه شي مفتوح مع أحد'}</h3>${cards(rest)}` : '');
  },
  exams() {
    const all = data.events.filter(e => e.kind === 'exam').sort((a, b) => String(a.date).localeCompare(String(b.date)) || byTime(a, b)), next = all.filter(nextOf);
    const card = e => {
      const n = diff(today(), e.date);
      return btn('events', e.id, 'card exam', `<span class="big">${n < 2 ? away(n) : n}</span>${n < 2 ? '' : `<small>${n <= 10 ? (n === 2 ? 'يومين باقية' : 'أيام باقية') : 'يوم باقي'}</small>`}<h3>${esc(e.title)}</h3><small>${dlong(e.date)}، ${span(e.time, e.end)}${e.place ? '<br>' + esc(e.place) : ''}${e.note ? '<br>' + esc(e.note) : ''}</small>`);
    };
    return head('اختباراتي') + (next.length ? `<div class="cards">${next.map(card).join('')}</div>` : empty('ما عندك اختبارات جاية.', 'exam')) + past('اختبارات خلصت', all.filter(e => !nextOf(e)).reverse(), e => eventRow(e, dlong(e.date)));
  },
  week() {
    if (!data.classes.length) return head('جدولي الأسبوعي') + empty('جدولك الأسبوعي فاضي. أضف حصصك مرة وحدة وتطلع لك كل أسبوع.', 'cls');
    const list = [0, 1, 2, 3, 4, 5, 6].filter(d => d < 5 || classesOn(d).length);
    return head('جدولي الأسبوعي') + `<div class="week" style="--n:${list.length}">${list.map(d => `<section class="col${d === new Date().getDay() ? ' now' : ''}"><h3>${DAYS[d]}</h3>${classesOn(d).map(c => btn('classes', c.id, 'cls', `<b>${esc(c.title)}</b><small>${esc(span(c.start, c.end))}${c.place ? '<br>' + esc(c.place) : ''}</small>`)).join('') || '<p>فاضي</p>'}</section>`).join('')}</div>`;
  },
  notes() {
    const n = [...data.notes].sort((a, b) => !!b.pinned - !!a.pinned || String(b.updated || '').localeCompare(String(a.updated || '')));
    return head('ملاحظاتي') + (n.length ? `<div class="cards">${n.map(noteCard).join('')}</div>` : empty('ما كتبت ملاحظات للحين.', 'note'));
  },
  links() {
    if (!data.links.length) return head('روابط تهمني') + empty('ما حفظت روابط للحين.', 'link');
    const groups = {};
    data.links.forEach(l => (groups[' ' + (l.group || '')] ??= []).push(l));
    return head('روابط تهمني') + Object.keys(groups).sort().map(k => `<h3 class="group" style="margin-bottom:10px">${esc(k.trim() || 'عام')}</h3><div class="cards">${groups[k].sort((a, b) => String(a.title).localeCompare(String(b.title), 'ar')).map(linkCard).join('')}</div>`).join('');
  }
};

function find(q) {
  const hit = o => norm(Object.entries(o).filter(([k]) => !['id', 'url', 'received', 'cat', 'done', 'color', 'src'].includes(k) || (k === 'url' && !o.mail)).map(x => x[1]).join(' ') + ' ' + (catOf(o)?.name || '')).includes(norm(q));
  const r = Object.fromEntries(Object.entries(data).filter(([c]) => c !== 'cats' && c !== 'prefs').map(([c, l]) => [c, l.filter(hit)]));
  const part = (t, l, card) => l.length ? `<h3 class="group">${t}</h3><div class="cards">${l.map(card).join('')}</div>` : '';
  const rows = r.events.map(e => eventRow(e, e.date ? dlong(nextOf(e) || e.date) : '')).join('') + r.classes.map(classRow).join('') + r.replies.map(x => replyRow(x)).join('');
  return head('نتائج البحث') + (rows ? `<ul class="list">${rows}</ul>` : '') + part('أشخاص', r.people, personCard) + part('ملاحظات', r.notes, noteCard) + part('سجل التدريب', r.logs, logCard) + part('عادات', r.habits, habitCard) + part('روابط', r.links, linkCard) + (Object.values(r).some(l => l.length) ? '' : '<div class="empty">ما لقيت شي بهذي الكلمة.</div>');
}

/* ---------- الرسم والتنقل ---------- */
const tab = () => { const h = location.hash.slice(1); return V[h] ? h : 'today'; };
const accent = () => { const a = data.prefs.find(p => p.id === 'site')?.accent; return ACCENTS.includes(a) ? a : 'orange'; };
let installer = null;

function render() {
  const a = document.activeElement, keep = a?.dataset?.day ? `[data-day="${a.dataset.day}"]` : a?.dataset?.mv ? `[data-mv="${a.dataset.mv}"]` : a?.dataset?.tick ? `[data-tick="${CSS.escape(a.dataset.tick)}"][data-day-of="${a.dataset.dayOf}"]` : a?.dataset?.accent ? `[data-accent="${a.dataset.accent}"]` : '', t = tab(), q = $('q').value.trim(), w = waiting().length;
  const item = cls => ([id, name]) => `<a class="${cls}" href="#${id}"${id === t && !q ? ' aria-current="page"' : ''}>${icon(id)}<span>${name}</span>${id === 'replies' && w ? `<b class="count" aria-label="${w} تنتظر ردك">${w}</b>` : ''}</a>`;
  if (got.prefs) { document.documentElement.dataset.accent = accent(); try { localStorage.setItem('accent', accent()); } catch {} }
  $('bnum').textContent = new Date().getDate();
  $('nav').innerHTML = TABS.map(item('item')).join('');
  $('tabs').innerHTML = TABS.slice(0, MAIN).map(item('')).join('') + `<button type="button" id="moreb" aria-haspopup="dialog"${TABS.slice(MAIN).some(x => x[0] === t) && !q ? ' aria-current="page"' : ''}>${icon('more')}<span>المزيد</span></button>`;
  $('more').innerHTML = TABS.slice(MAIN).map(item('item')).join('') + `<button type="button" class="item" id="out2">${icon('out')}<span>خروج</span></button>`;
  $('names').innerHTML = data.people.map(p => `<option value="${esc(p.name)}">`).join('');
  $('view').innerHTML = q ? find(q) : V[t]();
  if (keep) $('view').querySelector(keep)?.focus({ preventScroll: true });
}
// حركة خفيفة عند الانتقال، ومن غيرها إذا المتصفح أو إعدادات الجهاز ما تبيها
function move(fn, slide) {
  if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return fn();
  const root = document.documentElement;
  if (slide) root.dataset.slide = slide; else delete root.dataset.slide;
  document.startViewTransition(fn).finished.catch(() => {}).then(() => delete root.dataset.slide);
}
function go(n) {
  move(() => {
    if (!n) { sel = today(); ym = sel.slice(0, 7); } else {
      const [y, m] = ym.split('-').map(Number);
      ym = iso(new Date(y, m - 1 + n, 1)).slice(0, 7);
      sel = ym === today().slice(0, 7) ? today() : ym + '-01';
    }
    render();
  }, n > 0 ? 'next' : n < 0 ? 'prev' : '');
}

const isDark = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark';
function paintTheme() {
  const d = isDark(), name = d ? 'الوضع الفاتح' : 'الوضع الداكن';
  document.querySelectorAll('.theme').forEach(b => {
    b.innerHTML = icon(d ? 'light' : 'dark') + (b.classList.contains('item') ? `<span>${name}</span>` : '');
    b.setAttribute('aria-label', name);
  });
  document.querySelector('meta[name=theme-color]').content = d ? '#161214' : '#ffffff';
}

let toastTimer;
function toast(t, undo) {
  clearTimeout(toastTimer);
  const b = $('toast');
  b.hidden = false;
  b.firstElementChild.textContent = t;
  b.lastElementChild.hidden = !undo;
  b.lastElementChild.onclick = () => { b.hidden = true; undo?.(); };
  toastTimer = setTimeout(() => b.hidden = true, undo ? 8000 : 3500);
}
function status(t) { $('status').hidden = !t; $('status').textContent = t || ''; }

/* ---------- الإضافة والتعديل ---------- */
let cur = null, busy = false;
const why = e => e?.code === 'timeout' ? 'الاتصال ضعيف وما تأكد الحفظ. شيّك القائمة قبل ما تعيد.' : 'ما انحفظ. تأكد من الاتصال وجرّب مرة ثانية.';
const ferr = t => { $('ferr').hidden = !t; $('ferr').textContent = t || ''; };
const bare = (col, id) => { const { id: _, ...o } = data[col].find(x => x.id === id) || {}; return o; };

function field([name, label, type, must], v) {
  const attr = `id="f-${name}" name="${name}"`, half = ['time', 'date', 'number'].includes(type) || name === 'repeat' ? ' class="half"' : '';
  if (type === 'chk') return `<label class="chk"><input type="checkbox" ${attr}${v ? ' checked' : ''}><span>${label}</span></label>`;
  if (type === 'color') return `<fieldset class="swatches"><legend>${label}</legend>${Object.entries(COLORS).map(([k, x]) => `<label class="swatch"><input type="radio" name="${name}" value="${k}"${k === (v || 'orange') ? ' checked' : ''}><i class="dot c-${k}"></i>${x}</label>`).join('')}</fieldset>`;
  if (type === 'cat') type = { '': 'بدون', ...Object.fromEntries(data.cats.map(c => [c.id, esc(c.name)])) };
  const pick = typeof type === 'object', ltr = { url: 'url', email: 'email', tel: 'tel', number: 'decimal' }[type];
  const input = type === 'area' ? `<textarea ${attr}>${esc(v)}</textarea>`
    : pick ? `<select ${attr}>${Object.entries(type).map(([k, x]) => `<option value="${esc(k)}"${k === String(v) ? ' selected' : ''}>${x}</option>`).join('')}</select>`
    : `<input type="${ltr || type === 'person' ? 'text' : type}" ${attr} value="${esc(v)}"${ltr ? ` dir="ltr" inputmode="${ltr}"` : ''}${type === 'person' ? ' list="names" autocomplete="off"' : ''}>`;
  return `<label${half}><span>${label}${must || pick ? '' : ' (اختياري)'}</span>${input}</label>`;
}
const values = () => Object.fromEntries([...$('form').elements].filter(e => e.name && (e.type !== 'radio' || e.checked)).map(e => [e.name, e.type === 'checkbox' ? e.checked : e.value.trim()]));

function open(type, id, v) {
  cur = { type, id };
  $('dt').textContent = (id ? 'تعديل ' : 'إضافة ') + TYPES[type];
  const kinds = Object.keys(TYPES).filter(k => !id || COL[k] === COL[type]);
  $('kinds').innerHTML = kinds.length > 4 ? `<label><span>وش تضيف؟</span><select id="kind">${kinds.map(k => `<option value="${k}"${k === type ? ' selected' : ''}>${TYPES[k]}</option>`).join('')}</select></label>` : kinds.length > 1 ? kinds.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === type}">${TYPES[k]}</button>`).join('') : '';
  $('form').innerHTML = FORM[type].map(f => field(f, v[f[0]] ?? '')).join('') + `<p class="err" id="ferr" role="alert" hidden></p><div class="acts"><button class="go" id="save">حفظ</button><button type="button" class="sq" id="close">إلغاء</button>${id ? '<button type="button" class="del" id="del">حذف</button>' : ''}</div>`;
  if (!$('dlg').open) $('dlg').showModal();
  if (!id && document.activeElement?.id !== 'kind') [...$('form').elements].find(e => e.type !== 'date' && e.name)?.focus();
}
const blank = on => ({ date: on || (tab() === 'calendar' ? sel : today()), due: plus(today(), 1), day: new Date().getDay(), repeat: 'none', goal: 7 });
const add = (type, on) => open(type, null, blank(on));
function switchKind(k) {
  open(k, cur.id, { ...blank(), ...values() });
  $('kind')?.focus();
}

async function save() {
  if (busy) return;
  const { type, id } = cur, col = COL[type], v = values(), miss = FORM[type].find(f => f[3] && !v[f[0]]);
  if (miss) { ferr('عبّ خانة: ' + miss[1]); return $('f-' + miss[0]).focus(); }
  if (v.end && !(v.time || v.start)) return ferr('حدد وقت البداية أول.');
  if (type === 'cls' && v.end && v.end <= v.start) return ferr('وقت النهاية لازم يكون بعد البداية.');
  if (type === 'link') {
    v.url = v.url.replace(/^http:\/\//i, 'https://');
    if (!/^https:\/\//i.test(v.url)) v.url = 'https://' + v.url;
    try { new URL(v.url); } catch { return ferr('الرابط مو صحيح.'); }
  }
  if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) return ferr('الإيميل مو صحيح.');
  if (type === 'cls') v.day = +v.day;
  if (type === 'habit') v.goal = +v.goal;
  if (type === 'log') {
    v.hours = +v.hours.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)) || 0;
    if (v.hours < 0 || v.hours > 24) return ferr('الساعات لازم تكون من 0 إلى 24.');
  }
  if (type === 'note') v.updated = new Date().toISOString();
  if (col === 'events') { v.kind = type; v.repeat ??= 'none'; }
  if (col === 'replies') { v.done = false; v.wait = type === 'wait'; }
  if (v.until && v.until <= v.date) return ferr('تاريخ النهاية لازم يكون بعد البداية.');
  if (v.until && v.repeat && v.repeat !== 'none') return ferr('الفترة اللي لها نهاية ما تتكرر. اختر واحد منهم.');
  if (!db) return ferr('الموقع مو متصل بالحفظ حاليًا. انتظر ثواني وجرّب.');
  busy = true; $('save').disabled = true; ferr();
  try {
    await (id ? db.doc(col + '/' + id) : db.collection(col).doc()).set({ ...(id ? bare(col, id) : {}), ...v });
    $('dlg').close();
    if (col === 'events') { sel = v.date; ym = sel.slice(0, 7); render(); }
    toast('انحفظ');
  } catch (e) { ferr(why(e)); } finally { busy = false; if ($('save')) $('save').disabled = false; }
}
async function del() {
  if (busy || !db) return;
  const { type, id } = cur, ref = db.doc(COL[type] + '/' + id), old = bare(COL[type], id);
  busy = true;
  try {
    await (old.mail ? ref.set({ ...old, gone: true }) : ref.delete());
    $('dlg').close();
    toast('انحذف', () => ref.set(old).catch(e => toast(why(e))));
  } catch { ferr('ما انحذف. جرّب مرة ثانية.'); } finally { busy = false; }
}
async function quiet(col, id, v) {
  if (!db) return;
  try { await db.doc(col + '/' + id).set({ ...bare(col, id), ...v }); } catch (e) { toast(why(e)); }
}
async function patch(col, id, v, msg) {
  if (!db) return;
  const ref = db.doc(col + '/' + id), old = bare(col, id);
  try { await ref.set({ ...old, ...v }); toast(msg, () => ref.set(old).catch(e => toast(why(e)))); } catch (e) { toast(why(e)); }
}

/* ---------- الأحداث ---------- */
$('form').addEventListener('submit', e => { e.preventDefault(); save(); });
$('dlg').addEventListener('click', e => {
  const k = e.target.closest('[data-k]')?.dataset.k;
  if (k) switchKind(k);
  else if (e.target.id === 'close') $('dlg').close();
  else if (e.target.id === 'del') del();
});
$('kinds').addEventListener('change', e => switchKind(e.target.value));
$('dlg').addEventListener('close', () => { cur = null; });
$('add').addEventListener('click', () => add(NEW_ON[tab()] || 'appt'));
$('q').addEventListener('input', render);
document.addEventListener('click', e => {
  if (e.target.closest('a[href^="#"]')) {
    if ($('more').open) $('more').close();
    if ($('q').value) { $('q').value = ''; render(); }
  } else if (e.target.closest('#moreb')) $('more').showModal();
  else if (e.target.closest('#out,#out2')) leave();
  else if (e.target.closest('.theme')) {
    const t = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', t); } catch {}
    move(() => { document.documentElement.dataset.theme = t; paintTheme(); });
  }
});
$('more').addEventListener('click', e => { if (e.target === $('more')) $('more').close(); });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', paintTheme);
$('view').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const s = b.dataset;
  if (s.tick) {
    const did = new Set(data.habits.find(h => h.id === s.tick)?.done || []);
    if (!did.delete(s.dayOf)) did.add(s.dayOf);
    quiet('habits', s.tick, { done: [...did].sort() });
  } else if (s.accent) quiet('prefs', 'site', { accent: s.accent });
  else if (b.id === 'copylog') navigator.clipboard.writeText(logText()).then(() => toast('انتسخ السجل، الصقه في تقريرك'), () => toast('المتصفح منع النسخ. جرّب من متصفح ثاني.'));
  else if (b.id === 'install') { installer?.prompt(); installer = null; render(); }
  else if (s.day) { sel = s.day; ym = sel.slice(0, 7); render(); }
  else if (s.mv) go(+s.mv);
  else if (s.copy) navigator.clipboard.writeText(s.copy).then(() => toast('انتسخ الإيميل، الصقه في بحث Gmail'), () => toast('المتصفح منع النسخ. جرّب من متصفح ثاني.'));
  else if (s.done) patch('replies', s.done, { done: true }, 'تمام، انتقل لـ"خلصت"');
  else if (s.later) patch('replies', s.later, { due: plus(today(), 1) }, 'بذكّرك بكرة');
  else if (s.new) add(s.new, s.on);
  else if (s.edit) { const o = data[s.edit].find(x => x.id === s.id); if (o) open(s.edit === 'events' ? kindOf(o) : s.edit === 'replies' ? (o.wait ? 'wait' : 'reply') : TYPE_OF[s.edit], o.id, o); }
});
// سحب الشهر بالإصبع: الشهر الجاي على اليسار
let from = null;
$('view').addEventListener('touchstart', e => { from = e.target.closest('#grid') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
$('view').addEventListener('touchend', e => {
  if (!from) return;
  const x = e.changedTouches[0].clientX - from[0], y = e.changedTouches[0].clientY - from[1];
  from = null;
  if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) go(x > 0 ? 1 : -1);
}, { passive: true });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; if (tab() === 'prefs' && !$('app').hidden) render(); });
addEventListener('hashchange', () => { move(render); scrollTo(0, 0); });
let last = today();
setInterval(() => { if (today() !== last) { if (sel === last) { sel = today(); ym = sel.slice(0, 7); } last = today(); render(); } }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('app').hidden) render(); });

/* ---------- صندوق الإيميل ---------- */
const working = new Set();
async function receive(docs) {
  for (const doc of docs) {
    if (working.has(doc.box)) continue;
    working.add(doc.box);
    try {
      const x = parse(doc);
      if (x && Object.hasOwn(data, x.type)) {
        const old = data[x.type].find(o => o.id === x.id) || gone[x.type]?.[x.id];
        const next = merge(x.type, x.data, old && (({ id, ...o }) => o)(old));
        if (next) await db.doc(x.type + '/' + x.id).set(next);
      }
      await db.doc('inbox/' + doc.box).delete();
    } catch {} finally { working.delete(doc.box); }
  }
}

/* ---------- الدخول ---------- */
let subs = [], mode = 'in';
const params = new URLSearchParams(location.search);
let oob = params.get('mode') === 'resetPassword' ? params.get('oobCode') : null;
const done = () => { oob = null; history.replaceState(null, '', location.pathname); };
const GATE = {
  in: ['ادخل برمزك', 'دخول', ''],
  forgot: ['استعادة الرمز', 'أرسل لي رابط الاستعادة', 'رجوع للدخول'],
  set: ['اختر رمز جديد', 'حفظ ودخول', 'رجوع للدخول']
};
const WRONG = 'الإيميل أو الرمز غلط.';
const AUTH = {
  'auth/invalid-credential': WRONG, 'auth/wrong-password': WRONG, 'auth/user-not-found': WRONG,
  'auth/invalid-email': 'الإيميل مو صحيح.',
  'auth/too-many-requests': 'محاولات كثيرة. انتظر شوي أو استعد الرمز.',
  'auth/weak-password': 'الرمز ضعيف. جرّب رمز ثاني.',
  'auth/expired-action-code': 'الرابط انتهى. اطلب رابط جديد.',
  'auth/invalid-action-code': 'الرابط انتهى أو انستخدم. اطلب رابط جديد.'
};
const say = (t, bad) => { $('msg').textContent = t; $('msg').className = bad ? 'err' : ''; };
function gate(m) {
  mode = m;
  [$('gt').textContent, $('gb').textContent, $('gback').textContent] = GATE[m];
  $('gpl').hidden = $('gsl').hidden = m === 'forgot';
  $('gforgot').hidden = m !== 'in';
  $('gback').hidden = m === 'in';
  $('gel').hidden = m === 'set';
  $('gpt').textContent = m === 'set' ? 'الرمز الجديد' : 'الرمز';
  $('gp').value = '';
  $('gp').autocomplete = m === 'set' ? 'new-password' : 'current-password';
  say('');
}
$('gforgot').onclick = () => gate('forgot');
$('gback').onclick = () => { if (oob) { done(); location.reload(); } else gate('in'); };
$('gf').addEventListener('submit', async e => {
  e.preventDefault();
  const email = $('ge').value.trim(), raw = $('gp').value, stay = $('gs').checked;
  const pass = raw.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  if (mode === 'set' && !/^\d{4,}$/.test(pass)) return say('الرمز لازم يكون 4 أرقام أو أكثر.', 1);
  if (mode === 'in' && !pass) return say('اكتب الرمز.', 1);
  $('gb').disabled = true;
  say('لحظة…');
  try {
    if (mode === 'forgot') {
      await reset(email);
      return say('إذا الإيميل مسجل، بيوصلك رابط. اختر منه رمز جديد من 6 أرقام أو أكثر. شيّك على البريد غير المرغوب.');
    }
    if (mode === 'set') {
      await setPass(oob, pass);
      done(); gate('in'); say('لحظة…');
      await leave();
      await enter(email, pass, stay);
    } else try { await enter(email, pass, stay); } catch (x) {
      // رمز انكتب بأرقام عربية في صفحة الاستعادة
      if (raw === pass || AUTH[x?.code] !== WRONG) throw x;
      await enter(email, raw, stay);
    }
    $('gp').value = '';
    say('');
  } catch (x) { say(AUTH[x?.code] || 'ما ضبط الاتصال. جرّب مرة ثانية.', 1); } finally { $('gb').disabled = false; }
});

onUser(user => {
  subs.forEach(f => f());
  subs = []; db = null;
  for (const c in data) { data[c] = []; delete got[c]; delete gone[c]; }
  $('q').value = '';
  for (const id of ['dlg', 'more']) if ($(id).open) $(id).close();
  $('toast').hidden = $('boot').hidden = true;
  $('gate').hidden = !!user && !oob;
  $('app').hidden = !user || !!oob;
  status();
  render();
  const d = new Date();
  $('gnum').textContent = d.getDate();
  $('gday').textContent = DAYS[d.getDay()] + '، ' + MON[d.getMonth()] + ' ' + d.getFullYear();
  if (!user && !oob) return gate('in');
  if (oob) {
    gate('set'); say('لحظة…'); $('gb').disabled = true;
    resetEmail(oob).then(e => { $('ge').value = e; say(''); $('gp').focus(); }, x => { done(); gate('forgot'); say(AUTH[x?.code] || 'ما ضبط الاتصال. افتح الرابط مرة ثانية.', 1); }).finally(() => $('gb').disabled = false);
    return;
  }
  db = dbFor(user.uid);
  const slow = setTimeout(() => status('التحميل ماخذ وقت. تأكد من الاتصال.'), 10000), all = Object.keys(data);
  const lost = () => { clearTimeout(slow); status('انقطع الاتصال ببياناتك. حدّث الصفحة.'); };
  subs.push(() => clearTimeout(slow));
  let inbox = null;
  for (const c of all) subs.push(db.collection(c).onSnapshot(s => {
    const list = s.docs.map(x => ({ ...x.data(), id: x.id }));
    data[c] = list.filter(x => !x.gone);
    gone[c] = Object.fromEntries(list.filter(x => x.gone).map(x => [x.id, x]));
    if (!s.metadata.fromCache) got[c] = 1;
    if (all.every(k => got[k])) {
      clearTimeout(slow); status();
      // الدمج يبدأ بعد ما توصل كل البيانات، عشان ما نكتب فوق شي ما شفناه
      if (!inbox) { inbox = db.collection('inbox').onSnapshot(i => receive(i.docs.map(x => ({ ...x.data(), box: x.id }))), () => {}); subs.push(inbox); }
    }
    render();
  }, lost));
});

$('out').innerHTML = icon('out') + '<span>خروج</span>';
paintTheme();
