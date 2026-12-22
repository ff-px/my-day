import config from './config.js?v=4';
import { onUser, enter, reset, leave, resetEmail, setPass, dbFor, saving, passed, verify, forget, remind } from './store.js?v=26';
import { merge, parse, needsOk } from './inbox.js?v=26';
import { read } from './sentence.js?v=26';
import { ratios, num } from './ratios.js?v=26';
import { rewriteText, deckText, cvText, storyText, readRewrite } from './training.js?v=26';
import { pack, unpack } from './backup.js?v=26';
import { nudgeText, postDraft, postPrompt, finished, prepText, readPoints, askLink, askFits } from './words.js?v=26';
import { islamic, matches, newsPrompt, isNews } from './occasions.js?v=26';
import * as M from './music.js?v=26';
import { plan, SPAN, works, address, unplug } from './alerts.js?v=26';

const $ = id => document.getElementById(id);
const DEMO = 'demo' in document.documentElement.dataset; // نسخة التجربة ما تغير إعدادات الجهاز
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- الثوابت ---------- */
// مرتبة بمجموعات: يومك، ثم شغلك، ثم دراستك، ثم الباقي. FIRST أول قسم في كل مجموعة
const TABS = [['today', 'اليوم'], ['calendar', 'التقويم'], ['agenda', 'المواعيد'], ['replies', 'الردود'], ['projects', 'المشاريع'], ['ideas', 'الأفكار'], ['notes', 'الملاحظات'], ['links', 'الروابط'], ['exams', 'الاختبارات'], ['week', 'الجدول'], ['logs', 'سجل التدريب'], ['habits', 'العادات'], ['music', 'الأغاني'], ['news', 'الأخبار'], ['people', 'الأشخاص'], ['review', 'مراجعة الأسبوع'], ['prefs', 'التخصيص']];
const FIRST = ['projects', 'exams', 'habits'];
const GROUPS = { projects: 'شغلي', exams: 'الدراسة والتدريب', habits: 'متابعتي' };
const MAIN = 4; // أول أربعة تطلع تحت في الجوال، والباقي في "المزيد"
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const KIND = { appt: 'موعد', exam: 'اختبار', other: 'شخصي' };
const FIXED = { islam: ['مناسبة إسلامية', 'c-green'], match: ['مباراة', 'c-amber'] }; // يجيبها الموقع لحاله، وما تتعدل
const REP = { none: 'ما يتكرر', weekly: 'كل أسبوع', monthly: 'كل شهر', yearly: 'كل سنة' };
const TYPES = { appt: 'موعد', exam: 'اختبار', other: 'مناسبة شخصية', cls: 'حصة بالجدول', note: 'ملاحظة', link: 'رابط', person: 'شخص', reply: 'تذكير بالرد', wait: 'أنتظر ردهم', habit: 'عادة', log: 'يوم تدريب', project: 'مشروع', file: 'ملف', idea: 'فكرة', company: 'بطاقة شركة', cat: 'تصنيف', song: 'أغنية' };
const COL = { appt: 'events', exam: 'events', other: 'events', cls: 'classes', note: 'notes', link: 'links', person: 'people', reply: 'replies', wait: 'replies', habit: 'habits', log: 'logs', project: 'projects', file: 'files', idea: 'ideas', company: 'companies', cat: 'cats', report: 'prefs', formal: 'logs', song: 'songs' };
const TYPE_OF = { classes: 'cls', notes: 'note', links: 'link', people: 'person', habits: 'habit', logs: 'log', projects: 'project', files: 'file', ideas: 'idea', companies: 'company', cats: 'cat', songs: 'song' };
const NEW_ON = { exams: 'exam', week: 'cls', notes: 'note', links: 'link', people: 'person', replies: 'reply', habits: 'habit', logs: 'log', projects: 'project', ideas: 'idea', prefs: 'cat', music: 'song' };
const STATE = { active: 'شغال عليه', paused: 'موقف مؤقتًا', done: 'خلص' };
// وضع القرار: كل سؤال زاوية، وكلها تتخطى
const HATS = [
  ['facts', 'الحقائق', 'وش تعرف عنها للحين، ووش ناقصك تعرفه؟'],
  ['feel', 'الإحساس', 'وش إحساسك تجاهها؟ ما يحتاج تبرر.'],
  ['gain', 'الفوايد', 'وش بتكسب لو نجحت؟'],
  ['risk', 'المخاطر', 'وش ممكن يخرب، أو ياخذ وقت أكثر من اللي تتوقعه؟'],
  ['other', 'البدائل', 'فيه طريقة أسهل أو أصغر توصلك لنفس الشي؟'],
  ['next', 'أول خطوة', 'وش أول خطوة تقدر تسويها هالأسبوع؟']
];
const WAIT = 3; // كم يوم ننتظر قبل المتابعة
const VERDICT = { later: ['مؤجلة', 'c-amber'], no: ['صرفت النظر', 'c-gray'] };
// قوالب المشاريع: خطوات جاهزة تعدلها مثل ما تبي
const PLANS = {
  value: ['تقييم شركة', ['أحدد الغرض من التقييم', 'أجمع القوائم المالية لآخر 5 سنوات', 'أحلل القطاع والمنافسين', 'أبني التوقعات', 'أحسب WACC والقيمة بطريقة DCF', 'أقارن بمضاعفات شركات مشابهة', 'أختبر الحساسية', 'أكتب التوصية']],
  contest: ['مسابقة', ['أقرأ الشروط ومعايير التحكيم', 'أحدد السؤال الرئيسي', 'أقسم المشكلة إلى أجزاء', 'أوزع المهام على الفريق', 'أجمع البيانات وأحللها', 'أكتب التوصية', 'أجهز العرض', 'أراجع الثغرات وأتدرب على الأسئلة']],
  report: ['تقرير', ['أحدد المطلوب', 'أجمع المصادر', 'أرتب العناوين', 'أكتب المسودة', 'أراجع الأرقام والمراجع', 'أدقق اللغة', 'أسلّم التقرير']]
};
const FSTATE = { draft: 'ما اكتمل', done: 'مكتمل' };
const COLORS = { orange: 'برتقالي', blue: 'أزرق', green: 'أخضر', purple: 'بنفسجي', rose: 'وردي', teal: 'فيروزي', amber: 'أصفر', gray: 'رمادي' };
const ACCENTS = ['orange', 'blue', 'green', 'purple', 'rose', 'teal'];
const GOAL = { 7: 'كل يوم', 6: '6 مرات بالأسبوع', 5: '5 مرات بالأسبوع', 4: '4 مرات بالأسبوع', 3: '3 مرات بالأسبوع', 2: 'مرتين بالأسبوع', 1: 'مرة بالأسبوع' };
const EVENT = [['title', 'العنوان', 'text', 1], ['date', 'التاريخ', 'date', 1], ['until', 'إلى تاريخ', 'date'], ['time', 'من الساعة', 'time'], ['end', 'إلى الساعة', 'time'], ['repeat', 'التكرار', REP], ['with', 'مع مين', 'person'], ['place', 'المكان', 'text'], ['project', 'المشروع', 'proj'], ['cat', 'التصنيف', 'cat'], ['note', 'تفاصيل', 'area']];
const FORM = {
  appt: EVENT,
  other: EVENT,
  exam: [['title', 'المادة', 'text', 1], ['date', 'التاريخ', 'date', 1], ['time', 'من الساعة', 'time'], ['end', 'إلى الساعة', 'time'], ['place', 'المكان', 'text'], ['cat', 'التصنيف', 'cat'], ['note', 'المقرر أو تفاصيل', 'area']],
  cls: [['title', 'المادة', 'text', 1], ['day', 'اليوم', { ...DAYS }], ['start', 'من الساعة', 'time', 1], ['end', 'إلى الساعة', 'time'], ['place', 'القاعة أو المكان', 'text']],
  note: [['title', 'العنوان', 'text'], ['body', 'الملاحظة', 'area', 1], ['project', 'المشروع', 'proj'], ['cat', 'التصنيف', 'cat'], ['pinned', 'ثبّتها فوق', 'chk']],
  link: [['title', 'الاسم', 'text', 1], ['url', 'الرابط', 'url', 1], ['group', 'التصنيف', 'text'], ['project', 'المشروع', 'proj']],
  song: [['url', 'رابط الأغنية', 'url', 1], ['title', 'اسمها', 'text'], ['artist', 'الفنان', 'text']],
  tune: [['title', 'اسمها', 'text', 1], ['artist', 'الفنان', 'text']],
  person: [['name', 'الاسم', 'text', 1], ['role', 'مين هو (صفته أو جهته)', 'text'], ['email', 'الإيميل', 'email'], ['phone', 'رقمه', 'tel'], ['social', 'حسابه (إنستقرام أو غيره)', 'text'], ['note', 'ملاحظات عنه', 'area']],
  reply: [['title', 'وش الموضوع', 'text', 1], ['from', 'ترد على مين', 'person'], ['email', 'إيميله', 'email'], ['due', 'ذكرني يوم', 'date', 1], ['note', 'ملخص الموضوع', 'area']],
  wait: [['title', 'وش تنتظر منهم', 'text', 1], ['from', 'من مين', 'person'], ['email', 'إيميله', 'email'], ['due', 'ذكرني أتابعهم يوم', 'date', 1], ['note', 'ملخص الموضوع', 'area']],
  habit: [['title', 'العادة', 'text', 1], ['goal', 'كم مرة', GOAL], ['color', 'اللون', 'color']],
  log: [['date', 'اليوم', 'date', 1], ['hours', 'كم ساعة', 'number'], ['dept', 'القسم أو المشرف', 'text'], ['did', 'وش سويت', 'area', 1], ['learned', 'وش تعلمت', 'area']],
  project: [['title', 'اسم المشروع', 'text', 1], ['about', 'وش المطلوب منه', 'area'], ['due', 'موعد التسليم', 'date'], ['state', 'الحالة', STATE], ['people', 'مين معك فيه', 'text'], ['folder', 'رابط مجلده في Drive', 'url'], ['cat', 'التصنيف', 'cat']],
  company: [['name', 'اسم الشركة', 'text', 1], ['project', 'المشروع', 'proj'], ['y0', 'السنة السابقة', 'number', 1], ['y1', 'السنة الأخيرة', 'number', 1],
    ...[['rev', 'الإيرادات'], ['net', 'صافي الربح'], ['ca', 'الأصول المتداولة'], ['cl', 'الالتزامات المتداولة'], ['eq', 'حقوق الملكية'], ['debt', 'إجمالي الدين']].flatMap(([k, t]) => [[k + '0', t + '، السابقة', 'money'], [k + '1', t + '، الأخيرة', 'money']]), ['note', 'ملاحظاتك', 'area']],
  file: [['name', 'اسم الملف', 'text', 1], ['url', 'رابطه (Drive أو غيره)', 'url', 1], ['project', 'المشروع', 'proj'], ['state', 'الحالة', FSTATE], ['note', 'وش باقي فيه', 'area']],
  idea: [['body', 'الفكرة', 'area', 1]],
  cat: [['name', 'اسم التصنيف', 'text', 1], ['color', 'اللون', 'color']],
  report: [['name', 'اسمك', 'text', 1], ['org', 'جهة التدريب', 'text', 1], ['dept', 'القسم', 'text'], ['boss', 'المشرف', 'text'], ['style', 'وش يطلع في التقرير', { mine: 'كلامي مثل ما كتبته', formal: 'الصياغة الرسمية' }]],
  formal: [['text', 'الصق الصياغة هنا', 'area', 1]]
};
const ICON = {
  ask: 'M4 5h16v11.5h-8.5L7 20v-3.5H4z',
  today: 'M4 11.5 12 4.5l8 7V20h-5.5v-5.5h-5V20H4z',
  habits: 'M4 12.5 8.5 17 20 6',
  logs: 'M7 4h11v16H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M9.5 9h5M9.5 13h5',
  projects: 'M4 7.5V18h16V8.5h-8l-2-2.5H4z',
  ideas: 'M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9V17.5h7v-3.1A6 6 0 0 0 12 3.5',
  review: 'M5 20v-6M12 20V9M19 20V4',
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
  news: 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2h-1M7.5 9h6M7.5 12.5h6M7.5 16h4',
  music: 'M9.5 17.5V6l10-2v11.5M9.5 17.5a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0M19.5 15.5a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0',
  play: 'M7.5 4.8v14.4L19.5 12z',
  pause: 'M7.5 5v14M16.5 5v14',
  next: 'M5 5.5v13l9.5-6.5zM18.5 5.5v13',
  prev: 'M19 5.5v13L9.5 12zM5.5 5.5v13',
  mix: 'M3.5 7H7l9 10h4.5M3.5 17H7l2.5-2.8M13 9.8 16 7h4.5M18 4.5 20.5 7 18 9.5M18 14.5l2.5 2.5L18 19.5',
  again: 'M4.5 11V9.5a3 3 0 0 1 3-3h12M17 4l2.5 2.5L17 9M19.5 13v1.5a3 3 0 0 1-3 3h-12M7 20l-2.5-2.5L7 15',
  list: 'M4 7h16M4 12h16M4 17h10',
  down: 'M6 9.5l6 6 6-6',
  upload: 'M12 15.5V4.5M7.5 9 12 4.5 16.5 9M5 15.5V19.5h14v-4',
  close: 'M7 7l10 10M17 7 7 17',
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
const data = { events: [], classes: [], notes: [], links: [], people: [], replies: [], habits: [], logs: [], projects: [], files: [], ideas: [], companies: [], cats: [], prefs: [], songs: [] };
let pending = []; // اللي جا من محادثة كلاود وينتظر موافقتك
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
// المناسبات الإسلامية ومباريات النصر: مو من بياناتك، وتقدر تخفيها من التخصيص
let feed = {}, fixedAt = '', islam = [], games = [];
const shows = k => (data.prefs.find(p => p.id === 'site')?.[k] ?? !(DEMO && k === 'match')) !== false;
function fixed() {
  if (fixedAt !== today()) { fixedAt = today(); islam = islamic(plus(fixedAt, -400), 1200, feed.moon); games = matches(feed.matches); }
  return [...(shows('islam') ? islam : []), ...(shows('match') ? games : [])];
}
async function loadFeed() {
  try { const r = await fetch('nassr.json', { cache: 'no-cache' }); if (r.ok) { feed = await r.json(); fixedAt = ''; render(); tellLater(); } } catch { /* المناسبات تنحسب بدونه، والمباريات تطلع مع أول اتصال */ }
}
const eventsOn = s => [...data.events, ...fixed()].filter(e => occurs(e, s)).sort(byTime);
const classesOn = n => data.classes.filter(c => +c.day === n).sort(byTime);
const coming = () => data.events.map(e => ({ e, s: nextOf(e) })).filter(x => x.s).sort((a, b) => a.s.localeCompare(b.s) || byTime(a.e, b.e));
const byDue = (a, b) => String(a.due || '').localeCompare(String(b.due || ''));
const waiting = () => data.replies.filter(r => !r.done && !r.wait).sort(byDue); // عليّ أرد
const awaiting = () => data.replies.filter(r => !r.done && r.wait).sort(byDue); // أنتظر ردهم
const repliesOn = s => [...waiting(), ...awaiting()].filter(r => s === today() ? r.due <= s : s > today() && r.due === s);
const catOf = o => o.cat ? data.cats.find(c => c.id === o.cat) : null;
const tint = c => 'c-' + (COLORS[c] ? c : 'gray');
const kindOf = e => KIND[e.kind] ? e.kind : 'other';
const tone = e => { if (e.fixed) return FIXED[e.kind][1]; const c = catOf(e); return c ? tint(c.color) : kindOf(e); };
const norm = s => String(s ?? '').toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
const isWith = (p, name, email) => !!(p.email && email && norm(p.email) === norm(email)) || !!(name && norm(p.name) === norm(name));
const namesOf = e => String(e.with || '').split(/[،,]/).map(x => x.trim()).filter(Boolean); // الموعد ممكن يكون مع أكثر من شخص
const between = p => ({
  replies: [...waiting(), ...awaiting()].filter(r => isWith(p, r.from, r.email)),
  events: coming().filter(x => namesOf(x.e).some(n => isWith(p, n)))
});

/* ---------- قطع الواجهة ---------- */
const btn = (col, id, cls, html) => `<button type="button" class="${cls}" data-edit="${col}" data-id="${esc(id)}">${html}</button>`;
const head = t => `<div class="head"><h2>${t}</h2></div>`;
const EMPTY = { appt: 'agenda', exam: 'exams', cls: 'week', note: 'notes', link: 'links', person: 'people', reply: 'replies', wait: 'replies', habit: 'habits', log: 'logs', project: 'projects', song: 'music' };
const empty = (t, k) => `<div class="empty">${icon(EMPTY[k])}<p>${t}</p><button type="button" class="go" data-new="${k}">${k === 'wait' ? 'سجّل رد تنتظره' : 'أضف ' + TYPES[k]}</button></div>`;
const join = a => a.filter(Boolean).join('، ');
// خانة يوم: في التقويم تختاره (day)، وفي شريط "اليوم" توديك له (see)
function dayCell(s, act) {
  const t = today(), items = [...eventsOn(s).map(e => e.until && s !== e.date && s !== e.until ? [tone(e) + ' stretch', '', 1] : [tone(e), s === e.until && s !== e.date ? 'ينتهي: ' + e.title : e.title]), ...projectsOn(s).map(p => ['appt', 'تسليم: ' + p.title]), ...repliesOn(s).map(r => r.wait ? ['other', 'تابع: ' + r.title] : ['reply', 'رد: ' + r.title])].sort((a, b) => (a[2] || 0) - (b[2] || 0));
  const cls = act === 'day' ? `day${s.slice(0, 7) !== ym ? ' out' : ''}${s === t ? ' now' : ''}${s === sel ? ' sel' : ''}` : `day${s === t ? ' now' : ''}`;
  return `<button type="button" class="${cls}" data-${act}="${s}"${act === 'day' ? ` aria-pressed="${s === sel}"` : ''} aria-label="${dlong(s)}${items.length ? '، ' + items.length + (items.length > 2 ? ' بنود' : ' بند') : ''}">${act === 'see' ? `<em>${DAYS[D(s).getDay()].replace('ال', '')}</em>` : ''}<b>${+s.slice(8)}</b>${items.slice(0, 3).map(([k, x]) => `<span class="pill ${k}">${esc(x)}</span>`).join('')}${items.length > 3 ? `<small>+${items.length - 3}</small>` : ''}</button>`;
}
const weekStrip = () => `<div class="grid strip" role="group" aria-label="7 أيام الجاية">${[0, 1, 2, 3, 4, 5, 6].map(i => dayCell(plus(today(), i), 'see')).join('')}</div>`;
const auto = x => x.mail && x.src !== 'chat' ? ' <span class="tag auto">من الإيميل</span>' : '';
const rich = s => esc(s).replace(/https:\/\/(?:(?!&#(?:34|39|60|62);)[^\s])+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);

const dshort = s => D(s).getDate() + ' ' + MON[D(s).getMonth()];
const range = e => e.until ? `من ${dshort(e.date)} إلى ${dshort(e.until)} ${e.until.slice(0, 4)}` : '';
const projOf = o => o.project ? data.projects.find(p => p.id === o.project) : null;
const inProject = (col, id) => data[col].filter(o => o.project === id);
const projTag = o => { const p = projOf(o); return p && sub() !== p.id ? `<span class="tag auto">${esc(p.title)}</span> ` : ''; };
const catTag = o => { const c = catOf(o); return c ? `<span class="tag ${tint(c.color)}">${esc(c.name)}</span> ` : ''; };
const kindTag = e => e.fixed ? `<span class="tag ${FIXED[e.kind][1]}">${FIXED[e.kind][0]}</span>` : catTag(e) + (catOf(e) && e.kind !== 'exam' ? '' : `<span class="tag ${kindOf(e)}">${KIND[kindOf(e)]}</span>`);
// الموعد يفتح صفحته، والاختبار والمناسبة يفتحون للتعديل
const eventBtn = (e, cls, html) => e.fixed ? `<button type="button" class="${cls}" data-see="${e.date}">${html}</button>` : kindOf(e) === 'appt' ? `<a class="${cls}" href="#meet/${esc(encodeURIComponent(e.id))}">${html}</a>` : btn('events', e.id, cls, html);
const eventRow = (e, left) => '<li>' + eventBtn(e, 'row', `<small>${esc(left ?? (e.until && !e.time ? 'فترة' : e.kind === 'match' && !e.time ? 'ما تحدد الوقت' : span(e.time, e.end)))}</small><span><strong>${esc(e.title)}</strong>${kindTag(e)} ${projTag(e)}${auto(e)} <small>${esc(join([range(e), left != null && e.time ? span(e.time, e.end) : '', e.with ? 'مع ' + e.with : '', e.cup, e.hijri, e.moon ? 'حسب إعلان الرؤية' : '', e.place, e.repeat && e.repeat !== 'none' ? REP[e.repeat] : '']))}</small>${e.note ? `<small style="display:block">${esc(e.note)}</small>` : ''}</span>`) + '</li>';
const classRow = c => '<li>' + btn('classes', c.id, 'row', `<small>${esc(span(c.start, c.end))}</small><span><strong>${esc(c.title)}</strong><small>${esc(join(['من الجدول', c.place]))}</small></span>`) + '</li>';
// إيميل الشخص من الرسالة نفسها، أو من خانة الأشخاص إذا أضفت الرد بيدك
const emailOf = r => r.email || (r.from && data.people.find(p => p.email && norm(p.name) === norm(r.from))?.email) || '';
const mailDay = r => r.received && r.src !== 'chat' ? iso(new Date(r.received)) : '';
const mailTime = r => { const n = new Date(r.received); return t12(pad(n.getHours()) + ':' + pad(n.getMinutes())); };
const replyRow = (r, left) => '<li>' + btn('replies', r.id, 'row', `<small>${esc(left ?? (r.wait ? 'تابع' : 'رد'))}</small><span><strong>${esc(r.title)}</strong><span class="tag ${r.wait ? 'auto' : 'reply'}">${r.wait ? (r.done ? 'ردوا' : 'تنتظر ردهم') : r.done ? 'رديت' : 'ينتظر ردك'}</span> <small>${esc(join([r.from, left == null && mailDay(r) && (r.wait ? 'أرسلت ' : 'وصلك ') + dlong(mailDay(r))]))}</small></span>`) + '</li>';
const ripeRow = r => `<li><button type="button" class="row" data-nudge="${esc(r.id)}"><small>تابع</small><span><strong>${esc(r.title)}</strong><span class="tag auto">ما جاك رد</span> <small>${esc(join([r.from, 'رسالة المتابعة جاهزة']))}</small></span></button></li>`;
const noteCard = n => `<article class="card"><div class="cardtop"><div><h3>${esc(n.title || 'ملاحظة')}</h3>${catTag(n)}${projTag(n)}${n.pinned ? '<small>مثبتة</small>' : ''}</div>${btn('notes', n.id, 'edit', 'تعديل')}</div><p>${rich(n.body)}</p></article>`;
const linkCard = l => {
  const text = `${esc(l.title)}<small>${esc(String(l.url || '').replace(/^https:\/\/(www\.)?/i, '').slice(0, 48))}</small>`;
  return `<div class="link">${/^https:\/\//i.test(l.url || '') ? `<a href="${esc(l.url)}" target="_blank" rel="noopener">${text}</a>` : `<div>${text}</div>`}${btn('links', l.id, 'edit', 'تعديل')}</div>`;
};
const dueText = r => { const n = diff(today(), r.due); return r.wait && n <= 0 ? '<span class="late">صار وقت تتابعهم</span>' : n < 0 ? `<span class="late">متأخر ${days(-n)}</span>` : away(n); };
const ripe = r => r.wait && !r.done && !!r.due && r.due <= today(); // جا وقت المتابعة
const times = n => n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n + (n <= 10 ? ' مرات' : ' مرة');
const replyCard = r => {
  const mail = emailOf(r), rows = [];
  if (mail) rows.push(['الإيميل', `<span dir="ltr">${esc(mail)}</span><button type="button" class="edit" data-copy="${esc(mail)}">انسخ</button>`]);
  if (mailDay(r)) rows.push([r.wait ? 'أرسلته' : 'وصلك', `${dlong(mailDay(r))}، ${mailTime(r)}`]);
  if (r.subject) rows.push(['عنوانه', `<bdi>${esc(r.subject)}</bdi>`]);
  if (r.due) rows.push([r.wait ? 'المتابعة' : 'التذكير', dueText(r)]);
  if (r.nudged?.length) rows.push(['تابعتهم', `${times(r.nudged.length)}، آخرها ${away(diff(today(), r.nudged.at(-1)))}`]);
  return `<article class="card reply-card"><div class="cardtop"><div><h3>${esc(r.title)}</h3><small>${esc(r.from || '')}</small></div>${btn('replies', r.id, 'edit', 'تعديل')}</div>${r.note ? `<p>${rich(r.note)}</p>` : ''}${rows.length ? `<dl class="contact">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
<div class="acts">${ripe(r) ? `<button type="button" class="yes" data-nudge="${esc(r.id)}">رسالة المتابعة</button>` : ''}<button type="button" class="${ripe(r) ? 'sq' : 'yes'}" data-done="${esc(r.id)}">${r.wait ? 'ردوا علي' : 'رديت'}</button>${r.wait && !ripe(r) ? `<button type="button" class="sq" data-nudge="${esc(r.id)}">تابعهم الحين</button>` : ''}${/^https:\/\/mail\.google\.com\//.test(r.url || '') ? `<a class="sq" href="${esc(r.url)}" target="_blank" rel="noopener">افتح الإيميل</a>` : ''}<button type="button" class="sq" data-later="${esc(r.id)}">ذكرني بكرة</button></div></article>`;
};
const openReply = r => btn('replies', r.id, '', `<span class="tag ${r.wait ? 'auto' : 'reply'}">${r.wait ? 'تنتظره' : 'رد'}</span><span>${esc(r.title)}</span>`);
// skip: الموعد اللي فاتح صفحته، ما نكرره في بطاقة الشخص
const personCard = (p, skip) => {
  const b = between(p), rows = [];
  if (p.email) rows.push(['الإيميل', `<a href="mailto:${esc(encodeURIComponent(p.email).replace(/%40/g, '@'))}" dir="ltr">${esc(p.email)}</a>`]);
  if (p.phone) rows.push(['رقمه', `<a href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}" dir="ltr">${esc(p.phone)}</a>`]);
  if (p.social) rows.push(['حسابه', /^https:\/\//i.test(p.social) ? `<a href="${esc(p.social)}" target="_blank" rel="noopener" dir="ltr">${esc(p.social.replace(/^https:\/\/(www\.)?/i, ''))}</a>` : `<span dir="ltr">${esc(p.social)}</span>`]);
  const open = [...b.replies.map(openReply), ...b.events.filter(x => x.e.id !== skip).map(({ e, s }) => eventBtn(e, '', `<span class="tag ${tone(e)}">${away(diff(today(), s))}</span><span>${esc(e.title)}</span>`))];
  return `<article class="card"><div class="cardtop"><span class="face" aria-hidden="true">${esc([...String(p.name || '؟').trim()][0])}</span><div><h3>${esc(p.name)}</h3><small>${esc(p.role || '')}</small></div>${btn('people', p.id, 'edit', 'تعديل')}</div>${rows.length ? `<dl class="contact">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}${p.note ? `<p>${rich(p.note)}</p>` : ''}${open.length ? `<div class="between">${open.join('')}</div>` : ''}</article>`;
};

/* الأغاني: ملفات الجهاز ثم الروابط، بترتيب الإضافة */
const songs = () => [...M.tunes, ...[...data.songs].sort((a, b) => String(a.created || '').localeCompare(String(b.created || '')))];
const plays = t => t.local || M.source(t.url).kind === 'audio'; // تشتغل من الموقع نفسه، مو بمشغل تطبيق ثاني
const artOf = t => /^(https:\/\/|data:image\/)/.test(t?.art || '') ? `<img src="${esc(t.art)}" alt="" loading="lazy">` : icon('music');
const songRow = t => {
  const s = t.local ? null : M.source(t.url), st = M.state(), on = st.now?.id === t.id;
  const body = `<span class="art">${artOf(t)}</span><span><strong><bdi>${esc(t.title)}</bdi></strong><small>${esc(join([t.artist, s?.name]))}</small></span>`;
  return `<li${on ? ' class="on"' : ''}>${s?.kind === 'out' && web(t.url) ? `<a href="${esc(t.url)}" target="_blank" rel="noopener">${body}</a>` : `<button type="button" data-song="${esc(t.id)}"${on ? ' aria-current="true"' : ''}>${body}</button>`}${btn(t.local ? 'tunes' : 'songs', t.id, 'edit', 'تعديل')}</li>`;
};

/* المشاريع والملفات */
const web = u => /^https:\/\//i.test(u || '');
const stepsOf = p => Array.isArray(p.steps) ? p.steps : [];
const active = () => data.projects.filter(p => (p.state || 'active') === 'active').sort((a, b) => (a.due || '9').localeCompare(b.due || '9') || String(a.title).localeCompare(String(b.title), 'ar'));
const projectsOn = s => active().filter(p => p.due === s);
const dueNote = p => { if (!p.due) return ''; const n = diff(today(), p.due); return p.state === 'done' ? 'التسليم ' + dshort(p.due) : n < 0 ? `<span class="late">فات تسليمه ${away(n)}</span>` : 'التسليم ' + away(n); };
const bar = p => { const all = stepsOf(p), n = all.filter(x => x.done).length; return all.length ? `<div class="prog" role="img" aria-label="خلص ${n} من ${all.length}"><i style="width:${n / all.length * 100}%"></i></div><small>${n} من ${all.length} خطوات</small>` : '<small>بدون خطوات للحين</small>'; };
const projectCard = p => `<a class="card proj" href="#projects/${esc(encodeURIComponent(p.id))}"><h3>${esc(p.title)}</h3><small>${[catTag(p), p.state && p.state !== 'active' ? STATE[p.state] : '', dueNote(p), filesText(inProject('files', p.id).length)].filter(Boolean).join('، ')}</small>${bar(p)}</a>`;
const filesText = n => !n ? '' : n === 1 ? 'ملف واحد' : n === 2 ? 'ملفين' : n <= 10 ? n + ' ملفات' : n + ' ملف';
const projectRow = p => { const step = stepsOf(p).find(x => !x.done); return `<li><a class="row" href="#projects/${esc(encodeURIComponent(p.id))}"><small>${p.due ? dueNote(p).replace('التسليم ', '') : 'مشروع'}</small><span><strong>${esc(p.title)}</strong><small>${step ? 'الخطوة الجاية: ' + esc(step.t) : stepsOf(p).length ? 'خلصت كل خطواته' : 'ما فيه خطوات'}</small></span></a></li>`; };
const extOf = f => {
  const m = String(f.name || '').match(/\.([a-z0-9]{2,5})$/i), u = String(f.url || '');
  return m ? m[1].toUpperCase() : /\/spreadsheets\//.test(u) ? 'Sheet' : /\/presentation\//.test(u) ? 'Slides' : /docs\.google\.com\/document\//.test(u) ? 'Doc' : /claude\.(ai|site)/.test(u) ? 'Claude' : 'رابط';
};
const when = t => { const d = new Date(t); return isNaN(d) ? '' : away(diff(today(), iso(d))); };
const fileCard = f => {
  const old = (f.versions || []).filter(x => web(x.url));
  return `<article class="card file"><div class="cardtop"><span class="ext" dir="ltr">${esc(extOf(f))}</span><div><h3><bdi>${esc(f.name)}</bdi></h3><small>${esc(join([f.updated && 'آخر تحديث ' + when(f.updated), f.src === 'chat' ? 'من كلاود' : '']))}</small></div>${btn('files', f.id, 'edit', 'تعديل')}</div>${f.note ? `<p>${rich(f.note)}</p>` : ''}
<div class="acts">${web(f.url) ? `<a class="yes" href="${esc(f.url)}" target="_blank" rel="noopener">افتح آخر نسخة</a>` : ''}<button type="button" class="tag ${f.state === 'done' ? 'c-green' : 'c-amber'} flip" data-flip="${esc(f.id)}" aria-label="الحالة: ${FSTATE[f.state] || FSTATE.draft}. اضغط للتغيير">${FSTATE[f.state] || FSTATE.draft}</button></div>${old.length ? `<details><summary>النسخ السابقة (${old.length})</summary>${old.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">نسخة ${x.at && !isNaN(new Date(x.at)) ? dlong(iso(new Date(x.at))) : 'أقدم'}</a>`).join('')}</details>` : ''}</article>`;
};
const files = l => `<div class="cards">${[...l].sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || ''))).map(fileCard).join('')}</div>`;
const answers = i => HATS.filter(([k]) => i.think?.[k]);
const money = n => n === '' || n == null ? '' : Number(n).toLocaleString('en-US');
const ltr = x => `<bdi dir="ltr">${x}</bdi>`; // عشان علامة الناقص تطلع قبل الرقم
const companyCard = c => {
  const rows = ratios(c), raw = [['الإيرادات', 'rev'], ['صافي الربح', 'net'], ['الأصول المتداولة', 'ca'], ['الالتزامات المتداولة', 'cl'], ['حقوق الملكية', 'eq'], ['إجمالي الدين', 'debt']];
  const table = (first, body, last) => `<table class="ratios"><thead><tr><th>${first}</th><th>${esc(c.y0)}</th><th>${esc(c.y1)}</th>${last ? `<th>${last}</th>` : ''}</tr></thead><tbody>${body}</tbody></table>`;
  return `<article class="card"><div class="cardtop"><div><h3>${esc(c.name)}</h3></div>${btn('companies', c.id, 'edit', 'تعديل')}</div>${rows.length ? table('النسبة', rows.map(x => `<tr><th>${x.name}</th><td>${ltr(x.a)}</td><td>${ltr(x.b)}</td><td class="${x.good === true ? 'good' : x.good === false ? 'late' : ''}">${x.say}</td></tr>`).join(''), 'وش يعني') : '<p class="calm">اكتب أرقام القوائم من "تعديل"، والنسب تنحسب لحالها.</p>'}${c.note ? `<p>${rich(c.note)}</p>` : ''}<details><summary>الأرقام وطريقة الحساب</summary>${table('الرقم', raw.map(([t, k]) => `<tr><th>${t}</th><td>${ltr(money(c[k + '0']))}</td><td>${ltr(money(c[k + '1']))}</td></tr>`).join(''))}${rows.map(x => `<small class="how">${x.name} = ${x.how}</small>`).join('')}</details></article>`;
};
const ideaCard = i => `<article class="card"><div class="cardtop"><div>${VERDICT[i.verdict] ? `<span class="tag ${VERDICT[i.verdict][1]}">${VERDICT[i.verdict][0]}</span> ` : ''}<small>${esc(when(i.created || i.received))}</small></div>${btn('ideas', i.id, 'edit', 'تعديل')}</div><p>${rich(i.body)}</p>${answers(i).length ? `<details class="thought"><summary>إجاباتك (${answers(i).length} من ${HATS.length})</summary><dl>${answers(i).map(([k, t]) => `<dt>${t}</dt><dd>${rich(i.think[k])}</dd>`).join('')}</dl></details>` : ''}<div class="acts turn"><button type="button" class="yes" data-think="${esc(i.id)}">${answers(i).length ? 'كمّل التفكير فيها' : 'فكّر فيها قبل تبدأ'}</button></div><div class="acts turn"><small>حوّلها إلى</small>${[['project', 'مشروع'], ['appt', 'موعد'], ['note', 'ملاحظة']].map(([k, t]) => `<button type="button" class="sq" data-turn="${k}" data-id="${esc(i.id)}">${t}</button>`).join('')}</div></article>`;
// نص المشروع كامل عشان تلصقه في محادثة كلاود ويكمل من وين وقفت
const projectText = p => [`مشروع: ${p.title}`, p.about && 'المطلوب: ' + p.about, p.due && 'التسليم: ' + p.due, p.people && 'معي فيه: ' + p.people, stepsOf(p).length && 'الخطوات:\n' + stepsOf(p).map(x => (x.done ? '[تم] ' : '[باقي] ') + x.t).join('\n'), inProject('files', p.id).length && 'الملفات:\n' + inProject('files', p.id).map(f => `${f.name} (${FSTATE[f.state] || FSTATE.draft})${f.note ? '، ' + f.note : ''}\n${f.url}`).join('\n')].filter(Boolean).join('\n');

/* اللي ينتظر موافقتك من محادثة كلاود */
const PART = { events: 'المواعيد', replies: 'الردود', people: 'الأشخاص', projects: 'المشاريع', files: 'الملفات', ideas: 'الأفكار', notes: 'الملاحظات', links: 'الروابط', habits: 'العادات' };
const nameOf = v => v.title || v.name || v.body || '';
const typeOf = (col, v) => col === 'events' ? kindOf(v) : col === 'replies' ? (v.wait ? 'wait' : 'reply') : TYPE_OF[col];
const pendCard = x => {
  const v = x.next, p = v.project && data.projects.find(o => o.id === v.project), rows = [
    ['القسم', v.kind === 'exam' ? 'الاختبارات' : PART[x.type]], ['اليوم', v.date && (v.until ? range(v) : dlong(v.date))], ['الوقت', v.time && span(v.time, v.end)], ['المكان', v.place && esc(v.place)], ['مع', v.with && esc(v.with)],
    ['مين', v.from && esc(v.from)], ['التسليم', x.type === 'projects' && v.due && dlong(v.due)], ['التذكير', x.type === 'replies' && v.due && dlong(v.due)], ['المشروع', p && esc(p.title)], ['الخطوات', v.steps?.length && esc(v.steps.map(s => s.t).join('، '))], ['النقاط', v.points?.length && esc(v.points.map(s => s.t).join('، '))], ['الرابط', web(v.url) && `<a href="${esc(v.url)}" target="_blank" rel="noopener">افتحه</a>`], ['تفاصيل', (v.note || v.about || v.role || v.title && v.body) && esc(v.note || v.about || v.role || v.body)]
  ].filter(r => r[1]);
  return `<article class="card pend"><h3>${esc(String(nameOf(v)).slice(0, 140))}</h3>${x.old ? '<small>تحديث لشي موجود عندك</small>' : ''}<dl class="contact">${rows.map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl><div class="acts"><button type="button" class="yes" data-ok="${esc(x.box)}">أضفه</button><button type="button" class="sq" data-fix="${esc(x.box)}">عدّل أول</button><button type="button" class="edit" data-no="${esc(x.box)}">لا تضيفه</button></div></article>`;
};
const pendBox = () => pending.length ? `<section class="box wait"><div class="head"><h2>ينتظر موافقتك (${pending.length})</h2>${pending.length > 1 ? '<button type="button" class="sq" id="okall">أضف الكل</button>' : ''}</div><p class="calm">هذي جت من محادثتك مع كلاود، وما تدخل جدولك إلا إذا وافقت.</p><div class="cards">${pending.map(pendCard).join('')}</div></section>` : '';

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
let showFormal = false; // وش يعرض السجل: كلامك أو الصياغة. كلامك ما يتغير أبدًا
const stale = l => !!l.formal && l.formal.of !== [l.did, l.learned || ''].join('\n');
const logCard = l => `<article class="card"><div class="cardtop"><div><h3>${dlong(l.date)}</h3><small>${esc(join([l.dept, +l.hours ? hours(+l.hours) : '']))}</small></div>${btn('logs', l.id, 'edit', 'تعديل')}</div>${showFormal && l.formal ? `<p>${rich(l.formal.did)}</p>${l.formal.learned ? `<p><strong>تعلمت:</strong> ${rich(l.formal.learned)}</p>` : ''}${stale(l) ? '<small class="late">غيّرت كلامك بعد هذي الصياغة</small>' : ''}` : `<p>${rich(l.did)}</p>${l.learned ? `<p><strong>تعلمت:</strong> ${rich(l.learned)}</p>` : ''}${showFormal ? '<small>ما له صياغة رسمية للحين، وهذا كلامك</small>' : ''}`}</article>`;
const hours = n => n === 1 ? 'ساعة' : n === 2 ? 'ساعتين' : n % 1 || n > 10 ? n + ' ساعة' : n + ' ساعات';
const logText = () => [...data.logs].sort((a, b) => String(a.date).localeCompare(String(b.date))).map(l => [join([dlong(l.date), l.dept, +l.hours ? hours(+l.hours) : '']), l.did, l.learned ? 'تعلمت: ' + l.learned : ''].filter(Boolean).join('\n')).join('\n\n');

const past = (label, items, row) => items.length ? `<details><summary>${label} (${items.length})</summary><ul class="list">${items.map(row).join('')}</ul></details>` : '';

/* وضع الاختبارات: يشتغل لحاله إذا أقرب اختبار بعد 14 يوم أو أقل، ويطفى بعد آخر اختبار */
const nextExams = () => data.events.filter(e => e.kind === 'exam' && nextOf(e)).sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b));
const examMode = () => { const n = nextExams()[0]; return !!n && diff(today(), n.date) <= 14; };
function examBox() {
  if (!examMode()) return '';
  // نفس موسم الاختبارات: اللي بينها وبين اللي قبلها 14 يوم أو أقل
  const all = data.events.filter(e => e.kind === 'exam' && e.date).sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b)), first = nextExams()[0];
  let i = all.indexOf(first), a = i, z = i;
  while (a > 0 && diff(all[a - 1].date, all[a].date) <= 14) a--;
  while (z < all.length - 1 && diff(all[z].date, all[z + 1].date) <= 14) z++;
  const season = all.slice(a, z + 1), left = season.filter(nextOf), over = season.length - left.length;
  return `<section class="box season"><div class="head"><h2>موسم الاختبارات</h2><small>${over ? `خلصت ${over} من ${season.length}` : `باقي لك ${left.length === 1 ? 'اختبار واحد' : left.length === 2 ? 'اختبارين' : left.length + (left.length <= 10 ? ' اختبارات' : ' اختبار')}`}</small></div>${over ? `<div class="prog" role="img" aria-label="خلصت ${over} من ${season.length}"><i style="width:${over / season.length * 100}%"></i></div>` : ''}
${listOf(left.slice(0, 3))}${left.length > 3 ? `<details><summary>باقي الاختبارات (${left.length - 3})</summary>${listOf(left.slice(3))}</details>` : ''}</section>`;
}
const listOf = l => `<ol class="count-list">${l.map(e => { const n = diff(today(), e.date); return `<li>${btn('events', e.id, '', `<b${n < 2 ? ' class="soon"' : ''}>${n < 2 ? away(n) : `${n}<small>${n <= 10 ? 'أيام' : 'يوم'}</small>`}</b><span><strong>${esc(e.title)}</strong><small>${DAYS[D(e.date).getDay()]} ${dshort(e.date)}</small><small>${esc(join([span(e.time, e.end), e.place]))}</small></span>`)}</li>`; }).join('')}</ol>`;
const quickBar = () => `<form class="inline" data-form="quick"><label for="quick">أضف بجملة</label><input id="quick" type="text" autocomplete="off" enterkeyhint="go" placeholder="اكتب الموعد ويومه ووقته"><button class="go">أضف</button></form>`;

function hero() {
  const d = new Date(), next = coming()[0], w = waiting(), exam = coming().find(x => x.e.kind === 'exam');
  let hijri = '';
  try { hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch {}
  const text = next
    ? `<h1>أقرب شي عندك ${away(diff(today(), next.s))}</h1><p class="next">${esc(next.e.title)}</p><p>${esc(join([dlong(next.s), span(next.e.time, next.e.end), next.e.place]))}</p>`
    : `<h1>${esc(hijri)}</h1><p class="next">${got.events ? 'ما عندك مواعيد جاية' : 'أهلًا'}</p>`;
  const chips = [
    w.length ? `<a href="#replies">${w.length === 1 ? 'رد واحد ينتظرك' : w.length === 2 ? 'ردين ينتظرونك' : w.length + ' ردود تنتظرك'}</a>` : '',
    next && kindOf(next.e) === 'appt' ? `<a href="#meet/${esc(encodeURIComponent(next.e.id))}">تجهّز له</a>` : '',
    exam && exam !== next && !examMode() ? `<a href="#exams">${/^اختبار/.test(exam.e.title) ? '' : 'اختبار '}${esc(exam.e.title)} ${away(diff(today(), exam.s))}</a>` : ''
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
    const projects = active().slice(0, 4), wd = new Date().getDay();
    // يومك أول، وبعده الاختبارات، وبعدها الباقي
    return hero() + weekStrip() + quickBar() + pendBox() + `<div class="cols now"><div>${box('جدول اليوم', list ? `<ul class="list">${list}</ul>` : '<p class="calm">يومك فاضي.</p>')}</div><div>${due.length ? box('ردود ومتابعات', `<ul class="list">${due.map(r => ripe(r) ? ripeRow(r) : replyRow(r)).join('')}</ul>`) : ''}</div></div>` + examBox()
      + `<div class="cols"><div>${next ? box('بكرة', `<ul class="list">${next}</ul>`) : ''}${pinned.length ? box('ملاحظات مثبتة', `<div class="cards">${pinned.map(noteCard).join('')}</div>`) : ''}`
      + (projects.length ? box('مشاريعي', `<ul class="list">${projects.map(projectRow).join('')}</ul>`) : '')
      + '</div><div>'
      + (wd >= 4 ? box('مراجعة الأسبوع', '<p class="calm">شوف وش خلصت ووش جايك.</p><a class="sq" href="#review">افتح المراجعة</a>') : '')
      + box('عاداتي', data.habits.length ? `<ul class="habits">${data.habits.map(habitRow).join('')}</ul>` : '<p class="calm">اختر عادة تتابعها كل يوم.</p><button type="button" class="sq" data-new="habit">أضف عادة</button>')
      + (training || logged || data.logs.length ? box('سجل التدريب', logged ? '<p class="calm">سجلت يومك.</p>' : `<p class="calm">ما سجلت يومك للحين.</p><button type="button" class="sq" data-new="log" data-on="${t}">سجّل اليوم</button>`) : '')
      + '</div></div>';
  },
  projects(id) {
    const p = id && data.projects.find(x => x.id === id);
    if (p) return project(p);
    if (id && got.projects) return head('المشاريع') + '<div class="empty"><p>هذا المشروع محذوف.</p><a href="#projects">ارجع لمشاريعك</a></div>';
    const now = active(), rest = data.projects.filter(x => !now.includes(x)), loose = data.files.filter(f => !projOf(f)), firms = data.companies.filter(c => !projOf(c));
    return head('المشاريع') + (now.length ? `<div class="cards">${now.map(projectCard).join('')}</div>` : empty('اجمع كل شي يخص المشروع في مكان واحد: خطواته وملفاته ومواعيده.', 'project'))
      + (rest.length ? `<details><summary>خلصت أو موقفة (${rest.length})</summary><div class="cards">${rest.map(projectCard).join('')}</div></details>` : '')
      + `<div class="head sec"><h2>ملفات بدون مشروع</h2><button type="button" class="sq" data-new="file">أضف ملف</button></div>` + (loose.length ? files(loose) : '<p class="calm">أي ملف ما ربطته بمشروع يطلع هنا.</p>') + (firms.length ? `<div class="head sec"><h2>شركات بدون مشروع</h2></div><div class="cards firms">${firms.map(companyCard).join('')}</div>` : '');
  },
  ideas() {
    const l = [...data.ideas].sort((a, b) => (a.verdict === 'no') - (b.verdict === 'no') || String(b.created || b.received || '').localeCompare(String(a.created || a.received || '')));
    return head('صندوق الأفكار') + `<form class="inline" data-form="idea"><label for="newidea">فكرة جديدة</label><input id="newidea" type="text" autocomplete="off" enterkeyhint="done" placeholder="اكتبها مثل ما جت في بالك"><button class="go">احفظ</button></form>` + (l.length ? `<div class="cards">${l.map(ideaCard).join('')}</div>` : '<p class="calm">اكتب الفكرة بسرعة، وبعدين حوّلها لمشروع أو موعد أو ملاحظة.</p>');
  },
  review() {
    const t = today(), a = plus(weekStart(t), 7 * back), z = plus(a, 6), end = z < t ? z : t, inside = d => !!d && d >= a && d <= z;
    const li = (left, title, sub) => `<li><div class="row"><small>${left}</small><span><strong>${esc(title)}</strong>${sub ? `<small>${esc(sub)}</small>` : ''}</span></div></li>`;
    const ul = l => `<ul class="list">${l.map(x => x[1]).join('')}</ul>`;
    const list = l => { l.sort((x, y) => x[0].localeCompare(y[0])); return l.length < 6 ? ul(l) : ul(l.slice(0, 4)) + `<details class="kit"><summary>الباقي (${l.length - 4})</summary>${ul(l.slice(4))}</details>`; };
    const box = (title, l, none, at) => `<section class="box" id="r-${at}"><h2>${title}</h2>${l.length ? list(l) : `<p class="calm">${none}</p>`}</section>`;
    const stat = (n, label, at, cls = '') => `<button type="button" class="${cls}" data-to="r-${at}"><b>${n}</b><small>${label}</small></button>`;
    const wd = s => DAYS[D(s).getDay()];
    const did = [];
    for (let s = a; s <= end; s = plus(s, 1)) eventsOn(s).filter(e => !e.fixed && !e.until && over(e, s)).forEach(e => did.push([s, li(wd(s), e.title, KIND[kindOf(e)])]));
    data.replies.filter(x => x.done && inside(x.doneAt)).forEach(x => did.push([x.doneAt, li(wd(x.doneAt), x.title, x.wait ? 'وصلك ردهم' : 'رديت' + (x.from ? ' على ' + x.from : ''))]));
    data.projects.forEach(p => stepsOf(p).filter(x => x.done && inside(x.doneAt)).forEach(x => did.push([x.doneAt, li(wd(x.doneAt), x.t, 'من ' + p.title)])));
    data.files.forEach(f => { const d = f.updated && iso(new Date(f.updated)); if (inside(d)) did.push([d, li(wd(d), f.name, 'ملف تحدّث')]); });
    const late = [];
    if (!back) {
      waiting().filter(x => x.due && x.due < t).forEach(x => late.push([x.due, li(dshort(x.due), x.title, x.from ? 'رد على ' + x.from : 'رد')]));
      awaiting().filter(x => x.due && x.due < t).forEach(x => late.push([x.due, li(dshort(x.due), x.title, 'تابع ' + (x.from || 'معهم'))]));
      active().filter(p => p.due && p.due < t).forEach(p => late.push([p.due, li(dshort(p.due), p.title, 'فات موعد تسليمه')]));
    }
    // أيام التدريب من الأحد إلى الخميس اللي ما انكتب لها سجل
    for (let s = a; s <= end; s = plus(s, 1)) if (s < t && D(s).getDay() < 5 && data.events.some(e => e.until && /تدريب/.test(e.title) && s >= e.date && s <= e.until) && !data.logs.some(l => l.date === s)) late.push([s, li(dshort(s), 'سجل التدريب ناقص', wd(s))]);
    const next = [];
    if (!back) for (let i = 1; i <= 7; i++) {
      const s = plus(t, i);
      eventsOn(s).filter(e => !e.until || s === e.date || s === e.until).forEach(e => next.push([s + (e.time || ''), li(i === 1 ? 'بكرة' : dshort(s), e.title, join([wd(s), span(e.time, e.end), e.place]))]));
      projectsOn(s).forEach(p => next.push([s, li(i === 1 ? 'بكرة' : dshort(s), p.title, 'تسليم مشروع')]));
      [...waiting(), ...awaiting()].filter(x => x.due === s).forEach(x => next.push([s, li(i === 1 ? 'بكرة' : dshort(s), x.title, x.wait ? 'متابعة' : 'رد')]));
    }
    const logs = data.logs.filter(l => inside(l.date)), h = logs.reduce((n, l) => n + (+l.hours || 0), 0);
    const habits = data.habits.map(x => { const n = inWeek(x, a), g = +x.goal || 7; return `<li><div class="row"><small>${n} من ${g}</small><span><strong>${esc(x.title)}</strong><div class="prog" role="img" aria-label="${n} من ${g}"><i style="width:${Math.min(1, n / g) * 100}%"></i></div></span></div></li>`; }).join('');
    return `<div class="head"><h2>${back === 0 ? 'هالأسبوع' : back === -1 ? 'الأسبوع الماضي' : 'أسبوع ' + dshort(a)}</h2><button type="button" class="sq" data-back="-1">اللي قبله</button>${back ? '<button type="button" class="sq" data-back="1">اللي بعده</button>' : ''}</div><p class="hint">من ${dlong(a)} إلى ${dlong(z)}</p><div class="stats wide">${stat(did.length, 'خلصت', 'did')}${late.length || !back ? stat(late.length, late.length ? 'تأخر' : 'ما تأخر شي', 'late', late.length ? 'bad' : '') : ''}${back ? '' : stat(next.length, 'جايك', 'next')}</div><div class="cols"><div>${box('وش خلصت', did, 'ما انسجل شي خلص هالأسبوع.', 'did')}${back ? '' : box('وش جايك خلال 7 أيام', next, 'ما عندك شي الأسبوع الجاي.', 'next')}</div><div>${late.length || !back ? box('وش تأخر', late, 'ما عندك شي متأخر.', 'late') : ''}${habits ? `<section class="box"><h2>عاداتك</h2><ul class="list">${habits}</ul></section>` : ''}${logs.length ? `<section class="box"><h2>التدريب</h2><p class="calm">سجلت ${days(new Set(logs.map(l => l.date)).size)}${h ? '، مجموعها ' + hours(h) : ''}.</p></section>` : ''}</div></div>${trends()}`;
  },
  habits() {
    return head('عاداتي') + (data.habits.length ? `<p class="hint">كل عادة تضيفها تظهر لك كل يوم لين تحذفها من "تعديل".</p><div class="cards wide">${data.habits.map(habitCard).join('')}</div>` : empty('أضف العادة مرة وحدة، وتظهر لك كل يوم لين تحذفها.', 'habit'));
  },
  logs() {
    if (!data.logs.length) return head('سجل التدريب') + empty('اكتب كل يوم وش سويت ووش تعلمت، وتلقاه جاهز وقت التقرير.', 'log');
    const list = [...data.logs].sort((a, b) => String(b.date).localeCompare(String(a.date))), total = list.reduce((n, l) => n + (+l.hours || 0), 0), weeks = {};
    list.forEach(l => (weeks[weekStart(l.date)] ??= []).push(l));
    const t = today(), n = new Set(list.map(l => l.date)).size, per = data.events.filter(e => e.until && /تدريب/.test(e.title) && e.until >= t).sort((a, b) => a.date.localeCompare(b.date))[0], len = per && diff(per.date, per.until) + 1, on = per && diff(per.date, t) + 1;
    const [big, sub] = !per ? [] : on < 1 ? [1 - on, (1 - on > 10 ? 'يوم' : 'أيام') + ' ويبدأ'] : [len - on + 1, (len - on + 1 > 10 ? 'يوم' : 'أيام') + ' وينتهي'];
    return `<div class="head"><h2>سجل التدريب</h2>${data.logs.some(l => l.date === t) ? '' : `<button type="button" class="go" data-new="log" data-on="${t}">سجّل اليوم</button>`}</div>
<div class="stats"><div><b>${n}</b><small>${n > 10 ? 'يوم مسجل' : 'أيام مسجلة'}</small></div><div><b>${Math.round(total * 10) / 10}</b><small>ساعة</small></div>${per ? `<div><b>${big}</b><small>${sub}</small></div>` : ''}</div>${per && on > 0 ? `<div class="prog" role="img" aria-label="مضى ${on} من ${len} يوم"><i style="width:${on / len * 100}%"></i></div>` : ''}
<details class="kit"><summary>التقرير والعرض</summary><div class="acts"><button type="button" class="sq" id="report">تقرير للطباعة</button><button type="button" class="sq" id="copylog">انسخ النص</button></div><div class="tools"><section><h3>الصياغة الرسمية</h3><p class="calm">تنحفظ جنب كلامك، وكلامك يبقى مثل ما كتبته.</p><div class="acts"><button type="button" class="sq" id="copyformal">1. انسخ لكلاود</button><button type="button" class="sq" id="pasteformal">2. الصق الصياغة</button></div></section><section><h3>العرض الختامي</h3><p class="calm">كلاود يسوي منه عرض PowerPoint لحاله، بدون ما يغير سجلك.</p><div class="acts"><button type="button" class="sq" id="copydeck">انسخ لكلاود</button></div></section><section><h3>السيرة ولينكدإن</h3><p class="calm">كلاود يطلع من سجلك نقاط للسيرة أو منشور عن تدريبك، بالعربي والإنجليزي.</p><div class="acts"><button type="button" class="sq" id="copycv">انسخ لنقاط السيرة</button><button type="button" class="sq" id="copystory">انسخ للمنشور</button></div></section></div></details>
${list.some(l => l.formal) ? `<div class="kinds switch" role="group" aria-label="وش تعرض"><button type="button" data-words="mine" aria-pressed="${!showFormal}">كلامي</button><button type="button" data-words="formal" aria-pressed="${showFormal}">الصياغة الرسمية</button></div>` : ''}` + Object.entries(weeks).map(([w, l]) => `<h3 class="group">أسبوع ${dshort(w)}</h3><div class="cards wide">${l.map(logCard).join('')}</div>`).join('');
  },
  prefs() {
    const now = accent();
    return head('التخصيص') + alertsBox() + `<section class="box"><h3>لون الموقع</h3><div class="swatches">${ACCENTS.map(c => `<button type="button" class="swatch" data-accent="${c}" aria-pressed="${c === now}"><i class="dot a-${c}"></i>${COLORS[c]}</button>`).join('')}</div></section>
<section class="box"><h3>تصنيفاتي</h3><p class="calm">تختارها لأي موعد أو ملاحظة، ولونها يطلع في التقويم.</p>${data.cats.length ? `<div class="swatches">${data.cats.map(c => btn('cats', c.id, 'swatch', `<i class="dot ${tint(c.color)}"></i>${esc(c.name)}`)).join('')}</div>` : ''}<button type="button" class="sq" data-new="cat">أضف تصنيف</button></section>`
      + `<section class="box"><h3>وش يطلع في تقويمك</h3><p class="calm">تطلع في التقويم وفي يومك، وتذكيراتها مثل باقي مواعيدك.${feed.checked ? ' آخر تحديث لجدول المباريات ' + dshort(feed.checked) + '.' : ''}</p>${[['islam', 'المناسبات الإسلامية'], ['match', 'مباريات النصر']].map(([k, t]) => `<label class="chk"><input type="checkbox" data-show="${k}"${shows(k) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</section>`
      + backupBox()
      + (canInstall() ? `<section class="box"><h3>ثبّته كتطبيق</h3>${installer ? '<p class="calm">يطلع لك مع تطبيقاتك ويفتح بدون شريط المتصفح.</p><button type="button" class="go" id="install">ثبّت</button>' : `<p class="calm">${isApple() ? 'افتح الموقع في Safari، اضغط زر المشاركة، ثم "إضافة إلى الشاشة الرئيسية".' : 'من جوالك: في iPhone افتحه في Safari، اضغط زر المشاركة ثم "إضافة إلى الشاشة الرئيسية". في أندرويد افتحه في Chrome، ومن القائمة اختر "تثبيت التطبيق".'} أول مرة تفتحه من الأيقونة ادخل برمزك وعلّم على "خلني داخل".</p>`}</section>` : '');
  },
  news() {
    const l = data.links.filter(isNews).sort((a, b) => String(b.received || b.created || '').localeCompare(String(a.received || a.created || '')));
    return head('الأخبار') + `<form class="inline" data-form="news"><label for="newsq">ابحث عن خبر</label><input id="newsq" type="text" autocomplete="off" enterkeyhint="search" placeholder="اكتب الموضوع اللي تبي أخباره"><button class="go">ابحث</button></form><p class="calm">كلاود يبحث لك في محادثة، والموقع ما يجيب أخبار لحاله.${mychat ? ` وإذا تبي تحفظ الخبر هنا بضغطة، ابحث من <a href="${esc(config.chat.url)}" target="_blank" rel="noopener">محادثة يومي</a>.` : ''}</p>` + (l.length ? `<div class="cards">${l.map(linkCard).join('')}</div>` : '<div class="empty">' + icon('news') + '<p>ما حفظت أخبار للحين.</p></div>');
  },
  calendar() {
    const [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1), start = plus(iso(first), -first.getDay()), t = today();
    const cells = Math.ceil((first.getDay() + new Date(y, m, 0).getDate()) / 7) * 7;
    let grid = DAYS.map(d => `<div class="dow">${d.replace('ال', '')}</div>`).join('');
    for (let i = 0; i < cells; i++) grid += dayCell(plus(start, i), 'day');
    const list = [...eventsOn(sel).map(e => [e.time || '', eventRow(e)]), ...classesOn(D(sel).getDay()).map(c => [c.start || '', classRow(c)]), ...projectsOn(sel).map(p => ['', projectRow(p)]), ...repliesOn(sel).map(r => ['~', replyRow(r)])].sort((a, b) => a[0].localeCompare(b[0])).map(x => x[1]).join('');
    const month = fixed().filter(e => e.date.slice(0, 7) === ym).sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b));
    return `<div class="cal"><section><div class="head"><h2>${MON[m - 1]} ${y}</h2><button type="button" class="sq" data-mv="-1">السابق</button><button type="button" class="sq" data-mv="0">اليوم</button><button type="button" class="sq" data-mv="1">التالي</button></div><div class="grid" id="grid">${grid}</div>${month.length ? `<h3 class="group">مناسبات ومباريات الشهر</h3><ul class="list">${month.map(e => eventRow(e, DAYS[D(e.date).getDay()] + ' ' + D(e.date).getDate())).join('')}</ul>` : ''}</section><section><h3>${dlong(sel)}</h3><small>${away(diff(t, sel))}</small>${list ? `<ul class="list">${list}</ul>` : '<p style="padding-block:14px">ما عندك شي في هذا اليوم.</p>'}<button type="button" class="sq" style="margin-top:12px" data-new="appt" data-on="${sel}">إضافة في هذا اليوم</button></section></div>`;
  },
  meet(id) {
    const e = data.events.find(x => x.id === id);
    return e ? meet(e) : got.events ? head('الموعد') + '<div class="empty"><p>هذا الموعد محذوف.</p><a href="#agenda">ارجع لمواعيدك</a></div>' : '';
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
  music() {
    const all = songs(), own = all.filter(plays), apps = all.filter(t => !plays(t));
    return head('الأغاني') + `<div class="feed"><button type="button" class="go" id="upload">${icon('upload')}ارفع من جهازك</button><form class="inline" data-form="song"><label for="newsong">رابط أغنية</label><input id="newsong" type="text" inputmode="url" dir="ltr" autocomplete="off" enterkeyhint="go" placeholder="https://"><button class="sq">أضف الرابط</button></form></div>
<p class="calm">الملفات تنحفظ في هذا الجهاز فقط، والروابط تطلع لك في كل أجهزتك.</p>`
      + (own.length ? `<div class="head sec"><h2>أغانيك</h2><button type="button" class="go" id="playall">شغّل الكل</button></div><ul class="songs">${own.map(songRow).join('')}</ul>` : '')
      + (apps.length ? `<div class="head sec"><h2>من التطبيقات</h2></div><ul class="songs">${apps.map(songRow).join('')}</ul>` : '')
      + (all.length ? '' : `<div class="empty">${icon('music')}<p>ما أضفت أغاني للحين. ارفع ملف من جهازك، أو الصق رابط من YouTube أو Spotify أو Apple Music أو SoundCloud.</p></div>`);
  },
  links() {
    const own = data.links.filter(l => !isNews(l));
    if (!own.length) return head('روابط تهمني') + empty('ما حفظت روابط للحين.', 'link');
    const groups = {};
    own.forEach(l => (groups[' ' + (l.group || '')] ??= []).push(l));
    return head('روابط تهمني') + Object.keys(groups).sort().map(k => `<h3 class="group" style="margin-bottom:10px">${esc(k.trim() || 'عام')}</h3><div class="cards">${groups[k].sort((a, b) => String(a.title).localeCompare(String(b.title), 'ar')).map(linkCard).join('')}</div>`).join('');
  }
};

// أعمدة أسبوعية: [تسمية تحت العمود، القيمة، وصف كامل]
const columns = (label, l, tone, top) => { const max = Math.max(top || 0, ...l.map(x => x[1]), 1); return `<div class="chart ${tone}" role="img" aria-label="${esc(label + ': ' + l.map(x => x[2]).join('، '))}">${top ? `<i class="goal" style="bottom:calc(22px + (100% - 44px)*${top / max})"></i>` : ''}${l.map(([t, n, full]) => `<div title="${esc(full)}"><b>${n || ''}</b><i style="height:calc((100% - 44px)*${n / max})"></i><small>${t}</small></div>`).join('')}</div>`; };
function trends() {
  const sum = {}, now = weekStart(today());
  data.logs.forEach(l => { if (l.date && +l.hours) { const w = weekStart(l.date); sum[w] = (sum[w] || 0) + +l.hours; } });
  const first = data.logs.map(l => l.date).filter(Boolean).sort()[0], train = [];
  if (first && Object.keys(sum).length) for (let w = weekStart(first), i = 1, end = Object.keys(sum).sort().at(-1); w <= end; w = plus(w, 7), i++) train.push([i, Math.round((sum[w] || 0) * 10) / 10, `الأسبوع ${i} (${dshort(w)}) ${hours(sum[w] || 0)}`]);
  const habits = data.habits.map(h => {
    const start = [...(h.done || [])].sort()[0], l = [], goal = +h.goal || 7;
    if (!start) return '';
    for (let i = 7; i >= 0; i--) { const w = plus(now, -7 * i); if (w >= weekStart(start)) { const n = inWeek(h, w); l.push([D(w).getDate() + '/' + (D(w).getMonth() + 1), n, `أسبوع ${dshort(w)} ${n} من ${goal}`]); } }
    return `<section class="card"><h3>${esc(h.title)}</h3><small>الخط هو هدفك: ${GOAL[goal]}</small>${columns(h.title, l, tint(h.color), goal)}</section>`;
  }).join('');
  if (!train.length && !habits) return '';
  return `<div class="head sec"><h2>على مدى الأسابيع</h2></div>${train.length ? `<section class="card wide-chart"><h3>ساعات تدريبك كل أسبوع</h3><small>${train.length > 12 ? 'آخر 12 أسبوع، ' : ''}الرقم تحت العمود هو رقم الأسبوع</small>${columns('ساعات التدريب', train.slice(-12), 'mark')}</section>` : ''}${habits ? `<div class="cards charts">${habits}</div>` : ''}`;
}
let back = 0; // أي أسبوع في المراجعة: 0 هالأسبوع، -1 الماضي
function project(p) {
  const all = stepsOf(p), ev = coming().filter(x => x.e.project === p.id), old = inProject('events', p.id).filter(e => !nextOf(e)), notes = inProject('notes', p.id), links = inProject('links', p.id), docs = inProject('files', p.id), firms = inProject('companies', p.id), id = esc(p.id), nx = all.findIndex(x => !x.done);
  const sec = (title, type, body) => `<section class="box"><div class="head"><h2>${title}</h2><button type="button" class="sq" data-new="${type}" data-project="${id}">أضف ${TYPES[type]}</button></div>${body}</section>`;
  return `<a class="lnk up" href="#projects">كل المشاريع</a><div class="head"><h2>${esc(p.title)}</h2>${btn('projects', p.id, 'sq', 'تعديل')}<button type="button" class="sq" data-claude="${id}">انسخ لكلاود</button></div>
<p class="hint">${[catTag(p), p.state && p.state !== 'active' ? STATE[p.state] : '', p.due ? dlong(p.due) + '، ' + dueNote(p) : '', p.people ? 'مع ' + esc(p.people) : ''].filter(Boolean).join('، ')}</p>${p.about ? `<p class="about">${rich(p.about)}</p>` : ''}${finished(p) ? `<section class="up-next"><div><small>خلصت المشروع</small><strong>اكتب عنه في لينكدإن</strong></div><button type="button" class="go" data-post="${id}">${p.post?.text ? 'افتح المنشور' : 'اكتب المنشور'}</button></section>` : nx < 0 || p.state === 'done' ? '' : `<section class="up-next"><div><small>الخطوة الجاية</small><strong>${esc(all[nx].t)}</strong></div><button type="button" class="go" data-step="${nx}" data-pid="${id}">خلصتها</button></section>`}
<div class="cols"><div><section class="box"><h2>الخطوات</h2>${bar(p)}${all.length ? '' : `<div class="plans"><span>ابدأ بقالب</span>${Object.entries(PLANS).map(([k, x]) => `<button type="button" data-fill="${k}" data-pid="${id}">${x[0]}</button>`).join('')}</div>`}<ul class="steps">${all.map((x, i) => `<li><button type="button" class="tick c-green" data-step="${i}" data-pid="${id}" aria-pressed="${!!x.done}" aria-label="${esc(x.t)}">${x.done ? icon('habits') : ''}</button><span${x.done ? ' class="did"' : ''}>${esc(x.t)}</span><button type="button" class="x" data-unstep="${i}" data-pid="${id}" aria-label="احذف خطوة ${esc(x.t)}">${icon('close')}</button></li>`).join('')}</ul><form class="inline" data-form="step" data-pid="${id}"><label for="newstep">خطوة جديدة</label><input id="newstep" type="text" autocomplete="off" enterkeyhint="done" placeholder="اكتب الخطوة هنا"><button class="sq">أضف</button></form></section>
${firms.length || p.plan0 === 'value' ? sec('الشركات', 'company', firms.length ? `<div class="cards firms">${firms.map(companyCard).join('')}</div>` : '<p class="calm">اكتب أرقام قوائم الشركة، والموقع يحسب نسبها ويوضح معناها.</p>') : ''}
${sec('الملفات', 'file', (web(p.folder) ? `<p class="calm"><a href="${esc(p.folder)}" target="_blank" rel="noopener">افتح مجلد المشروع في Drive</a></p>` : '') + (docs.length ? files(docs) : '<p class="calm">ملفات المشروع تطلع هنا، ومنها اللي نشتغل عليه في كلاود.</p>'))}</div>
<div>${sec('المواعيد', 'appt', ev.length ? `<ul class="list">${ev.map(({ e, s }) => eventRow(e, dshort(s))).join('')}</ul>` : '<p class="calm">ما فيه مواعيد جاية لهذا المشروع.</p>')}${past('مواعيد فاتت', old, e => eventRow(e, dshort(e.date)))}${sec('الملاحظات', 'note', notes.length ? `<div class="cards">${notes.map(noteCard).join('')}</div>` : '')}${sec('الروابط', 'link', links.length ? `<div class="cards">${links.map(linkCard).join('')}</div>` : '')}${firms.length || p.plan0 === 'value' ? '' : `<button type="button" class="sq" data-new="company" data-project="${id}">أضف بطاقة شركة</button>`}${finished(p) ? '' : `<section class="box"><h2>منشور لينكدإن</h2><p class="calm">ينكتب من بيانات المشروع وخطواته اللي خلصتها، وتعدله قبل ما تنسخه.</p><button type="button" class="sq" data-post="${id}">${p.post?.text ? 'افتح المنشور' : 'اكتب المنشور'}</button></section>`}</div></div>`;
}

/* ورقة الاجتماع: كل شي عندك عن الموعد في صفحة وحدة */
const pointsOf = e => Array.isArray(e.points) ? e.points : [];
const whoOf = e => namesOf(e).map(name => data.people.find(p => isWith(p, name)) || { name });
// ملاحظات وأفكار فيها اسم الشخص، أو تتبع نفس المشروع
function around(e, who) {
  const p = projOf(e), keys = [...who.map(x => x.name), p?.title].map(norm).filter(x => x.length > 2), says = x => { const t = norm(x); return keys.some(k => t.includes(k)); };
  return { notes: data.notes.filter(n => e.project && n.project === e.project || says(`${n.title || ''} ${n.body}`)).slice(0, 4), ideas: data.ideas.filter(i => i.verdict !== 'no' && says(i.body)).slice(0, 4) };
}
const openWith = who => who.flatMap(p => between(p).replies);
function prepOf(e) {
  const who = whoOf(e), p = projOf(e), s = nextOf(e) || e.date, { notes, ideas } = around(e, who);
  return {
    title: e.title, when: join([dlong(s), span(e.time, e.end)]), place: e.place, note: e.note, who, open: openWith(who).map(r => (r.wait ? 'أنتظر منه: ' : 'ينتظر ردي على: ') + r.title + (r.note ? '، ' + r.note : '')),
    project: p && { title: p.title, about: p.about, due: p.due && dlong(p.due), left: stepsOf(p).filter(x => !x.done).map(x => x.t) },
    points: pointsOf(e).map(x => x.t), extra: [...notes.map(n => join([n.title, n.body])), ...ideas.map(i => i.body)]
  };
}
// اقتراحات من بياناتك، تختفي إذا أضفتها
function hintsFor(e, who) {
  const p = projOf(e), step = p && stepsOf(p).find(x => !x.done), has = new Set(pointsOf(e).map(x => norm(x.t)));
  return [...openWith(who).map(r => (r.wait ? 'أسأل عن: ' : 'أرد على: ') + r.title), step && 'الخطوة الجاية في المشروع: ' + step.t, ...(p ? inProject('files', p.id).filter(f => f.state !== 'done' && f.note).map(f => `${f.name}: ${f.note}`) : [])].filter(x => x && !has.has(norm(x.slice(0, 200)))).slice(0, 5);
}
function addPoints(id, list) {
  const e = data.events.find(x => x.id === id);
  if (e) quiet('events', id, { points: [...pointsOf(e), ...list.map(t => ({ t: t.slice(0, 200), done: false }))].slice(0, 60) });
}
function meet(e) {
  const who = whoOf(e), p = projOf(e), s = nextOf(e) || e.date, all = pointsOf(e), hints = hintsFor(e, who), { notes, ideas } = around(e, who), id = esc(e.id);
  const box = (t, body) => `<section class="box"><h2>${t}</h2>${body}</section>`;
  return `<a class="lnk up" href="#agenda">كل المواعيد</a><div class="head"><h2>${esc(e.title)}</h2>${btn('events', e.id, 'sq', 'تعديل')}</div>
<p class="hint">${[catTag(e), away(diff(today(), s)), dlong(s), esc(span(e.time, e.end)), esc(e.place || '')].filter(Boolean).join('، ')}</p>${e.note ? `<p class="about">${rich(e.note)}</p>` : ''}
<div class="cols"><div>${box('وش بنتكلم عنه', `<ul class="steps">${all.map((x, i) => `<li><button type="button" class="tick c-green" data-point="${i}" aria-pressed="${!!x.done}" aria-label="${esc(x.t)}">${x.done ? icon('habits') : ''}</button><span${x.done ? ' class="did"' : ''}>${esc(x.t)}</span><button type="button" class="x" data-unpoint="${i}" aria-label="احذف نقطة ${esc(x.t)}">${icon('close')}</button></li>`).join('')}</ul><form class="inline" data-form="point"><label for="newpoint">نقطة جديدة</label><input id="newpoint" type="text" autocomplete="off" enterkeyhint="done" placeholder="اكتب النقطة هنا"><button class="sq">أضف</button></form>${hints.length ? `<div class="hints"><small>من بياناتك، اضغط وتنضاف</small>${hints.map(t => `<button type="button" data-hint="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}`)}
${box('خل كلاود يجهزك', `<p class="calm">ينسخ كل اللي في هذي الصفحة. الصقه في محادثة كلاود، ويعطيك ملخص ونقاط وأسئلة متوقعة. وإذا نسخت نقاطه ولصقتها في الخانة فوق، كل سطر يصير نقطة.</p><button type="button" class="sq" data-meet="${id}">انسخ لكلاود</button>`)}</div>
<div>${who.length ? box(who.length > 1 ? 'الأشخاص' : 'مين بتقابل', `<div class="cards">${who.map(x => x.id ? personCard(x, e.id) : `<article class="card"><h3>${esc(x.name)}</h3>${between(x).replies.length ? `<div class="between">${between(x).replies.map(openReply).join('')}</div>` : ''}<button type="button" class="edit" data-new="person" data-name="${esc(x.name)}">أضف بياناته</button></article>`).join('')}</div>`) : box('مين بتقابل', `<p class="calm">ما كتبت اسم الشخص في الموعد. إذا كتبته، يطلع لك هنا رقمه واللي بينكم.</p>${btn('events', e.id, 'sq', 'أضف الشخص')}`)}
${p ? box('المشروع', `<div class="cards">${projectCard(p)}</div>`) : ''}${notes.length || ideas.length ? box('ملاحظات وأفكار لها علاقة', `<div class="cards">${notes.map(noteCard).join('')}${ideas.map(i => `<article class="card"><small>فكرة</small><p>${rich(i.body)}</p></article>`).join('')}</div>`) : ''}</div></div>`;
}

function find(q) {
  const hit = o => norm(Object.entries(o).filter(([k]) => !['id', 'url', 'received', 'cat', 'done', 'doneAt', 'color', 'src', 'project', 'folder', 'versions', 'steps', 'state', 'updated', 'created', 'think', 'verdict', 'formal', 'plan0', 'post', 'nudged', 'points', 'art', 'local', 'added'].includes(k) || (k === 'url' && !o.mail)).map(x => x[1]).join(' ') + ' ' + (catOf(o)?.name || '') + ' ' + [...stepsOf(o), ...pointsOf(o)].map(x => x.t).join(' ') + ' ' + Object.values(o.think || {}).join(' ')).includes(norm(q));
  const r = Object.fromEntries(Object.entries(data).filter(([c]) => c !== 'cats' && c !== 'prefs').map(([c, l]) => [c, l.filter(hit)]));
  r.songs = songs().filter(hit);
  const part = (t, l, card) => l.length ? `<h3 class="group">${t}</h3><div class="cards">${l.map(card).join('')}</div>` : '';
  const rows = [...r.events, ...fixed().filter(e => nextOf(e) && hit(e))].map(e => eventRow(e, e.date ? dlong(nextOf(e) || e.date) : '')).join('') + r.classes.map(classRow).join('') + r.replies.map(x => replyRow(x)).join('');
  return head('نتائج البحث') + (rows ? `<ul class="list">${rows}</ul>` : '') + part('مشاريع', r.projects, projectCard) + part('ملفات', r.files, fileCard) + part('شركات', r.companies, companyCard) + part('أفكار', r.ideas, ideaCard) + part('أشخاص', r.people, p => personCard(p)) + part('ملاحظات', r.notes, noteCard) + part('سجل التدريب', r.logs, logCard) + part('عادات', r.habits, habitCard) + part('روابط', r.links, linkCard) + (r.songs.length ? `<h3 class="group">أغاني</h3><ul class="songs">${r.songs.map(songRow).join('')}</ul>` : '') + (rows || Object.values(r).some(l => l.length) ? '' : '<div class="empty">ما لقيت شي بهذي الكلمة.</div>');
}

/* ---------- الرسم والتنقل ---------- */
const tab = () => { const h = location.hash.slice(1).split('/')[0]; return Object.hasOwn(V, h) ? h : 'today'; };
const sub = () => { try { return decodeURIComponent(location.hash.split('/')[1] || ''); } catch { return ''; } };
const accent = () => { const a = data.prefs.find(p => p.id === 'site')?.accent; return ACCENTS.includes(a) ? a : 'orange'; };
let installer = null;

function render() {
  const a = document.activeElement, keep = a?.dataset?.day ? `[data-day="${a.dataset.day}"]` : a?.dataset?.mv ? `[data-mv="${a.dataset.mv}"]` : a?.dataset?.tick ? `[data-tick="${CSS.escape(a.dataset.tick)}"][data-day-of="${a.dataset.dayOf}"]` : a?.dataset?.accent ? `[data-accent="${a.dataset.accent}"]` : '', at = tab(), t = at === 'meet' ? 'agenda' : at, q = $('q').value.trim(), w = waiting().length;
  // اللي تكتبه في خانات الصفحة يبقى لو تحدثت البيانات وأنت تكتب
  const typed = [...$('view').querySelectorAll('.inline input')].map(x => [x.id, x.value, x === a && [x.selectionStart, x.selectionEnd]]);
  const item = cls => ([id, name]) => `<a class="${cls}${cls && FIRST.includes(id) ? ' first' : ''}" href="#${id}"${id === t && !q ? ' aria-current="page"' : ''}>${icon(id)}<span>${name}</span>${id === 'replies' && w ? `<b class="count" aria-label="${w} تنتظر ردك">${w}</b>` : id === 'today' && pending.length ? `<b class="count" aria-label="${pending.length} ينتظر موافقتك">${pending.length}</b>` : ''}</a>`;
  if (got.prefs) { document.documentElement.dataset.accent = accent(); if (!DEMO) try { localStorage.setItem('accent', accent()); } catch {} }
  $('bnum').textContent = new Date().getDate();
  $('nav').innerHTML = TABS.map(item('item')).join('');
  $('tabs').innerHTML = TABS.slice(0, MAIN).map(item('')).join('') + `<button type="button" id="moreb" aria-haspopup="dialog"${TABS.slice(MAIN).some(x => x[0] === t) && !q ? ' aria-current="page"' : ''}>${icon('more')}<span>المزيد</span></button>`;
  $('more').innerHTML = FIRST.map((f, i) => { const at = k => TABS.findIndex(x => x[0] === k); return `<h3>${GROUPS[f]}</h3><div class="tiles">${TABS.slice(at(f), FIRST[i + 1] ? at(FIRST[i + 1]) : undefined).map(item('item')).join('')}</div>`; }).join('') + `<button type="button" class="item" id="out2">${icon('out')}<span>خروج</span></button>`;
  $('names').innerHTML = data.people.map(p => `<option value="${esc(p.name)}">`).join('');
  $('view').innerHTML = q ? find(q) : V[at](sub());
  for (const [id, v, at] of typed) { const x = $(id); if (!x) continue; if (v) x.value = v; if (at) { x.focus({ preventScroll: true }); x.setSelectionRange(...at); } }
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
  const attr = `id="f-${name}" name="${name}"`, half = ['time', 'date', 'number', 'money'].includes(type) ? ' class="half"' : '';
  if (type === 'chk') return `<label class="chk"><input type="checkbox" ${attr}${v ? ' checked' : ''}><span>${label}</span></label>`;
  if (type === 'color') return `<fieldset class="swatches"><legend>${label}</legend>${Object.entries(COLORS).map(([k, x]) => `<label class="swatch"><input type="radio" name="${name}" value="${k}"${k === (v || 'orange') ? ' checked' : ''}><i class="dot c-${k}"></i>${x}</label>`).join('')}</fieldset>`;
  if (type === 'cat') type = { '': 'بدون', ...Object.fromEntries(data.cats.map(c => [c.id, esc(c.name)])) };
  if (type === 'proj') {
    const l = data.projects.filter(p => p.state !== 'done' || p.id === v);
    if (!l.length) return '';
    type = { '': 'بدون', ...Object.fromEntries(l.map(p => [p.id, esc(p.title)])) };
  }
  const pick = typeof type === 'object', ltr = { url: 'url', email: 'email', tel: 'tel', number: 'decimal', money: /^(net|eq)/.test(name) ? 'text' : 'decimal' }[type]; // الخسارة تحتاج علامة ناقص
  const input = type === 'area' ? `<textarea ${attr}>${esc(v)}</textarea>`
    : pick ? `<select ${attr}>${Object.entries(type).map(([k, x]) => `<option value="${esc(k)}"${k === String(v) ? ' selected' : ''}>${x}</option>`).join('')}</select>`
    : `<input type="${ltr || type === 'person' ? 'text' : type}" ${attr} value="${esc(v)}"${ltr ? ` dir="ltr" inputmode="${ltr}"` : ''}${type === 'person' ? ' list="names" autocomplete="off"' : ''}>`;
  return `<label${half}><span>${label}${must || pick ? '' : ' (اختياري)'}</span>${input}</label>`;
}
const values = () => Object.fromEntries([...$('form').elements].filter(e => e.name && (e.type !== 'radio' || e.checked)).map(e => [e.name, e.type === 'checkbox' ? e.checked : e.value.trim()]));

const planPick = v => `<div class="plans" role="group" aria-label="القالب"><span>ابدأ بقالب</span>${[...Object.entries(PLANS).map(([k, x]) => [k, x[0]]), ['', 'بدون قالب']].map(([k, t]) => `<button type="button" data-plan="${k}" aria-pressed="${(v.plan0 ?? '') === k}">${t}</button>`).join('')}</div>`;
// تبديل القالب يغير خطوات القالب بس، واللي كتبته بيدك يبقى
function usePlan(k) {
  const all = new Set(Object.values(PLANS).flatMap(x => x[1])), mine = $('f-plan').value.split('\n').map(x => x.trim()).filter(x => x && !all.has(x));
  cur.plan0 = k;
  $('f-plan').value = [...(PLANS[k]?.[1] || []), ...mine].join('\n');
  $('form').querySelectorAll('[data-plan]').forEach(b => b.setAttribute('aria-pressed', b.dataset.plan === k));
}
// أهم الخانات تطلع أول، والباقي تحت "تفاصيل أكثر"، ويطلع مفتوح لو فيه شي مكتوب
const MAINF = { appt: ['title', 'date', 'time'], other: ['title', 'date', 'time'], exam: ['title', 'date', 'time', 'end'] };
function fields(type, v) {
  const f = x => x.map(y => field(y, v[y[0]] ?? '')).join(''), top = MAINF[type];
  if (!top) return f(FORM[type]);
  const rest = FORM[type].filter(x => !top.includes(x[0]));
  return f(FORM[type].filter(x => top.includes(x[0]))) + `<details class="rest"${rest.some(([k]) => v[k] && !(k === 'repeat' && v[k] === 'none')) ? ' open' : ''}><summary>تفاصيل أكثر</summary><div>${f(rest)}</div></details>`;
}
// more: idea = الفكرة اللي تتحول، box = بند ينتظر موافقتك
function open(type, id, v, more = {}) {
  cur = { ...more, type, id };
  const report = type === 'report', formal = type === 'formal', tune = type === 'tune', edit = id && !cur.box;
  $('dt').textContent = report ? 'بيانات التقرير' : formal ? 'الصياغة الرسمية' : (edit ? 'تعديل ' : 'إضافة ') + (tune ? 'أغنية' : TYPES[type]);
  $('sayl').hidden = !!id || formal || type === 'company' || type === 'song';
  if (!$('dlg').open) $('say').value = '';
  const kinds = report || formal || tune ? [] : Object.keys(TYPES).filter(k => !id || COL[k] === COL[type]);
  $('kinds').innerHTML = kinds.length > 4 ? `<label><span>وش تضيف؟</span><select id="kind">${kinds.map(k => `<option value="${k}"${k === type ? ' selected' : ''}>${TYPES[k]}</option>`).join('')}</select></label>` : kinds.length > 1 ? kinds.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === type}">${TYPES[k]}</button>`).join('') : '';
  $('form').innerHTML = (type === 'project' && !id ? planPick(v) : '') + fields(type, v) + (type === 'project' && !id ? field(['plan', 'الخطوات، كل خطوة في سطر', 'area'], v.plan ?? '') : '') + `<p class="err" id="ferr" role="alert" hidden></p><div class="acts"><button class="go" id="save">${report ? 'احفظ واطبع' : 'حفظ'}</button><button type="button" class="sq" id="close">إلغاء</button>${edit && !report && !formal ? '<button type="button" class="del" id="del">حذف</button>' : ''}</div>`;
  if (!$('dlg').open) $('dlg').showModal();
  if (!$('say').value) was = draft();
  if (!id && !['kind', 'say'].includes(document.activeElement?.id)) [...$('form').elements].find(e => e.type !== 'date' && e.name)?.focus();
}
// المشروع يبدأ بدون موعد تسليم، عشان ما ينحفظ موعد ما اخترته
const blank = (on, type) => ({ date: on || (tab() === 'calendar' ? sel : today()), due: type === 'project' ? '' : plus(today(), type === 'wait' ? WAIT : 1), day: new Date().getDay(), repeat: 'none', goal: 7, state: 'active', y0: new Date().getFullYear() - 2, y1: new Date().getFullYear() - 1 });
const add = (type, v = {}, more = {}) => open(type, null, { ...blank(v.date, type), ...v }, { base: v, from: type, ...more });
// الجملة تعبي الخانات، وأنت تراجعها وتحفظ
function fromText(text) {
  const { type, v } = read(text), k = type || (v.date || v.time ? 'appt' : cur.from);
  if (k === 'person' || k === 'file') v.name = v.title;
  else if (k === 'idea' || k === 'note') v.body ??= v.title;
  const plan = $('f-plan') && { plan: $('f-plan').value, plan0: cur.plan0 };
  add(k, { ...cur.base, ...v, ...plan }, { base: cur.base, from: cur.from, idea: cur.idea, plan0: cur.plan0 });
}
function switchKind(k) {
  const v = values();
  if (v.due === blank('', cur.type).due) delete v.due;
  open(k, cur.id, { ...blank('', k), ...v, plan0: cur.plan0 }, { ...cur, type: k, from: k });
  $('kind')?.focus();
}

async function save() {
  if (busy) return;
  if (cur.type === 'formal') return saveFormal();
  if (cur.type === 'tune') return saveTune();
  const { type, id } = cur, col = COL[type], v = values(), miss = FORM[type].find(f => f[3] && !v[f[0]]);
  if (miss) { ferr('عبّ خانة: ' + miss[1]); return $('f-' + miss[0]).focus(); }
  if (v.end && !(v.time || v.start)) return ferr('حدد وقت البداية أول.');
  if (type === 'cls' && v.end && v.end <= v.start) return ferr('وقت النهاية لازم يكون بعد البداية.');
  if (['link', 'file', 'song'].includes(type) || v.folder) {
    const f = v.folder ? 'folder' : 'url';
    v[f] = v[f].replace(/^http:\/\//i, 'https://');
    if (!/^https:\/\//i.test(v[f])) v[f] = 'https://' + v[f];
    try { new URL(v[f]); } catch { return ferr('الرابط مو صحيح.'); }
  }
  if (type === 'company') for (const [k, label, kind] of FORM.company) if (['number', 'money'].includes(kind) && v[k] !== '') {
    const n = num(v[k]);
    if (n === null) { ferr('اكتب رقم صحيح في خانة: ' + label); return $('f-' + k).focus(); }
    v[k] = n;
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
  if (type === 'file' && !cur.box) {
    const was = id ? bare(col, id) : {};
    v.updated = new Date().toISOString();
    if (was.url && was.url !== v.url) v.versions = [{ url: was.url, at: was.updated || '' }, ...(was.versions || [])].slice(0, 20);
  }
  if (type === 'project' && !id) { v.steps = v.plan.split('\n').map(x => x.trim().slice(0, 200)).filter(Boolean).slice(0, 60).map(t => ({ t, done: false })); delete v.plan; if (cur.plan0) v.plan0 = cur.plan0; }
  if (type === 'song') {
    const was = id ? bare(col, id) : {};
    if (!v.title || was.url !== v.url) { const x = await M.about(v.url); v.title ||= x.title; v.artist ||= x.artist; v.art = x.art; }
    if (!id) v.created = new Date().toISOString();
  }
  if (type === 'idea' && !id) v.created = new Date().toISOString();
  const { idea, box } = cur, held = box && pending.find(x => x.box === box);
  try {
    await (id ? db.doc(col + '/' + id) : db.collection(col).doc()).set({ ...(held ? held.next : id ? bare(col, id) : {}), ...v });
    if (idea) drop('ideas', idea);
    if (box) db.doc('inbox/' + box).delete();
    $('dlg').close();
    if (type === 'report') return printLog(v);
    if (col === 'events') { sel = v.date; ym = sel.slice(0, 7); render(); }
    toast('انحفظ');
  } catch (e) { ferr(why(e)); } finally { busy = false; if ($('save')) $('save').disabled = false; }
}
// اللي جا من الصندوق ما ينحذف تمامًا، عشان لو وصل مرة ثانية ما يرجع لك
const drop = (col, id) => { const old = bare(col, id), ref = db.doc(col + '/' + id); return old.mail ? ref.set({ ...old, gone: true }) : ref.delete(); };
async function saveTune() {
  const v = values();
  if (!v.title) { ferr('عبّ خانة: اسمها'); return $('f-title').focus(); }
  busy = true;
  try { await M.editTune(cur.id, v); $('dlg').close(); toast('انحفظ'); } catch { ferr('ما انحفظ. جرّب مرة ثانية.'); } finally { busy = false; }
}
async function delTune() {
  // الملف نفسه ينحذف من الجهاز وما له تراجع، فنتأكد قبل
  const b = $('del');
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'أكيد؟ اضغط مرة ثانية'; return; }
  busy = true;
  try { await M.dropTune(cur.id); $('dlg').close(); toast('انحذفت من هذا الجهاز'); } catch { ferr('ما انحذفت. جرّب مرة ثانية.'); } finally { busy = false; }
}
async function del() {
  if (busy) return;
  if (cur.type === 'tune') return delTune();
  if (!db) return;
  const { type, id } = cur, ref = db.doc(COL[type] + '/' + id), old = bare(COL[type], id);
  busy = true;
  try {
    await drop(COL[type], id);
    $('dlg').close();
    if (type === 'song') M.gone(id);
    if (type === 'project' && sub() === id) location.hash = 'projects';
    if (tab() === 'meet' && sub() === id) location.hash = 'agenda';
    toast('انحذف', () => ref.set(old).catch(e => toast(why(e))));
  } catch { ferr('ما انحذف. جرّب مرة ثانية.'); } finally { busy = false; }
}
/* النسخة الاحتياطية */
let opened = null; // نسخة انفتحت وتنتظر تأكيدك
const things = n => n === 1 ? 'شي واحد' : n === 2 ? 'شيئين' : n + (n > 10 ? ' شي' : ' أشياء');
const lineOf = v => String(nameOf(v) || v.did || '').split('\n')[0].trim().slice(0, 60);
const backupBox = () => {
  const names = opened ? opened.missing.map(x => lineOf(x.v)).filter(Boolean) : [];
  return `<section class="box"><h3>النسخة الاحتياطية</h3>` + (opened
    ? `<p class="calm">في هذي النسخة${isNaN(Date.parse(opened.at)) ? '' : ' (' + dlong(iso(new Date(opened.at))) + ')'} ${things(opened.missing.length)} مو موجود عندك الحين. اللي عندك ما يتغير.</p>${names.length ? `<ul class="names">${names.slice(0, 5).map(x => `<li><bdi>${esc(x)}</bdi></li>`).join('')}${names.length > 5 ? `<li>وغيرها</li>` : ''}</ul>` : ''}<div class="acts"><button type="button" class="go" id="bring">رجّع الناقص</button><button type="button" class="sq" id="nobring">إلغاء</button></div>`
    : `<p class="calm">ملف واحد فيه كل اللي في حسابك، ترجع له لو انحذف شي. احفظه في مكان خاص فيك، لأن اللي يفتحه يقدر يقرأ بياناتك.</p><div class="acts"><button type="button" class="go" id="backup">نزّل نسخة</button><button type="button" class="sq" id="restore">رجّع من نسخة</button></div>`) + '</section>';
};
async function backup() {
  if (!Object.keys(data).every(c => got[c])) return toast('بياناتك ما اكتمل تحميلها. انتظر ثواني وجرّب.');
  const file = new File([pack(data, new Date().toISOString())], `my-day-${today()}.json`, { type: 'application/json' });
  // التطبيق المثبت على الآيفون ما ينزّل ملفات، فنفتح له المشاركة ومنها "حفظ في الملفات"
  if (isApple() && navigator.canShare?.({ files: [file] })) {
    try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'), url = URL.createObjectURL(file);
  a.href = url; a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  toast('نزلت النسخة، تلقاها في التنزيلات');
}
async function openBackup(file) {
  if (!Object.keys(data).every(c => got[c])) return toast('بياناتك ما اكتمل تحميلها. انتظر ثواني وجرّب.');
  const now = turn, x = unpack(await file.text().catch(() => ''), data);
  if (now !== turn) return;
  if (!x) return toast('هذا الملف مو نسخة من موقعك. اختر ملف اسمه يبدأ بـ my-day.');
  if (!x.missing.length) return toast(x.total ? 'كل اللي في النسخة موجود عندك' : 'النسخة هذي فاضية');
  opened = x; render(); $('bring')?.scrollIntoView({ block: 'center' });
}
async function bring() {
  if (busy || !db || !opened) return;
  const { missing } = opened;
  busy = true; $('bring').disabled = true;
  try {
    const r = await Promise.allSettled(missing.map(x => db.doc(x.col + '/' + x.id).set(x.v))), bad = r.filter(x => x.status === 'rejected').length;
    opened = null; render();
    toast(bad ? `ما تأكد رجوع ${things(bad)}. افتح النسخة مرة ثانية ورجّع الباقي.` : 'رجع لك ' + things(missing.length));
  } finally { busy = false; if ($('bring')) $('bring').disabled = false; }
}
const copy = (t, msg) => navigator.clipboard.writeText(t).then(() => toast(msg), () => toast('المتصفح منع النسخ. جرّب من متصفح ثاني.'));
// داخل النافذة الزر نفسه يقول النتيجة، لأن الشريط السفلي يكون وراها
function copyHere(b, t, msg) {
  const name = b.dataset.name ||= b.textContent;
  navigator.clipboard.writeText(t).then(() => msg, () => 'ما قدرنا ننسخه، انسخه بيدك').then(x => { b.textContent = x; clearTimeout(b.back); b.back = setTimeout(() => b.textContent = name, 2500); });
}
async function saveFormal() {
  if (!db) return ferr('الموقع مو متصل بالحفظ حاليًا. انتظر ثواني وجرّب.');
  const { found, missed } = readRewrite(values().text, data.logs);
  if (!found.length) return ferr('ما لقيت أيام أعرفها في النص. انسخ رد كلاود كامل مع سطور التاريخ.');
  busy = true; $('save').disabled = true;
  try {
    for (const x of found) { const l = bare('logs', x.id); await db.doc('logs/' + x.id).set({ ...l, formal: { did: x.did, learned: x.learned, of: [l.did, l.learned || ''].join('\n') } }); }
    $('dlg').close(); showFormal = true; render();
    toast('انحفظت صياغة ' + days(found.length) + (missed ? '، وفيه ' + days(missed) + ' ما لقيتها في سجلك' : ''));
  } catch (e) { ferr(why(e)); } finally { busy = false; if ($('save')) $('save').disabled = false; }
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

/* ---------- التذكيرات ---------- */
// الجوال يفعّلها مرة. وبعدها أي جهاز فاتح فيه الموقع يحدّث القائمة عند السكربت إذا تغيرت مواعيدك
const PLUG = 'my-day-alerts', TOLD = 'my-day-alerts-told';
let plugging = false, telling = false, missed = false, tellTimer = 0;
const alerts = () => data.prefs.find(p => p.id === 'alerts') || {};
const plug = () => { try { const p = JSON.parse(localStorage.getItem(PLUG)); return p?.uid === guest?.uid ? p : null; } catch { return null; } };
const plugged = () => works() && Notification.permission === 'granted' && plug();
function reminders() {
  const days = [];
  for (let i = 0, s = today(); i <= SPAN; i++, s = plus(s, 1)) {
    for (const e of eventsOn(s)) if (!e.until || s === e.date) days.push({ title: (e.kind === 'match' ? 'مباراة ' : e.kind === 'exam' && !/^اختبار/.test(e.title) ? 'اختبار ' : '') + e.title + (e.moon ? ' (حسب الرؤية)' : ''), date: s, time: e.time, when: 'الساعة ' + t12(e.time), place: e.place });
    for (const p of projectsOn(s)) days.push({ title: 'تسليم ' + p.title, date: s });
  }
  for (const r of awaiting()) if (r.due >= today()) days.push({ ask: true, title: r.from ? 'تابع مع ' + r.from : 'وقت المتابعة', date: r.due, text: 'ما جاك رد على: ' + r.title });
  return plan(days, alerts().hide);
}
const alertsBox = () => {
  if (!remind && !DEMO) return '';
  const on = plugged(), sure = '<p class="calm">يوصلك إشعار قبل كل موعد بيوم، وقبله بساعة، حتى لو الموقع مسكر. والموعد اللي بدون وقت تذكيره الساعة 6 المساء قبله بيوم. وإذا انتظرت رد وما جاك، نذكرك تتابعه الساعة 10 الصباح.</p>';
  let h = '';
  if (DEMO) h = '<p class="calm">تتفعل من حسابك، مو من نسخة التجربة.</p>';
  else if (plugging) h = '<button type="button" class="go" disabled>لحظة…</button>';
  else if (on) h = '<p class="calm"><b>شغالة على هذا الجهاز.</b></p><div class="acts"><button type="button" class="sq" id="alerttest">أرسل تجربة</button><button type="button" class="sq" id="alertoff">أوقفها هنا</button></div>';
  else if (!works()) h = `<p class="calm">${isApple() ? canInstall() ? 'على الآيفون لازم يكون الموقع على شاشتك الرئيسية: افتحه في Safari، اضغط زر المشاركة، ثم "إضافة إلى الشاشة الرئيسية"، وافتحه من أيقونته وارجع هنا.' : 'حدّث نظام جهازك إلى iOS 16.4 أو أحدث، وبعدها يطلع لك زر التفعيل هنا.' : 'هذا المتصفح ما يدعم الإشعارات. جرّب Chrome، أو فعّلها من جوالك.'}</p>`;
  else if (Notification.permission === 'denied') h = '<p class="calm">الإشعارات مقفلة لهذا الموقع. افتح إعدادات جهازك، ثم الإشعارات، ثم "يومي"، واسمح بها وارجع هنا.</p>';
  else h = `${alerts().on ? '<p class="calm">شغالة على جهاز ثاني، وهذا الجهاز ما يوصله شي.</p>' : ''}<button type="button" class="go" id="alerton">فعّل التنبيهات</button>`;
  return `<section class="box" id="alerts"><h3>التذكيرات</h3>${sure}${h}${alerts().on && !DEMO ? `<label class="chk"><input type="checkbox" id="alerthide"${alerts().hide ? ' checked' : ''}><span>أخفِ عنوان الموعد في الإشعار</span></label>` : ''}</section>`;
};
async function plugIn() {
  // الطلب أول شي، لأن الآيفون ما يقبله إلا مباشرة بعد الضغطة
  if (await Notification.requestPermission() !== 'granted') { render(); return toast('ما تفعلت، لأن الإشعارات ما انسمح بها.'); }
  plugging = busy = true; render();
  try {
    const device = await address(), r = await remind(guest, { device, list: reminders(), test: true });
    if (!r.devices) throw r;
    localStorage.setItem(PLUG, JSON.stringify({ uid: guest.uid, device, at: Date.now() }));
    await quiet('prefs', 'alerts', { on: true });
    toast(r.sent ? 'اشتغلت. بيوصلك إشعار تجربة الحين.' : 'اشتغلت، بس إشعار التجربة ما راح. اضغط "أرسل تجربة".');
  } catch (e) { console.warn(e); toast('ما اشتغلت التنبيهات. تأكد من الاتصال وجرّب مرة ثانية.'); } finally { plugging = busy = false; render(); }
}
async function plugOut() {
  const p = plug();
  if (!p) return;
  localStorage.removeItem(PLUG);
  const [r] = await Promise.allSettled([remind(guest, { off: p.device }), unplug()]);
  if (r.value?.devices === 0) await quiet('prefs', 'alerts', { on: false });
}
async function plugTest() {
  const p = plug();
  toast('نرسل لك إشعار تجربة…');
  try {
    const r = await remind(guest, { device: p.device, test: true });
    toast(r.sent ? 'انرسل. إذا ما وصلك خلال دقيقة، أوقفها وفعّلها من جديد.' : r.error === 'limit' ? 'جربت كثير. ارجع بعد كم ساعة.' : 'ما راح الإشعار. أوقفها وفعّلها من جديد.');
  } catch { toast('ما ضبط الاتصال. جرّب مرة ثانية.'); }
}
const mark = s => { let n = 0; for (const c of s) n = (n * 31 + c.codePointAt(0)) | 0; return s.length + '.' + n; };
function tellLater() {
  clearTimeout(tellTimer); tellTimer = 0;
  if (remind && alerts().on) tellTimer = setTimeout(tellNow, 1200);
}
async function tellNow() {
  clearTimeout(tellTimer); tellTimer = 0;
  if (telling) return void (missed = true);
  if (!db || !alerts().on) return;
  const user = guest, p = plugged(), old = p && Date.now() - p.at > 864e5, list = reminders(), key = mark(user.uid + JSON.stringify(list));
  if (!old && localStorage.getItem(TOLD) === key) return;
  telling = true;
  try {
    // رقم الجهاز ممكن يتغير، فنتأكد منه مرة كل يوم
    const device = old ? await address() : undefined, r = await remind(user, { device, list });
    if (user !== guest || r.error) return;
    localStorage.setItem(TOLD, key);
    if (old) localStorage.setItem(PLUG, JSON.stringify({ uid: user.uid, device, at: Date.now() }));
    if (!r.devices) await quiet('prefs', 'alerts', { on: false });
  } catch { /* نعيدها مع أول تغيير أو أول ما ترجع للموقع */ } finally {
    telling = false;
    if (missed) { missed = false; tellLater(); }
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (got.prefs) tellLater(); } else if (tellTimer) tellNow(); });
// قبل الخروج نوقف التذكيرات على هذا الجهاز، عشان ما توصل بعد ما تطلع من حسابك
async function exit() {
  if (plug() && remind) { toast('لحظة…'); await Promise.race([plugOut(), new Promise(r => setTimeout(r, 5000))]); }
  leave();
}

/* ---------- رسالة المتابعة ومنشور المشروع واكتب لكلاود ---------- */
let sheet = null; // { kind, id }
const EN = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });
function paper(kind, id, html) {
  sheet = { kind, id };
  $('paper').innerHTML = html;
  if (!$('paper').open) $('paper').showModal();
}
function nudge(r) {
  const sent = mailDay(r) && { ar: dlong(mailDay(r)), en: EN.format(D(mailDay(r))) }, mail = emailOf(r);
  paper('nudge', r.id, `<h3 id="pt" tabindex="-1" autofocus>رسالة المتابعة</h3><p class="calm">الموقع ما يرسل شي. عدّلها، وانسخها، وأرسلها بنفسك.</p>${mail ? `<p class="calm">إيميله: <span dir="ltr">${esc(mail)}</span></p>` : ''}<label for="ptext">الرسالة</label><textarea id="ptext" dir="auto" rows="9">${esc(nudgeText(r, sent, r.nudged?.length))}</textarea>
<div class="acts"><button type="button" class="go" data-paper="copy">انسخ الرسالة</button>${/^https:\/\/mail\.google\.com\//.test(r.url || '') ? `<a class="sq" href="${esc(r.url)}" target="_blank" rel="noopener">افتح الإيميل</a>` : ''}<button type="button" class="sq" data-paper="nudged">تابعتهم، ذكرني بعد ${days(WAIT)}</button><button type="button" class="edit last" data-paper="close">إغلاق</button></div>`);
}
function post(p) {
  const x = p.post || {};
  paper('post', p.id, `<h3 id="pt" tabindex="-1" autofocus>منشور لينكدإن</h3><p class="calm">${esc(p.title)}</p><label for="presult">وش النتيجة اللي وصلت لها؟ (اختياري)</label><input id="presult" type="text" autocomplete="off" value="${esc(x.result)}"><label for="plearned">وش أهم شي تعلمته؟ (اختياري)</label><input id="plearned" type="text" autocomplete="off" value="${esc(x.learned)}">
<div class="acts"><button type="button" class="${x.text ? 'sq' : 'go'}" data-paper="write">${x.text ? 'اكتبه من جديد' : 'اكتب المنشور'}</button></div><div id="pout"${x.text ? '' : ' hidden'}><label for="ptext">المنشور</label><textarea id="ptext" dir="auto" rows="12">${esc(x.text)}</textarea><p class="calm">راجعه قبل ما تنشره، وتأكد إن ما فيه معلومات سرية.</p><div class="acts"><button type="button" class="go" data-paper="copy">انسخ المنشور</button><button type="button" class="sq" data-paper="claude">انسخ لكلاود يصيغه</button></div></div><div class="acts"><button type="button" class="edit last" data-paper="close">إغلاق</button></div>`);
}
// اكتب لكلاود: نفتح محادثة جديدة ورسالتك مكتوبة فيها، وأنت ترسلها. ما نضيف لها شي من بياناتك.
// رابط https يفتح التطبيق في الجوال. وفي الكمبيوتر يفتح المتصفح، فنحط معه رابط التطبيق
let asking = '', askSent = false;
let mychat = false; // محادثة يومي الخاصة: صفحة في claude.ai ما تفتح إلا لصاحبها، وزرها يطلع في حسابه بس
async function whose(user) {
  mychat = false;
  if (DEMO || !config.chat || !crypto.subtle) return;
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(user.uid)))].map(x => pad(x.toString(16))).join('');
  if (guest === user && h === config.chat.who) { mychat = true; render(); }
}
// ملخص تنسخه بنفسك وتلصقه في المحادثة. بدون إيميلات ولا أرقام
function summary() {
  const part = (t, l) => l.length ? t + ':\n' + l.map(x => '- ' + x).join('\n') : '', t = today();
  return [`ملخص موقع يومي، ${dlong(t)}`,
    part('المواعيد والاختبارات خلال 60 يوم', coming().filter(x => diff(t, x.s) <= 60).slice(0, 60).map(({ e, s }) => join([dlong(s), span(e.time, e.end), KIND[kindOf(e)], e.title, e.until && range(e), e.place, e.with && 'مع ' + e.with]))),
    part('الجدول الأسبوعي', [...data.classes].sort((a, b) => a.day - b.day || byTime(a, b)).map(c => join([DAYS[+c.day], span(c.start, c.end), c.title]))),
    part('لازم أرد على', waiting().map(r => join([r.title, r.from, r.due]))), part('أنتظر ردهم', awaiting().map(r => join([r.title, r.from, r.due]))),
    part('المشاريع', active().map(p => join([p.title, p.due && 'التسليم ' + p.due]) + (stepsOf(p).some(x => !x.done) ? '. الباقي: ' + stepsOf(p).filter(x => !x.done).slice(0, 10).map(x => x.t).join('؛ ') : ''))),
    part('العادات', data.habits.map(h => `${h.title}: ${inWeek(h, weekStart(t))} من ${h.goal || 7} هالأسبوع`)),
    part('الأفكار', data.ideas.slice(0, 20).map(i => String(i.body).slice(0, 200)))].filter(Boolean).join('\n\n');
}
// رابط من محادثة يومي يفتح نافذة الإضافة معبّاة. ما ينحفظ شي إلا إذا ضغطت حفظ
const TAKE = ['appt', 'exam', 'other', 'note', 'idea', 'habit', 'project', 'link'];
let taken = location.hash.startsWith('#take/') ? sub() : '';
if (taken) history.replaceState(null, '', location.pathname + location.search + '#today');
function take() {
  if (!taken || !Object.keys(data).every(c => got[c]) || document.querySelector('dialog[open]')) return;
  let x; try { x = JSON.parse(taken); } catch { /* رابط ناقص */ }
  taken = '';
  if (!x || !TAKE.includes(x.type)) return toast('الرابط ناقص. ارجع للمحادثة واضغط الزر مرة ثانية.');
  const g = k => typeof x[k] === 'string' ? x[k].slice(0, 800) : '', v = {};
  for (const k of ['title', 'place', 'with', 'note', 'url', 'group']) if (g(k)) v[k] = g(k);
  if (/^\d{4}-\d\d-\d\d$/.test(g('date'))) v.date = g('date');
  for (const k of ['time', 'end']) if (/^\d\d:\d\d$/.test(g(k))) v[k] = g(k);
  if (x.type === 'idea') v.body = [v.title, v.note].filter(Boolean).join('\n');
  if (x.type === 'note') v.body = v.note || v.title;
  if (x.type === 'project') v.about = v.note;
  add(x.type, v);
}
function ask(text) {
  if (mychat && !text) return paper('chat', '', `<h3 id="pt" tabindex="-1" autofocus>اكتب لكلاود</h3><p class="calm">محادثتك الخاصة تفتح في claude.ai وتحسب من اشتراكك. ما تشوف موقعك لحالها، فانسخ الملخص والصقه فيها إذا بغيت تسأل عن جدولك.</p><div class="acts"><a class="go" href="${esc(config.chat.url)}" target="_blank" rel="noopener">افتح محادثة يومي</a><button type="button" class="sq" data-paper="summary">انسخ ملخص موقعي</button><button type="button" class="edit last" data-paper="close">إغلاق</button></div>`);
  if (askSent) { asking = ''; askSent = false; }
  if (text) asking = text;
  const phone = isApple() || /Android/.test(navigator.userAgent);
  paper('ask', '', `<h3 id="pt">اكتب لكلاود</h3><p class="calm">تنفتح لك محادثة جديدة ورسالتك مكتوبة فيها، وأنت ترسلها. بيانات موقعك ما تروح معها.</p><label for="ptext">رسالتك</label><textarea id="ptext" dir="auto" rows="6" autofocus>${esc(asking)}</textarea>
<div class="acts"><a class="go" data-ask="${phone ? 'https' : 'claude'}"${phone ? ' target="_blank" rel="noopener"' : ''}>${phone ? 'افتح كلاود' : 'افتح تطبيق كلاود'}</a>${phone ? '' : '<a class="sq" data-ask="https" target="_blank" rel="noopener">افتحه في المتصفح</a>'}<button type="button" class="edit last" data-paper="close">إغلاق</button></div><p class="calm" id="asked" role="status"></p>`);
  askLinks();
}
function askLinks() {
  for (const a of $('paper').querySelectorAll('[data-ask]')) a.href = askLink(asking, a.dataset.ask);
  $('asked').textContent = askFits(asking) ? '' : 'رسالتك طويلة، فبننسخها لك وتلصقها في كلاود بنفسك.';
}
$('paper').addEventListener('input', e => { if (sheet?.kind === 'ask' && e.target.id === 'ptext') { asking = e.target.value; askSent = false; askLinks(); } });
// الرابط يفتح لحاله. وننسخ الرسالة احتياط، لو فتح كلاود وما طلعت فيه
$('paper').addEventListener('click', e => {
  const text = asking.trim();
  if (!e.target.closest('[data-ask]') || !text) return;
  askSent = true;
  const say = t => { if (sheet?.kind === 'ask') $('asked').textContent = t; };
  navigator.clipboard.writeText(text).then(() => say(askFits(text) ? 'انتسخت رسالتك. لو ما لقيتها مكتوبة في كلاود، الصقها.' : 'انتسخت رسالتك، الصقها في كلاود.'), () => say(askFits(text) ? '' : 'ما قدرنا ننسخ رسالتك. انسخها بيدك والصقها في كلاود.'));
});
const answersOf = () => ({ result: $('presult').value.trim().slice(0, 500), learned: $('plearned').value.trim().slice(0, 500) });
function keepPost() {
  const p = sheet?.kind === 'post' && data.projects.find(x => x.id === sheet.id);
  if (!p) return;
  const v = { ...answersOf(), text: $('ptext').value.trim().slice(0, 4000) }, old = p.post || {};
  if (['result', 'learned', 'text'].some(k => (old[k] || '') !== v[k])) quiet('projects', p.id, { post: v });
}
$('paper').addEventListener('click', e => {
  const b = e.target.closest('button'), k = b?.dataset.paper;
  if (!k || !sheet) return;
  const p = data.projects.find(x => x.id === sheet.id);
  if (k === 'close') $('paper').close();
  else if (k === 'summary') copyHere(b, summary(), 'انتسخ');
  else if (k === 'copy') { copyHere(b, $('ptext').value, 'انتسخ'); keepPost(); }
  else if (k === 'nudged') {
    const r = data.replies.find(x => x.id === sheet.id);
    $('paper').close();
    if (r) patch('replies', r.id, { due: plus(today(), WAIT), nudged: [...(r.nudged || []), today()].slice(-20) }, `بنذكرك بعد ${days(WAIT)} إذا ما جاك رد`);
  } else if (!p) $('paper').close();
  else if (k === 'write') {
    $('ptext').value = postDraft(p, answersOf());
    $('pout').hidden = false;
    b.className = 'sq';
    b.textContent = 'اكتبه من جديد';
    keepPost();
    $('ptext').scrollIntoView({ block: 'nearest' });
  } else if (k === 'claude') { copyHere(b, postPrompt(p, answersOf(), $('ptext').value.trim()), 'انتسخ، الصقه في محادثة كلاود'); keepPost(); }
});
$('paper').addEventListener('close', () => { keepPost(); sheet = null; });
// النقاط الملصوقة من كلاود: كل سطر يصير نقطة
$('view').addEventListener('paste', e => {
  if (e.target.id !== 'newpoint') return;
  const l = readPoints(e.clipboardData?.getData('text') || '');
  if (l.length < 2) return;
  e.preventDefault();
  addPoints(sub(), l);
  toast(`انضافت ${l.length} ${l.length > 10 ? 'نقطة' : 'نقاط'}`);
});

/* ---------- مشغل الأغاني ---------- */
let guestSong = null, seeking = false, listed = false, lock = null; // guestSong: أغنية مفتوحة بمشغل تطبيقها
const clock = s => Math.floor(s / 60) + ':' + pad(Math.floor(s % 60));
async function addSong(text) {
  const url = /^https?:\/\//i.test(text) ? text.replace(/^http:/i, 'https:') : 'https://' + text;
  if (!/^https:\/\/[^\s/]+\.[^\s]+$/.test(url) || !URL.canParse(url)) { $('newsong').value = text; return toast('الرابط مو صحيح. انسخه من زر المشاركة في التطبيق.'); }
  toast('نجيب اسم الأغنية…');
  const x = await M.about(url);
  if (!db) return;
  try { await db.collection('songs').doc().set({ url, ...x, created: new Date().toISOString() }); toast('انضافت: ' + x.title); } catch (e) { if ($('newsong')) $('newsong').value = text; toast(why(e)); }
}
async function addTunes(list) {
  toast('نحفظ الأغاني…');
  const r = await M.addFiles(list), n = r.ok === 1 ? 'أغنية' : r.ok === 2 ? 'أغنيتين' : r.ok + (r.ok <= 10 ? ' أغاني' : ' أغنية');
  toast(join([r.ok && 'انضافت ' + n, r.full && 'امتلت مساحة الموقع في الجهاز، والباقي ما انضاف', r.bad && (r.bad === 1 ? 'فيه ملف ما ينفع يشتغل' : 'فيه ملفات ما تنفع تشتغل')]) || 'ما انضاف شي');
}
function playSong(id) {
  const t = songs().find(x => x.id === id);
  if (!t) return;
  if (plays(t)) { if (M.state().now?.id !== id) M.play(songs(), id); } else { M.stop(); guestSong = t; }
  openPlayer();
}
const near = n => { const l = songs().filter(t => !t.local && M.source(t.url).kind === 'embed'), i = l.findIndex(t => t.id === guestSong?.id); guestSong = l[(i + n + l.length) % l.length]; openPlayer(); };
const key = (act, name, ic, more = '') => `<button type="button" data-pl="${act}" aria-label="${name}"${more}>${icon(ic)}</button>`;
function openPlayer() {
  const g = guestSong, t = g || M.state().now;
  if (!t) return;
  const s = g && M.source(g.url);
  if (!g) { listed = false; }
  $('player').className = g ? 'guest' : '';
  $('player').innerHTML = `<div class="wash" id="plwash" aria-hidden="true"></div>
<header>${key('close', 'صغّر المشغل', 'down')}<span>${g ? esc(s.name) : 'يشتغل الحين'}</span>${g ? '<i></i>' : key('list', 'قائمة التشغيل', 'list', ' aria-pressed="false"')}</header>
<div class="stage">${g ? `<iframe class="${s.app}${s.tall ? ' tall' : ''}" src="${esc(s.src)}" title="${esc(g.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>` : '<div class="art" id="plart"></div><ol class="songs" id="pllist" hidden></ol>'}</div>
<div class="deck"><div class="what"><h2 id="pltitle"></h2><p id="plartist"></p></div>
${g ? '' : `<div class="seek" dir="ltr"><input type="range" id="plseek" min="0" max="1000" value="0" step="1" aria-label="مكانك في الأغنية"><span id="plat">0:00</span><span id="pllong"></span></div>`}
<div class="keys" dir="ltr">${g ? key('gprev', 'اللي قبلها', 'prev') + `<a class="sq" href="${esc(g.url)}" target="_blank" rel="noopener" dir="rtl">افتح في ${esc(s.name)}</a>` + key('gnext', 'اللي بعدها', 'next') : key('mix', 'تشغيل عشوائي', 'mix') + key('prev', 'اللي قبلها', 'prev') + key('toggle', 'تشغيل', 'play', ' class="main"') + key('next', 'اللي بعدها', 'next') + key('again', 'تكرار', 'again')}</div>
${g ? '<p class="calm">تشتغل بمشغل التطبيق، وتوقف إذا سكرت الشاشة هذي.</p>' : ''}</div>`;
  paintPlayer();
  if (!$('player').open) $('player').showModal();
  awake();
}
let drawn = '';
function paintPlayer(e) {
  const st = M.state(), t = guestSong || st.now, open = $('player').open;
  if (e?.type !== 'timeupdate') {
    $('mini').hidden = !st.now;
    document.documentElement.toggleAttribute('data-music', !!st.now);
    $('mini').innerHTML = st.now ? `<button type="button" class="on" data-pl="open" aria-label="افتح المشغل"><span class="art">${artOf(st.now)}</span><span><strong><bdi>${esc(st.now.title)}</bdi></strong><small>${esc(st.now.artist || '')}</small></span></button>${key('toggle', st.playing ? 'إيقاف مؤقت' : 'تشغيل', st.playing ? 'pause' : 'play')}${key('stop', 'سكّر المشغل', 'close')}` : '';
    const row = [st.now?.id, tab()].join();
    if (row !== drawn) { drawn = row; if (tab() === 'music') render(); }
  }
  if (!t) { if (open) $('player').close(); return; }
  if (!$('pltitle')) return;
  if (e?.type !== 'timeupdate') {
    $('pltitle').innerHTML = `<bdi>${esc(t.title)}</bdi>`; $('plartist').textContent = t.artist || '';
    $('plwash').innerHTML = t.art ? artOf(t) : '';
    if (guestSong) return;
    $('plart').innerHTML = artOf(t);
    const b = $('player').querySelector('.main');
    b.innerHTML = icon(st.playing ? 'pause' : 'play'); b.setAttribute('aria-label', st.playing ? 'إيقاف مؤقت' : 'تشغيل');
    const set = (k, on, name) => { const x = $('player').querySelector(`[data-pl=${k}]`); x.setAttribute('aria-pressed', on); if (name) x.setAttribute('aria-label', name); };
    set('mix', st.mixed); set('list', listed);
    set('again', st.repeat !== 'off', { all: 'تكرار القائمة', one: 'تكرار الأغنية', off: 'بدون تكرار' }[st.repeat]);
    $('player').querySelector('[data-pl=again]').classList.toggle('one', st.repeat === 'one');
    $('pllist').hidden = !listed; $('plart').hidden = listed;
    $('pllist').innerHTML = listed ? st.queue.map(q => `<li${q.id === t.id ? ' class="on"' : ''}><button type="button" data-jump="${esc(q.id)}"${q.id === t.id ? ' aria-current="true"' : ''}><span class="art">${artOf(q)}</span><span><strong><bdi>${esc(q.title)}</bdi></strong><small>${esc(q.artist || '')}</small></span></button></li>`).join('') : '';
  }
  if (guestSong) return;
  if (!seeking) { const p = st.long ? st.at / st.long : 0; $('plseek').value = Math.round(p * 1000); $('plseek').style.setProperty('--p', p * 100 + '%'); $('plat').textContent = clock(st.at); $('plseek').setAttribute('aria-valuetext', clock(st.at)); }
  $('pllong').textContent = st.long ? clock(st.long) : '';
}
// الشاشة ما تنطفي والمشغل مفتوح قدامك
async function awake() {
  try { if ($('player').open && !document.hidden && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!$('player').open) lock?.release(); } } catch { lock = null; }
}
document.addEventListener('visibilitychange', awake);
M.listen(paintPlayer, t => toast(`ما اشتغلت: ${t.title}. ${t.local ? 'الملف ممكن يكون خربان أو محمي.' : 'تأكد من الرابط.'}`));
$('player').addEventListener('close', () => { guestSong = null; $('player').innerHTML = ''; lock?.release(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pl],[data-jump]'), k = b?.dataset.pl;
  if (!b) return;
  if (b.dataset.jump) M.jump(b.dataset.jump);
  else if (k === 'close') $('player').close();
  else if (k === 'open') openPlayer();
  else if (k === 'list') { listed = !listed; paintPlayer(); if (listed) $('pllist').querySelector('.on')?.scrollIntoView({ block: 'center' }); }
  else if (k === 'gprev') near(-1);
  else if (k === 'gnext') near(1);
  else ({ toggle: M.toggle, next: M.next, prev: M.prev, mix: M.mix, again: M.again, stop: M.stop })[k]();
});
$('player').addEventListener('input', e => { if (e.target.id !== 'plseek') return; seeking = true; const x = e.target.value / 1000; e.target.style.setProperty('--p', x * 100 + '%'); $('plat').textContent = clock(x * M.state().long); });
$('player').addEventListener('change', e => { if (e.target.id === 'plseek') { seeking = false; M.seek(e.target.value / 1000 * M.state().long); } });
$('tunes').addEventListener('change', e => { const l = [...e.target.files]; e.target.value = ''; if (l.length) addTunes(l); });

/* ---------- وضع القرار ---------- */
// الفكرة تصير مشروع: إجاباتك تنتقل معها، وأول خطوة كتبتها تصير أول خطوة فيه
function ideaToProject(i) {
  const [t, ...rest] = String(i.body || '').split('\n'), long = t.length > 80;
  const about = [long ? i.body : rest.join('\n').trim(), ...answers(i).filter(([k]) => k !== 'next').map(([k, name]) => `${name}: ${i.think[k]}`)].filter(Boolean).join('\n');
  add('project', { ...(!long && { title: t }), about, plan: (i.think?.next || '').replace(/\s*\n\s*/g, '، ') }, { idea: i.id });
}
let mind = null; // { id, at, v }
function think(i) {
  const v = { ...i.think }, first = HATS.findIndex(([k]) => !v[k]);
  mind = { id: i.id, at: first < 0 ? 0 : first, v, body: String(i.body || '') };
  askHat();
  $('think').showModal();
  $('hat')?.focus();
}
function askHat() {
  const { at, v, body } = mind, end = at >= HATS.length, [k, name, q] = HATS[at] || [];
  const dots = `<div class="dots" role="img" aria-label="${end ? 'خلصت الأسئلة' : `سؤال ${at + 1} من ${HATS.length}`}">${HATS.map(([x], n) => `<i class="${n === at ? 'on' : v[x] ? 'full' : ''}"></i>`).join('')}</div>`;
  const said = HATS.filter(([x]) => v[x]);
  $('think').innerHTML = `<p class="calm">${esc(body.slice(0, 160))}</p>${dots}` + (end
    ? `<h3>وش قررت؟</h3>${said.length ? `<dl class="said">${said.map(([x, t]) => `<dt>${t}</dt><dd>${esc(v[x])}</dd>`).join('')}</dl>` : '<p class="calm">تخطيت كل الأسئلة، وعادي تقرر على طول.</p>'}<div class="acts"><button type="button" class="go" data-verdict="go">أبدأ فيها كمشروع</button><button type="button" class="sq" data-verdict="later">أأجلها</button><button type="button" class="sq" data-verdict="no">أصرف النظر</button></div><div class="acts"><button type="button" class="edit" data-hat="-1">رجوع للأسئلة</button><button type="button" class="edit" data-hat="close">أقرر بعدين</button></div>`
    : `<h3 id="hq">${name}</h3><label for="hat">${q}</label><textarea id="hat" aria-describedby="hq">${esc(v[k] || '')}</textarea><div class="acts"><button type="button" class="go" data-hat="1">التالي</button><button type="button" class="sq" data-hat="skip">تخطي</button>${at ? '<button type="button" class="edit" data-hat="-1">السابق</button>' : ''}<button type="button" class="edit last" data-hat="end">تخطى الباقي</button></div>`);
}
const keepHat = () => {
  const x = $('hat');
  if (!x || !mind) return;
  const k = HATS[mind.at][0], t = x.value.trim().slice(0, 1000);
  if ((mind.v[k] || '') === t) return;
  if (t) mind.v[k] = t; else delete mind.v[k];
  quiet('ideas', mind.id, { think: { ...mind.v } }); // كل إجابة تنحفظ على طول، فلو سكرت ما يضيع شي
};
$('think').addEventListener('click', e => {
  const s = e.target.closest('button')?.dataset;
  if (!s || !mind) return;
  if (s.hat) {
    if (s.hat !== 'skip') keepHat();
    if (s.hat === 'close') return $('think').close();
    mind.at = s.hat === 'end' ? HATS.length : Math.max(0, mind.at + (s.hat === '-1' ? -1 : 1));
    askHat();
    $('hat')?.focus();
  } else if (s.verdict) {
    const i = { ...data.ideas.find(x => x.id === mind.id), think: mind.v };
    if (!i.id) return $('think').close();
    $('think').close();
    if (s.verdict === 'go') ideaToProject(i); // الفكرة تنتقل للمشاريع بعد ما تحفظ المشروع
    else patch('ideas', i.id, { think: { ...i.think }, verdict: s.verdict }, s.verdict === 'later' ? 'تأجلت، وتلقاها في الأفكار' : 'صرفت النظر عنها');
  }
});
$('think').addEventListener('cancel', keepHat);
$('think').addEventListener('close', () => { mind = null; });

/* ---------- الموافقة على اللي جا من كلاود ---------- */
async function approve(list) {
  if (!db || busy) return;
  busy = true;
  try {
    for (const x of list) { await db.doc(x.type + '/' + x.id).set(x.next); await db.doc('inbox/' + x.box).delete(); }
    toast(list.length > 1 ? 'انضافوا كلهم' : 'انضاف في ' + (x => x.next.kind === 'exam' ? 'الاختبارات' : PART[x.type])(list[0]));
  } catch (e) { toast(why(e)); } finally { busy = false; }
}
async function refuse(x) {
  if (!db) return;
  const ref = db.doc('inbox/' + x.box);
  try { await ref.delete(); toast('ما انضاف', () => ref.set(x.raw).catch(e => toast(why(e)))); } catch (e) { toast(why(e)); }
}

/* ---------- تقرير التدريب ---------- */
function printLog(info) {
  const logs = [...data.logs].filter(l => l.date).sort((a, b) => a.date.localeCompare(b.date)), total = logs.reduce((n, l) => n + (+l.hours || 0), 0), weeks = {};
  logs.forEach(l => (weeks[weekStart(l.date)] ??= []).push(l));
  const text = l => info.style === 'formal' && l.formal ? l.formal : l;
  const facts = [['المتدرب', info.name], ['جهة التدريب', info.org], ['القسم', info.dept], ['المشرف', info.boss], ['الفترة', logs.length ? `من ${dshort(logs[0].date)} ${logs[0].date.slice(0, 4)} إلى ${dshort(logs.at(-1).date)} ${logs.at(-1).date.slice(0, 4)}` : ''], ['أيام التدريب المسجلة', new Set(logs.map(l => l.date)).size], ['مجموع الساعات', total || '']].filter(x => x[1]);
  $('print').innerHTML = `<h1>تقرير التدريب التعاوني</h1><table class="facts">${facts.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}</table>`
    + Object.entries(weeks).map(([w, l], i) => { const h = l.reduce((n, x) => n + (+x.hours || 0), 0); return `<section><h2>الأسبوع ${i + 1}<small>يبدأ ${dlong(w)}${h ? '، ' + hours(h) : ''}</small></h2><table><thead><tr><th>اليوم</th><th>الأعمال المنجزة</th><th>المهارات المكتسبة</th><th>الساعات</th></tr></thead><tbody>${l.map(x => `<tr><td>${DAYS[D(x.date).getDay()]}<br>${dshort(x.date)}</td><td>${x.dept ? `<b>${esc(x.dept)}</b><br>` : ''}${esc(text(x).did)}</td><td>${esc(text(x).learned || '')}</td><td>${+x.hours || ''}</td></tr>`).join('')}</tbody></table></section>`; }).join('')
    + '<div class="sign"><p>توقيع المتدرب</p><p>توقيع المشرف</p></div>';
  const title = document.title;
  document.title = 'تقرير التدريب التعاوني';
  addEventListener('afterprint', () => { document.title = title; }, { once: true });
  setTimeout(() => print(), 300); // ننتظر النافذة تتسكر
}

/* ---------- الأحداث ---------- */
$('form').addEventListener('submit', e => { e.preventDefault(); save(); });
$('dlg').addEventListener('click', e => {
  const k = e.target.closest('[data-k]')?.dataset.k, plan = e.target.closest('[data-plan]')?.dataset.plan;
  if (k) switchKind(k);
  else if (plan != null) usePlan(plan);
  else if (e.target.id === 'close') $('dlg').close();
  else if (e.target.id === 'del') del();
});
$('kinds').addEventListener('change', e => switchKind(e.target.value));
$('say').addEventListener('input', e => fromText(e.target.value));
$('say').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
$('dlg').addEventListener('close', () => { cur = null; });
$('pick').addEventListener('change', e => { const f = e.target.files[0]; if (f) openBackup(f); e.target.value = ''; });
$('add').addEventListener('click', () => add(NEW_ON[tab()] || 'appt'));
$('ask').addEventListener('click', () => ask());
$('q').addEventListener('input', render);
document.addEventListener('click', e => {
  if (e.target.closest('a[href^="#"]')) {
    if ($('more').open) $('more').close();
    if ($('q').value) { $('q').value = ''; render(); }
  } else if (e.target.closest('#moreb')) $('more').showModal();
  else if (e.target.closest('#out,#out2')) exit();
  else if (e.target.closest('.theme')) {
    const t = isDark() ? 'light' : 'dark';
    if (!DEMO) try { localStorage.setItem('theme', t); } catch {}
    move(() => { document.documentElement.dataset.theme = t; paintTheme(); });
  }
});
$('more').addEventListener('click', e => { if (e.target === $('more')) $('more').close(); });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', paintTheme);
$('view').addEventListener('change', e => { if (e.target.id === 'alerthide') quiet('prefs', 'alerts', { hide: e.target.checked }); else if (e.target.dataset.show) quiet('prefs', 'site', { [e.target.dataset.show]: e.target.checked }); });
$('view').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const s = b.dataset;
  if (s.tick) {
    const did = new Set(data.habits.find(h => h.id === s.tick)?.done || []);
    if (!did.delete(s.dayOf)) did.add(s.dayOf);
    quiet('habits', s.tick, { done: [...did].sort() });
  } else if (s.accent) quiet('prefs', 'site', { accent: s.accent });
  else if (b.id === 'copylog') copy(logText(), 'انتسخ السجل، الصقه في تقريرك');
  else if (b.id === 'copyformal') { const need = data.logs.filter(l => !l.formal || stale(l)), l = need.length ? need : data.logs; copy(rewriteText(l, data.logs), `انتسخ ${days(new Set(l.map(x => x.date)).size)}، الصقه في محادثة كلاود`); }
  else if (b.id === 'pasteformal') open('formal', null, {});
  else if (b.id === 'copydeck') copy(deckText(data.logs, data.prefs.find(x => x.id === 'report')), 'انتسخ، الصقه في محادثة كلاود');
  else if (b.id === 'copycv') copy(cvText(data.logs, data.prefs.find(x => x.id === 'report')), 'انتسخ، الصقه في محادثة كلاود');
  else if (b.id === 'copystory') copy(storyText(data.logs, data.prefs.find(x => x.id === 'report')), 'انتسخ، الصقه في محادثة كلاود');
  else if (s.nudge) { const x = data.replies.find(o => o.id === s.nudge); if (x) nudge(x); }
  else if (s.post) { const p = data.projects.find(o => o.id === s.post); if (p) post(p); }
  else if (s.meet) { const e = data.events.find(o => o.id === s.meet); if (e) copy(prepText(prepOf(e)), 'انتسخ، الصقه في محادثة كلاود'); }
  else if (s.hint) addPoints(sub(), [s.hint]);
  else if (s.point || s.unpoint) {
    const e = data.events.find(x => x.id === sub()), i = +(s.point ?? s.unpoint), all = e ? pointsOf(e).map(x => ({ ...x })) : [];
    if (!all[i]) return;
    if (s.unpoint) { all.splice(i, 1); patch('events', e.id, { points: all }, 'انحذفت النقطة'); }
    else { all[i].done = !all[i].done; quiet('events', e.id, { points: all }); }
  }
  else if (s.words) { showFormal = s.words === 'formal'; render(); }
  else if (b.id === 'alerton') plugIn();
  else if (b.id === 'alertoff') plugOut().then(() => { render(); toast('وقفت التذكيرات على هذا الجهاز.'); });
  else if (b.id === 'alerttest') plugTest();
  else if (b.id === 'upload') $('tunes').click();
  else if (b.id === 'playall') { M.play(songs()); openPlayer(); }
  else if (s.song) playSong(s.song);
  else if (b.id === 'backup') backup();
  else if (b.id === 'restore') $('pick').click();
  else if (b.id === 'bring') bring();
  else if (b.id === 'nobring') { opened = null; render(); }
  else if (b.id === 'install') { installer?.prompt(); installer = null; render(); }
  else if (s.day) { sel = s.day; ym = sel.slice(0, 7); render(); }
  else if (s.see) { sel = s.see; ym = sel.slice(0, 7); location.hash = 'calendar'; }
  else if (s.to) $(s.to)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  else if (s.mv) go(+s.mv);
  else if (s.copy) copy(s.copy, 'انتسخ الإيميل، الصقه في بحث Gmail');
  else if (s.done) patch('replies', s.done, { done: true, doneAt: today() }, 'تمام، انتقل لـ"خلصت"');
  else if (s.later) patch('replies', s.later, { due: plus(today(), 1) }, 'بذكّرك بكرة');
  else if (s.new) add(s.new, { ...(s.on && { date: s.on }), ...(s.project && { project: s.project }), ...(s.name && { name: s.name }) });
  else if (s.step || s.unstep) {
    const p = data.projects.find(x => x.id === s.pid), i = +(s.step ?? s.unstep), all = p ? stepsOf(p).map(x => ({ ...x })) : [];
    if (!all[i]) return;
    if (s.unstep) { all.splice(i, 1); patch('projects', p.id, { steps: all }, 'انحذفت الخطوة'); }
    else { all[i] = all[i].done ? { t: all[i].t, done: false } : { t: all[i].t, done: true, doneAt: today() }; quiet('projects', p.id, { steps: all }); }
  } else if (s.fill) quiet('projects', s.pid, { steps: PLANS[s.fill][1].map(t => ({ t, done: false })), plan0: s.fill });
  else if (s.flip) { const f = data.files.find(x => x.id === s.flip); if (f) quiet('files', f.id, { state: f.state === 'done' ? 'draft' : 'done' }); }
  else if (s.claude) { const p = data.projects.find(x => x.id === s.claude); if (p) copy(projectText(p), 'انتسخ المشروع، الصقه في محادثة كلاود'); }
  else if (s.turn) {
    const i = data.ideas.find(x => x.id === s.id), text = String(i?.body || '');
    if (!i) return;
    if (s.turn === 'appt') { add('appt', {}, { idea: i.id }); $('say').value = text; fromText(text); }
    else if (s.turn === 'note') add('note', { body: text }, { idea: i.id });
    else ideaToProject(i);
  } else if (s.think) { const i = data.ideas.find(x => x.id === s.think); if (i) think(i); }
  else if (s.ok) approve(pending.filter(x => x.box === s.ok));
  else if (b.id === 'okall') approve([...pending]);
  else if (s.no) { const x = pending.find(o => o.box === s.no); if (x) refuse(x); }
  else if (s.fix) { const x = pending.find(o => o.box === s.fix); if (x) open(typeOf(x.type, x.next), x.id, x.next, { box: x.box }); }
  else if (s.back) { back = Math.min(0, back + +s.back); render(); }
  else if (b.id === 'report') { const { id: _, ...v } = data.prefs.find(x => x.id === 'report') || {}; open('report', 'report', v); }
  else if (s.edit === 'tunes') { const o = M.tunes.find(x => x.id === s.id); if (o) open('tune', o.id, o); }
  else if (s.edit) { const o = data[s.edit].find(x => x.id === s.id); if (o) open(s.edit === 'events' ? kindOf(o) : s.edit === 'replies' ? (o.wait ? 'wait' : 'reply') : TYPE_OF[s.edit], o.id, o); }
});
$('view').addEventListener('submit', e => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  const x = f.querySelector('input'), text = x.value.trim();
  if (!text) return x.focus();
  if (!db) return toast('الموقع مو متصل بالحفظ حاليًا. انتظر ثواني وجرّب.');
  x.value = '';
  if (f.dataset.form === 'news') return ask(newsPrompt(text));
  if (f.dataset.form === 'song') return addSong(text);
  if (f.dataset.form === 'quick') { add('appt'); $('say').value = text; fromText(text); }
  else if (f.dataset.form === 'idea') db.collection('ideas').doc().set({ body: text, created: new Date().toISOString() }).then(() => toast('انحفظت الفكرة'), er => { $('newidea').value = text; toast(why(er)); });
  else if (f.dataset.form === 'point') addPoints(sub(), [text]);
  else { const p = data.projects.find(o => o.id === f.dataset.pid); if (p) quiet('projects', p.id, { steps: [...stepsOf(p), { t: text, done: false }] }); }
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
// الرجوع ونافذة الكتابة مفتوحة: يسكرها إذا فاضية، وإذا كتبت فيها شي تبقى. وفي الحالتين تبقى في نفس الصفحة
let stay = false, was = '';
const draft = () => JSON.stringify([$('say').value, values()]);
addEventListener('hashchange', () => {
  if (location.hash.startsWith('#take/')) { taken = sub(); history.replaceState(null, '', location.pathname + location.search + '#today'); render(); return take(); }
  if (stay) { stay = false; return; }
  const d = ['think', 'paper', 'dlg', 'player'].map($).find(x => x.open);
  if (d) { stay = true; history.forward(); if (d === $('paper') || d === $('player') || d === $('dlg') && draft() === was) d.close(); return; }
  if ($('more').open) $('more').close();
  move(render); scrollTo(0, 0);
});
let last = today();
setInterval(() => { if (today() !== last) { if (sel === last) { sel = today(); ym = sel.slice(0, 7); } last = today(); render(); } }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('app').hidden) render(); });

/* ---------- صندوق الإيميل ---------- */
const working = new Set();
let boxed = [];
async function receive(docs) {
  boxed = docs;
  const wait = [];
  for (const doc of docs) {
    if (working.has(doc.box)) continue;
    const x = parse(doc), known = x && Object.hasOwn(PART, x.type);
    const old = known && (data[x.type].find(o => o.id === x.id) || gone[x.type]?.[x.id]);
    let next = null;
    if (known) {
      // المشروع يجي باسمه إذا كلاود ما يعرف رقمه عندك
      const name = x.data?.projectName, same = name && data.projects.find(p => norm(p.title) === norm(name));
      if (same) x.data.project = same.id;
      next = merge(x.type, x.data, old && (({ id, ...o }) => o)(old));
    }
    if (next && needsOk(x.type, x.data, old)) {
      const { box, ...raw } = doc;
      wait.push({ box, raw, type: x.type, id: x.id, next, old: !!old && !old.gone });
      continue;
    }
    working.add(doc.box);
    try {
      if (next) await db.doc(x.type + '/' + x.id).set(next);
      await db.doc('inbox/' + doc.box).delete();
    } catch {} finally { working.delete(doc.box); }
  }
  // لو وصل نفس البند مرتين، نعرض الأحدث
  pending = wait.filter((x, i) => !wait.some((o, j) => j !== i && o.type === x.type && o.id === x.id && (o.next.received > x.next.received || (o.next.received === x.next.received && j > i))));
  render();
}

/* ---------- الدخول ---------- */
let subs = [], mode = 'in';
const params = new URLSearchParams(location.search);
let oob = params.get('mode') === 'resetPassword' ? params.get('oobCode') : null;
const done = () => { oob = null; history.replaceState(null, '', location.pathname); };
const GATE = {
  in: ['ادخل برمزك', 'دخول', ''],
  forgot: ['استعادة الرمز', 'أرسل لي رابط الاستعادة', 'رجوع للدخول'],
  set: ['اختر رمز جديد', 'حفظ ودخول', 'رجوع للدخول'],
  code: ['اكتب رمز التحقق', 'تأكيد', 'ادخل بحساب ثاني']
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
  $('gpl').hidden = $('gsl').hidden = m === 'forgot' || m === 'code';
  $('gcl').hidden = $('gagain').hidden = m !== 'code';
  $('gforgot').hidden = $('gdemo').hidden = m !== 'in';
  $('gback').hidden = m === 'in';
  $('gel').hidden = m === 'set' || m === 'code';
  $('ge').required = m !== 'code';
  $('gpt').textContent = m === 'set' ? 'الرمز الجديد' : 'الرمز';
  $('gp').value = $('gc').value = '';
  $('gp').autocomplete = m === 'set' ? 'new-password' : 'current-password';
  say('');
}
$('gforgot').onclick = () => gate('forgot');
$('gback').onclick = () => { if (oob) { done(); location.reload(); } else if (mode === 'code') leave(); else gate('in'); };
$('gf').addEventListener('submit', async e => {
  e.preventDefault();
  if (mode === 'code') return confirmCode();
  const email = $('ge').value.trim(), raw = $('gp').value, stay = $('gs').checked;
  const pass = raw.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  if (mode === 'set' && pass.length < 4) return say('الرمز لازم يكون 4 خانات أو أكثر.', 1);
  if (mode === 'in' && !pass) return say('اكتب الرمز.', 1);
  $('gb').disabled = true;
  say('لحظة…');
  try {
    if (mode === 'forgot') {
      await reset(email);
      return say('إذا الإيميل مسجل، بيوصلك رابط. اختر منه رمز جديد من 6 خانات أو أكثر، وتقدر تحط فيه حروف ورموز. شيّك على البريد غير المرغوب.');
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

/* رمز التحقق اللي ينرسل على الإيميل بعد كل دخول */
const CODE = {
  spent: 'خلصت محاولاتك على هذا الرمز. اطلب رمز جديد.',
  old: 'الرمز انتهت مدته. اطلب رمز جديد.',
  limit: 'طلبت رموز كثيرة. جرّب بعد كم ساعة.',
  server: 'ما قدرنا نرسل الرمز. جرّب مرة ثانية.'
};
let guest = null, turn = 0, retried = false, ticking;
const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').slice(0, 6);
function again(wait) {
  clearInterval(ticking);
  const show = () => { $('gagain').disabled = wait > 0; $('gagain').textContent = 'أرسله مرة ثانية' + (wait > 0 ? ` بعد ${wait}` : ''); if (wait-- <= 0) clearInterval(ticking); };
  show();
  if (wait >= 0) ticking = setInterval(show, 1000);
}
async function sendCode(more) {
  const now = turn;
  say('نرسل لك الرمز…'); again(60);
  try {
    // الاتصال كان ضعيف؟ يمكن هذا الدخول مؤكد من قبل
    if (await passed(guest)) return now === turn && start(guest);
    const r = await verify(guest, more);
    if (now !== turn) return;
    if (r.error === 'login') return leave();
    again(r.sent ? r.wait : 0);
    if (r.sent) { say('أرسلناه على إيميل الحساب، وصالح 10 دقايق. ما لقيته؟ شيّك على البريد غير المرغوب.'); $('gc').focus(); } else say(CODE[r.error] || CODE.server, 1);
  } catch { if (now === turn) { again(0); say('ما ضبط الاتصال. جرّب مرة ثانية.', 1); } }
}
async function confirmCode() {
  const now = turn, code = digits($('gc').value);
  if (code.length < 6) return say('الرمز 6 أرقام.', 1);
  if ($('gb').disabled) return;
  $('gb').disabled = true;
  say('لحظة…');
  try {
    const r = await verify(guest, { code });
    if (now !== turn) return;
    if (r.done) return start(guest);
    if (r.error === 'login') return leave();
    $('gc').value = '';
    if (r.error === 'spent' || r.error === 'old') again(0);
    say(r.error === 'wrong' ? `الرمز غلط. باقي لك ${r.left === 1 ? 'محاولة وحدة' : r.left === 2 ? 'محاولتين' : r.left + ' محاولات'}.` : CODE[r.error] || 'ما ضبط الاتصال. جرّب مرة ثانية.', 1);
    $('gc').focus();
  } catch { if (now === turn) say('ما ضبط الاتصال. جرّب مرة ثانية.', 1); } finally { $('gb').disabled = false; }
}
$('gagain').onclick = () => { $('gc').value = ''; sendCode({ again: true }); };
$('gc').addEventListener('input', () => { const v = digits($('gc').value); if (v !== $('gc').value) $('gc').value = v; if (v.length === 6) confirmCode(); });

const show = id => { for (const x of ['boot', 'gate', 'app']) $(x).hidden = x !== id; };
function stop() {
  turn++;
  subs.forEach(f => f());
  subs = []; db = null; pending = []; boxed = [];
  for (const c in data) { data[c] = []; delete got[c]; delete gone[c]; }
  opened = null; mychat = false; M.closeTunes();
  $('q').value = asking = '';
  for (const id of ['dlg', 'more', 'think', 'paper', 'player']) if ($(id).open) $(id).close();
  $('toast').hidden = true;
  clearInterval(ticking);
  status(); render(); // ما تبقى بيانات في الصفحة بعد الخروج
}
async function check(user) {
  const now = turn;
  let ok = false;
  guest = user;
  try { ok = await passed(user); } catch { /* sendCode يعيد السؤال ويوضح المشكلة */ }
  if (now !== turn) return;
  if (ok) return start(user);
  show('gate'); gate('code'); sendCode();
}
onUser(user => {
  stop();
  const d = new Date();
  $('gnum').textContent = d.getDate();
  $('gday').textContent = DAYS[d.getDay()] + '، ' + MON[d.getMonth()] + ' ' + d.getFullYear();
  if (user && !oob) return check(user);
  show('gate');
  if (!oob) return gate('in');
  gate('set'); say('لحظة…'); $('gb').disabled = true;
  resetEmail(oob).then(e => { $('ge').value = e; say(''); $('gp').focus(); }, x => { done(); gate('forgot'); say(AUTH[x?.code] || 'ما ضبط الاتصال. افتح الرابط مرة ثانية.', 1); }).finally(() => $('gb').disabled = false);
});
function start(user) {
  const now = turn;
  clearInterval(ticking);
  show('app'); render(); loadFeed(); whose(user);
  db = dbFor(user.uid);
  M.openTunes(user.uid, render, DEMO).then(use => { if (now === turn) use?.(); }, e => console.warn(e));
  const slow = setTimeout(() => status('التحميل ماخذ وقت. تأكد من الاتصال.'), 10000), all = Object.keys(data);
  const lost = e => {
    if (now !== turn) return;
    clearTimeout(slow);
    // هذا الدخول ما تأكد برمز، فنطلبه
    if (e?.code === 'permission-denied' && !retried) { retried = true; forget(); stop(); return check(user); }
    status('انقطع الاتصال ببياناتك. حدّث الصفحة.');
  };
  subs.push(() => clearTimeout(slow));
  let inbox = null;
  for (const c of all) subs.push(db.collection(c).onSnapshot(s => {
    const list = s.docs.map(x => ({ ...x.data(), id: x.id }));
    data[c] = list.filter(x => !x.gone);
    gone[c] = Object.fromEntries(list.filter(x => x.gone).map(x => [x.id, x]));
    if (!s.metadata.fromCache) got[c] = 1;
    if (all.every(k => got[k])) {
      clearTimeout(slow); status(); tellLater(); setTimeout(take);
      // الدمج يبدأ بعد ما توصل كل البيانات، عشان ما نكتب فوق شي ما شفناه
      if (!inbox) { inbox = db.collection('inbox').onSnapshot(i => receive(i.docs.map(x => ({ ...x.data(), box: x.id }))), () => {}); subs.push(inbox); } else if (boxed.length) receive(boxed);
    }
    render();
  }, lost));
}

$('out').innerHTML = icon('out') + '<span>خروج</span>';
$('ask').innerHTML = icon('ask') + '<span>اكتب لكلاود</span>';
paintTheme();

/* ---------- التحديث التلقائي ---------- */
// الجوال يخلي الموقع مفتوح بنسخته القديمة. فكل ما فتحته أو رجعت له نسأل عن آخر نسخة، ونفتحها إذا ما كنت تكتب.
const VERSION = Number(new URL(import.meta.url).searchParams.get('v')), FRESH = 'my-day-fresh';
const writing = () => busy || M.state().playing || oob || saving() || document.querySelector('dialog[open]') || [...document.querySelectorAll('input:not([type=checkbox], [type=radio]), textarea')].some(x => x.offsetParent && !x.closest('dialog') && x.value !== x.defaultValue);
let asked = 0;
async function refresh() {
  if (document.hidden || Date.now() - asked < 60000) return;
  asked = Date.now();
  try {
    // reload يبدل النسخة المحفوظة عند المتصفح، وإلا يرجع يفتح القديمة
    const r = await fetch(location.pathname + location.search, { cache: 'reload' });
    if (!r.ok || !(Number((await r.text()).match(/app\.js\?v=(\d+)/)?.[1]) > VERSION)) return;
  } catch { return; }
  // تكتب أو تحفظ الحين؟ نسأل مرة ثانية أول ما ترجع للموقع
  if (writing()) return void (asked = 0);
  // محاولة وحدة كل 5 دقايق، عشان ما يدخل في إعادة فتح متكررة
  if (Date.now() - Number(sessionStorage.getItem(FRESH) || 0) < 300000) return;
  sessionStorage.setItem(FRESH, Date.now());
  location.reload();
}
document.addEventListener('visibilitychange', refresh);
addEventListener('pageshow', refresh);
addEventListener('focus', refresh);
refresh();
