import config from './config.js?v=4';
import { onUser, enter, reset, leave, resetEmail, setPass, dbFor, saving, passed, verify, forget, remind, stays, onFail, login, revoke, lastCopy, keepCopy, wipe } from './store.js?v=57';
import { DAYS, MON, pad, iso, D, plus, diff, today, nowTime, minute, t12, span, dlong, dshort, days, away, weekStart, REP, repeats, inWeeks, occurs, times, repText, mins, clockOf, slot, clash, free, spread } from './days.js?v=57';
import { norm, wordsOf, score, paint } from './search.js?v=57';
import pages from './pages.js?v=57';
import desk, { stickers, stick } from './desk.js?v=57';
import night, { nextDay, sort, as } from './night.js?v=57';
import { stock, trial, pin, current, tidy } from './update.js?v=57';
import { merge, parse, needsOk } from './inbox.js?v=57';
import { read } from './sentence.js?v=57';
import { setMoon } from './hijri.js?v=57';
import { setSpot } from './prayer.js?v=57';
import { ratios, num } from './ratios.js?v=57';
import { rewriteText, deckText, cvText, storyText, readRewrite } from './training.js?v=57';
import { pack, unpack } from './backup.js?v=57';
import { nudgeText, postDraft, postPrompt, finished, prepText, readPoints, askLink, askFits } from './words.js?v=57';
import { islamic, matches, newsPrompt, isNews } from './occasions.js?v=57';
import news, { load as loadNews, pings } from './news.js?v=57';
import * as M from './music.js?v=57';
import { plan, rides, agenda, SPAN, works, address, unplug } from './alerts.js?v=57';
import { readMap, spotIn, way, hudhud, twin } from './maps.js?v=57';
import features, { shown as allowed, flip as flipped, count as running, nameOf as featureName, setDemo, TOTAL } from './features.js?v=57';
import pictures, { shrink, fileOf, listOf as picsOf, LIMIT } from './pics.js?v=57';
import freshPage from './fresh.js?v=57';
import offPage, { offdays } from './offdays.js?v=57';
import certPage from './certs.js?v=57';
import lingo from './lingo.js?v=57';
import loanPage from './loan.js?v=57';
import versusPage from './versus.js?v=57';
import placePage, { guess } from './places.js?v=57';
import voice from './voice.js?v=57';
import mindMap, { grow, worth, mindText, paint as paintMind } from './mind.js?v=57';
import weekFile from './weekpdf.js?v=57';
import tour from './tour.js?v=57';
import stocksPage from './stocks.js?v=57';
import folioPage, { int } from './folio.js?v=57';
import pricePage, { isPrice } from './prices.js?v=57';
import barOf from './bar.js?v=57';
import duesPage from './dues.js?v=57';
import storyPage from './story.js?v=57';
import outingPage from './outing.js?v=57';
import { readClose, afterClose, trim, table, probe, cash } from './market.js?v=57';

const VERSION = Number(new URL(import.meta.url).searchParams.get('v'));
const $ = id => document.getElementById(id);
const ROOT = document.documentElement;
const DEMO = 'demo' in ROOT.dataset; // نسخة التجربة ما تغير إعدادات الجهاز
const CHECK = DEMO && parent !== window && new URLSearchParams(location.search).has('check'); // نسخة جديدة تنفحص قبل ما تنفتح لك
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- الثوابت ---------- */
const TABS = [['today', 'اليوم'], ['calendar', 'التقويم'], ['agenda', 'المواعيد'], ['replies', 'الردود'], ['tasks', 'المهام'], ['projects', 'المشاريع'], ['ideas', 'الأفكار'], ['notes', 'الملاحظات'], ['links', 'الروابط'], ['exams', 'الاختبارات'], ['week', 'الجدول'], ['logs', 'سجل التدريب'], ['certs', 'شهاداتي'], ['words', 'كلمات الشغل'], ['loan', 'حاسبة التمويل'], ['stocks', 'أسهمي'], ['folio', 'المحفظة التجريبية'], ['story', 'قصة شركة'], ['habits', 'العادات'], ['night', 'قبل النوم'], ['music', 'الأغاني'], ['news', 'الأخبار'], ['people', 'الأشخاص'], ['places', 'أماكني'], ['outing', 'فعاليات'], ['review', 'مراجعة الأسبوع'], ['fresh', 'جديد يومي'], ['prefs', 'الإعدادات']];
// يومك فوق، والباقي في الأدراج
const DRAWERS = [['شغلي', ['tasks', 'projects', 'ideas', 'notes', 'links']], ['الدراسة والتدريب', ['exams', 'week', 'logs', 'certs']], ['متابعتي', ['habits', 'night', 'music', 'news', 'people', 'places', 'outing', 'review', 'fresh', 'prefs']], ['المالية والسوق', ['stocks', 'folio', 'story', 'loan', 'words']]];
const KIND = { appt: 'موعد', exam: 'اختبار', other: 'شخصي' };
const FIXED = { islam: ['مناسبة إسلامية', 'c-green'], match: ['مباراة', 'c-amber'], off: ['إجازة رسمية', 'c-green'] }; // يجيبها الموقع لحاله، وما تتعدل
const TYPES = { appt: 'موعد', task: 'مهمة', exam: 'اختبار', other: 'مناسبة شخصية', cls: 'حصة بالجدول', note: 'ملاحظة', link: 'رابط', person: 'شخص', reply: 'تذكير بالرد', wait: 'أنتظر ردهم', habit: 'عادة', log: 'يوم تدريب', project: 'مشروع', file: 'ملف', idea: 'فكرة', company: 'بطاقة شركة', cat: 'تصنيف', song: 'أغنية', mix: 'بلاي ليست', cert: 'شهادة', place: 'مكان', word: 'كلمة', loan: 'عرض تمويل', stock: 'شركة تتابعها' };
const COL = { appt: 'events', task: 'tasks', exam: 'events', other: 'events', cls: 'classes', note: 'notes', link: 'links', person: 'people', reply: 'replies', wait: 'replies', habit: 'habits', log: 'logs', project: 'projects', file: 'files', idea: 'ideas', company: 'companies', cat: 'cats', report: 'prefs', formal: 'logs', song: 'songs', mix: 'mixes', cert: 'certs', place: 'places', word: 'words', loan: 'loans', stock: 'stocks' };
const TYPE_OF = { tasks: 'task', classes: 'cls', notes: 'note', links: 'link', people: 'person', habits: 'habit', logs: 'log', projects: 'project', files: 'file', ideas: 'idea', companies: 'company', cats: 'cat', songs: 'song', mixes: 'mix', certs: 'cert', places: 'place', words: 'word', loans: 'loan', stocks: 'stock' };
const NEW_ON = { tasks: 'task', exams: 'exam', week: 'cls', notes: 'note', links: 'link', people: 'person', replies: 'reply', habits: 'habit', logs: 'log', projects: 'project', ideas: 'idea', prefs: 'cat', music: 'song', night: 'task', certs: 'cert', places: 'place', words: 'word' };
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
const SHADES = { berry: 'عنابي', blue: 'أزرق', green: 'أخضر', purple: 'بنفسجي', orange: 'برتقالي', teal: 'فيروزي' }; // لون الموقع
const GOAL = { 7: 'كل يوم', 6: '6 مرات بالأسبوع', 5: '5 مرات بالأسبوع', 4: '4 مرات بالأسبوع', 3: '3 مرات بالأسبوع', 2: 'مرتين بالأسبوع', 1: 'مرة بالأسبوع' };
const MAPF = ['map', 'رابط المكان من قوقل مابز أو هدهد', 'url'];
const EVENT = [['title', 'العنوان', 'text', 1], ['date', 'التاريخ', 'date', 1], ['until', 'إلى تاريخ', 'date'], ['time', 'من الساعة', 'time'], ['end', 'إلى الساعة', 'time'], ['repeat', 'التكرار', 'rep'], ['with', 'مع مين', 'person'], ['place', 'المكان', 'text'], MAPF, ['project', 'المشروع', 'proj'], ['cat', 'التصنيف', 'cat'], ['note', 'تفاصيل', 'area']];
const FORM = {
  appt: EVENT,
  other: EVENT,
  task: [['title', 'المهمة', 'text', 1], ['date', 'يومها', 'date'], ['time', 'الساعة', 'time'], ['repeat', 'التكرار', 'rep'], ['project', 'المشروع', 'proj'], ['cat', 'التصنيف', 'cat'], ['note', 'تفاصيل', 'area']],
  step: [['t', 'الخطوة', 'text', 1], ['due', 'تاريخها', 'date']],
  exam: [['title', 'المادة', 'text', 1], ['date', 'التاريخ', 'date', 1], ['time', 'من الساعة', 'time'], ['end', 'إلى الساعة', 'time'], ['place', 'المكان', 'text'], MAPF, ['cat', 'التصنيف', 'cat'], ['note', 'المقرر أو تفاصيل', 'area']],
  cls: [['title', 'المادة', 'text', 1], ['day', 'اليوم', { ...DAYS }], ['start', 'من الساعة', 'time', 1], ['end', 'إلى الساعة', 'time'], ['place', 'القاعة أو المكان', 'text']],
  note: [['title', 'العنوان', 'text'], ['body', 'الملاحظة', 'area', 1], ['pics', 'الصور', 'pics'], ['project', 'المشروع', 'proj'], ['cat', 'التصنيف', 'cat'], ['pinned', 'ثبّتها فوق', 'chk']],
  link: [['title', 'الاسم', 'text', 1], ['url', 'الرابط', 'url', 1], ['group', 'التصنيف', 'text'], ['project', 'المشروع', 'proj']],
  song: [['url', 'رابط الأغنية', 'url', 1], ['title', 'اسمها', 'text'], ['artist', 'الفنان', 'text']],
  tune: [['title', 'اسمها', 'text', 1], ['artist', 'الفنان', 'text']],
  mix: [['title', 'اسم البلاي ليست', 'text', 1], ['ids', 'أغانيها', 'songs']],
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
  cert: [['title', 'اسم الشهادة', 'text', 1], ['org', 'من أي جهة', 'text'], ['date', 'تاريخها', 'date'], ['until', 'تنتهي، وخلها فاضية إذا ما تنتهي', 'date'], ['pics', 'صورتها', 'pics'], ['no', 'رقمها', 'text'], ['url', 'رابط التحقق منها', 'url'], ['remind', 'نبهني قبل ما تنتهي بـ 30 يوم', 'chk']],
  word: [['en', 'الكلمة بالإنجليزي', 'text', 1], ['ar', 'معناها', 'text', 1], ['note', 'شرحها', 'area'], ['line', 'جملة فيها', 'text']],
  loan: [['title', 'سمّه عشان تعرفه، مثل اسم البنك', 'text', 1], ['price', 'السعر', 'money', 1], ['down', 'الدفعة الأولى', 'money'], ['years', 'كم سنة', 'money', 1], ['rate', 'النسبة %', 'money', 1], ['kind', 'نوع النسبة', { flat: 'ثابتة', less: 'متناقصة' }]],
  stock: [['why', 'ليش تهمك هذي الشركة؟', 'area'], ['shares', 'كم سهم عندك منها؟ (اختياري)', 'number']],
  place: [['title', 'اسم المكان', 'text', 1], MAPF, ['group', 'وش نوعه', { food: 'قهوة ومطاعم', study: 'دراسة', work: 'شغل', sport: 'رياضة', fun: 'طلعات', other: 'ثاني' }], ['want', 'ناوي أجربه، ما رحت له للحين', 'chk'], ['note', 'ملاحظتك عنه', 'area']],
  cat: [['name', 'اسم التصنيف', 'text', 1], ['color', 'اللون', 'color']],
  report: [['name', 'اسمك', 'text', 1], ['org', 'جهة التدريب', 'text', 1], ['dept', 'القسم', 'text'], ['boss', 'المشرف', 'text'], ['style', 'وش يطلع في التقرير', { mine: 'كلامي مثل ما كتبته', formal: 'الصياغة الرسمية' }]],
  formal: [['text', 'الصق الصياغة هنا', 'area', 1]]
};
const ICON = {
  words: 'M4 6.5h9M8.5 4v2.5M11.5 6.5c-.8 4-3.5 7-7 8.5M6 9.5c1.5 3 4 4.8 6.5 5.5M12.5 20l4-9.5 4 9.5M14 16.8h5',
  loan: 'M6 3.5h12v17H6zM9 7h6M9 11.5h.01M12 11.5h.01M15 11.5h.01M9 14.5h.01M12 14.5h.01M15 14.5h.01M9 17.5h.01M12 17.5h.01M15 17.5h.01',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alarm: 'M12 6.5a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 10v3.8l2.5 1.6M4 6.5l3-2.5M20 6.5l-3-2.5',
  star: 'M12 4l2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.6l-5.1 2.8L8 13.8 3.8 9.9l5.7-.7z',
  story: 'M12 7c-2.5-1.8-5.5-2-8.5-1.5v12.7c3-.5 6-.3 8.5 1.5 2.5-1.8 5.5-2 8.5-1.5V5.500c-3-.5-6-.3-8.500 1.500M12 7v12.500',
  hall: 'M4 20V9.5L12 4l8 5.500V20M2.500 20h19M9.500 20v-6h5v6M8 10.500h8',
  basket: 'M4 10h16l-1.800 9.500H5.800zM8 10l3-5.500M16 10l-3-5.500M10 13v3.500M14 13v3.500',
  outing: 'M3.500 7.500h17v3a1.800 1.800 0 0 0 0 3.500v3h-17v-3a1.800 1.800 0 0 0 0-3.500zM14.500 7.500v2M14.500 11.500v2M14.500 15.500v1.500',
  stocks: 'M4 19.5h16M6.5 16v-4M11 16V8M15.5 16v-6M20 16V5M4.5 7.5l4-3 3 2 4-3.5',
  folio: 'M4 8h16v11H4zM9 8V5h6v3M4 12.5h16M12 11.2v2.6',
  sound: 'M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
  certs: 'M4 5h16v11h-5M4 5v11h5M7.5 8.5h6M12 12.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6M10.2 18l-.7 3.5 2.5-1.5 2.5 1.5-.7-3.5',
  places: 'M12 21c-4-4-6.5-7.3-6.5-10.7a6.5 6.5 0 0 1 13 0C18.5 13.7 16 17 12 21M12 8a2.4 2.4 0 1 0 0 4.8A2.4 2.4 0 0 0 12 8',
  fresh: 'M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9zM18.5 15.5v5M16 18h5',
  camera: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4zM12 10a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8',
  image: 'M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 2.5-2.5L20 17.5M15.5 8.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6',
  share: 'M12 15V4M8 7.5 12 3.5l4 4M6 11.5v8h12v-8',
  go: 'M14.5 6l-6 6 6 6',
  back: 'M9.5 6l6 6-6 6',
  tasks: 'M4 7l2 2 3.5-3.5M4 16l2 2 3.5-3.5M13 7.5h7M13 16.5h7',
  trash: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5',
  pin: 'M12 21c-4-4-6.5-7.3-6.5-10.7a6.5 6.5 0 0 1 13 0C18.5 13.7 16 17 12 21M12 8a2.4 2.4 0 1 0 0 4.8A2.4 2.4 0 0 0 12 8',
  warn: 'M12 4.5 21 19.5H3zM12 10v4M12 16.8h.01',
  phone: 'M7.5 3.5h9v17h-9zM11 17.5h2',
  laptop: 'M5.5 5.5h13v10h-13zM3 19h18',
  person: 'M12 11.5a3.7 3.7 0 1 0 0-7.4 3.7 3.7 0 0 0 0 7.4M5 20c.5-4 3.2-6 7-6s6.5 2 7 6',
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
  up: 'M12 19V5.5M5.5 12 12 5.5l6.5 6.5',
  upload: 'M12 15.5V4.5M7.5 9 12 4.5 16.5 9M5 15.5V19.5h14v-4',
  close: 'M7 7l10 10M17 7 7 17',
  less: 'M5 12h14',
  mic: 'M12 3.5a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3',
  print: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',
  pdf: 'M6 3.5h8l4 4v13H6zM14 3.5V8h4M9 12.5h6M9 16h6',
  mind: 'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M10.2 10.2 6.9 6.9M13.800 10.2l3.300-3.300M10.2 13.800l-3.300 3.300M13.800 13.800l3.300 3.300M5.500 4a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400M18.500 4a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400M5.500 16.600a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400M18.500 16.600a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400',
  find: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.4 15.4 20 20',
  dark: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5',
  night: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5',
  light: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4',
  out: 'M14 5H6v14h8M10.5 12H20M17 8.5l3.5 3.5-3.5 3.5'
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

/* ---------- البيانات ---------- */
// مزاياي: isOn('الميزة') يقول شغالة أو أخفيتها. والمخفي بياناته موجودة، بس live ما يعطيها أحد
setDemo(DEMO);
const isOn = id => allowed(data.prefs, id);
const OWNER = { tasks: 'tasks', projects: 'projects', files: 'files', companies: 'firms', ideas: 'ideas', notes: 'notes', links: 'links', classes: 'week', logs: 'logs', habits: 'habits', songs: 'music', mixes: 'music', people: 'people', replies: 'replies', cats: 'cats', certs: 'certs', places: 'places', words: 'words', loans: 'loan', stocks: 'stocks', trades: 'folio' };
const live = c => !OWNER[c] || isOn(OWNER[c]) ? data[c] : [];
// القسم أو نوع الإضافة يتبع أي ميزة
const PAGE_OF = { meet: 'meet', replies: 'replies', tasks: 'tasks', projects: 'projects', ideas: 'ideas', notes: 'notes', links: 'links', exams: 'exams', week: 'week', logs: 'logs', habits: 'habits', night: 'night', music: 'music', news: 'news', people: 'people', review: 'review', fresh: 'fresh', certs: 'certs', places: 'places', words: 'words', loan: 'loan', versus: 'versus', stocks: 'stocks', folio: 'folio', story: 'story', outing: 'outing' };
const views = () => [['month', 'شهر'], ['hours', 'بالساعات'], ['off', 'الإجازات'], ['fixed', 'المناسبات']].filter(x => x[0] === 'fixed' ? isOn('islam') || isOn('match') : isOn(x[0]));
const pageOn = t => t === 'calendar' ? views().some(x => x[0] !== 'fixed') : !PAGE_OF[t] || isOn(PAGE_OF[t]);
const tabsOn = () => TABS.filter(x => pageOn(x[0]));
const KIND_OF = { task: 'tasks', exam: 'exams', cls: 'week', note: 'notes', link: 'links', person: 'people', reply: 'replies', wait: 'await', habit: 'habits', log: 'logs', project: 'projects', file: 'files', idea: 'ideas', company: 'firms', cat: 'cats', song: 'music', mix: 'mixes', cert: 'certs', place: 'places', word: 'words', loan: 'loan', stock: 'stocks' };
const canAdd = k => !KIND_OF[k] || isOn(KIND_OF[k]);
const data = { events: [], classes: [], notes: [], links: [], people: [], replies: [], habits: [], logs: [], projects: [], files: [], ideas: [], companies: [], cats: [], prefs: [], songs: [], mixes: [], tasks: [], certs: [], places: [], words: [], loans: [], stocks: [], trades: [] };
let pending = []; // اللي جا من محادثة كلاود وينتظر موافقتك
const gone = {}; // بنود جت من الإيميل وانحذفت، نتذكرها عشان ما ترجع
const got = {}, fresh = {}; // got: وصلنا شي نعرضه ونعدله، و fresh: جا من السيرفر نفسه
let bin = [], gadgets = [], me = ''; // سلة المحذوفات، والأجهزة الداخلة، ورقم دخول هذا الجهاز
let db = null, sel = today(), ym = sel.slice(0, 7);

// الجواب ينحفظ لين تتغير بياناته أو تتغير الدقيقة، لأن نفس القايمة تنحسب عشرات المرات في الرسمة الوحدة. اللي ياخذها ما يعدل عليها، يرتب نسخة منها
const memo = (f, ...cols) => {
  let key = [], kept = new Map();
  return (x = '') => {
    const now = [minute(), feed, ...cols.map(c => data[c])];
    if (now.some((v, i) => v !== key[i])) { key = now; kept = new Map(); }
    if (!kept.has(x)) kept.set(x, f(x));
    return kept.get(x);
  };
};
const order = (a, b) => a < b ? -1 : a > b ? 1 : 0; // للتواريخ والأوقات، أسرع بكثير من localeCompare
const AR = new Intl.Collator('ar');

const over = (e, s) => {
  const t = today();
  if (s !== t) return s < t;
  const x = e.end && e.end > e.time ? e.end : e.end ? '' : e.time;
  return !!x && x < nowTime();
};
const nexts = new WeakMap(); // البند ما يتغير بعد ما يوصل، فنحسب موعده الجاي مرة كل دقيقة
const nextOf = e => {
  const now = today() + nowTime(), old = nexts.get(e);
  if (old?.now === now) return old.s;
  const s = findNext(e);
  nexts.set(e, { now, s });
  return s;
};
const findNext = e => {
  if (!e.date) return null;
  // الفترة الطويلة تطلع يوم بدايتها، وبعدها يوم نهايتها، وما تزاحم مواعيد كل يوم
  if (e.until) return e.date >= today() ? e.date : e.until >= today() ? e.until : null;
  if (!repeats(e)) return over(e, e.date) ? null : e.date;
  return times(e, today(), 2).find(s => !over(e, s)) || null;
};
const byTime = (a, b) => order(a.time || a.start || '', b.time || b.start || '');
// المناسبات الإسلامية ومباريات النصر: مو من بياناتك، وتقدر تخفيها من مزاياي
const sector = () => data.prefs.find(p => p.id === 'site')?.sector === 'work' ? 'work' : 'bank'; // إجازات البنوك أو القطاع الخاص
let feed = {}, fixedAt = '', islam = [], games = [];
function fixed() {
  if (fixedAt !== today()) { fixedAt = today(); islam = islamic(plus(fixedAt, -400), 1200, feed.moon); games = matches(feed.matches); }
  return [...(isOn('islam') ? islam : []), ...(isOn('match') ? games : []), ...(isOn('off') ? offdays(sector()) : [])];
}
async function loadFeed() {
  try { const r = await fetch('nassr.json', { cache: 'no-cache' }); if (r.ok) { feed = await r.json(); fixedAt = ''; setMoon(feed.moon); draw(); tellLater(); } } catch { /* المناسبات تنحسب بدونه، والمباريات تطلع مع أول اتصال */ }
}
const eventsOn = memo(s => [...data.events, ...fixed()].filter(e => occurs(e, s)).sort(byTime), 'events', 'prefs');
const classesOn = memo(n => live('classes').filter(c => +c.day === n).sort(byTime), 'classes', 'prefs');
const coming = memo(() => data.events.map(e => ({ e, s: nextOf(e) })).filter(x => x.s).sort((a, b) => order(a.s, b.s) || byTime(a.e, b.e)), 'events');
const byDue = (a, b) => order(String(a.due || ''), String(b.due || ''));
const waiting = memo(() => live('replies').filter(r => !r.done && !r.wait).sort(byDue), 'replies', 'prefs'); // عليّ أرد
const awaiting = memo(() => isOn('await') ? data.replies.filter(r => !r.done && r.wait).sort(byDue) : [], 'replies', 'prefs'); // أنتظر ردهم
const repliesOn = s => [...waiting(), ...awaiting()].filter(r => s === today() ? r.due <= s : s > today() && r.due === s);
const catOf = o => o.cat ? live('cats').find(c => c.id === o.cat) : null;
const tint = c => 'c-' + (COLORS[c] ? c : 'gray');
const kindOf = e => KIND[e.kind] ? e.kind : 'other';
const tone = e => { if (e.fixed) return FIXED[e.kind][1]; const c = catOf(e); return c ? tint(c.color) : kindOf(e); };
const isWith = (p, name, email) => !!(p.email && email && norm(p.email) === norm(email)) || !!(name && norm(p.name) === norm(name));
const namesOf = e => String(e.with || '').split(/[،,]/).map(x => x.trim()).filter(Boolean); // الموعد ممكن يكون مع أكثر من شخص
const between = p => ({
  replies: [...waiting(), ...awaiting()].filter(r => isWith(p, r.from, r.email)),
  events: coming().filter(x => namesOf(x.e).some(n => isWith(p, n)))
});

/* ---------- قطع الواجهة ---------- */
const btn = (col, id, cls, html) => `<button type="button" class="${cls}" data-edit="${col}" data-id="${esc(id)}">${html}</button>`;
const head = t => `<div class="head"><h2>${t}</h2></div>`;
const EMPTY = { appt: 'agenda', task: 'tasks', exam: 'exams', cls: 'week', note: 'notes', link: 'links', person: 'people', reply: 'replies', wait: 'replies', habit: 'habits', log: 'logs', project: 'projects', song: 'music', cert: 'certs', place: 'places', word: 'words' };
const empty = (t, k) => `<div class="empty">${icon(EMPTY[k])}<p>${t}</p><button type="button" class="go" data-new="${k}">${k === 'wait' ? 'سجّل رد تنتظره' : 'أضف ' + TYPES[k]}</button></div>`;
const join = a => a.filter(Boolean).join('، ');
// خانة يوم في التقويم
function dayCell(s) {
  const t = today(), on = eventsOn(s), items = [...on.filter(e => e.kind !== 'off' || s === e.date).map(e => e.kind === 'off' ? [tone(e), e.title] : e.until && s !== e.date && s !== e.until ? [tone(e) + ' stretch', '', 1] : [tone(e), s === e.until && s !== e.date ? 'ينتهي: ' + e.title : e.title]), ...projectsOn(s).map(p => ['appt', 'تسليم: ' + p.title]), ...PG.todos().filter(x => x.due === s).map(x => ['other', x.title]), ...repliesOn(s).map(r => r.wait ? ['other', 'تابع: ' + r.title] : ['reply', 'رد: ' + r.title])].sort((a, b) => (a[2] || 0) - (b[2] || 0));
  return `<button type="button" class="day${on.some(e => e.kind === 'off') ? ' hol' : ''}${s.slice(0, 7) !== ym ? ' out' : ''}${s === t ? ' now' : ''}${s === sel ? ' sel' : ''}" data-day="${s}" aria-pressed="${s === sel}" aria-label="${dlong(s)}${items.length ? '، ' + items.length + (items.length > 2 ? ' بنود' : ' بند') : ''}"><b>${+s.slice(8)}</b>${items.slice(0, 3).map(([k, x]) => `<span class="pill ${k}">${esc(x)}</span>`).join('')}${items.length > 3 ? `<small>+${items.length - 3}</small>` : ''}</button>`;
}
const auto = x => x.mail && x.src !== 'chat' ? ' <span class="tag auto">من الإيميل</span>' : '';
const rich = s => esc(s).replace(/https:\/\/(?:(?!&#(?:34|39|60|62);)[^\s])+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);

const range = e => e.until ? `من ${dshort(e.date)} إلى ${dshort(e.until)} ${e.until.slice(0, 4)}` : '';
const projOf = o => o.project ? live('projects').find(p => p.id === o.project) : null;
const inProject = (col, id) => live(col).filter(o => o.project === id);
const projTag = o => { const p = projOf(o); return p && sub() !== p.id ? `<span class="tag auto">${esc(p.title)}</span> ` : ''; };
const catTag = o => { const c = catOf(o); return c ? `<span class="tag ${tint(c.color)}">${esc(c.name)}</span> ` : ''; };
const kindTag = e => e.fixed ? `<span class="tag ${FIXED[e.kind][1]}">${FIXED[e.kind][0]}</span>` : catTag(e) + (catOf(e) && e.kind !== 'exam' ? '' : `<span class="tag ${kindOf(e)}">${KIND[kindOf(e)]}</span>`);
// الموعد يفتح صفحته، والاختبار والمناسبة يفتحون للتعديل
const eventBtn = (e, cls, html) => e.fixed ? `<button type="button" class="${cls}" data-see="${e.date}">${html}</button>` : kindOf(e) === 'appt' && isOn('meet') ? `<a class="${cls}" href="#meet/${esc(encodeURIComponent(e.id))}">${html}</a>` : btn('events', e.id, cls, html);
// زر المكان: يفتح بهدهد. full: مكتوب عليه، وإلا دبوس جنب الموعد
const wayTo = (e, full) => {
  const w = way(e), t = w?.hudhud ? 'افتح بهدهد' : 'افتح المكان';
  return !w || !isOn('hudhud') ? '' : full ? `<a class="${full} way" href="${esc(w.url)}" target="_blank" rel="noopener">${icon('pin')}${t}</a>` : `<a class="pin" href="${esc(w.url)}" target="_blank" rel="noopener" aria-label="${t}: ${esc(e.title)}">${icon('pin')}</a>`;
};
const eventRow = (e, left) => `<li${way(e) ? ' class="at"' : ''}>` + eventBtn(e, 'row', `<small>${esc(left ?? (e.until && !e.time ? 'فترة' : e.kind === 'match' && !e.time ? 'ما تحدد الوقت' : span(e.time, e.end)))}</small><span><strong>${esc(e.title)}</strong>${kindTag(e)} ${projTag(e)}${auto(e)} <small>${esc(join([range(e), left != null && e.time ? span(e.time, e.end) : '', e.with ? 'مع ' + e.with : '', e.cup, e.hijri, e.moon ? 'حسب إعلان الرؤية' : '', e.place, repText(e)]))}</small>${e.note ? `<small style="display:block">${esc(e.note)}</small>` : ''}</span>`) + wayTo(e) + '</li>';
const classRow = c => '<li>' + btn('classes', c.id, 'row', `<small>${esc(span(c.start, c.end))}</small><span><strong>${esc(c.title)}</strong><small>${esc(join(['من الجدول', c.place]))}</small></span>`) + '</li>';
// إيميل الشخص من الرسالة نفسها، أو من خانة الأشخاص إذا أضفت الرد بيدك
const emailOf = r => r.email || (r.from && data.people.find(p => p.email && norm(p.name) === norm(r.from))?.email) || '';
const mailDay = r => r.received && r.src !== 'chat' ? iso(new Date(r.received)) : '';
const mailTime = r => { const n = new Date(r.received); return t12(pad(n.getHours()) + ':' + pad(n.getMinutes())); };
const replyRow = (r, left) => '<li>' + btn('replies', r.id, 'row', `<small>${esc(left ?? (r.wait ? 'تابع' : 'رد'))}</small><span><strong>${esc(r.title)}</strong><span class="tag ${r.wait ? 'auto' : 'reply'}">${r.wait ? (r.done ? 'ردوا' : 'تنتظر ردهم') : r.done ? 'رديت' : 'ينتظر ردك'}</span> <small>${esc(join([r.from, left == null && mailDay(r) && (r.wait ? 'أرسلت ' : 'وصلك ') + dlong(mailDay(r))]))}</small></span>`) + '</li>';
const ripeRow = r => `<li><button type="button" class="row" data-nudge="${esc(r.id)}"><small>تابع</small><span><strong>${esc(r.title)}</strong><span class="tag auto">ما جاك رد</span> <small>${esc(join([r.from, 'رسالة المتابعة جاهزة']))}</small></span></button></li>`;
const noteCard = n => `<article class="card"><div class="cardtop"><div><h3>${esc(n.title || 'ملاحظة')}</h3>${catTag(n)}${projTag(n)}${n.pinned ? '<small>مثبتة</small>' : ''}</div>${btn('notes', n.id, 'edit', 'تعديل')}</div>${isOn('pics') ? PICS.inside('notes', n, n.body, rich) : `<p>${rich(n.body)}</p>`}${isOn('mind') && worth(n) ? `<a class="sq tomind" href="#notes/${esc(encodeURIComponent(n.id))}">${icon('mind')}${n.mind ? 'خريطتها الذهنية' : 'خلها خريطة ذهنية'}</a>` : ''}</article>`;
const linkCard = l => {
  const text = `${esc(l.title)}<small>${esc(String(l.url || '').replace(/^https:\/\/(www\.)?/i, '').slice(0, 48))}</small>`;
  return `<div class="link">${/^https:\/\//i.test(l.url || '') ? `<a href="${esc(l.url)}" target="_blank" rel="noopener">${text}</a>` : `<div>${text}</div>`}${btn('links', l.id, 'edit', 'تعديل')}</div>`;
};
const dueText = r => { const n = diff(today(), r.due); return r.wait && n <= 0 ? '<span class="late">صار وقت تتابعهم</span>' : n < 0 ? `<span class="late">متأخر ${days(-n)}</span>` : away(n); };
const ripe = r => r.wait && !r.done && !!r.due && r.due <= today(); // جا وقت المتابعة
const howMany = n => n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n + (n <= 10 ? ' مرات' : ' مرة');
const replyCard = r => {
  const mail = emailOf(r), rows = [];
  if (mail) rows.push(['الإيميل', `<span dir="ltr">${esc(mail)}</span><button type="button" class="edit" data-copy="${esc(mail)}">انسخ</button>`]);
  if (mailDay(r)) rows.push([r.wait ? 'أرسلته' : 'وصلك', `${dlong(mailDay(r))}، ${mailTime(r)}`]);
  if (r.subject) rows.push(['عنوانه', `<bdi>${esc(r.subject)}</bdi>`]);
  if (r.due) rows.push([r.wait ? 'المتابعة' : 'التذكير', dueText(r)]);
  if (r.nudged?.length) rows.push(['تابعتهم', `${howMany(r.nudged.length)}، آخرها ${away(diff(today(), r.nudged.at(-1)))}`]);
  return `<article class="card reply-card"><div class="cardtop"><div><h3>${esc(r.title)}</h3><small>${esc(r.from || '')}</small></div>${btn('replies', r.id, 'edit', 'تعديل')}</div>${r.note ? `<p>${rich(r.note)}</p>` : ''}${rows.length ? `<dl class="contact">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
<div class="acts">${ripe(r) && isOn('nudge') ? `<button type="button" class="yes" data-nudge="${esc(r.id)}">رسالة المتابعة</button>` : ''}<button type="button" class="${ripe(r) && isOn('nudge') ? 'sq' : 'yes'}" data-done="${esc(r.id)}">${r.wait ? 'ردوا علي' : 'رديت'}</button>${r.wait && !ripe(r) && isOn('nudge') ? `<button type="button" class="sq" data-nudge="${esc(r.id)}">تابعهم الحين</button>` : ''}${/^https:\/\/mail\.google\.com\//.test(r.url || '') ? `<a class="sq" href="${esc(r.url)}" target="_blank" rel="noopener">افتح الإيميل</a>` : ''}<button type="button" class="sq" data-later="${esc(r.id)}">ذكرني بكرة</button></div></article>`;
};
const openReply = r => btn('replies', r.id, '', `<span class="tag ${r.wait ? 'auto' : 'reply'}">${r.wait ? 'تنتظره' : 'رد'}</span><span>${esc(r.title)}</span>`);
// skip: الموعد اللي فاتح صفحته، ما نكرره في بطاقة الشخص
const personCard = (p, skip) => {
  const b = between(p), rows = [];
  if (p.email) rows.push(['الإيميل', `<a href="mailto:${esc(encodeURIComponent(p.email).replace(/%40/g, '@'))}" dir="ltr">${esc(p.email)}</a>`]);
  if (p.phone) rows.push(['رقمه', `<a href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}" dir="ltr">${esc(p.phone)}</a>`]);
  if (p.social) rows.push(['حسابه', /^https:\/\//i.test(p.social) ? `<a href="${esc(p.social)}" target="_blank" rel="noopener" dir="ltr">${esc(p.social.replace(/^https:\/\/(www\.)?/i, ''))}</a>` : `<span dir="ltr">${esc(p.social)}</span>`]);
  const open = [...b.replies.map(openReply), ...b.events.filter(x => x.e.id !== skip).map(({ e, s }) => eventBtn(e, '', `<span class="tag ${tone(e)}">${away(diff(today(), s))}</span><span>${esc(e.title)}</span>`))];
  return `<article class="card"><div class="cardtop"><span class="face" aria-hidden="true">${PG.letter(p)}</span><div><h3><a href="#people/${esc(encodeURIComponent(p.id))}">${esc(p.name)}</a></h3><small>${esc(p.role || '')}</small></div>${btn('people', p.id, 'edit', 'تعديل')}</div>${rows.length ? `<dl class="contact">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}${p.note ? `<p>${rich(p.note)}</p>` : ''}${open.length ? `<div class="between">${open.join('')}</div>` : ''}</article>`;
};

/* الأغاني: ملفات الجهاز ثم الروابط، بترتيب الإضافة */
const songs = () => [...M.tunes, ...[...data.songs].sort((a, b) => String(a.created || '').localeCompare(String(b.created || '')))];
const plays = t => t.local || M.source(t.url).kind === 'audio'; // تشتغل من الموقع نفسه، مو بمشغل تطبيق ثاني
const artOf = t => /^(https:\/\/|data:image\/)/.test(t?.art || '') ? `<img src="${esc(t.art)}" alt="" loading="lazy">` : icon('music');
const songRow = (t, m) => {
  const s = t.local ? null : M.source(t.url), st = M.state(), on = (guestSong ? !inTube && guestSong : st.now)?.id === t.id;
  const body = `<span class="art">${artOf(t)}</span><span><strong><bdi>${esc(t.title)}</bdi></strong><small>${esc(join([t.artist, s?.name]))}</small></span>`;
  return `<li${on ? ' class="on"' : ''}>${s?.kind === 'out' && web(t.url) ? `<a href="${esc(t.url)}" target="_blank" rel="noopener">${body}</a>` : `<button type="button" data-song="${esc(t.id)}"${on ? ' aria-current="true"' : ''}>${body}</button>`}${m ? `<button type="button" class="edit" data-unmix="${esc(t.id)}" aria-label="شيل من البلاي ليست: ${esc(t.title)}">شيلها</button>` : btn(t.local ? 'tunes' : 'songs', t.id, 'edit', 'تعديل')}</li>`;
};
/* البلاي ليست: أرقام أغاني بترتيبها. الملفات محفوظة في جهاز واحد، فاللي مو في هذا الجهاز نعدّه ولا نشيله من القائمة */
const mixIds = m => Array.isArray(m?.ids) ? m.ids : [];
const mixSongs = m => { const l = songs(); return mixIds(m).map(id => l.find(t => t.id === id)).filter(Boolean); };
// أغنية انحذفت ما تنحسب، وملف من جهاز ثاني ينحسب
const mixAway = m => mixIds(m).filter(id => id.startsWith('f-') && !M.tunes.some(t => t.id === id)).length;
const songsText = n => n === 1 ? 'أغنية' : n === 2 ? 'أغنيتين' : n + (n <= 10 ? ' أغاني' : ' أغنية');
const mixRow = m => `<li${mixOn?.id === m.id && (guestSong || M.state().now) ? ' class="on"' : ''}><a href="#music/${esc(encodeURIComponent(m.id))}"><span class="art">${artOf(mixSongs(m).find(t => t.art))}</span><span><strong><bdi>${esc(m.title)}</bdi></strong><small>${(n => n ? songsText(n) : 'فاضية')(mixSongs(m).length + mixAway(m))}</small></span></a>${mixSongs(m).length ? `<button type="button" class="round" data-mix="${esc(m.id)}" aria-label="شغّل: ${esc(m.title)}">${icon('play')}</button>` : ''}</li>`;

/* المشاريع والملفات */
const web = u => /^https:\/\//i.test(u || '');
const stepsOf = p => Array.isArray(p.steps) ? p.steps : [];
const active = memo(() => live('projects').filter(p => (p.state || 'active') === 'active').sort((a, b) => order(a.due || '9', b.due || '9') || AR.compare(String(a.title), String(b.title))), 'projects', 'prefs');
const projectsOn = s => active().filter(p => p.due === s);
const dueNote = p => { if (!p.due) return ''; const n = diff(today(), p.due); return p.state === 'done' ? 'التسليم ' + dshort(p.due) : n < 0 ? `<span class="late">فات تسليمه ${away(n)}</span>` : 'التسليم ' + away(n); };
const bar = p => { const all = stepsOf(p), n = all.filter(x => x.done).length; return all.length ? `<div class="prog" role="img" aria-label="خلص ${n} من ${all.length}"><i style="width:${n / all.length * 100}%"></i></div><small>${n} من ${all.length} خطوات</small>` : '<small>بدون خطوات للحين</small>'; };
const todoLine = x => `<li>${x.href ? `<a class="row" href="${esc(x.href)}">` : `<button type="button" class="row" ${x.edit}>`}<small>مهمة</small><span><strong>${esc(x.title)}</strong><small>${esc(x.sub)}</small></span>${x.href ? '</a>' : '</button>'}</li>`;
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
const ideaCard = i => `<article class="card"><div class="cardtop"><div>${VERDICT[i.verdict] ? `<span class="tag ${VERDICT[i.verdict][1]}">${VERDICT[i.verdict][0]}</span> ` : ''}<small>${esc(when(i.created || i.received))}</small></div>${btn('ideas', i.id, 'edit', 'تعديل')}</div><p>${rich(i.body)}</p>${answers(i).length ? `<details class="thought"><summary>إجاباتك (${answers(i).length} من ${HATS.length})</summary><dl>${answers(i).map(([k, t]) => `<dt>${t}</dt><dd>${rich(i.think[k])}</dd>`).join('')}</dl></details>` : ''}${isOn('think') ? `<div class="acts turn"><button type="button" class="yes" data-think="${esc(i.id)}">${answers(i).length ? 'كمّل التفكير فيها' : 'فكّر فيها قبل تبدأ'}</button></div>` : ''}<div class="acts turn"><small>حوّلها إلى</small>${[['project', 'مشروع'], ['appt', 'موعد'], ['note', 'ملاحظة']].filter(([k]) => canAdd(k) && (k !== 'project' || isOn('turn'))).map(([k, t]) => `<button type="button" class="sq" data-turn="${k}" data-id="${esc(i.id)}">${t}</button>`).join('')}</div></article>`;
// نص المشروع كامل عشان تلصقه في محادثة كلاود ويكمل من وين وقفت
const projectText = p => [`مشروع: ${p.title}`, p.about && 'المطلوب: ' + p.about, p.due && 'التسليم: ' + p.due, p.people && 'معي فيه: ' + p.people, stepsOf(p).length && 'الخطوات:\n' + stepsOf(p).map(x => (x.done ? '[تم] ' : '[باقي] ') + x.t + (x.due ? '، يوم ' + x.due : '')).join('\n'), inProject('files', p.id).length && 'الملفات:\n' + inProject('files', p.id).map(f => `${f.name} (${FSTATE[f.state] || FSTATE.draft})${f.note ? '، ' + f.note : ''}\n${f.url}`).join('\n')].filter(Boolean).join('\n');

/* اللي ينتظر موافقتك من محادثة كلاود */
const PART = { events: 'المواعيد', replies: 'الردود', people: 'الأشخاص', projects: 'المشاريع', files: 'الملفات', ideas: 'الأفكار', notes: 'الملاحظات', links: 'الروابط', habits: 'العادات', tasks: 'المهام' };
const nameOf = v => v.title || v.name || v.body || '';
const typeOf = (col, v) => col === 'events' ? kindOf(v) : col === 'replies' ? (v.wait ? 'wait' : 'reply') : TYPE_OF[col];
// الأيام الملغية اللي تطيح على أيام التكرار، مثل الإجازات
const offDays = v => { const l = times({ ...v, skip: [] }, v.date, 400).filter(s => v.skip?.includes(s)); return l.slice(0, 12).map(s => dshort(s).replace(' ', '\u00a0')).join('، ') + (l.length > 12 ? ` و${l.length - 12} غيرها` : ''); };
const pendCard = x => {
  const v = x.next, p = v.project && data.projects.find(o => o.id === v.project), rows = [
    ['القسم', v.kind === 'exam' ? 'الاختبارات' : PART[x.type]], [repeats(v) ? 'أول مرة' : 'اليوم', v.date && (v.until ? range(v) : dlong(v.date))], ['التكرار', repeats(v) && esc(repText(v))], ['بدون', repeats(v) && offDays(v)], ['الوقت', v.time && span(v.time, v.end)], ['المكان', v.place && esc(v.place)], ['الموقع', wayTo(v, 'lnk')], ['مع', v.with && esc(v.with)],
    ['مين', v.from && esc(v.from)], ['التسليم', x.type === 'projects' && v.due && dlong(v.due)], ['التذكير', x.type === 'replies' && v.due && dlong(v.due)], ['المشروع', p && esc(p.title)], ['الخطوات', v.steps?.length && esc(v.steps.map(s => s.t).join('، '))], ['النقاط', v.points?.length && esc(v.points.map(s => s.t).join('، '))], ['الرابط', web(v.url) && `<a href="${esc(v.url)}" target="_blank" rel="noopener">افتحه</a>`], ['تفاصيل', (v.note || v.about || v.role || v.title && v.body) && esc(v.note || v.about || v.role || v.body)]
  ].filter(r => r[1]);
  return `<article class="card pend"><h3>${esc(String(nameOf(v)).slice(0, 140))}</h3>${x.old ? '<small>تحديث لشي موجود عندك</small>' : ''}<dl class="contact">${rows.map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl><div class="acts"><button type="button" class="yes" data-ok="${esc(x.box)}">أضفه</button><button type="button" class="sq" data-fix="${esc(x.box)}">عدّل أول</button><button type="button" class="edit" data-no="${esc(x.box)}">لا تضيفه</button></div></article>`;
};
const pendBox = () => pending.length ? `<section class="box wait"><div class="head"><h2>ينتظر موافقتك (${pending.length})</h2>${pending.length > 1 ? '<button type="button" class="sq" id="okall">أضف الكل</button>' : ''}</div><p class="calm">هذي جت من محادثتك مع كلاود، وما تدخل جدولك إلا إذا وافقت.</p><div class="cards">${pending.map(pendCard).join('')}</div></section>` : '';

/* العادات: كل عادة تحفظ أيامها، والأسبوع يبدأ الأحد */
const inWeek = (h, start) => { const end = plus(start, 6); return (h.done || []).filter(d => d >= start && d <= end).length; };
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
  return `<article class="card"><div class="cardtop"><div><h3>${esc(h.title)}</h3><small>هالأسبوع ${inWeek(h, start)} من ${+h.goal || 7}${isOn('streak') && streak(h) ? '، ' + streak(h) : ''}</small></div>${btn('habits', h.id, 'edit', 'تعديل')}</div><div class="ticks">${DAYS.map((d, i) => { const s = plus(start, i); return `<span${s > today() ? ' class="off"' : ''}><small>${d.replace('ال', '')}</small>${tick(h, s, D(s).getDate())}</span>`; }).join('')}</div>${isOn('hmap') ? PG.habitMap(h, tint(h.color)) : ''}</article>`;
};
let showFormal = false; // وش يعرض السجل: كلامك أو الصياغة. كلامك ما يتغير أبدًا
const stale = l => !!l.formal && l.formal.of !== [l.did, l.learned || ''].join('\n');
const logCard = l => `<article class="card"><div class="cardtop"><div><h3>${dlong(l.date)}</h3><small>${esc(join([l.dept, +l.hours ? hours(+l.hours) : '']))}</small></div>${btn('logs', l.id, 'edit', 'تعديل')}</div>${showFormal && isOn('formal') && l.formal ? `<p>${rich(l.formal.did)}</p>${l.formal.learned ? `<p><strong>تعلمت:</strong> ${rich(l.formal.learned)}</p>` : ''}${stale(l) ? '<small class="late">غيّرت كلامك بعد هذي الصياغة</small>' : ''}` : `<p>${rich(l.did)}</p>${l.learned ? `<p><strong>تعلمت:</strong> ${rich(l.learned)}</p>` : ''}${showFormal && isOn('formal') ? '<small>ما له صياغة رسمية للحين، وهذا كلامك</small>' : ''}`}</article>`;
const hours = n => n === 1 ? 'ساعة' : n === 2 ? 'ساعتين' : n % 1 || n > 10 ? n + ' ساعة' : n + ' ساعات';
const logText = () => [...data.logs].sort((a, b) => String(a.date).localeCompare(String(b.date))).map(l => [join([dlong(l.date), l.dept, +l.hours ? hours(+l.hours) : '']), l.did, l.learned ? 'تعلمت: ' + l.learned : ''].filter(Boolean).join('\n')).join('\n\n');

const past = (label, items, row) => items.length ? `<details><summary>${label} (${items.length})</summary><ul class="list">${items.map(row).join('')}</ul></details>` : '';

/* وضع الاختبارات: يشتغل لحاله إذا أقرب اختبار بعد 14 يوم أو أقل، ويطفى بعد آخر اختبار */
const nextExams = () => data.events.filter(e => e.kind === 'exam' && nextOf(e)).sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b));
const examMode = () => { const n = nextExams()[0]; return !!n && diff(today(), n.date) <= 14; };
function examBox() {
  if (!isOn('season') || !isOn('exams') || !examMode()) return '';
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
const quickBar = () => !isOn('say') ? '' : `<form class="inline" data-form="quick"><label for="quick">أضف بجملة</label><input id="quick" type="text" autocomplete="off" enterkeyhint="go" placeholder="اكتب موعد أو مهمة، ومتى">${isOn('voice') ? `<button type="button" class="sq mic" id="mic2" aria-label="قلها بصوتك">${icon('mic')}</button>` : ''}<button class="go">أضف</button></form>`;

const dayList = s => [...eventsOn(s).filter(e => !e.until || s === e.date || s === e.until).map(e => [e.time || '', eventRow(e)]), ...classesOn(D(s).getDay()).map(c => [c.start || '', classRow(c)])].sort((a, b) => a[0].localeCompare(b[0])).map(x => x[1]).join('');
const canInstall = () => !matchMedia('(display-mode:standalone)').matches && !navigator.standalone;
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const swiped = () => { try { return !!localStorage.getItem('my-day-swiped'); } catch { return true; } };
const PG = pages({ memo, order, data, esc, icon, btn, join, empty, stepsOf, active, waiting, awaiting, eventsOn, classesOn, projectsOn, projOf, catOf, emailOf, namesOf, norm, ripe, isWith, nextOf, over, tone, kindOf, mailDay, rich, swiped: () => !isOn('swipe') || swiped(), hoursText: n => hours(n), dawn: () => NIGHT.dawn(), isOn, live });
const PICS = pictures({ esc, icon, read: id => db ? db.read('pics/' + id) : soon().then(ok => ok ? db.read('pics/' + id) : null) });
const NIGHT = night({ data, esc, icon, stick, join, eventBtn, btn, eventsOn, classesOn, stepsOf, todos: PG.todos, told: () => !!alerts().on, clashes: v => isOn('clash') ? clash(solid(v), taken4(v.date)) : [], isOn, live, canAdd });
const NEWS = news({ esc, icon, draw: () => draw(), demo: DEMO, isOn });
const NEWER = freshPage({ esc, icon, stick, is: isOn, demo: DEMO, match: (q, l) => {
  const t = wordsOf(q).filter(x => !['كيف', 'اسوي', 'وشلون', 'ابي'].includes(x)).slice(0, 8), all = l.map(([x, s]) => [t.reduce((n, w) => n + score([w], s), 0), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]);
  return all.filter(x => x[0] > all[0][0] / 2).map(x => x[1]);
} });
const training = () => data.events.filter(e => e.until && /تدريب/.test(e.title) && e.until >= today()).sort((a, b) => order(a.date, b.date))[0];
const OFFS = offPage({ esc, icon, list: () => offdays(sector()), training, told: () => !!alerts().on });
const CERTS = certPage({ data, got, live, esc, icon, stick, btn, join, empty, head, web: u => web(u), told: () => !!alerts().on, pic: c => picsOf(c)[0] ? PICS.tag(picsOf(c)[0]) : '', shot: c => PICS.inside('certs', { ...c, pics: picsOf(c).slice(0, 1) }, '', rich) });
const SPOTS = placePage({ data, got, memo, esc, icon, stick, btn, join, empty, head, norm, nextOf, over, order, rich });
const LINGO = lingo({ data, got, live, isOn, esc, icon, stick, btn, head, stories: () => NEWS.stories(), ready: () => NEWS.ready() });
const LOAN = loanPage({ data, live, esc, icon, btn, join });
const VS = versusPage({ live, isOn, canAdd, esc, icon, stick, btn, head });
if (DEMO) LOAN.load({ price: 100000, down: 20000, years: 5, rate: 4, kind: 'flat' });
// مصطلح اليوم ينحفظ أول ما ينعرض، عشان ما يتغير ولا يتكرر
function meetTerm() { const v = db && LINGO.see(); if (v) setTimeout(() => LINGO.see() && quiet('prefs', 'terms', v)); }
const MIND = mindMap({ esc, icon });
const TALE = storyPage({ data, esc, icon, draw: () => draw() });
const OUT = outingPage({ data, esc, icon, draw: () => draw(), eventsOn, classesOn, clashes: v => clash(v, taken4(v.date)), canAdd });
const DUES = {};
const STOCKS = stocksPage({ demo: DEMO, more: DUES, data, live, isOn, esc, icon, stick, btn, join, draw: () => { draw(); if ($('coq')?.value) picks(); }, stories: () => isOn('news') ? NEWS.stories() : [] });
Object.assign(DUES, duesPage({ data, live, isOn, esc, icon, S: STOCKS }));
DUES.told(() => !!alerts().on);
const FOLIO = folioPage({ data, esc, icon, stick, S: STOCKS });
const PRICES = pricePage({ esc, icon, draw: () => draw(), stories: () => NEWS.stories() });
const SHEET = weekFile({ live, isOn, esc, icon, eventsOn, classesOn, todos: PG.todos, kindOf, apple: () => isApple() });
const TOUR = tour({ box: $('tour'), esc, calm: () => calmly(), done: () => { if (db && !DEMO && !data.prefs.some(p => p.id === 'tour')) quiet('prefs', 'tour', { at: today() }); } });
// التطبيق المثبت على الآيفون ما له مايك، فالكيبورد يكفي
const EAR = voice({ keys: isApple() && !canInstall(), text: (t, end) => { if (!$('dlg').open) return; $('say').value = t; if (end) fromText(t); }, state: (on, t, keys) => { $('mic').setAttribute('aria-pressed', on); $('heard').hidden = !t; $('heard').innerHTML = t ? icon('mic') + `<span>${esc(t)}</span>` : ''; $('heard').classList.toggle('o', !!t && !on); if (keys) $('say').focus(); } });
// حساب جديد وفاضي: الجولة تطلع له مرة وحدة
function welcome() {
  if (DEMO || !db || !isOn('tour') || tab() !== 'today' || document.querySelector('dialog[open]') || data.prefs.some(p => p.id === 'tour') || pending.length || Object.keys(data).some(c => c !== 'prefs' && data[c].length)) return;
  TOUR.start();
}
let how = ''; // اللي تكتبه في "كيف أسوي"
const unfolded = new Set(); // أقسام مفتوحة في مزاياي
const sumNow = () => sumBy === 'week' || isOn({ month: 'sumup', both: 'months', pdf: 'pdf' }[sumBy]) ? sumBy : 'week';
const BAR = barOf({
  data, live, isOn, icon, esc, head, empty, btn, PG, SPOTS, AR, sides: id => NEWS.sides(id), segNow: at => at === 'calendar' ? calNow() : at === 'review' ? sumNow() : '',
  cards: {
    projOf, files: l => files(l), company: c => companyCard(c), versus: l => VS.button(l), project: p => projectCard(p), on: eventsOn, event: (e, left) => eventRow(e, left), next: nextOf, waiting, awaiting, reply: r => replyCard(r), replyRow: (r, t) => replyRow(r, t), note: n => noteCard(n), pics: picsOf, cert: c => CERTS.row(c), certText: () => CERTS.text(),
    report: () => logKit(), mix: m => mixRow(m), song: t => songRow(t), apps: () => songs().filter(t => !plays(t)), saved: () => savedNews(), look: () => lookBox() + shadeBox() + catBox(), bells: () => alertsBox() + roadBox() + carBox(), safe: () => (DEMO ? '' : PG.devices(devicesNow(), me)) + binBox() + backupBox()
  }
});
const DESK = desk({ bar: BAR, place: () => $('q').value.trim() || !pageOn(tab()) ? ['', ''] : [tab(), sub()], data, got, wayTo, tabs: tabsOn, DRAWERS, isOn, live, PG, esc, icon, btn, join, eventBtn, catTag, range, eventsOn, classesOn, projectsOn, repliesOn, coming, waiting, active, nextExams, kindOf, pending: () => pending, newNews: () => NEWS.fresh(), newFresh: () => NEWER.news(), isDark: () => isDark() });
// اللي انحذف ورجع من جهاز ثاني ما يطلع في السلة
const binNow = () => bin.filter(x => !(x.col in data) || !data[x.col].some(o => o.id === x.of));
// الدخول اللي بدون "خلني داخل" ينتهي مع إغلاق المتصفح، فما نعرضه بعد يوم
const devicesNow = () => gadgets.filter(d => d.id === me || d.stay || Date.now() - Date.parse(d.seen) < 864e5);
const seg = (name, l, now) => `<div class="seg inbar" role="group" aria-label="${name}">${l.map(([k, t]) => `<button type="button" data-seg="${k}" aria-pressed="${k === now}">${t}</button>`).join('')}</div>`;
let calBy = 'month', sumBy = 'week', mback = 0; // التقويم بالشهر أو بالساعات، والمراجعة بالأسبوع أو بالشهر
try { calBy = !DEMO && localStorage.getItem('my-day-cal') || 'month'; } catch {}
const wide = () => innerWidth > 860;
const calNow = () => views().some(x => x[0] === calBy) ? calBy : views()[0]?.[0];

/* حجم الخط والألوان والحركة: لهذا الجهاز بس، وتنقرأ في index.html قبل ما ترسم الصفحة */
const LOOK = 'my-day-look', SIZES = ['صغير', 'عادي', 'كبير', 'كبير جدًا'];
const look = () => ({ size: +(ROOT.dataset.size ?? 1), clear: 'clear' in ROOT.dataset, still: 'still' in ROOT.dataset });
function setLook(v) {
  const x = { ...look(), ...v };
  ROOT.dataset.size = x.size; ROOT.toggleAttribute('data-clear', x.clear); ROOT.toggleAttribute('data-still', x.still);
  if (!DEMO) try { localStorage.setItem(LOOK, JSON.stringify(x)); } catch {}
  render();
}
const lookBox = () => { const x = look(); return `<section class="box"><h3>الخط والقراءة</h3><div class="sizes" role="group" aria-label="حجم الخط">${SIZES.map((t, i) => `<button type="button" data-size="${i}" aria-pressed="${i === x.size}"><b aria-hidden="true">أ</b><small>${t}</small></button>`).join('')}</div><label class="chk"><input type="checkbox" data-look="clear"${x.clear ? ' checked' : ''}><span>ألوان أوضح للقراءة تحت الشمس</span></label><label class="chk"><input type="checkbox" data-look="still"${x.still ? ' checked' : ''}><span>بدون حركة</span></label><p class="calm">لهذا الجهاز بس.</p></section>`; };

const logKit = () => !['report', 'formal', 'deck', 'cv'].some(isOn) ? '' : `${isOn('report') ? '<div class="acts"><button type="button" class="sq" id="report">تقرير للطباعة</button><button type="button" class="sq" id="copylog">انسخ النص</button></div>' : ''}<div class="tools">${isOn('formal') ? '<section><h3>الصياغة الرسمية</h3><p class="calm">تنحفظ جنب كلامك، وكلامك يبقى مثل ما كتبته.</p><div class="acts"><button type="button" class="sq" id="copyformal">1. انسخ لكلاود</button><button type="button" class="sq" id="pasteformal">2. الصق الصياغة</button></div></section>' : ''}${isOn('deck') ? '<section><h3>العرض الختامي</h3><p class="calm">كلاود يسوي منه عرض PowerPoint لحاله، بدون ما يغير سجلك.</p><div class="acts"><button type="button" class="sq" id="copydeck">انسخ لكلاود</button></div></section>' : ''}${isOn('cv') ? '<section><h3>السيرة ولينكدإن</h3><p class="calm">كلاود يطلع من سجلك نقاط للسيرة أو منشور عن تدريبك، بالعربي والإنجليزي.</p><div class="acts"><button type="button" class="sq" id="copycv">انسخ لنقاط السيرة</button><button type="button" class="sq" id="copystory">انسخ للمنشور</button></div></section>' : ''}</div>`;
const savedNews = () => {
  const l = live('links').filter(isNews).sort((a, b) => String(b.received || b.created || '').localeCompare(String(a.received || a.created || '')));
  return `<form class="inline" data-form="news"><label for="newsq">ابحث عن خبر</label><input id="newsq" type="text" autocomplete="off" enterkeyhint="search" placeholder="اكتب الموضوع اللي تبي أخباره"><button class="go">ابحث</button></form><p class="calm">البحث عن موضوع معين يفتح لك محادثة مع كلاود.${mychat ? ` وإذا تبي تحفظ الخبر هنا بضغطة، ابحث من <a href="${esc(config.chat.url)}" target="_blank" rel="noopener">محادثة يومي</a>.` : ''}</p>` + (l.length ? `<div class="cards">${l.map(linkCard).join('')}</div>` : '<div class="empty">' + icon('news') + '<p>ما حفظت أخبار للحين.</p></div>');
};
const shadeBox = () => `<section class="box"><h3>لون الموقع</h3><div class="swatches">${Object.entries(SHADES).map(([c, t]) => `<button type="button" class="swatch" data-shade="${c}" aria-pressed="${c === shade()}"><i class="dot a-${c}"></i>${t}</button>`).join('')}</div></section>`;
const catBox = () => !isOn('cats') ? '' : `<section class="box"><h3>تصنيفاتي</h3><p class="calm">تختارها لأي موعد أو ملاحظة، ولونها يطلع في التقويم.</p>${data.cats.length ? `<div class="swatches">${data.cats.map(c => btn('cats', c.id, 'swatch', `<i class="dot ${tint(c.color)}"></i>${esc(c.name)}`)).join('')}</div>` : ''}<button type="button" class="sq" data-new="cat">أضف تصنيف</button></section>`;
const binBox = () => `<section class="box"><h3>سلة المحذوفات</h3><p class="calm">أي شي تحذفه يبقى فيها ${PG.KEEP} يوم وترجعه بضغطة.</p><a class="sq" href="#trash">افتح السلة${binNow().length ? ` (${binNow().length})` : ''}</a></section>`;
const V = {
  tasks: () => PG.tasks(),
  trash: () => PG.trash(binNow()),
  night: id => id === 'empty' && isOn('brain') ? NIGHT.empty(slept) : NIGHT.morning(),
  today() {
    const t = today(), next = dayList(plus(t, 1)), due = repliesOn(t), pinned = live('notes').filter(n => n.pinned);
    const training = data.events.some(e => e.until && /تدريب/.test(e.title) && t >= e.date && t <= e.until), logged = data.logs.some(l => l.date === t);
    const box = (title, body) => `<section class="box"><h2>${title}</h2>${body}</section>`;
    const projects = active().slice(0, 4), wd = new Date().getDay();
    // أقرب شي ويومك أول، وبعده الاختبارات، وبعدها الباقي
    const best = new Set([...PG.best().map(x => x.key), NIGHT.dawn()?.key]), todos = PG.todayTodos().filter(x => !best.has(x.key));
    const more = isOn('exams') && coming().find(x => x.e.kind === 'exam'), far = more && !examMode() && more !== coming()[0] ? `<p class="calm"><a href="#exams">${/^اختبار/.test(more.e.title) ? '' : 'اختبار '}${esc(more.e.title)} ${away(diff(t, more.s))}</a></p>` : '';
    const read = NEWS.brief();
    return (isOn('week7') ? DESK.week() : '') + NIGHT.strip() + `<div class="desk">${isOn('near') ? DESK.card() : ''}${pendBox()}${PG.top3()}${isOn('slips') ? DESK.slips() : ''}</div>` + far + quickBar() + `<div class="cols"><div>${todos.length ? box(PG.best().length ? 'باقي مهام اليوم' : 'مهام اليوم', `<ul class="todo">${todos.map(x => PG.todoRow(x)).join('')}</ul>`) : ''}</div><div>${due.length ? box('ردود ومتابعات', `<ul class="list">${due.map(r => ripe(r) && isOn('nudge') ? ripeRow(r) : replyRow(r)).join('')}</ul>`) : ''}</div></div>` + examBox()
      + `<div class="cols"><div>${read ? box(...read) : ''}${next ? box('بكرة', `<ul class="list">${next}</ul>`) : ''}${pinned.length ? box('ملاحظات مثبتة', `<div class="cards">${pinned.map(noteCard).join('')}</div>`) : ''}`
      + (projects.length ? box('مشاريعي', `<ul class="list">${projects.map(projectRow).join('')}</ul>`) : '')
      + '</div><div>'
      + (wd >= 4 && isOn('review') ? box('مراجعة الأسبوع', '<p class="calm">شوف وش خلصت ووش جايك.</p><a class="sq" href="#review">افتح المراجعة</a>') : '')
      + (!isOn('habits') ? '' : box('عاداتي', data.habits.length ? `<ul class="habits">${data.habits.map(habitRow).join('')}</ul>` : '<p class="calm">اختر عادة تتابعها كل يوم.</p><button type="button" class="sq" data-new="habit">أضف عادة</button>'))
      + (isOn('logs') && (training || logged || data.logs.length) ? box('سجل التدريب', logged ? '<p class="calm">سجلت يومك.</p>' : `<p class="calm">ما سجلت يومك للحين.</p><button type="button" class="sq" data-new="log" data-on="${t}">سجّل اليوم</button>`) : '')
      + '</div></div>';
  },
  projects(id) {
    const p = id && data.projects.find(x => x.id === id);
    if (p) return project(p);
    if (id && got.projects) return head('المشاريع') + '<div class="empty"><p>هذا المشروع محذوف.</p><a href="#projects">ارجع لمشاريعك</a></div>';
    const now = active(), rest = data.projects.filter(x => !now.includes(x)), loose = live('files').filter(f => !projOf(f)), firms = live('companies').filter(c => !projOf(c));
    return head('المشاريع') + (now.length ? `<div class="cards">${now.map(projectCard).join('')}</div>` : empty('اجمع كل شي يخص المشروع في مكان واحد: خطواته وملفاته ومواعيده.', 'project'))
      + (rest.length ? `<details><summary>خلصت أو موقفة (${rest.length})</summary><div class="cards">${rest.map(projectCard).join('')}</div></details>` : '')
      + (!isOn('files') ? '' : `<div class="head sec"><h2>ملفات بدون مشروع</h2><button type="button" class="sq" data-new="file">أضف ملف</button></div>` + (loose.length ? files(loose) : '<p class="calm">أي ملف ما ربطته بمشروع يطلع هنا.</p>')) + (firms.length ? `<div class="head sec"><h2>شركات بدون مشروع</h2></div><div class="cards firms">${firms.map(companyCard).join('')}</div>${VS.button(firms)}` : '');
  },
  ideas() {
    const l = [...data.ideas].sort((a, b) => (a.verdict === 'no') - (b.verdict === 'no') || String(b.created || b.received || '').localeCompare(String(a.created || a.received || '')));
    return head('صندوق الأفكار') + `<form class="inline" data-form="idea"><label for="newidea">فكرة جديدة</label><input id="newidea" type="text" autocomplete="off" enterkeyhint="done" placeholder="اكتبها مثل ما جت في بالك"><button class="go">احفظ</button></form>` + (l.length ? `<div class="cards">${l.map(ideaCard).join('')}</div>` : '<p class="calm">اكتب الفكرة بسرعة، وبعدين حوّلها لمشروع أو موعد أو ملاحظة.</p>');
  },
  review() {
    const parts = [['week', 'الأسبوع'], ['month', 'الشهر'], ['both', 'شهر بشهر'], ['pdf', 'PDF']].filter(x => x[0] === 'week' || isOn({ month: 'sumup', both: 'months', pdf: 'pdf' }[x[0]])), now = parts.some(x => x[0] === sumBy) ? sumBy : 'week', by = parts.length > 1 ? seg('وش تراجع', parts, now) : '';
    if (now === 'month') return by + PG.month(mback);
    if (now === 'both') return by + PG.versus(mback);
    if (now === 'pdf') return by + SHEET.page();
    const t = today(), a = plus(weekStart(t), 7 * back), z = plus(a, 6), end = z < t ? z : t, inside = d => !!d && d >= a && d <= z;
    const li = (left, title, sub) => `<li><div class="row"><small>${left}</small><span><strong>${esc(title)}</strong>${sub ? `<small>${esc(sub)}</small>` : ''}</span></div></li>`;
    const ul = l => `<ul class="list">${l.map(x => x[1]).join('')}</ul>`;
    const list = l => { l.sort((x, y) => x[0].localeCompare(y[0])); return l.length < 6 ? ul(l) : ul(l.slice(0, 4)) + `<details class="kit"><summary>الباقي (${l.length - 4})</summary>${ul(l.slice(4))}</details>`; };
    const box = (title, l, none, at) => `<section class="box" id="r-${at}"><h2>${title}</h2>${l.length ? list(l) : `<p class="calm">${none}</p>`}</section>`;
    const stat = (n, label, at, cls = '') => `<button type="button" class="${cls}" data-to="r-${at}"><b>${n}</b><small>${label}</small></button>`;
    const wd = s => DAYS[D(s).getDay()];
    const did = [];
    for (let s = a; s <= end; s = plus(s, 1)) eventsOn(s).filter(e => !e.fixed && !e.until && over(e, s)).forEach(e => did.push([s, li(wd(s), e.title, KIND[kindOf(e)])]));
    live('replies').filter(x => x.done && inside(x.doneAt)).forEach(x => did.push([x.doneAt, li(wd(x.doneAt), x.title, x.wait ? 'وصلك ردهم' : 'رديت' + (x.from ? ' على ' + x.from : ''))]));
    live('projects').forEach(p => stepsOf(p).filter(x => x.done && inside(x.doneAt)).forEach(x => did.push([x.doneAt, li(wd(x.doneAt), x.t, 'من ' + p.title)])));
    live('tasks').forEach(x => { const l = [...(x.history || []), x.done && x.doneAt].filter(inside); l.forEach(d => did.push([d, li(wd(d), x.title, 'مهمة')])); });
    live('files').forEach(f => { const d = f.updated && iso(new Date(f.updated)); if (inside(d)) did.push([d, li(wd(d), f.name, 'ملف تحدّث')]); });
    const late = [];
    if (!back) {
      waiting().filter(x => x.due && x.due < t).forEach(x => late.push([x.due, li(dshort(x.due), x.title, x.from ? 'رد على ' + x.from : 'رد')]));
      awaiting().filter(x => x.due && x.due < t).forEach(x => late.push([x.due, li(dshort(x.due), x.title, 'تابع ' + (x.from || 'معهم'))]));
      active().filter(p => p.due && p.due < t).forEach(p => late.push([p.due, li(dshort(p.due), p.title, 'فات موعد تسليمه')]));
      PG.todos().filter(x => x.due && x.due < t).forEach(x => late.push([x.due, li(dshort(x.due), x.title, x.step ? x.sub : 'مهمة')]));
    }
    // أيام التدريب من الأحد إلى الخميس اللي ما انكتب لها سجل
    if (isOn('logs')) for (let s = a; s <= end; s = plus(s, 1)) if (s < t && D(s).getDay() < 5 && data.events.some(e => e.until && /تدريب/.test(e.title) && s >= e.date && s <= e.until) && !data.logs.some(l => l.date === s)) late.push([s, li(dshort(s), 'سجل التدريب ناقص', wd(s))]);
    const next = [];
    if (!back) for (let i = 1; i <= 7; i++) {
      const s = plus(t, i);
      eventsOn(s).filter(e => !e.until || s === e.date || s === e.until).forEach(e => next.push([s + (e.time || ''), li(i === 1 ? 'بكرة' : dshort(s), e.title, join([wd(s), span(e.time, e.end), e.place]))]));
      PG.todos().filter(x => x.due === s).forEach(x => next.push([s, li(i === 1 ? 'بكرة' : dshort(s), x.title, x.step ? x.sub : 'مهمة')]));
      projectsOn(s).forEach(p => next.push([s, li(i === 1 ? 'بكرة' : dshort(s), p.title, 'تسليم مشروع')]));
      [...waiting(), ...awaiting()].filter(x => x.due === s).forEach(x => next.push([s, li(i === 1 ? 'بكرة' : dshort(s), x.title, x.wait ? 'متابعة' : 'رد')]));
    }
    const logs = live('logs').filter(l => inside(l.date)), h = logs.reduce((n, l) => n + (+l.hours || 0), 0);
    const habits = live('habits').map(x => { const n = inWeek(x, a), g = +x.goal || 7; return `<li><div class="row"><small>${n} من ${g}</small><span><strong>${esc(x.title)}</strong><div class="prog" role="img" aria-label="${n} من ${g}"><i style="width:${Math.min(1, n / g) * 100}%"></i></div></span></div></li>`; }).join('');
    return by + `<div class="head"><h2>${back === 0 ? 'هالأسبوع' : back === -1 ? 'الأسبوع الماضي' : 'أسبوع ' + dshort(a)}</h2><button type="button" class="sq" data-back="-1">اللي قبله</button>${back ? '<button type="button" class="sq" data-back="1">اللي بعده</button>' : ''}</div><p class="hint">من ${dlong(a)} إلى ${dlong(z)}</p><div class="stats wide">${stat(did.length, 'خلصت', 'did')}${late.length || !back ? stat(late.length, late.length ? 'تأخر' : 'ما تأخر شي', 'late', late.length ? 'bad' : '') : ''}${back ? '' : stat(next.length, 'جايك', 'next')}</div><div class="cols"><div>${box('وش خلصت', did, 'ما انسجل شي خلص هالأسبوع.', 'did')}${back ? '' : box('وش جايك خلال 7 أيام', next, 'ما عندك شي الأسبوع الجاي.', 'next')}</div><div>${late.length || !back ? box('وش تأخر', late, 'ما عندك شي متأخر.', 'late') : ''}${habits ? `<section class="box"><h2>عاداتك</h2><ul class="list">${habits}</ul></section>` : ''}${logs.length ? `<section class="box"><h2>التدريب</h2><p class="calm">سجلت ${days(new Set(logs.map(l => l.date)).size)}${h ? '، مجموعها ' + hours(h) : ''}.</p></section>` : ''}</div></div>${isOn('trends') ? trends() : ''}`;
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
${logKit() ? `<details class="kit"><summary>التقرير والعرض</summary>${logKit()}</details>` : ''}
${isOn('formal') && list.some(l => l.formal) ? `<div class="kinds switch" role="group" aria-label="وش تعرض"><button type="button" data-words="mine" aria-pressed="${!showFormal}">كلامي</button><button type="button" data-words="formal" aria-pressed="${showFormal}">الصياغة الرسمية</button></div>` : ''}` + Object.entries(weeks).map(([w, l]) => `<h3 class="group">أسبوع ${dshort(w)}</h3><div class="cards wide">${l.map(logCard).join('')}</div>`).join('');
  },
  fresh: id => NEWER.page(id, how),
  words: id => LINGO.page(id),
  loan: id => LOAN.page(id),
  stocks: id => STOCKS.page(id),
  folio: id => FOLIO.page(id),
  story: id => TALE.page(id),
  outing: id => OUT.page(id),
  versus: id => VS.page(id),
  certs: id => CERTS.page(id),
  places: id => SPOTS.page(id),
  prefs(id) {
    if (id === 'mine') return features({ esc, icon, stick, is: isOn }, data.prefs, unfolded);
    return head('الإعدادات') + `<section class="box"><a class="mine" href="#prefs/mine">${stick('prefs')}<span><strong>مزاياي</strong><small>${running(isOn)} من ${TOTAL} شغالة. أخفِ اللي ما تحتاجه الحين، وترجعه متى ما تبي.</small></span>${icon('go')}</a></section>` + (isOn('tour') ? `<section class="box"><a class="mine" href="#today/tour">${stick('tour')}<span><strong>جولة تعريف</strong><small>تأشر لك على كل زر وتشرحه، في أقل من دقيقة.</small></span>${icon('go')}</a></section>` : '') + updateBox() + alertsBox() + roadBox() + carBox() + lookBox() + shadeBox() + catBox()
      + (DEMO ? '' : PG.devices(devicesNow(), me)) + binBox()
      + backupBox()
      + (canInstall() ? `<section class="box"><h3>ثبّته كتطبيق</h3>${installer ? '<p class="calm">يطلع لك مع تطبيقاتك ويفتح بدون شريط المتصفح.</p><button type="button" class="go" id="install">ثبّت</button>' : `<p class="calm">${isApple() ? 'افتح الموقع في Safari، اضغط زر المشاركة، ثم "إضافة إلى الشاشة الرئيسية".' : 'من جوالك: في iPhone افتحه في Safari، اضغط زر المشاركة ثم "إضافة إلى الشاشة الرئيسية". في أندرويد افتحه في Chrome، ومن القائمة اختر "تثبيت التطبيق".'} أول مرة تفتحه من الأيقونة ادخل برمزك وعلّم على "خلني داخل".</p>`}</section>` : '');
  },
  news(id) {
    if (isPrice(id) && isOn('gold')) return PRICES.page(id);
    return (isOn('gold') ? PRICES.strip() : '') + (!id ? LINGO.card() : '') + NEWS.page(id) + (alerts().news || DEMO || !remind || !isOn('newsping') ? '' : '<p class="calm"><a class="lnk" href="#prefs">فعّل إشعار لما تجهز الأخبار</a></p>') + (isOn('archive') ? NEWS.archive(id) : '') + (!isOn('saved') ? '' : '<div class="head sec"><h2>أخبار حفظتها</h2></div>' + savedNews());
  },
  calendar() {
    const by = views().length > 1 ? seg('شكل التقويم', views(), calNow()) : '';
    if (calNow() === 'fixed') return `<div class="head"><h2>المناسبات الجاية</h2>${by}</div>` + BAR.fixed(fixed());
    if (calNow() === 'off') return `<div class="head"><h2>الإجازات الجاية</h2>${by}</div>` + OFFS.page(sector(), !!data.prefs.find(p => p.id === 'site')?.offping);
    if (calNow() === 'hours') return `<div class="head"><h2>${MON[+sel.slice(5, 7) - 1]}</h2>${by}<span class="trio"><button type="button" class="sq" data-mv="-1">السابق</button><button type="button" class="sq" data-mv="0">اليوم</button><button type="button" class="sq" data-mv="1">التالي</button></span></div>` + PG.hours(sel, wide());
    const [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1), start = plus(iso(first), -first.getDay()), t = today();
    const cells = Math.ceil((first.getDay() + new Date(y, m, 0).getDate()) / 7) * 7;
    let grid = DAYS.map(d => `<div class="dow">${d.replace('ال', '')}</div>`).join('');
    for (let i = 0; i < cells; i++) grid += dayCell(plus(start, i));
    const list = [...eventsOn(sel).map(e => [e.time || '', eventRow(e)]), ...classesOn(D(sel).getDay()).map(c => [c.start || '', classRow(c)]), ...projectsOn(sel).map(p => ['', projectRow(p)]), ...PG.todos().filter(x => x.due === sel).map(x => [x.time, todoLine(x)]), ...repliesOn(sel).map(r => ['~', replyRow(r)])].sort((a, b) => a[0].localeCompare(b[0])).map(x => x[1]).join('');
    const month = fixed().filter(e => e.date.slice(0, 7) === ym).sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b));
    return `<div class="cal"><section><div class="head"><h2>${MON[m - 1]} ${y}</h2>${by}<span class="trio"><button type="button" class="sq" data-mv="-1">السابق</button><button type="button" class="sq" data-mv="0">اليوم</button><button type="button" class="sq" data-mv="1">التالي</button></span></div><div class="grid" id="grid">${grid}</div>${month.length ? `<h3 class="group">مناسبات الشهر</h3><ul class="list">${month.map(e => eventRow(e, DAYS[D(e.date).getDay()] + ' ' + D(e.date).getDate())).join('')}</ul>` : ''}</section><section><h3>${dlong(sel)}</h3><small>${away(diff(t, sel))}</small>${list ? `<ul class="list">${list}</ul>` : '<p style="padding-block:14px">ما عندك شي في هذا اليوم.</p>'}<button type="button" class="sq" style="margin-top:12px" data-new="appt" data-on="${sel}">إضافة في هذا اليوم</button></section></div>`;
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
    const w = waiting(), a = awaiting(), done = data.replies.filter(r => r.done && (!r.wait || isOn('await'))).sort((a, b) => String(b.received || b.due).localeCompare(String(a.received || a.due)));
    return head('تنتظر ردك') + (w.length ? `<div class="cards">${w.map(replyCard).join('')}</div>` : empty('ما فيه أحد ينتظر ردك.', 'reply')) + (!isOn('await') ? '' : '<div style="height:32px"></div>' + head('أنتظر ردهم') + (a.length ? `<div class="cards">${a.map(replyCard).join('')}</div>` : empty('ما تنتظر رد من أحد.', 'wait'))) + past('خلصت', done, r => replyRow(r, r.received ? dlong(iso(new Date(r.received))) : ''));
  },
  people(id) {
    const p = id && data.people.find(x => x.id === id);
    if (p) return PG.person(p);
    if (id && got.people) return head('الأشخاص') + '<div class="empty"><p>هذا الشخص محذوف.</p><a href="#people">ارجع للأشخاص</a></div>';
    if (!data.people.length) return head('الأشخاص') + empty('ما أضفت أحد للحين.', 'person');
    const weight = p => { const b = between(p); return b.replies.length * 100 + b.events.length; };
    const list = data.people.map(p => [weight(p), p]).sort((a, b) => b[0] - a[0] || AR.compare(String(a[1].name), String(b[1].name)));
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
  notes(id) {
    const one = id && isOn('mind') && data.notes.find(x => x.id === id);
    if (one) return MIND.page(one);
    const n = [...data.notes].sort((a, b) => !!b.pinned - !!a.pinned || String(b.updated || '').localeCompare(String(a.updated || '')));
    return head('ملاحظاتي') + (n.length ? `<div class="cards">${n.map(noteCard).join('')}</div>` : empty('ما كتبت ملاحظات للحين.', 'note'));
  },
  music(id) {
    const mix = id && isOn('mixes') && data.mixes.find(x => x.id === id);
    if (mix) return mixPage(mix);
    const all = songs(), mixes = [...data.mixes].sort((a, b) => AR.compare(String(a.title), String(b.title))), own = all.filter(plays), apps = isOn('songlinks') ? all.filter(t => !plays(t)) : [];
    return head('الأغاني') + `<div class="feed"><button type="button" class="go" id="upload">${icon('upload')}ارفع من جهازك</button>${!isOn('songlinks') ? '' : `<form class="inline" data-form="song"><label for="newsong">رابط أغنية</label><input id="newsong" type="text" inputmode="url" dir="ltr" autocomplete="off" enterkeyhint="go" placeholder="https://"><button class="sq">أضف الرابط</button></form>`}</div>
<p class="calm">الملفات تنحفظ في هذا الجهاز فقط${isOn('songlinks') ? '، والروابط تطلع لك في كل أجهزتك' : ''}.</p>`
      + (isOn('mixes') && (all.length || mixes.length) ? `<div class="head sec"><h2>البلاي ليست</h2><button type="button" class="sq" data-new="mix">بلاي ليست جديدة</button></div>` + (mixes.length ? `<ul class="songs">${mixes.map(mixRow).join('')}</ul>` : '<p class="calm">اختر أغاني وحطها مع بعض، وتشتغل وتتكرر لين توقفها.</p>') : '')
      + (own.length ? `<div class="head sec"><h2>أغانيك</h2><button type="button" class="go" id="playall">شغّل الكل</button></div>${M.safe === false && isApple() && canInstall() ? `<p class="calm">الآيفون ممكن يمسح ملفاتك لو ما فتحت يومي 7 أيام. <a class="lnk" href="#prefs">ثبّته كتطبيق</a> وارفعها منه، وتبقى عندك.</p>` : ''}<ul class="songs">${own.map(t => songRow(t)).join('')}</ul>` : '')
      + (apps.length ? `<div class="head sec"><h2>من التطبيقات</h2></div><ul class="songs">${apps.map(t => songRow(t)).join('')}</ul>` : '')
      + (all.length ? '' : `<div class="empty">${icon('music')}<p>ما أضفت أغاني للحين. ارفع ملف من جهازك${isOn('songlinks') ? '، أو الصق رابط من YouTube أو Spotify أو Apple Music أو SoundCloud' : ''}.</p></div>`);
  },
  links() {
    const own = data.links.filter(l => !isNews(l));
    if (!own.length) return head('روابط تهمني') + empty('ما حفظت روابط للحين.', 'link');
    const groups = {};
    own.forEach(l => (groups[' ' + (l.group || '')] ??= []).push(l));
    return head('روابط تهمني') + Object.keys(groups).sort().map(k => `<h3 class="group" style="margin-bottom:10px">${esc(k.trim() || 'عام')}</h3><div class="cards">${groups[k].sort((a, b) => AR.compare(String(a.title), String(b.title))).map(linkCard).join('')}</div>`).join('');
  }
};

// الملفات والروابط كل نوع يدور لحاله، لأن اللي من التطبيقات توقف إذا طلعت من يومي
function mixPage(m) {
  const all = mixSongs(m), own = all.filter(plays), tube = all.filter(t => !plays(t) && M.tubeId(t.url)), rest = all.filter(t => !plays(t) && !M.tubeId(t.url)), lost = mixAway(m);
  const part = (title, note, l) => l.length ? `<div class="head sec"><h2>${title}</h2></div><p class="calm">${note}</p><ul class="songs">${l.map(t => songRow(t, m)).join('')}</ul>` : '';
  return `<a class="lnk up" href="#music">الأغاني</a><div class="head"><h2><bdi>${esc(m.title)}</bdi></h2>${btn('mixes', m.id, 'sq', 'عدّلها')}${all.length ? `<button type="button" class="go" data-mix="${esc(m.id)}">شغّلها</button>` : ''}</div>`
    + part('ملفاتك', 'تتكرر لين توقفها، وتكمل حتى لو طلعت من يومي.', own)
    + part('من YouTube', 'تتكرر لين توقفها، ويومي لازم يبقى مفتوح.', tube)
    + part('من تطبيقات ثانية', 'كل وحدة تشتغل لحالها، ويومي لازم يبقى مفتوح.', rest)
    + (all.length ? '' : `<div class="empty">${icon('music')}<p>ما فيها أغاني للحين. اضغط "عدّلها" واختر أغانيها.</p></div>`)
    + (lost ? `<p class="calm">فيها ${songsText(lost)} مو في هذا الجهاز. الملفات تشتغل في الجهاز اللي رفعتها منه.</p>` : '');
}

// أعمدة أسبوعية: [تسمية تحت العمود، القيمة، وصف كامل]
const columns = (label, l, tone, top) => { const max = Math.max(top || 0, ...l.map(x => x[1]), 1); return `<div class="chart ${tone}" role="img" aria-label="${esc(label + ': ' + l.map(x => x[2]).join('، '))}">${top ? `<i class="goal" style="bottom:calc(22px + (100% - 44px)*${top / max})"></i>` : ''}${l.map(([t, n, full]) => `<div title="${esc(full)}"><b>${n || ''}</b><i style="height:calc((100% - 44px)*${n / max})"></i><small>${t}</small></div>`).join('')}</div>`; };
function trends() {
  const sum = {}, now = weekStart(today());
  live('logs').forEach(l => { if (l.date && +l.hours) { const w = weekStart(l.date); sum[w] = (sum[w] || 0) + +l.hours; } });
  const first = live('logs').map(l => l.date).filter(Boolean).sort()[0], train = [];
  if (first && Object.keys(sum).length) for (let w = weekStart(first), i = 1, end = Object.keys(sum).sort().at(-1); w <= end; w = plus(w, 7), i++) train.push([i, Math.round((sum[w] || 0) * 10) / 10, `الأسبوع ${i} (${dshort(w)}) ${hours(sum[w] || 0)}`]);
  const habits = live('habits').map(h => {
    const start = [...(h.done || [])].sort()[0], l = [], goal = +h.goal || 7;
    if (!start) return '';
    for (let i = 7; i >= 0; i--) { const w = plus(now, -7 * i); if (w >= weekStart(start)) { const n = inWeek(h, w); l.push([D(w).getDate() + '/' + (D(w).getMonth() + 1), n, `أسبوع ${dshort(w)} ${n} من ${goal}`]); } }
    return `<section class="card"><h3>${esc(h.title)}</h3><small>الخط هو هدفك: ${GOAL[goal]}</small>${columns(h.title, l, tint(h.color), goal)}</section>`;
  }).join('');
  if (!train.length && !habits) return '';
  return `<div class="head sec"><h2>على مدى الأسابيع</h2></div>${train.length ? `<section class="card wide-chart"><h3>ساعات تدريبك كل أسبوع</h3><small>${train.length > 12 ? 'آخر 12 أسبوع، ' : ''}الرقم تحت العمود هو رقم الأسبوع</small>${columns('ساعات التدريب', train.slice(-12), 'mark')}</section>` : ''}${habits ? `<div class="cards charts">${habits}</div>` : ''}`;
}
let back = 0; // أي أسبوع في المراجعة: 0 هالأسبوع، -1 الماضي
const stepsText = n => n === 1 ? 'خطوة' : n === 2 ? 'خطوتين' : n + (n <= 10 ? ' خطوات' : ' خطوة');
// وين المفروض تكون اليوم: من بداية المشروع إلى تسليمه
function paceOf(p) {
  const all = stepsOf(p), t = today(), done = all.filter(x => x.done).length, late = all.filter(x => !x.done && x.due && x.due < t).length;
  const a = [p.created && iso(new Date(p.created)), ...all.flatMap(x => [x.doneAt, x.due])].filter(Boolean).sort()[0], z = p.due || all.map(x => x.due).filter(Boolean).sort().at(-1);
  const at = a && z && a < z && t >= a && t <= z ? diff(a, t) / diff(a, z) * 100 : null;
  return { all, done, late, at, dated: all.some(x => x.due) };
}
const planBar = p => {
  const { all, done, late, at, dated } = paceOf(p), open = all.some(x => !x.done);
  if (!all.length) return bar(p);
  const say = !isOn('pace') || !dated || p.state === 'done' || !open ? '' : late ? `<section class="pace">${icon('warn')}<span><strong>متأخر ${stepsText(late)} عن خطتك</strong><small>المفروض تكون خلصت ${done + late}، وخلصت ${done}</small></span></section>` : `<section class="pace ok">${icon('habits')}<span><strong>ماشي على خطتك</strong></span></section>`;
  return say + `<div class="prog plan${dated && at != null && open ? ' dated' : ''}" role="img" aria-label="خلص ${done} من ${all.length}"><i style="width:${done / all.length * 100}%"></i>${dated && at != null && open ? `<b style="inset-inline-start:${Math.round(at)}%"><small>اليوم</small></b>` : ''}</div><small>${done} من ${all.length} خطوات</small>`;
};
const stepRow = (x, i, id) => { const late = !x.done && x.due && x.due < today(); return `<li${late ? ' class="late"' : ''}><button type="button" class="tick c-green" data-step="${i}" data-pid="${id}" aria-pressed="${!!x.done}" aria-label="${esc(x.t)}">${x.done ? icon('habits') : ''}</button><button type="button" class="body" data-stepedit="${i}" data-pid="${id}"><strong${x.done ? ' class="did"' : ''}>${esc(x.t)}</strong>${x.due ? `<small>${dshort(x.due)}${late ? '، فات ' + away(diff(today(), x.due)) : ''}</small>` : ''}</button><button type="button" class="x" data-unstep="${i}" data-pid="${id}" aria-label="احذف خطوة ${esc(x.t)}">${icon('close')}</button></li>`; };
function project(p) {
  const all = stepsOf(p), ev = coming().filter(x => x.e.project === p.id), old = inProject('events', p.id).filter(e => !nextOf(e)), notes = inProject('notes', p.id), links = inProject('links', p.id), docs = inProject('files', p.id), firms = inProject('companies', p.id), id = esc(p.id), nx = all.findIndex(x => !x.done);
  const sec = (title, type, body) => `<section class="box"><div class="head"><h2>${title}</h2><button type="button" class="sq" data-new="${type}" data-project="${id}">أضف ${TYPES[type]}</button></div>${body}</section>`;
  return `<a class="lnk up" href="#projects">كل المشاريع</a><div class="head"><h2>${esc(p.title)}</h2>${btn('projects', p.id, 'sq', 'تعديل')}${isOn('pcopy') ? `<button type="button" class="sq" data-claude="${id}">انسخ لكلاود</button>` : ''}</div>
<p class="hint">${[catTag(p), p.state && p.state !== 'active' ? STATE[p.state] : '', p.due ? dlong(p.due) + '، ' + dueNote(p) : '', p.people ? 'مع ' + esc(p.people) : ''].filter(Boolean).join('، ')}</p>${p.about ? `<p class="about">${rich(p.about)}</p>` : ''}${finished(p) ? !isOn('post') ? '' : `<section class="up-next"><div><small>خلصت المشروع</small><strong>اكتب عنه في لينكدإن</strong></div><button type="button" class="go" data-post="${id}">${p.post?.text ? 'افتح المنشور' : 'اكتب المنشور'}</button></section>` : nx < 0 || p.state === 'done' ? '' : `<section class="up-next"><div><small>الخطوة الجاية</small><strong>${esc(all[nx].t)}</strong></div><button type="button" class="go" data-step="${nx}" data-pid="${id}">خلصتها</button></section>`}
<div class="cols"><div><section class="box"><h2>الخطوات</h2>${planBar(p)}${all.length || !isOn('plans') ? '' : `<div class="plans"><span>ابدأ بقالب</span>${Object.entries(PLANS).map(([k, x]) => `<button type="button" data-fill="${k}" data-pid="${id}">${x[0]}</button>`).join('')}</div>`}<ul class="steps">${all.map((x, i) => stepRow(x, i, id)).join('')}</ul>${nx >= 0 && p.state !== 'done' && isOn('spread') ? p.due > today() ? `<p class="spread"><button type="button" class="sq" data-spread="${id}">${all.some(x => !x.done && x.due) ? 'وزّع الباقي على الأيام اللي بقت' : 'وزّع الخطوات على الأيام'}</button></p>` : p.due ? '' : '<p class="calm">حط للمشروع موعد تسليم من "تعديل"، وتقدر توزع خطواته على الأيام بضغطة.</p>' : ''}<form class="inline" data-form="step" data-pid="${id}"><label for="newstep">خطوة جديدة</label><input id="newstep" type="text" autocomplete="off" enterkeyhint="done" placeholder="اكتب الخطوة هنا"><button class="sq">أضف</button></form></section>
${isOn('firms') && (firms.length || p.plan0 === 'value') ? sec('الشركات', 'company', firms.length ? `<div class="cards firms">${firms.map(companyCard).join('')}</div>${VS.button(firms)}` : '<p class="calm">اكتب أرقام قوائم الشركة، والموقع يحسب نسبها ويوضح معناها.</p>') : ''}
${!isOn('files') ? '' : sec('الملفات', 'file', (web(p.folder) ? `<p class="calm"><a href="${esc(p.folder)}" target="_blank" rel="noopener">افتح مجلد المشروع في Drive</a></p>` : '') + (docs.length ? files(docs) : '<p class="calm">ملفات المشروع تطلع هنا، ومنها اللي نشتغل عليه في كلاود.</p>'))}</div>
<div>${sec('المواعيد', 'appt', ev.length ? `<ul class="list">${ev.map(({ e, s }) => eventRow(e, dshort(s))).join('')}</ul>` : '<p class="calm">ما فيه مواعيد جاية لهذا المشروع.</p>')}${past('مواعيد فاتت', old, e => eventRow(e, dshort(e.date)))}${!isOn('notes') ? '' : sec('الملاحظات', 'note', notes.length ? `<div class="cards">${notes.map(noteCard).join('')}</div>` : '')}${!isOn('links') ? '' : sec('الروابط', 'link', links.length ? `<div class="cards">${links.map(linkCard).join('')}</div>` : '')}${!isOn('firms') || firms.length || p.plan0 === 'value' ? '' : `<button type="button" class="sq" data-new="company" data-project="${id}">أضف بطاقة شركة</button>`}${finished(p) || !isOn('post') ? '' : `<section class="box"><h2>منشور لينكدإن</h2><p class="calm">ينكتب من بيانات المشروع وخطواته اللي خلصتها، وتعدله قبل ما تنسخه.</p><button type="button" class="sq" data-post="${id}">${p.post?.text ? 'افتح المنشور' : 'اكتب المنشور'}</button></section>`}</div></div>`;
}

/* ورقة الاجتماع: كل شي عندك عن الموعد في صفحة وحدة */
const pointsOf = e => Array.isArray(e.points) ? e.points : [];
const whoOf = e => namesOf(e).map(name => live('people').find(p => isWith(p, name)) || { name });
// ملاحظات وأفكار فيها اسم الشخص، أو تتبع نفس المشروع
function around(e, who) {
  const p = projOf(e), keys = [...who.map(x => x.name), p?.title].map(norm).filter(x => x.length > 2), says = x => { const t = norm(x); return keys.some(k => t.includes(k)); };
  return { notes: live('notes').filter(n => e.project && n.project === e.project || says(`${n.title || ''} ${n.body}`)).slice(0, 4), ideas: live('ideas').filter(i => i.verdict !== 'no' && says(i.body)).slice(0, 4) };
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
<p class="hint">${[catTag(e), away(diff(today(), s)), dlong(s), esc(span(e.time, e.end)), esc(e.place || ''), esc(repText(e))].filter(Boolean).join('، ')}</p>${way(e) ? `<div class="acts road">${wayTo(e, 'go')}${told(e) ? `<small>${told(e)}</small>` : ''}</div>` : ''}${repeats(e) && nextOf(e) && isOn('skip') ? `<p class="spread"><button type="button" class="sq" data-skip="${s}" data-id="${id}">الغِ موعد ${esc(dlong(s))} بس</button></p>` : ''}${e.note ? `<p class="about">${rich(e.note)}</p>` : ''}
<div class="cols"><div>${box('وش بنتكلم عنه', `<ul class="steps">${all.map((x, i) => `<li><button type="button" class="tick c-green" data-point="${i}" aria-pressed="${!!x.done}" aria-label="${esc(x.t)}">${x.done ? icon('habits') : ''}</button><span${x.done ? ' class="did"' : ''}>${esc(x.t)}</span><button type="button" class="x" data-unpoint="${i}" aria-label="احذف نقطة ${esc(x.t)}">${icon('close')}</button></li>`).join('')}</ul><form class="inline" data-form="point"><label for="newpoint">نقطة جديدة</label><input id="newpoint" type="text" autocomplete="off" enterkeyhint="done" placeholder="اكتب النقطة هنا"><button class="sq">أضف</button></form>${hints.length ? `<div class="hints"><small>من بياناتك، اضغط وتنضاف</small>${hints.map(t => `<button type="button" data-hint="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}`)}
${box('خل كلاود يجهزك', `<p class="calm">ينسخ كل اللي في هذي الصفحة. الصقه في محادثة كلاود، ويعطيك ملخص ونقاط وأسئلة متوقعة. وإذا نسخت نقاطه ولصقتها في الخانة فوق، كل سطر يصير نقطة.</p><button type="button" class="sq" data-meet="${id}">انسخ لكلاود</button>`)}</div>
<div>${who.length ? box(who.length > 1 ? 'الأشخاص' : 'مين بتقابل', `<div class="cards">${who.map(x => x.id ? personCard(x, e.id) : `<article class="card"><h3>${esc(x.name)}</h3>${between(x).replies.length ? `<div class="between">${between(x).replies.map(openReply).join('')}</div>` : ''}${canAdd('person') ? `<button type="button" class="edit" data-new="person" data-name="${esc(x.name)}">أضف بياناته</button>` : ''}</article>`).join('')}</div>`) : box('مين بتقابل', `<p class="calm">ما كتبت اسم الشخص في الموعد. إذا كتبته، يطلع لك هنا رقمه واللي بينكم.</p>${btn('events', e.id, 'sq', 'أضف الشخص')}`)}
${p ? box('المشروع', `<div class="cards">${projectCard(p)}</div>`) : ''}${notes.length || ideas.length ? box('ملاحظات وأفكار لها علاقة', `<div class="cards">${notes.map(noteCard).join('')}${ideas.map(i => `<article class="card"><small>فكرة</small><p>${rich(i.body)}</p></article>`).join('')}</div>`) : ''}</div></div>`;
}

const HIDE = new Set(['id', 'mind', 'ids', 'url', 'received', 'cat', 'done', 'doneAt', 'color', 'src', 'project', 'folder', 'versions', 'steps', 'state', 'updated', 'created', 'think', 'verdict', 'formal', 'plan0', 'post', 'nudged', 'points', 'art', 'local', 'added', 'pics', 'days', 'skip', 'stop', 'repeat', 'history', 'move', 'mail', 'gone', 'kind', 'wait', 'pinned', 'goal', 'map', 'spot', 'leave', 'remind', 'star', 'want', 'term', 'gap', 'at', 'off', 'price', 'down', 'years', 'rate', 'view', 'watch', 'shares', 'guess', 'bells']);
const textOf = o => Object.entries(o).filter(([k]) => !HIDE.has(k) || (k === 'url' && !o.mail)).map(x => x[1]).join(' ') + ' ' + (catOf(o)?.name || '') + ' ' + [...stepsOf(o), ...pointsOf(o), ...(o.watch || []), o.view || {}].map(x => x.t || '').join(' ') + ' ' + Object.values(o.think || {}).join(' ');
// أوامر تطلع فوق النتايج: "أضف موعد مع خالد" أو "افتح المهام"
const DO = /^\s*(?:أضف|اضف|ضيف|ضف|سجل|سجّل|حط|ذكرني)\s+(.+)$/u;
function commands(q, tokens) {
  const out = [], put = (ic, html, act) => out.push(`<li>${act.startsWith('href') ? `<a ${act}>` : `<button type="button" ${act}>`}${icon(ic)}<span>${html}</span>${act.startsWith('href') ? '</a>' : '</button>'}</li>`);
  const text = q.match(DO)?.[1];
  if (text) { const { type, v, plan } = read(text), k = canAdd(type) && type || (v.date || v.time || v.with || !canAdd('task') ? 'appt' : 'task'); if (plan && k !== 'project' && canAdd('project')) put('projects', `أضف مشروع بخطواته: <b>${esc(plan.title)}</b>`, `data-say="${esc(text)}" data-as="project"`); put('add', `أضف ${TYPES[k]}: <b>${esc(v.title && v.with ? `${v.title} مع ${v.with}` : v.title || text)}</b>`, `data-say="${esc(text)}" data-as="${k}"`); }
  const names = tokens.filter(x => !['اضف', 'ضيف', 'ضف', 'موعد', 'مع', 'افتح', 'صفحه', 'اتصل'].includes(x));
  if (names.length) for (const p of live('people').map(p => [score(names, p.name), p]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 2)) {
    if (!text) put('add', `أضف موعد مع <b>${esc(p[1].name)}</b>`, `data-new="appt" data-with="${esc(p[1].name)}"`);
    put('person', `افتح صفحة <b>${esc(p[1].name)}</b>`, `href="#people/${esc(encodeURIComponent(p[1].id))}"`);
  }
  if (names.length) for (const [id, name] of [...tabsOn(), ['prefs/mine', 'مزاياي إخفاء الميزات'], ...(isOn('versus') && VS.ready() ? [['versus', 'قارن شركتين مقارنة']] : [])]) if (score(names, name) >= 2) put(ICON[id] ? id : id === 'versus' ? 'review' : 'prefs', `افتح <b>${{ 'prefs/mine': 'مزاياي', versus: 'قارن شركتين' }[id] || name}</b>`, `href="#${id}"`);
  return out.length ? `<h3 class="group flat">سوّها على طول</h3><ul class="cmds">${out.slice(0, 5).join('')}</ul>` : '';
}
let closest = false; // ما لقينا كلمتك بالضبط، والنتايج هي الأقرب لها
function find(q) {
  const tokens = wordsOf(q).slice(0, 8), all = Object.fromEntries(Object.keys(data).filter(c => c !== 'cats' && c !== 'prefs' && c !== 'trades').map(c => [c, (c === 'songs' ? isOn('music') ? songs() : [] : live(c)).map(o => [score(tokens, textOf(o)), o]).filter(x => x[0])]));
  all.fixed = fixed().filter(nextOf).map(e => [score(tokens, textOf(e)), e]).filter(x => x[0]);
  const terms = LINGO.find(t => score(tokens, t)), exact = Object.values(all).some(l => l.some(x => x[0] >= 2)) || terms.some(x => x[0] >= 2), r = {}, gloss = terms.filter(x => !exact || x[0] >= 2).sort((a, b) => b[0] - a[0]).slice(0, 6).map(x => x[1]);
  for (const c in all) r[c] = all[c].filter(x => !exact || x[0] >= 2).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  closest = !exact;
  const part = (t, l, card) => l.length ? `<h3 class="group">${t}</h3><div class="cards">${l.map(card).join('')}</div>` : '';
  const rows = [...r.events, ...r.fixed].map(e => eventRow(e, e.date ? dlong(nextOf(e) || e.date) : '')).join('') + r.classes.map(classRow).join('') + r.replies.map(x => replyRow(x)).join('') + r.tasks.map(x => `<li>${btn('tasks', x.id, 'row', `<small>${x.done ? 'خلصت' : PG.dueOf(x) ? away(diff(today(), PG.dueOf(x))) : 'مهمة'}</small><span><strong>${esc(x.title)}</strong><span class="tag auto">مهمة</span> ${projTag(x)}<small>${esc(x.note || '')}</small></span>`)}</li>`).join('');
  const some = rows || gloss.length || Object.values(r).some(l => l.length), cmds = isOn('cmds') ? commands(q, tokens) : '';
  return cmds + (some ? head('نتائج البحث') + (exact ? '' : `<p class="calm">ما لقينا "${esc(q)}" بالضبط، وهذي أقرب نتايج.</p>`) : '') + (rows ? `<ul class="list">${rows}</ul>` : '') + part('مشاريع', r.projects, projectCard) + part('ملفات', r.files, fileCard) + part('شركات', r.companies, companyCard) + (r.stocks.length ? `<h3 class="group">أسهمي</h3><ul class="stocks">${r.stocks.map(STOCKS.card).join('')}</ul>` : '') + part('أفكار', r.ideas, ideaCard) + part('أشخاص', r.people, p => personCard(p)) + part('ملاحظات', r.notes, noteCard) + (r.certs.length ? `<h3 class="group">شهادات</h3><ul class="certs">${r.certs.map(CERTS.row).join('')}</ul>` : '') + (r.words.some(w => w.en) ? `<h3 class="group">كلماتك</h3><ul class="words">${r.words.filter(w => w.en).map(LINGO.row).join('')}</ul>` : '') + (gloss.length ? `<h3 class="group">مصطلحات</h3><ul class="words">${gloss.map(t => LINGO.termRow(t, '')).join('')}</ul>` : '') + (r.loans.length ? `<h3 class="group">عروض تمويل</h3><ul class="words loans">${r.loans.map(LOAN.row).join('')}</ul>` : '') + (r.places.length ? `<h3 class="group">أماكن</h3><ul class="places">${r.places.map(SPOTS.row).join('')}</ul>` : '') + part('سجل التدريب', r.logs, logCard) + (r.mixes.length ? `<h3 class="group">بلاي ليست</h3><ul class="songs">${r.mixes.map(mixRow).join('')}</ul>` : '') + part('عادات', r.habits, habitCard) + part('روابط', r.links, linkCard) + (r.songs.length ? `<h3 class="group">أغاني</h3><ul class="songs">${r.songs.map(songRow).join('')}</ul>` : '') + (some || cmds ? '' : '<div class="empty">ما لقيت شي بهذي الكلمة.</div>');
}

/* ---------- الرسم والتنقل ---------- */
const tab = () => { const h = location.hash.slice(1).split('/')[0]; return Object.hasOwn(V, h) ? h : 'today'; };
const sub = () => { try { return decodeURIComponent(location.hash.split('/')[1] || ''); } catch { return ''; } };
const shade = () => { const c = data.prefs.find(p => p.id === 'site')?.shade; return SHADES[c] ? c : 'berry'; };
let installer = null;
// عطل في صفحة يبقى فيها، والباقي شغال. التفاصيل اللي تنتسخ ما فيها شي من بياناتك
let fault = '';
function broken(at, e) {
  console.error(e);
  const where = String(e?.stack || '').split('\n').map(x => x.match(/([\w-]+\.js)[^:]*:(\d+):(\d+)/)).filter(Boolean).slice(0, 6).map(m => m.slice(1).join(':'));
  fault = [`عطل في موقع يومي، نسخة ${VERSION}`, 'الصفحة: ' + at, 'العطل: ' + (/^(Type|Reference|Range)Error$/.test(e?.name) ? `${e.name}: ${e.message}` : e?.name || 'غير معروف'), ...where, navigator.userAgent].join('\n');
  return `<section class="broken" role="alert">${icon('warn')}<h2>هذي الصفحة فيها عطل</h2><p>باقي الموقع شغال، وبياناتك ما انمست.</p><div class="acts"><button type="button" class="go" id="retry">جرّب مرة ثانية</button><button type="button" class="sq" id="copyfault">انسخ التفاصيل لكلاود</button></div></section><h3 class="group flat">كمّل شغلك من هنا</h3><div class="tiles open">${tabsOn().filter(([id]) => ['today', 'calendar', 'agenda', 'tasks'].includes(id) && id !== at).slice(0, 3).map(([id, name]) => `<a class="item" href="#${id}">${icon(id)}<span>${name}</span></a>`).join('')}</div>`;
}
// آخر شي مرسوم: لو ما تغير شي ما نعيد رسم الصفحة
let shown = '', shownAt = '', queued = false, redraw = false, drawnAt = -1e3;
// تحديثات كثيرة ورا بعض ترسم مرة وحدة، وبين الرسمة والثانية راحة عشان ما تعلق الصفحة وهي تحمّل
function draw() {
  if (queued) return;
  queued = true;
  let ran = false;
  const run = () => { if (ran) return; ran = true; queued = false; render(); };
  const rest = drawnAt + 150 - performance.now();
  if (rest > 0) setTimeout(run, rest); else { requestAnimationFrame(run); setTimeout(run, 120); }
}

// التنقل ينرسم إذا تغير بس، عشان ما يضيع التركيز وأنت تتنقل بلوحة المفاتيح
const placed = {};
const put = (id, html) => { if (placed[id] !== html) $(id).innerHTML = placed[id] = html; };
// الأدراج مسكرة أغلب الوقت، فما تنرسم إلا وهي مفتوحة أو وقت ما تفتحها
const here = () => $('q').value.trim() ? '' : { meet: 'agenda', trash: 'prefs', versus: 'projects' }[tab()] || tab(); // وأنت تبحث ما فيه قسم مفتوح
const drawMenu = () => { put('more', DESK.menu()); DESK.mark($('more'), here()); };
// عنوان الصفحة فوق في الشريط. وإذا الصفحة كاتبته في أولها ما نكرره
function entitle() {
  const q = $('q').value.trim(), t = { meet: 'agenda', trash: 'prefs' }[tab()] || tab(), name = q ? 'البحث' : t === 'versus' ? 'قارن شركتين' : t === 'today' ? DESK.dateText() : location.hash === '#prefs/mine' ? 'مزاياي' : $('view').querySelector('.mapbox') ? 'خريطة ذهنية' : TABS.find(x => x[0] === t)[1];
  const h = $('view').querySelector(':scope>.head:first-child>h2:first-child,:scope>.full+.head>h2:first-child'), only = h && !h.nextElementSibling && (h.textContent === name || $('view').querySelectorAll('.head').length === 1);
  if (only) h.parentElement.hidden = true; else if (h?.textContent === name) h.hidden = true;
  $('title').textContent = only && !q ? h.textContent : name;
}

// قسم أخفيته ووصلت له من رابط قديم
const away4 = at => `<div class="empty">${icon(ICON[at] ? at : 'prefs')}<p>${at === 'today' ? 'كل اللي يطلع في هذي الصفحة مخفي' : at === 'meet' ? 'هذي الصفحة مخفية' : 'هذا القسم مخفي'} عندك الحين، وبياناتك محفوظة مثل ما هي.</p><a class="go" href="#prefs/mine">رجّعه من مزاياي</a></div>`;

function render() {
  // ما نبدل الصفحة وأنت تسحب، ولا وأنت تختار وقت القومة
  if (lift?.on || swipe?.on || document.activeElement?.id === 'wake' && location.hash === shownAt) return void (redraw = true);
  redraw = false; drawnAt = performance.now();
  const a = document.activeElement, keep = a?.dataset?.day ? `[data-day="${a.dataset.day}"]` : a?.dataset?.mv ? `[data-mv="${a.dataset.mv}"]` : a?.dataset?.tick ? `[data-tick="${CSS.escape(a.dataset.tick)}"][data-day-of="${a.dataset.dayOf}"]` : a?.dataset?.shade ? `[data-shade="${a.dataset.shade}"]` : ['flip49', 'open49', 'mode49'].filter(x => a?.dataset?.[x]).map(x => `[data-${x}="${a.dataset[x]}"]`)[0] || '', at = tab(), q = $('q').value.trim();
  // اللي تكتبه في خانات الصفحة يبقى لو تحدثت البيانات وأنت تكتب
  const typed = [...$('view').querySelectorAll('.inline input,#brain,#mindin,.keep')].map(x => [x.id, x.value, x === a && [x.selectionStart, x.selectionEnd], x.classList.contains('keep')]);
  if (got.prefs && ROOT.dataset.shade !== shade()) { ROOT.dataset.shade = shade(); paintTheme(); }
  if (got.prefs && !DEMO) try { localStorage.setItem('shade', shade()); } catch {}
  $('bnum').textContent = new Date().getDate();
  if (at === 'news' && !q && sub() !== 'saved') NEWS.see(sub());
  if ((at === 'news' && !sub() || at === 'words') && !q) meetTerm();
  if (at === 'fresh' && !q) NEWER.see(sub()); else how = '';
  put('nav', DESK.side()); put('top', DESK.top()); put('tabs', DESK.tabs());
  for (const id of ['nav', 'top', 'tabs']) DESK.mark($(id), here());
  if ($('more').open) drawMenu();
  $('ask').hidden = !isOn('ask');
  put('names', data.people.map(p => `<option value="${esc(p.name)}">`).join(''));
  let html;
  try { html = q ? find(q) : pageOn(at) ? BAR.page(at, sub()) ?? V[at](sub()) : away4(at); if (at === 'today' && !q && !html.replace(/<[^>]*>/g, '').trim()) html = away4(at); } catch (e) { html = broken(at, e); }
  const stuck = held(), sign = html + stuck.join();
  net();
  if (sign === shown) return entitle();
  const place = q ? '?' : location.hash, same = place === shownAt, name = x => x.querySelector('summary')?.textContent.replace(/\d+/g, '');
  const opened = same ? new Set([...$('view').querySelectorAll('details[open]')].map(name)) : null;
  shown = sign; shownAt = place;
  $('view').innerHTML = html;
  if (opened?.size) for (const d of $('view').querySelectorAll('details')) if (opened.has(name(d))) d.open = true;
  if (q) paint($('view'), wordsOf(q).slice(0, 8));
  for (const key of stuck) tagHeld(key);
  // وأنت تسحب موعد في التقويم الصفحة تثبت. المستمع على التقويم بس، عشان نزول باقي الصفحات ما ينتظر الكود
  $('plot')?.addEventListener('touchmove', e => { if (lift?.on) e.preventDefault(); }, { passive: false });
  if (at === 'calendar' && calNow() === 'hours' && !same) toHour();
  for (const [id, v, at, here] of typed) { const x = $(id); if (!x || here && !same) continue; if (v) x.value = v; if (at) { x.focus({ preventScroll: true }); x.setSelectionRange(...at); } }
  if (keep) $('view').querySelector(keep)?.focus({ preventScroll: true });
  if (same && $('fcalc')) dealt();
  if (same && $('coq')?.value) picks();
  paintHead();
  PICS.fill($('view'));
  entitle();
}
const calmly = () => 'still' in ROOT.dataset || matchMedia('(prefers-reduced-motion:reduce)').matches;
// حركة خفيفة عند الانتقال، ومن غيرها إذا المتصفح أو إعدادات الجهاز ما تبيها
function move(fn, slide) {
  fn();
  if (document.hidden || calmly()) return;
  // مو startViewTransition: كانت تصور الصفحة كلها وتضيّع أي ضغطة لين تخلص الحركة
  $('view').animate([{ opacity: .2, transform: slide ? `translateX(${slide === 'next' ? -28 : 28}px)` : 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 190, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
function go(n) {
  move(() => {
    if (!n) { sel = today(); ym = sel.slice(0, 7); } else if (calNow() === 'hours') { sel = plus(sel, n * (wide() ? 7 : 3)); ym = sel.slice(0, 7); } else {
      const [y, m] = ym.split('-').map(Number);
      ym = iso(new Date(y, m - 1 + n, 1)).slice(0, 7);
      sel = ym === today().slice(0, 7) ? today() : ym + '-01';
    }
    render();
  }, n > 0 ? 'next' : n < 0 ? 'prev' : '');
}

const isDark = () => (ROOT.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark';
function paintTheme() {
  const d = isDark(), name = d ? 'الوضع الفاتح' : 'الوضع الداكن';
  document.querySelectorAll('.theme').forEach(b => {
    b.innerHTML = icon(d ? 'light' : 'dark') + (b.classList.contains('item') ? `<span>${d ? 'فاتح' : 'داكن'}</span>` : '');
    b.setAttribute('aria-label', name);
  });
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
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
function status(t, soft) { if ($('status').textContent !== (t || '')) $('status').textContent = t || ''; $('status').hidden = !t; $('status').className = soft ? 'soft' : ''; }

/* ---------- بدون نت ---------- */
const unsent = new Map(); // كل بند ما وصل للسيرفر للحين، ومتى انكتب
let trouble = '', heardAt = 0, holdTimer = 0; // trouble: مشكلة في التحميل نفسه، و heardAt: آخر مرة وصلتنا بيانات السيرفر
const offline = () => navigator.onLine === false;
// ما نعلّم على الشي إلا إذا طول، لأن الحفظ العادي يوصل في أقل من ثانيتين
const held = () => [...unsent].filter(([, at]) => offline() || Date.now() - at > 2500).map(x => x[0]);
function hold(col, docs) {
  const now = new Set(docs.filter(x => x.metadata?.hasPendingWrites).map(x => col + '/' + x.id)), was = held().join();
  for (const k of unsent.keys()) if (k.startsWith(col + '/') && !now.has(k)) unsent.delete(k);
  for (const k of now) if (!unsent.has(k)) unsent.set(k, Date.now());
  clearTimeout(holdTimer);
  if (unsent.size) holdTimer = setTimeout(draw, 2600);
  return was !== held().join(); // تغير شي معلّم في الصفحة؟
}
function tagHeld(key) {
  const [col, id] = [key.slice(0, key.indexOf('/')), key.slice(key.indexOf('/') + 1)], q = CSS.escape(id), h = CSS.escape(encodeURIComponent(id));
  const at = new Set([...$('view').querySelectorAll(`[data-edit="${col}"][data-id="${q}"]${col === 'events' ? `,a[href="#meet/${h}"]` : col === 'projects' ? `,a[href="#projects/${h}"]` : col === 'habits' ? `,[data-tick="${q}"]` : ''}`)].filter(x => !x.closest('.grid,.hours,.chips')).map(x => x.closest('li,article,.link,.card') || x));
  for (const x of at) { const name = x.querySelector('strong,h3') || x; if (!name.parentElement.querySelector('.tag.held')) name.insertAdjacentHTML('afterend', '<span class="tag held">ينتظر النت</span>'); }
}
const clockAt = at => { const d = new Date(at); return `${away(diff(today(), iso(d)))} ${t12(pad(d.getHours()) + ':' + pad(d.getMinutes()))}`; };
function net() {
  const n = held().filter(k => !/^(devices|trash)\//.test(k)).length, kept = stays();
  const wait = n && kept ? `${n === 1 ? 'شي واحد محفوظ على جهازك، ويرتفع لحاله' : things(n) + ' محفوظة على جهازك، وترتفع لحالها'} أول ما يرجع النت والموقع مفتوح.` : '';
  status(trouble || ($('app').hidden || DEMO ? '' : offline() ? join(['بدون نت', kept && heardAt && 'وهذي بياناتك من ' + clockAt(heardAt)]) + '. ' + (kept ? wait || 'تقدر تضيف وتعدل، وكل شي يرتفع بعدين.' : 'اللي تغيره الحين يضيع إذا سكرت الصفحة.') : wait), !trouble);
}
for (const x of ['online', 'offline']) addEventListener(x, () => { if (!$('app').hidden) draw(); });

/* ---------- الإضافة والتعديل ---------- */
let cur = null, busy = false;
const NOTYET = 'لحظة، نحدّث بياناتك. جرّب بعد ثواني.';
// أول ما يفتح الموقع ننتظر آخر نسخة من السيرفر قبل أي حفظ. اللي تضغطه في هذي الثواني ينتظر معنا وما يضيع
let waits = [];
const soon = () => db ? Promise.resolve(true) : new Promise(ok => { waits.push(ok); setTimeout(ok, 9000, false); });
const letIn = ok => waits.splice(0).forEach(f => f(ok));
// الشاشة تتغير مع الضغطة نفسها، والحفظ يكمل وراها. ترجع دالة تلغي التغيير لو ما انحفظ
function showNow(col, id, v) {
  const old = data[col].find(x => x.id === id);
  data[col] = old ? data[col].map(x => x === old ? { ...x, ...v } : x) : [...data[col], { ...v, id }];
  render();
  return () => { if (old) data[col] = data[col].map(x => x.id === id ? old : x); else data[col] = data[col].filter(x => x.id !== id); shown = ''; render(); };
}
const why = e => e?.code === 'timeout' ? 'الاتصال ضعيف وما تأكد الحفظ. شيّك القائمة قبل ما تعيد.' : 'ما انحفظ. تأكد من الاتصال وجرّب مرة ثانية.';
const ferr = t => { $('ferr').hidden = !t; $('ferr').textContent = t || ''; };
const bare = (col, id) => { const { id: _, ...o } = data[col].find(x => x.id === id) || {}; return o; };

function field([name, label, type, must], v) {
  const attr = `id="f-${name}" name="${name}"`, half = ['time', 'date', 'number', 'money'].includes(type) ? ' class="half"' : '';
  if (type === 'chk') return `<label class="chk"><input type="checkbox" ${attr}${v ? ' checked' : ''}><span>${label}</span></label>`;
  if (type === 'color') return `<fieldset class="swatches"><legend>${label}</legend>${Object.entries(COLORS).map(([k, x]) => `<label class="swatch"><input type="radio" name="${name}" value="${k}"${k === (v || 'orange') ? ' checked' : ''}><i class="dot c-${k}"></i>${x}</label>`).join('')}</fieldset>`;
  if (type === 'rep') return isOn(cur.type === 'task' ? 'taskrep' : 'repeat') ? repField(v) : '';
  if (type === 'pics') return cur.type === 'cert' || isOn('pics') ? `<fieldset id="pics"><legend>${label}</legend><div id="shots"></div><div class="acts">${matchMedia('(pointer:coarse)').matches ? `<label class="sq">${icon('camera')}صوّر<input type="file" accept="image/*" capture="environment"></label>` : ''}<label class="sq">${icon('image')}من صورك<input type="file" accept="image/*" multiple></label></div></fieldset>` : '';
  if (type === 'songs') { const l = songs(), on = new Set(cur.ids); return `<fieldset id="picks"><legend>${label}</legend>${l.length ? `<p class="calm">تشتغل بترتيب اختيارك لها.</p>${l.map(t => `<label class="chk"><input type="checkbox" value="${esc(t.id)}"${on.has(t.id) ? ' checked' : ''}><span><bdi>${esc(t.title)}</bdi><small>${esc(join([t.artist, t.local ? 'ملف' : M.source(t.url).name]))}</small></span></label>`).join('')}` : '<p class="calm">ما عندك أغاني للحين. أضفها من صفحة الأغاني أول.</p>'}</fieldset>`; }
  if (type === 'cat' && !isOn('cats') || type === 'proj' && !isOn('projects')) return '';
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
const values = () => ({ ...Object.fromEntries([...$('form').elements].filter(e => e.name && (e.type !== 'radio' || e.checked)).map(e => [e.name, e.type === 'checkbox' ? e.checked : e.value.trim()])), ...($('rep') ? { days: repDays(), skip: cur.skip } : FORM[cur.type]?.some(f => f[2] === 'rep') && { repeat: cur.repeat, days: cur.days, stop: cur.stop, skip: cur.skip }), ...($('picks') && { ids: [...cur.ids] }) });

/* التكرار: أيام الأسبوع، وآخر يوم، والمرات الملغية */
const repDays = () => [...$('rep').querySelectorAll('[data-wd][aria-pressed=true]')].map(b => +b.dataset.wd);
const repField = v => `<div id="rep"><label><span>التكرار</span><select id="f-repeat" name="repeat">${Object.entries(REP).map(([k, x]) => `<option value="${k}"${k === (v || 'none') ? ' selected' : ''}>${x}</option>`).join('')}</select></label><div class="week7" role="group" aria-label="في أي أيام"><span>في أي أيام؟</span>${DAYS.map((d, i) => `<button type="button" data-wd="${i}" aria-pressed="false">${d.replace('ال', '')}</button>`).join('')}</div><label class="stop"><span>لين متى؟ (اختياري)</span><input type="date" id="f-stop" name="stop"></label><div id="reps"></div></div>`;
function paintRep(first) {
  if (!$('rep')) return;
  const v = values(), on = v.repeat !== 'none' && !v.until, date = v.date || today();
  if (first) { $('f-stop').value = cur.stop || ''; for (const b of $('rep').querySelectorAll('[data-wd]')) b.setAttribute('aria-pressed', !!cur.days?.includes(+b.dataset.wd)); v.days = repDays(); v.stop = cur.stop || ''; }
  if (on && inWeeks(v.repeat) && !v.days.length) { $('rep').querySelector(`[data-wd="${D(date).getDay()}"]`).setAttribute('aria-pressed', true); v.days = repDays(); }
  $('rep').querySelector('.week7').hidden = !on || !inWeeks(v.repeat);
  $('rep').querySelector('.stop').hidden = !on;
  const next = on && cur.type !== 'task' ? times(solid({ ...v, date }), date > today() ? date : today(), 4, true) : [];
  $('reps').innerHTML = next.length ? `<span>المرات الجاية</span><ul>${next.map(s => { const off = cur.skip.includes(s); return `<li${off ? ' class="cut"' : ''}><b>${dlong(s)}</b>${isOn('skip') ? `<button type="button" class="edit" data-off="${s}">${off ? 'ملغية، رجّعها' : 'الغِ هذي المرة'}</button>` : ''}</li>`; }).join('')}</ul>` : '';
}
// يرتب التكرار قبل الحفظ: أول يوم لازم يكون من الأيام اللي اخترتها، واللي ما له داعي ينشال
function solid(v) {
  const x = { ...v };
  if (!x.repeat || x.repeat === 'none') return { ...x, repeat: 'none', days: [], stop: '', skip: [] };
  if (!inWeeks(x.repeat)) x.days = [];
  else if (x.days?.length) x.date = times({ ...x, repeat: 'weekly', skip: [], stop: '' }, x.date, 1)[0] || x.date;
  return x;
}

/* التعارض: ينبهك وأنت تكتب، ويقترح أوقات فاضية في نفس اليوم */
const taken4 = (s, id) => [...eventsOn(s).filter(e => e.id !== id && e.time && !e.fixed && !e.until), ...classesOn(D(s).getDay()).filter(c => c.start)];
function clashOf(v, id) {
  if (COL[cur?.type] !== 'events' || !v.date || !v.time || v.until) return null;
  const x = solid(v);
  for (const s of repeats(x) ? times(x, x.date > today() ? x.date : today(), 8) : [x.date]) { const l = clash(x, taken4(s, id)); if (l.length) return { s, l, x }; }
  return null;
}
function paintClash() {
  if (!$('clash') || !cur || !isOn('clash')) return;
  const c = clashOf(values(), cur.id);
  cur.clash = !!c;
  $('save').textContent = c ? 'احفظه مثل ما هو' : 'حفظ';
  if (!c) { if ($('clash').innerHTML) $('clash').innerHTML = ''; return; }
  const [a, z] = slot(c.x), from = c.s === today() ? mins(nowTime()) : 0, l = repeats(c.x) || !isOn('free') ? [] : free(taken4(c.s, cur.id), z - a, a, from);
  const html = `<section class="clash">${icon('warn')}<div><strong>عندك شي في نفس الوقت${repeats(c.x) ? '، ' + dlong(c.s) : ''}</strong>${c.l.slice(0, 3).map(e => `<small>${esc(e.title)}، ${span(e.time || e.start, e.end)}</small>`).join('')}</div></section>${l.length ? `<div class="freeat"><small>أوقات فاضية في نفس اليوم</small>${l.map(t => `<button type="button" data-free="${t}">${t12(t)}</button>`).join('')}</div>` : ''}`;
  if ($('clash').innerHTML !== html) $('clash').innerHTML = html;
}
function moveTo(t) {
  const v = values(), [a, z] = slot(v);
  $('f-time').value = t;
  if (v.end) $('f-end').value = clockOf(Math.min(1439, mins(t) + z - a));
  paintClash(); $('save').focus();
}

const planPick = v => `<div class="plans" role="group" aria-label="القالب"><span>ابدأ بقالب</span>${[...Object.entries(PLANS).map(([k, x]) => [k, x[0]]), ['', 'بدون قالب']].map(([k, t]) => `<button type="button" data-plan="${k}" aria-pressed="${(v.plan0 ?? '') === k}">${t}</button>`).join('')}</div>`;
// تبديل القالب يغير خطوات القالب بس، واللي كتبته بيدك يبقى
function usePlan(k) {
  const all = new Set(Object.values(PLANS).flatMap(x => x[1])), mine = $('f-plan').value.split('\n').map(x => x.trim()).filter(x => x && !all.has(x));
  cur.plan0 = k;
  $('f-plan').value = [...(PLANS[k]?.[1] || []), ...mine].join('\n');
  $('form').querySelectorAll('[data-plan]').forEach(b => b.setAttribute('aria-pressed', b.dataset.plan === k));
}
// أهم الخانات تطلع أول، والباقي تحت "تفاصيل أكثر"، ويطلع مفتوح لو فيه شي مكتوب
const MAINF = { task: ['title', 'date', 'time'], appt: ['title', 'date', 'time', 'map'], other: ['title', 'date', 'time'], exam: ['title', 'date', 'time', 'end'] };
function fields(type, v) {
  const f = x => x.map(y => field(y, v[y[0]] ?? '')).join(''), top = MAINF[type];
  if (!top) return f(FORM[type]);
  const rest = FORM[type].filter(x => !top.includes(x[0]));
  return f(FORM[type].filter(x => top.includes(x[0]))) + `<details class="rest"${rest.some(([k]) => v[k] && !(k === 'repeat' && v[k] === 'none')) ? ' open' : ''}><summary>تفاصيل أكثر</summary><div>${f(rest)}</div></details>`;
}
// more: idea = الفكرة اللي تتحول، box = بند ينتظر موافقتك
function open(type, id, v, more = {}) {
  cur = { ...more, type, id, repeat: v.repeat || 'none', days: v.days || [], stop: v.stop || '', skip: v.skip || [], ids: [...mixIds(v)], pics: more.pics || [...picsOf(v)] };
  if (type === 'task' && id) v = { ...v, date: PG.dueOf(v) };
  const report = type === 'report', formal = type === 'formal', tune = type === 'tune', step = type === 'step', edit = id && !cur.box;
  $('dt').textContent = report ? 'بيانات التقرير' : formal ? 'الصياغة الرسمية' : (edit ? 'تعديل ' : 'إضافة ') + (tune ? 'أغنية' : step ? 'خطوة' : TYPES[type]);
  $('sayl').hidden = !!id || formal || !isOn('say') || ['company', 'song', 'mix'].includes(type);
  $('sayt').textContent = isOn('voice') ? 'اكتبها بجملة، أو قلها بصوتك' : 'اكتبها بجملة، والخانات تتعبى لحالها'; $('mic').hidden = !isOn('voice');
  if (!$('dlg').open) { $('say').value = ''; $('heard').hidden = true; }
  const kinds = report || formal || tune || step ? [] : Object.keys(TYPES).filter(k => (!id || COL[k] === COL[type]) && (k === type || canAdd(k)));
  $('kinds').innerHTML = kinds.length > 4 ? `<label><span>وش تضيف؟</span><select id="kind">${kinds.map(k => `<option value="${k}"${k === type ? ' selected' : ''}>${TYPES[k]}</option>`).join('')}</select></label>` : kinds.length > 1 ? kinds.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === type}">${TYPES[k]}</button>`).join('') : '';
  $('form').innerHTML = (type === 'project' && !id && isOn('plans') ? planPick(v) : '') + fields(type, v) + (type === 'project' && !id ? field(['plan', 'الخطوات، كل خطوة في سطر', 'area'], v.plan ?? '') : '') + `${COL[type] === 'events' ? '<div id="clash" aria-live="polite"></div>' : ''}<p class="err" id="ferr" role="alert" hidden></p><div class="acts"><button class="go" id="save">${report ? 'احفظ واطبع' : 'حفظ'}</button><button type="button" class="sq" id="close">إلغاء</button>${edit && !report && !formal ? '<button type="button" class="del" id="del">حذف</button>' : ''}</div>`;
  paintRep(true); paintClash(); paintPics();
  if (!$('dlg').open) $('dlg').showModal();
  if (!$('say').value) was = draft();
  if (!id && !EAR.on() && !more.spoken && !['kind', 'say', 'mic'].includes(document.activeElement?.id)) [...$('form').elements].find(e => e.type !== 'date' && e.name)?.focus();
}
// المشروع يبدأ بدون موعد تسليم، عشان ما ينحفظ موعد ما اخترته
const blank = (on, type) => ({ date: on || (type === 'task' || type === 'cert' ? '' : tab() === 'calendar' ? sel : today()), due: type === 'project' ? '' : plus(today(), type === 'wait' ? WAIT : 1), day: new Date().getDay(), repeat: 'none', goal: 7, state: 'active', y0: new Date().getFullYear() - 2, y1: new Date().getFullYear() - 1 });
const add = (type, v = {}, more = {}) => open(type, null, { ...blank(v.date, type), ...v }, { base: v, from: type, ...more });
// الجملة تعبي الخانات، وأنت تراجعها وتحفظ
// whole: الجملة جت كاملة من الشريط السريع. اللي ما له يوم ولا هو لقاء يصير مهمة، مو موعد اليوم
// as: النوع اخترته أنت بزر، فما يتغير
function fromText(text, { whole, as } = {}) {
  let { type, v, plan, meet } = read(text), k = as || canAdd(type) && type || (v.date || v.time || whole && (meet || !canAdd('task')) ? 'appt' : whole ? 'task' : cur.from);
  if (cur.from === 'project' && plan) { k = 'project'; v = plan; }
  if (k === 'person' || k === 'file') v.name = v.title;
  else if (k === 'idea' || k === 'note') v.body ??= v.title;
  const steps = $('f-plan') && { plan: $('f-plan').value, plan0: cur.plan0 };
  add(k, { ...cur.base, ...v, ...steps }, { base: cur.base, from: cur.from, idea: cur.idea, plan0: cur.plan0, pics: cur.pics });
}
function switchKind(k) {
  const v = values();
  if (v.due === blank('', cur.type).due) delete v.due;
  open(k, cur.id, { ...blank('', k), ...v, plan0: cur.plan0 }, { ...cur, type: k, from: k });
  $('kind')?.focus();
}

/* صور الملاحظة: تنصغر على جهازك أول ما تختارها، وتنرفع مع الحفظ */
function paintPics() {
  if (!$('shots')) return;
  $('shots').innerHTML = cur.pics.map((p, i) => `<span class="shot">${PICS.tag(p)}<button type="button" class="x" data-unpic="${i}" aria-label="شيل الصورة ${i + 1}">${icon('close')}</button></span>`).join('') + (cur.taking ? '<span class="shot wait" role="status">لحظة…</span>' : '');
  PICS.fill($('shots'));
}
async function takePics(files) {
  const mine = cur, l = [...files].filter(f => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)), most = mine.type === 'note' ? LIMIT : 1;
  if (!l.length) return;
  if (most === 1) mine.pics = [];
  const room = most - mine.pics.length;
  ferr(l.length > room ? most === 1 ? '' : `الملاحظة تاخذ ${LIMIT} صورة بالكثير.` : '');
  mine.taking = (mine.taking || 0) + 1; paintPics();
  let bad = 0;
  for (const f of l.slice(0, Math.max(0, room))) {
    try { const x = await shrink(f), id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); PICS.put(id, x.img); mine.pics.push({ id, w: x.w, h: x.h, img: x.img }); } catch { bad++; }
    if (cur === mine) paintPics();
  }
  mine.taking--;
  if (cur !== mine) return;
  paintPics();
  if (bad) ferr(bad === 1 ? 'صورة ما قدرنا نقراها. جرّب صورة ثانية.' : 'فيه صور ما قدرنا نقراها. جرّب غيرها.');
}
// الصور الجديدة تنحفظ قبل البند، عشان ما يطلع بند صورته ما وصلت
async function keepPics(v, ref, col) {
  await Promise.all(cur.pics.filter(p => p.img).map(p => db.doc('pics/' + p.id).set({ img: p.img, of: ref.id, in: col })));
  v.pics = cur.pics.map(({ id, w, h }) => ({ id, w, h }));
}
// صورة انشالت: تروح للسلة، ومعها وين كانت
const dropPic = (p, col, of, title) => BIN('pics', p.id).set({ col: 'pics', id: p.id, v: { title: 'صورة' + (title ? ` من ${title}` : ''), item: p, of, in: col }, at: new Date().toISOString() });
const picsLeft = () => new Set(['notes', 'certs'].flatMap(c => data[c].flatMap(o => picsOf(o).map(p => p.id))));
// اللي خلص وقته في السلة، أو فضيتها: صوره تنحذف معه، إلا إذا بند موجود يستعملها
async function purge(list) {
  const left = picsLeft(), ids = new Set(list.flatMap(x => x.col === 'pics' ? [x.v.item?.id] : picsOf(x.v).map(p => p.id)).filter(id => id && !left.has(id)));
  await Promise.all([...ids].map(id => db.doc('pics/' + id).delete()));
  await Promise.all(list.map(x => db.doc('trash/' + x.id).delete()));
}
function sweep() {
  if (!db || offline() || !['notes', 'certs'].every(c => fresh[c])) return;
  const old = bin.filter(x => Date.now() - Date.parse(x.at) > PG.KEEP * 864e5);
  if (old.length) purge(old).catch(() => {});
}

async function save() {
  if (busy) return;
  if (cur.taking) return ferr('لحظة، الصورة تتجهز.');
  if (cur.type === 'formal') return saveFormal();
  if (cur.type === 'tune') return saveTune();
  if (cur.type === 'step') return saveStep();
  const { type, id } = cur, col = COL[type], v = values(), shots = !!$('pics'), miss = FORM[type].find(f => f[3] && !v[f[0]] && !(type === 'note' && cur.pics.length));
  if (miss) { ferr('عبّ خانة: ' + miss[1]); return $('f-' + miss[0]).focus(); }
  if (v.end && !(v.time || v.start)) return ferr('حدد وقت البداية أول.');
  if (type === 'cls' && v.end && v.end <= v.start) return ferr('وقت النهاية لازم يكون بعد البداية.');
  if (['link', 'file', 'song'].includes(type) || v.folder || type === 'cert' && v.url) {
    const f = v.folder ? 'folder' : 'url';
    v[f] = v[f].replace(/^http:\/\//i, 'https://');
    if (!/^https:\/\//i.test(v[f])) v[f] = 'https://' + v[f];
    try { new URL(v[f]); } catch { return ferr('الرابط مو صحيح.'); }
  }
  const spotted = col === 'events' || type === 'place' ? setMap(v, cur.box ? pending.find(x => x.box === cur.box)?.next : id && bare(col, id)) : null;
  if (spotted === false) { ferr('هذا مو رابط مكان. افتح المكان في قوقل مابز أو هدهد، واضغط مشاركة، وانسخ الرابط.'); return $('f-map').focus(); }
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
  if (type === 'mix' && !v.ids.length) return ferr('اختر أغنية وحدة على الأقل.');
  // المهمة المتكررة لها يوم أصلي (date)، ويوم حالي (move) يتغير كل ما خلصت أو تأجلت
  const task = type === 'task' && data.tasks.find(x => x.id === id), same = task && v.date === PG.dueOf(task) && task.repeat === v.repeat && String(task.days || '') === String(v.days);
  if (same) v.date = task.date || '';
  if (type === 'task' && (v.repeat !== 'none' || v.time)) v.date ||= today();
  if (v.stop && v.repeat !== 'none' && v.stop < v.date) return ferr('آخر يوم للتكرار لازم يكون بعد أول يوم.');
  if (col === 'events' || type === 'task') Object.assign(v, solid(v));
  if (repeats(v) && !times(v, v.date, 1).length) return ferr('ما بقى ولا مرة من هذا التكرار. غيّر الأيام أو آخر يوم.');
  if (type === 'task') { if (task) v.move = same ? task.move || '' : ''; else { v.done = false; v.created = new Date().toISOString(); } }
  if (col === 'events') v.kind = type;
  if (col === 'replies') { v.done = false; v.wait = type === 'wait'; }
  if (v.until && v.until <= v.date) return ferr(type === 'cert' ? 'تاريخ نهايتها لازم يكون بعد تاريخها.' : 'تاريخ النهاية لازم يكون بعد البداية.');
  if (v.until && v.repeat && v.repeat !== 'none') return ferr('الفترة اللي لها نهاية ما تتكرر. اختر واحد منهم.');
  if (!db) {
    const mine = cur;
    busy = true; $('save').disabled = true; ferr('لحظة، نجيب آخر بياناتك…');
    const ok = await soon();
    busy = false; if ($('save')) $('save').disabled = false;
    if (cur !== mine || !$('dlg').open) return;
    if (!ok) return ferr(NOTYET);
  }
  busy = true; $('save').disabled = true; ferr();
  const lost = spotted && !v.spot && await locate(v);
  if (type === 'file' && !cur.box) {
    const was = id ? bare(col, id) : {};
    v.updated = new Date().toISOString();
    if (was.url && was.url !== v.url) v.versions = [{ url: was.url, at: was.updated || '' }, ...(was.versions || [])].slice(0, 20);
  }
  if (type === 'project' && !id) { v.steps = v.plan.split('\n').map(x => x.trim().slice(0, 200)).filter(Boolean).slice(0, 60).map(t => ({ t, done: false })); delete v.plan; if (cur.plan0) v.plan0 = cur.plan0; v.created = new Date().toISOString(); }
  if (type === 'song') {
    const was = id ? bare(col, id) : {};
    if (!v.title || was.url !== v.url) { const x = await M.about(v.url); v.title ||= x.title; v.artist ||= x.artist; v.art = x.art; }
    if (!id) v.created = new Date().toISOString();
  }
  if (['idea', 'mix'].includes(type) && !id) v.created = new Date().toISOString();
  if (type === 'place') { delete v.place; if (!id) v.created = new Date().toISOString(); }
  const { idea, box } = cur, held = box && pending.find(x => x.box === box);
  try {
    const ref = id ? db.doc(col + '/' + id) : db.collection(col).doc(), was = id && !box ? bare(col, id) : {};
    if (shots) await keepPics(v, ref, col);
    await ref.set({ ...(held ? held.next : was), ...v });
    if (shots) for (const p of picsOf(was)) if (!v.pics.some(x => x.id === p.id)) dropPic(p, col, ref.id, nameOf(was).split('\n')[0].slice(0, 60)).catch(() => {});
    if (idea) erase('ideas', idea); // الفكرة تحولت، مو محذوفة
    if (box) db.doc('inbox/' + box).delete();
    $('dlg').close();
    if (type === 'report') return printLog(v);
    if (col === 'events') { sel = v.date; ym = sel.slice(0, 7); render(); }
    if (type === 'place' && sub().startsWith('e-')) location.hash = 'places/' + ref.id;
    toast(offline() ? 'انحفظ على جهازك، ويرتفع أول ما يرجع النت' : type === 'place' && lost ? 'انحفظ المكان' : lost || 'انحفظ');
  } catch (e) { ferr(why(e)); } finally { busy = false; if ($('save')) $('save').disabled = false; }
}

/* ---------- مكان الموعد والطريق له ---------- */
// spot: [العرض، الطول]، أو false إذا الرابط ما فيه مكان، أو null إذا للحين ما عرفناه
const roads = () => data.prefs.find(p => p.id === 'roads') || {};
// موقع البيت بس. places من النسخ القديمة، وكان فيها أكثر من مكان
const home = () => { const l = (roads().places || []).filter(p => p.spot); return roads().home || (l.find(p => /بيت|منزل/.test(p.n)) || l[0])?.spot; };
const told = e => isOn('rides') && roads().on && alerts().on && e.spot && e.time && home() && nextOf(e) ? 'ينبهك كم ياخذ الطريق من بيتك ومتى تمشي.' : '';
// يرجع true إذا الرابط جديد، و false إذا مو رابط مكان
function setMap(v, old) {
  // الرابط ملصوق في خانة المكان؟ ننقله لخانته
  const there = !v.map && /https?:/i.test(v.place) && readMap(v.place);
  if (there) { v.map = there.map; v.place = there.name; }
  if (!v.map) { v.map = ''; v.spot = null; return; }
  if (old && old.map === v.map) { v.spot = old.spot ?? null; return; }
  const m = readMap(v.map);
  if (!m) return false;
  v.map = m.map; v.spot = m.spot; v.place ||= m.name;
  return true;
}
// الرابط المختصر يتبعه السكربت. يرجع { spot, name }، أو { none } إذا الرابط ما فيه مكان، أو {} إذا ما قدرنا نسأل
async function seekSpot(map) {
  if (!remind || offline()) return {};
  try {
    const r = await Promise.race([remind(guest, { find: map }), new Promise((_, no) => setTimeout(no, 15000))]), m = r.url ? readMap(r.url) : null, spot = m?.spot || r.spot;
    return Array.isArray(spot) && spot.every(Number.isFinite) ? { spot, name: m?.name || '' } : { none: r.error === 'nowhere' };
  } catch { return {}; }
}
// يكمل مكان الموعد قبل الحفظ، ويرجع الكلام اللي يطلع لك إذا ما عرفناه
async function locate(v) {
  ferr('لحظة، نجيب المكان من الرابط…');
  const x = await seekSpot(v.map);
  ferr();
  if (x.spot) { v.spot = x.spot; v.place ||= x.name; return ''; }
  if (x.none) v.spot = false;
  return way(v).hudhud ? 'انحفظ ويفتح بهدهد. بس الرابط ما فيه نقطة المكان، فما ينحسب وقت الطريق.' : x.none ? 'انحفظ، بس الرابط ما فيه مكان واضح، فيفتح بموقعه الأصلي. جرّب تشاركه من هدهد.' : 'انحفظ. الرابط ما تحوّل لهدهد للحين، ونجرب مرة ثانية لحالنا.';
}
// مواعيد جاية رابطها ما انعرف مكانه (جت من المحادثة، أو انحفظت بدون نت): نكملها ورا الكواليس، مرة لكل رابط ولو كان على أكثر من موعد
const sought = new Set();
async function settle() {
  const lost = e => e.map && (e.spot == null || twin(e.map)) && (!e.date || nextOf(e));
  for (const map of [...new Set([...data.events, ...data.places].filter(lost).map(e => e.map))].filter(m => !sought.has(m)).slice(0, 5)) {
    sought.add(map);
    const two = twin(map), at = two?.aim || map, here = spotIn(at), x = here ? { spot: here } : await seekSpot(at);
    if (!db || !x.spot && !x.none) continue;
    for (const e of data.events.filter(e => e.map === map && lost(e))) await quiet('events', e.id, { spot: x.spot || false, ...(two && { map: two.open }), ...(x.name && !e.place && { place: x.name }) });
    for (const e of data.places.filter(e => e.map === map && lost(e))) await quiet('places', e.id, { spot: x.spot || false, ...(two && { map: two.open }) });
  }
}
// المشاوير اللي يحسبها السكربت
function trips() {
  if (!roads().on || !home() || !isOn('rides')) return [];
  const l = [];
  for (let i = 0, s = today(); i <= SPAN; i++, s = plus(s, 1)) for (const e of eventsOn(s)) if (e.spot && e.time && (!e.until || s === e.date)) l.push({ title: e.title, date: s, time: e.time, when: 'الساعة ' + t12(e.time), map: e.map, spot: e.spot, home: home() });
  return rides(l, alerts().hide);
}
const roadBox = () => {
  if (!isOn('rides')) return '';
  const h = home(), on = !!roads().on;
  const form = `<form class="inline place" data-form="home"><label for="homemap">رابط بيتك</label><input id="homemap" type="text" inputmode="url" autocomplete="off" placeholder="من قوقل مابز أو هدهد"><div class="acts"><button class="sq">احفظ</button><button type="button" class="edit" data-here>أنا في البيت الحين</button></div></form>`;
  return `<section class="box" id="roads"><h3>الطريق لمواعيدك</h3><p class="calm">حط رابط المكان في الموعد، من قوقل مابز أو من هدهد، ويفتح لك بهدهد بضغطة.</p>
<label class="chk"><input type="checkbox" id="roadon"${on ? ' checked' : ''}><span>نبهني قبل كل مشوار</span></label>
<p class="calm">قبل الموعد بساعتين يوصلك كم ياخذ الطريق من بيتك ومتى الأفضل تمشي، وإذا جا الوقت يوصلك "تحرك الحين". الحساب من خرائط قوقل ويشوف الزحمة، ومعه 10 دقايق احتياط.</p>${on && !alerts().on && !DEMO ? '<p class="calm"><b>باقي تفعّل التذكيرات من فوق، عشان يوصلك الإشعار.</b></p>' : ''}
${on || h ? `<h4>موقع بيتك</h4>${h ? `<ul class="list homes"><li><strong>محفوظ</strong><a class="edit" href="${esc(hudhud(h))}" target="_blank" rel="noopener">شوفه بهدهد</a><button type="button" class="x" data-unhome aria-label="احذف موقع بيتك">${icon('close')}</button></li></ul><details class="kit"><summary>غيّر الموقع</summary>${form}</details>` : `<p class="calm"><b>باقي تضيف موقع بيتك</b>، عشان نحسب الطريق منه.</p>${form}`}
<p class="calm">ينحفظ في حسابك مرة وحدة، ويروح لخرائط قوقل وقت حساب الطريق بس.</p>` : ''}${on && h && plugged() ? '<button type="button" class="sq" id="roadtest">جرّب التنبيه</button>' : ''}</section>`;
};
async function setHome(here) {
  let spot;
  if (here) {
    toast('نشوف مكانك…');
    try { const { coords: c } = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 })); spot = [+c.latitude.toFixed(6), +c.longitude.toFixed(6)]; } catch (e) { return toast(e?.code === 1 ? 'الموقع ما انسمح به. اسمح به من إعدادات جهازك، أو الصق رابط بيتك.' : 'ما قدرنا نعرف مكانك. جرّب مرة ثانية، أو الصق رابط بيتك.'); }
  } else {
    const m = readMap($('homemap').value.trim());
    if (!m) { toast('الصق رابط بيتك من قوقل مابز أو هدهد.'); return $('homemap').focus(); }
    if (!m.spot) toast('لحظة، نجيب المكان من الرابط…');
    spot = m.spot || (await seekSpot(m.map)).spot;
    if (!spot) return toast('ما عرفنا المكان من هذا الرابط. جرّب تشاركه من هدهد، أو اضغط "أنا في البيت الحين" وأنت فيه.');
  }
  if (!db) return toast(NOTYET);
  if ($('homemap')) $('homemap').value = '';
  await quiet('prefs', 'roads', { home: spot, places: [] });
  toast('انحفظ موقع بيتك.');
}
async function roadTest() {
  const x = trips()[0];
  if (!x) return toast('ما عندك موعد جاي له وقت ورابط مكان. أضف واحد وجرّب.');
  toast('نحسب الطريق ونرسل لك…');
  try {
    const r = await remind(guest, { device: plug().device, ride: x });
    toast(r.sent ? 'انرسل. اضغط الإشعار ويفتح لك المكان بهدهد.' : r.error === 'limit' ? 'جربت كثير. ارجع بعد كم ساعة.' : r.mins ? 'انحسب الطريق، بس الإشعار ما راح. أوقف التذكيرات وفعّلها من جديد.' : 'تنبيه الطريق ما اشتغل عند السيرفر للحين. جرّب بعدين.');
  } catch { toast('ما ضبط الاتصال. جرّب مرة ثانية.'); }
}
// اللي جا من الصندوق ما ينحذف تمامًا، عشان لو وصل مرة ثانية ما يرجع لك
const erase = (col, id) => { const old = bare(col, id), ref = db.doc(col + '/' + id); return old.mail ? ref.set({ ...old, gone: true }) : ref.delete(); };
const BIN = (col, id) => db.doc('trash/' + col + '~' + id);
// كل شي ينحذف يروح للسلة أول، ويبقى فيها 30 يوم
const drop = (col, id) => Promise.all([BIN(col, id).set({ col, id, v: bare(col, id), at: new Date().toISOString() }), erase(col, id)]);
const undrop = (col, id, v) => Promise.all([db.doc(col + '/' + id).set(v), BIN(col, id).delete()]);
// خطوة من مشروع أو نقطة من موعد
const dropPart = (col, of, item) => { const id = Date.now().toString(36); BIN(col, id).set({ col, id, v: { title: item.t, item, of }, at: new Date().toISOString() }).catch(e => toast(why(e))); return () => BIN(col, id).delete(); };
async function bringBack(key) {
  const x = bin.find(o => o.id === key);
  if (!x || !db) return toast(NOTYET);
  try {
    if (x.col === 'steps' || x.col === 'points') {
      const col = x.col === 'steps' ? 'projects' : 'events', o = data[col].find(p => p.id === x.v.of);
      if (!o) return toast(col === 'projects' ? 'مشروعها محذوف. رجّع المشروع أول.' : 'موعدها محذوف. رجّع الموعد أول.');
      await Promise.all([db.doc(col + '/' + o.id).set({ ...bare(col, o.id), [x.col]: [...(o[x.col] || []), x.v.item] }), db.doc('trash/' + key).delete()]);
    } else if (x.col === 'pics') {
      const o = data[x.v.in]?.find(p => p.id === x.v.of);
      if (!o) return toast(x.v.in === 'certs' ? 'شهادتها محذوفة. رجّع الشهادة أول.' : 'ملاحظتها محذوفة. رجّع الملاحظة أول.');
      // الشهادة لها صورة وحدة، فاللي عليها الحين تروح للسلة مكانها
      const old = x.v.in === 'certs' ? picsOf(o).filter(p => p.id !== x.v.item.id) : [];
      await Promise.all([db.doc(x.v.in + '/' + o.id).set({ ...bare(x.v.in, o.id), pics: [...picsOf(o).filter(p => p.id !== x.v.item.id && !old.includes(p)), x.v.item] }), db.doc('trash/' + key).delete(), ...old.map(p => dropPic(p, 'certs', o.id, o.title))]);
    } else await undrop(x.col, x.of, x.v);
    toast('رجع مثل ما كان');
  } catch (e) { toast(why(e)); }
}
async function emptyBin(b) {
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'أكيد؟ ما لها رجعة'; return; }
  if (!db) return toast(NOTYET);
  try { await purge(bin); toast('فضيت السلة'); } catch (e) { toast(why(e)); }
}
async function saveStep() {
  const v = values(), p = data.projects.find(x => x.id === cur.id), i = cur.i;
  if (!v.t) { ferr('عبّ خانة: الخطوة'); return $('f-t').focus(); }
  if (!p || !stepsOf(p)[i]) return $('dlg').close();
  const all = stepsOf(p).map(x => ({ ...x }));
  const { due, ...x } = all[i];
  all[i] = { ...x, t: v.t.slice(0, 200), ...(v.due && { due: v.due }) };
  $('dlg').close();
  await patch('projects', p.id, { steps: all }, 'انحفظ');
}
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
  try {
    await M.dropTune(cur.id);
    for (const m of data.mixes) if (mixIds(m).includes(cur.id)) quiet('mixes', m.id, { ids: mixIds(m).filter(x => x !== cur.id) });
    $('dlg').close(); toast('انحذفت من هذا الجهاز');
  } catch { ferr('ما انحذفت. جرّب مرة ثانية.'); } finally { busy = false; }
}
async function del() {
  if (busy) return;
  if (cur.type === 'tune') return delTune();
  if (cur.type === 'step') { const { id, i } = cur; $('dlg').close(); return unstep(id, i); }
  if (!db) return ferr(NOTYET);
  const { type, id } = cur, col = COL[type], old = bare(col, id);
  busy = true;
  try {
    await drop(col, id);
    $('dlg').close();
    if (type === 'song') { M.gone(id); if (guestSong?.id === id) closeGuest(); }
    if (type === 'project' && sub() === id) location.hash = 'projects';
    if (type === 'mix' && sub() === id) location.hash = 'music';
    if (tab() === 'meet' && sub() === id) location.hash = 'agenda';
    if (['people', 'certs', 'places', 'stocks'].includes(tab()) && sub() === id) location.hash = tab();
    toast('انحذف، وتلقاه في السلة 30 يوم', () => undrop(col, id, old).catch(e => toast(why(e))));
  } catch { ferr('ما انحذف. جرّب مرة ثانية.'); } finally { busy = false; }
}
/* النسخة الاحتياطية */
let opened = null, packed = null; // نسخة انفتحت وتنتظر تأكيدك، ونسخة جهزت بصورها وتنتظر تحفظها
const things = n => n === 1 ? 'شي واحد' : n === 2 ? 'شيئين' : n + (n > 10 ? ' شي' : ' أشياء');
const lineOf = v => String(nameOf(v) || v.did || '').split('\n')[0].trim().slice(0, 60);
const backupBox = () => {
  const names = opened ? opened.missing.map(x => lineOf(x.v)).filter(Boolean) : [];
  return `<section class="box"><h3>النسخة الاحتياطية</h3>` + (opened
    ? `<p class="calm">في هذي النسخة${isNaN(Date.parse(opened.at)) ? '' : ' (' + dlong(iso(new Date(opened.at))) + ')'} ${things(opened.missing.length)} مو موجود عندك الحين. اللي عندك ما يتغير.</p>${names.length ? `<ul class="names">${names.slice(0, 5).map(x => `<li><bdi>${esc(x)}</bdi></li>`).join('')}${names.length > 5 ? `<li>وغيرها</li>` : ''}</ul>` : ''}<div class="acts"><button type="button" class="go" id="bring">رجّع الناقص</button><button type="button" class="sq" id="nobring">إلغاء</button></div>`
    : `<p class="calm">ملف واحد فيه كل اللي في حسابك، ترجع له لو انحذف شي. احفظه في مكان خاص فيك، لأن اللي يفتحه يقدر يقرأ بياناتك.</p><div class="acts"><button type="button" class="go" id="backup">${packed ? 'الملف جاهز، احفظه' : 'نزّل نسخة'}</button><button type="button" class="sq" id="restore">رجّع من نسخة</button></div>`) + '</section>';
};
async function backup() {
  if (!Object.keys(data).every(c => got[c])) return toast('بياناتك ما اكتمل تحميلها. انتظر ثواني وجرّب.');
  // الصور مو مع البيانات، فنجيبها أول. والآيفون ما يفتح المشاركة إلا مع ضغطة توها، فنطلب منك تضغط مرة ثانية
  const ids = [...picsLeft()], share = isApple() && navigator.canShare;
  let file = packed, lost = 0;
  if (!file) {
    const pics = [], now = turn;
    if (ids.length) toast('لحظة، نجمع الصور…');
    for (const c of ['notes', 'certs']) for (const o of data[c]) for (const p of picsOf(o)) { await PICS.load(p.id); const img = PICS.raw(p.id); if (img) pics.push({ id: p.id, img, of: o.id, in: c }); else lost++; }
    if (now !== turn) return;
    file = new File([pack({ ...data, pics }, new Date().toISOString())], `my-day-${today()}.json`, { type: 'application/json' });
    if (ids.length && share) { packed = file; render(); return toast(lost ? `جهز الملف بدون ${lost === 1 ? 'صورة ما وصلت' : 'الصور اللي ما وصلت'}. اضغط "احفظه".` : 'جهز الملف. اضغط "احفظه".'); }
  }
  packed = null; render();
  // التطبيق المثبت على الآيفون ما ينزّل ملفات، فنفتح له المشاركة ومنها "حفظ في الملفات"
  if (isApple() && navigator.canShare?.({ files: [file] })) {
    try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'), url = URL.createObjectURL(file);
  a.href = url; a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  toast(lost ? 'نزلت النسخة، بس فيه صور ما وصلت. جرّب مرة ثانية والنت قوي.' : 'نزلت النسخة، تلقاها في التنزيلات');
}
async function openBackup(file) {
  if (!Object.keys(data).every(c => got[c])) return toast('بياناتك ما اكتمل تحميلها. انتظر ثواني وجرّب.');
  const now = turn, x = unpack(await file.text().catch(() => ''), { ...data, pics: [] });
  if (now !== turn) return;
  if (!x) return toast('هذا الملف مو نسخة من موقعك. اختر ملف اسمه يبدأ بـ my-day.');
  // الصورة ترجع مع بندها بس
  const need = new Set(x.missing.flatMap(o => picsOf(o.v).map(p => p.id)));
  x.pics = x.missing.filter(o => o.col === 'pics' && need.has(o.id));
  x.missing = x.missing.filter(o => o.col !== 'pics');
  if (!x.missing.length) return toast(x.total ? 'كل اللي في النسخة موجود عندك' : 'النسخة هذي فاضية');
  opened = x; render(); $('bring')?.scrollIntoView({ block: 'center' });
}
async function bring() {
  if (busy || !db || !opened) return;
  const { missing, pics } = opened;
  busy = true; $('bring').disabled = true;
  try {
    const r = await Promise.allSettled([...pics, ...missing].map(x => db.doc(x.col + '/' + x.id).set(x.v))), bad = r.filter(x => x.status === 'rejected').length;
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
  if (!db) return ferr(NOTYET);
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
  if (!db) return toast(NOTYET);
  const all = { ...bare(col, id), ...v }, undo = showNow(col, id, v);
  try { await db.doc(col + '/' + id).set(all); } catch (e) { toast(why(e)); undo(); }
}
// back: شي ثاني يرجع مع التراجع
async function patch(col, id, v, msg, back) {
  if (!db) return toast(NOTYET);
  const ref = db.doc(col + '/' + id), old = bare(col, id), undo = showNow(col, id, v);
  try { await ref.set({ ...old, ...v }); toast(msg, () => { ref.set(old).catch(e => toast(why(e))); back?.(); }); } catch (e) { toast(why(e)); undo(); }
}

/* ---------- المهام ---------- */
const stepOf = key => { const [id, i] = String(key).split('|'), p = i !== undefined && data.projects.find(x => x.id === id); return p && stepsOf(p)[+i] ? { p, i: +i, all: stepsOf(p).map(x => ({ ...x })) } : null; };
function finish(key) {
  const st = stepOf(key), t = data.tasks.find(x => x.id === key);
  if (st) { const { p, i, all } = st; all[i] = { ...all[i], done: true, doneAt: today() }; return patch('projects', p.id, { steps: all }, `خلصت "${all[i].t.slice(0, 50)}"`); }
  if (!t) return;
  const due = PG.dueOf(t), next = repeats(t) && times(t, plus(due > today() ? due : today(), 1), 1)[0];
  if (next) patch('tasks', t.id, { move: next, history: [...(t.history || []), today()].slice(-400) }, `خلصت. الجاية ${away(diff(today(), next))}`);
  else patch('tasks', t.id, { done: true, doneAt: today() }, `خلصت "${t.title.slice(0, 50)}"`);
}
function tomorrow(key) {
  const st = stepOf(key), t = data.tasks.find(x => x.id === key), day = plus(today(), 1);
  if (st) { const { p, i, all } = st; all[i].due = day; return patch('projects', p.id, { steps: all }, 'تأجلت لبكرة'); }
  if (t) patch('tasks', t.id, repeats(t) ? { move: day } : { date: day }, 'تأجلت لبكرة');
}
function unstep(id, i) {
  const p = data.projects.find(x => x.id === id), all = p ? stepsOf(p).map(x => ({ ...x })) : [];
  if (!all[i] || !db) return;
  const back = dropPart('steps', id, all[i]);
  all.splice(i, 1);
  patch('projects', id, { steps: all }, 'انحذفت الخطوة', back);
}
// أهم 3: علامة الصح تسوي اللي يناسب كل نوع
function topDone(key) {
  const [kind, id] = [key.slice(0, 2), key.slice(2)], t = today();
  if (kind === 'r:') return patch('replies', id, { done: true, doneAt: t }, 'تمام، انتقل لـ"خلصت"');
  if (kind === 'w:') { const x = data.replies.find(o => o.id === id); return x && patch('replies', id, { due: plus(t, WAIT), nudged: [...(x.nudged || []), t].slice(-20) }, `بنذكرك بعد ${days(WAIT)} إذا ما جاك رد`); }
  if (kind !== 'e:') return finish(key);
  const p = data.prefs.find(x => x.id === 'top');
  patch('prefs', 'top', { day: t, off: [...(p?.day === t ? p.off : []), key] }, 'تمام، ما يطلع لك اليوم');
}

/* ---------- قبل النوم ---------- */
const setNight = (v, day = nextDay()) => quiet('prefs', 'night', { plans: NIGHT.change(day, v) });
const packOf = day => NIGHT.plan(day).pack.map(x => ({ ...x }));
// أول شي بكرة ينحفظ مهمة بيومها، عشان يطلع لك مع مهامك
function firstTask(text) {
  const day = nextDay(), { v } = as('task', text), ref = db.collection('tasks').doc();
  ref.set({ ...v, date: day, repeat: 'none', days: [] }).catch(e => toast(why(e)));
  setNight({ first: { key: ref.id, t: v.title } });
}
/* فرّغ راسك: اللي تكتبه يبقى لو طلعت ورجعت، وينحفظ على الجهاز بس إذا اخترت "خلني داخل" */
const BRAIN = 'my-day-brain', picked = new Map(); // picked: سطر غيّرت نوعه بنفسك
let brain = '', slept = null; // slept: اللي انحفظ قبل شوي
function setBrain(t) {
  brain = t;
  if (!DEMO) try { if (t && stays()) localStorage.setItem(BRAIN, JSON.stringify({ uid: guest.uid, t })); else localStorage.removeItem(BRAIN); } catch {}
}
function paintHead() {
  const x = $('brain');
  if (!x) return;
  if (x.value !== brain) x.value = brain;
  const html = NIGHT.sorted(sort(brain, picked, canAdd));
  if (x.last !== html) $('sorted').innerHTML = x.last = html;
}
async function keepHead(b) {
  const l = sort(brain, picked, canAdd), text = brain, mine = [...picked];
  if (!db) return toast(NOTYET);
  b.disabled = $('brain').readOnly = true;
  const made = l.map(x => [db.collection(x.col).doc(), x.v]), undo = () => made.forEach(([r]) => r.delete().catch(() => {}));
  const all = await Promise.allSettled(made.map(([r, v]) => r.set(v)));
  if (all.some(x => x.status === 'rejected')) {
    undo(); b.disabled = false; if ($('brain')) $('brain').readOnly = false;
    return toast('ما انحفظ، وكلامك باقي مكانه. تأكد من الاتصال وجرّب مرة ثانية.');
  }
  setBrain(''); picked.clear();
  if (location.hash === '#night/empty') { slept = l; render(); scrollTo(0, 0); }
  toast(offline() ? 'انحفظ على جهازك، ويرتفع أول ما يرجع النت' : 'انحفظ', () => { undo(); slept = null; setBrain(text); mine.forEach(x => picked.set(...x)); render(); });
}

/* ---------- التذكيرات ---------- */
// الجوال يفعّلها مرة. وبعدها أي جهاز فاتح فيه الموقع يحدّث القائمة عند السكربت إذا تغيرت مواعيدك
const PLUG = 'my-day-alerts', TOLD = 'my-day-alerts-told';
let plugging = false, telling = false, missed = false, tellTimer = 0, early = ''; // early: قائمة وصلت لسكربت قديم ما يعرف المشاوير، نعيدها مع فتح الموقع الجاي
const alerts = () => data.prefs.find(p => p.id === 'alerts') || {};
const plug = () => { try { const p = JSON.parse(localStorage.getItem(PLUG)); return p?.uid === guest?.uid ? p : null; } catch { return null; } };
const plugged = () => works() && Notification.permission === 'granted' && plug();
const fullName = e => (e.kind === 'match' ? 'مباراة ' : e.kind === 'exam' && !/^اختبار/.test(e.title) ? 'اختبار ' : '') + e.title + (e.moon ? ' (حسب الرؤية)' : '');
// المهام: اللي لها وقت توصل في وقتها، والباقي مرة وحدة الصبح. المتكررة نجهز منها أسبوعين، وتتجدد كل ما انفتح الموقع
function chores() {
  const t = today(), end = plus(t, SPAN), l = PG.todos().filter(x => x.due >= t && x.due <= end).map(x => ({ title: x.title, date: x.due, time: x.time }));
  for (const x of live('tasks')) if (!x.done && repeats(x)) {
    const due = PG.dueOf(x), from = due >= t ? plus(due, 1) : t;
    for (const date of times(x, from, 14)) if (date <= plus(t, 14)) l.push({ title: x.title, date, time: x.time || '' });
  }
  const rest = {};
  for (const x of l) if (!x.time) (rest[x.date] ||= []).push(x.title);
  return [...l.filter(x => x.time).map(x => ({ ...x, chore: true, when: 'الساعة ' + t12(x.time) })), ...Object.entries(rest).map(([date, names]) => ({ chore: true, date, names }))];
}
function reminders() {
  const days = [];
  const ahead = isOn('before'), sharp = isOn('ontime');
  for (let i = 0, s = today(); i <= SPAN && (ahead || sharp); i++, s = plus(s, 1)) {
    // المناسبات العامة اللي بدون وقت ما نذكرك فيها في يومها، بس قبله
    for (const e of eventsOn(s)) if (e.kind !== 'off' && (!e.until || s === e.date)) days.push({ title: fullName(e), date: s, time: e.time, when: 'الساعة ' + t12(e.time), place: e.place, early: ahead, sharp: sharp && !!(e.time || !e.fixed) });
    for (const p of projectsOn(s)) days.push({ title: 'تسليم ' + p.title, date: s, early: ahead, sharp });
  }
  if (isOn('tasks') && isOn('todoping')) days.push(...chores());
  for (const r of awaiting()) if (r.due >= today()) days.push({ ask: true, title: r.from ? 'تابع مع ' + r.from : 'وقت المتابعة', date: r.due, text: 'ما جاك رد على: ' + r.title });
  const end = plus(today(), SPAN);
  if (isOn('off') && data.prefs.find(p => p.id === 'site')?.offping) days.push(...OFFS.pings(end));
  days.push(...CERTS.pings(end));
  if (isOn('divs')) days.push(...DUES.pings(end));
  const l = plan([...days, ...(isOn('wake') && isOn('night') ? NIGHT.wakes() : []), ...(alerts().news && isOn('newsping') && isOn('news') ? pings() : [])], alerts().hide);
  // دخل جهاز جديد؟ ينضاف له إشعار بعد دقيقتين من الدخول
  for (const d of gadgets) { const at = Math.floor(Date.parse(d.since) / 60000); if (!d.off && Date.now() / 60000 - at < 12) l.unshift([at + 2, at + 720, 'دخول جديد على حسابك', `${d.name}. إذا مو أنت، افتح الإعدادات وطلّعه وغيّر رمزك.`]); }
  return l.slice(0, 150);
}
const alertsBox = () => {
  if (!remind && !DEMO) return '';
  const on = plugged(), sure = '<p class="calm">يوصلك إشعار قبل كل موعد بيوم، وقبله بساعة، وفي وقته، حتى لو الموقع مسكر. والموعد اللي بدون وقت تذكيره الساعة 6 المساء قبله بيوم، و9 الصباح في يومه.</p><p class="calm">والمهمة اللي لها ساعة يوصلك تذكيرها في ساعتها، وباقي مهام اليوم توصلك مرة وحدة الساعة 9 الصباح.</p><p class="calm">وإذا انتظرت رد وما جاك، نذكرك تتابعه الساعة 10 الصباح. وإذا حددت من "قبل النوم" متى تقوم، يوصلك وقتها أول شي تسويه.</p>';
  let h = '';
  if (DEMO) h = '<p class="calm">تتفعل من حسابك، مو من نسخة التجربة.</p>';
  else if (plugging) h = '<button type="button" class="go" disabled>لحظة…</button>';
  else if (on) h = '<p class="calm"><b>شغالة على هذا الجهاز.</b></p><div class="acts"><button type="button" class="sq" id="alerttest">أرسل تجربة</button><button type="button" class="sq" id="alertoff">أوقفها هنا</button></div>';
  else if (!works()) h = `<p class="calm">${isApple() ? canInstall() ? 'على الآيفون لازم يكون الموقع على شاشتك الرئيسية: افتحه في Safari، اضغط زر المشاركة، ثم "إضافة إلى الشاشة الرئيسية"، وافتحه من أيقونته وارجع هنا.' : 'حدّث نظام جهازك إلى iOS 16.4 أو أحدث، وبعدها يطلع لك زر التفعيل هنا.' : 'هذا المتصفح ما يدعم الإشعارات. جرّب Chrome، أو فعّلها من جوالك.'}</p>`;
  else if (Notification.permission === 'denied') h = '<p class="calm">الإشعارات مقفلة لهذا الموقع. افتح إعدادات جهازك، ثم الإشعارات، ثم "يومي"، واسمح بها وارجع هنا.</p>';
  else h = `${alerts().on ? '<p class="calm">شغالة على جهاز ثاني، وهذا الجهاز ما يوصله شي.</p>' : ''}<button type="button" class="go" id="alerton">فعّل التنبيهات</button>`;
  return `<section class="box" id="alerts"><h3>التذكيرات</h3>${sure}${h}${alerts().on && !DEMO ? `<label class="chk"><input type="checkbox" id="alerthide"${alerts().hide ? ' checked' : ''}><span>أخفِ عنوان الموعد في الإشعار</span></label>${!isOn('news') || !isOn('newsping') ? '' : `<label class="chk"><input type="checkbox" id="alertnews"${alerts().news ? ' checked' : ''}><span>الأخبار لما تجهز: الساعة 8 الصباح كل يوم، و5:30 العصر في أيام التداول</span></label>`}` : ''}</section>`;
};
async function plugIn() {
  // الطلب أول شي، لأن الآيفون ما يقبله إلا مباشرة بعد الضغطة
  if (await Notification.requestPermission() !== 'granted') { render(); return toast('ما تفعلت، لأن الإشعارات ما انسمح بها.'); }
  plugging = busy = true; render();
  try {
    const device = await address(), r = await remind(guest, { device, list: reminders(), rides: trips(), test: true });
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
/* ---------- السيارة ---------- */
// مواعيدك تنزل في تقويم اسمه "يومي" في حسابك بقوقل، والآيفون يقراه ويطلع في CarPlay. يشتغل لصاحب الموقع بس، لأن السكربت في حسابه
const DROVE = 'my-day-car-told';
let carTimer = 0, driving = false, carBusy = false;
const car = () => data.prefs.find(p => p.id === 'car') || {};
const carIs = () => !!(car().on ?? car().key); // key من النسخ القديمة اللي كانت برابط
function carDays() {
  const l = [];
  if (!isOn('car')) return l;
  // مواعيدك واختباراتك بس. المناسبات والمباريات موجودة في يومي
  for (let i = 0, s = today(); i <= SPAN; i++, s = plus(s, 1)) for (const e of data.events) if (occurs(e, s) && (!e.until || !i || s === e.date)) l.push({ id: e.id + (repeats(e) ? '.' + s : ''), title: fullName(e), date: e.until ? e.date : s, until: e.until, time: e.time, end: e.end, place: e.place, map: e.map, spot: e.spot });
  return agenda(l, car().hide);
}
const carBox = () => car().other || !isOn('car') ? '' : `<section class="box" id="car"><h3>السيارة</h3><p class="calm">مواعيدك تنزل في تقويم اسمه "يومي" في حسابك بقوقل، ومنه تطلع في تقويم الآيفون وعلى شاشة السيارة في CarPlay.</p>${DEMO ? '<p class="calm">يتفعل من حسابك، مو من نسخة التجربة.</p>' : carIs() ? `<p><b>على الآيفون مرة وحدة:</b></p>
<ol class="guide"><li>افتح إعدادات الآيفون، ثم التطبيقات (Apps)، ثم التقويم (Calendar)، ثم حسابات التقويم (Calendar Accounts).</li><li>إذا حسابك في قوقل موجود، افتحه وشغّل التقويمات (Calendars). وإذا مو موجود، اضغط إضافة حساب (Add Account) واختر Google.</li><li>افتح تطبيق التقويم، وبتلقى "يومي" مع تقاويمك. وفي السيارة افتح التقويم من شاشتها.</li></ol>
<label class="chk"><input type="checkbox" id="carhide"${car().hide ? ' checked' : ''}><span>أخفِ أسماء المواعيد، ويطلع بدالها "موعد"</span></label>
<p class="calm">يتحدث لحاله إذا فتحت يومي وتغيرت مواعيدك. والتعديل يكون من يومي، مو من التقويم.</p><button type="button" class="edit" id="caroff"${carBusy ? ' disabled' : ''}>أوقفه واحذف التقويم</button>` : `<button type="button" class="go" id="caron"${carBusy ? ' disabled' : ''}>${carBusy ? 'لحظة…' : 'شغّل تقويم السيارة'}</button><p class="calm">تقدر توقفه متى ما بغيت، وينحذف التقويم من حسابك.</p>`}</section>`;
// السكربت يرد owner إذا الحساب مو حساب صاحب الموقع، فنخفي القسم
const carOther = () => quiet('prefs', 'car', { on: false, key: '', other: true });
async function carOn() {
  if (!db && !await soon()) return toast(NOTYET);
  carBusy = true; render();
  try {
    const r = await remind(guest, { car: { list: carDays() } });
    if (r.error === 'owner') { await carOther(); return toast('تقويم السيارة يشتغل لصاحب الموقع بس.'); }
    if (!r.car) throw r;
    await quiet('prefs', 'car', { on: true, key: '' });
    toast('اشتغل التقويم. باقي تضيفه على الآيفون.');
  } catch (e) { console.warn(e); toast('ما اشتغل التقويم. تأكد من الاتصال وجرّب مرة ثانية.'); } finally { carBusy = false; render(); }
}
async function carOff() {
  if (!db && !await soon()) return toast(NOTYET);
  carBusy = true; render();
  try {
    const r = await remind(guest, { car: false });
    if (r.car !== false) throw r;
    await quiet('prefs', 'car', { on: false, key: '' });
    localStorage.removeItem(DROVE);
    toast('وقف، وانحذف تقويم "يومي" من حسابك في قوقل.');
  } catch (e) { console.warn(e); toast('ما وقف التقويم. تأكد من الاتصال وجرّب مرة ثانية.'); } finally { carBusy = false; render(); }
}
function carLater() {
  clearTimeout(carTimer); carTimer = 0;
  if (remind && carIs()) carTimer = setTimeout(carNow, 1500);
}
async function carNow() {
  clearTimeout(carTimer); carTimer = 0;
  if (driving || carBusy) return carLater();
  if (!db || !carIs()) return;
  const user = guest, list = carDays(), now = mark(user.uid + JSON.stringify(list));
  if (localStorage.getItem(DROVE) === now) return;
  driving = true;
  try {
    const r = await remind(user, { car: { list } });
    if (user !== guest) return;
    if (r.error === 'owner') await carOther(); else if (r.car) localStorage.setItem(DROVE, now);
  } catch { /* نعيدها مع أول تغيير أو أول ما ترجع للموقع */ } finally { driving = false; }
}
const mark = s => { let n = 0; for (const c of s) n = (n * 31 + c.codePointAt(0)) | 0; return s.length + '.' + n; };
function tellLater() {
  carLater();
  clearTimeout(tellTimer); tellTimer = 0;
  if (remind && alerts().on) tellTimer = setTimeout(tellNow, 1200);
}
async function tellNow() {
  clearTimeout(tellTimer); tellTimer = 0;
  if (telling) return void (missed = true);
  if (!db || !alerts().on) return;
  const user = guest, p = plugged(), old = p && Date.now() - p.at > 864e5, list = reminders(), ways = trips(), key = mark(user.uid + JSON.stringify([list, ways]));
  if (!old && (localStorage.getItem(TOLD) === key || early === key)) return;
  telling = true;
  try {
    // رقم الجهاز ممكن يتغير، فنتأكد منه مرة كل يوم
    const device = old ? await address() : undefined, r = await remind(user, { device, list, rides: ways });
    if (user !== guest || r.error) return;
    if (ways.length && r.rides !== 2) early = key; else localStorage.setItem(TOLD, key);
    if (old) localStorage.setItem(PLUG, JSON.stringify({ uid: user.uid, device, at: Date.now() }));
    if (!r.devices) await quiet('prefs', 'alerts', { on: false });
  } catch { /* نعيدها مع أول تغيير أو أول ما ترجع للموقع */ } finally {
    telling = false;
    if (missed) { missed = false; tellLater(); }
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (got.prefs) tellLater(); if (guest || DEMO) loadNews(draw, true); } else { if (tellTimer) tellNow(); if (carTimer) carNow(); } });
// قبل الخروج نوقف التذكيرات على هذا الجهاز، عشان ما توصل بعد ما تطلع من حسابك. والخروج يمسح نسخة الجهاز، فما نطلع وفيه شي ما ارتفع
async function exit(sure) {
  if (DEMO) return leave();
  if (!sure && (unsent.size || saving())) {
    const n = Math.max(1, [...unsent.keys()].filter(k => !/^(devices|trash)\//.test(k)).length);
    return paper('leave', '', `<h3 id="pt" tabindex="-1" autofocus>${n === 1 ? 'فيه شي ما ارتفع للحين' : `فيه ${things(n)} ما ارتفعت للحين`}</h3><p class="calm">${n === 1 ? 'محفوظ على هذا الجهاز بس، ولو خرجت الحين يضيع.' : 'محفوظة على هذا الجهاز بس، ولو خرجت الحين تضيع.'}</p><div class="acts"><button type="button" class="go" data-paper="close">أنتظر النت</button><button type="button" class="edit last" data-paper="out">${n === 1 ? 'اخرج ويضيع' : 'اخرج وتضيع'}</button></div>`);
  }
  if (!offline()) {
    toast('لحظة…');
    const mine = me && db;
    await Promise.race([Promise.allSettled([plug() && remind && plugOut(), mine && mine.doc('devices/' + me).delete()]), new Promise(r => setTimeout(r, 5000))]);
  }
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
/* الصورة كبيرة، وجنبها أخواتها في نفس البند */
function look4(col, of, i) {
  const o = data[col]?.find(x => x.id === of), l = picsOf(o), p = l[i];
  if (!p) return;
  const name = nameOf(o).split('\n')[0].slice(0, 60);
  paper('pic', p.id, `<h3 id="pt" tabindex="-1" autofocus><bdi>${esc(name || 'صورة')}</bdi></h3><div class="big-pic">${PICS.tag(p, name || 'صورة')}</div>${l.length > 1 ? `<div class="turns"><button type="button" class="sq" data-paper="pic" data-at="${i - 1}"${i ? '' : ' disabled'} aria-label="اللي قبلها">${icon('back')}</button><small>${i + 1} من ${l.length}</small><button type="button" class="sq" data-paper="pic" data-at="${i + 1}"${i < l.length - 1 ? '' : ' disabled'} aria-label="اللي بعدها">${icon('go')}</button></div>` : ''}<div class="acts"><button type="button" class="go" data-paper="send">${navigator.canShare ? 'شاركها' : 'نزّلها'}</button><button type="button" class="edit last" data-paper="close">إغلاق</button></div>`);
  Object.assign(sheet, { col, of, name });
  PICS.fill($('paper'));
}
async function sendPic(id, name) {
  const img = PICS.raw(id);
  if (!img) return toast('الصورة ما وصلت للحين. جرّب بعد ثواني.');
  const file = fileOf(img, name);
  if (navigator.canShare?.({ files: [file] })) { try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a');
  a.href = await PICS.load(id); a.download = file.name; a.click();
}
// نعطيك الملف: الآيفون يفتح المشاركة ومنها "حفظ في الملفات"، والباقي ينزّله
async function give(file) {
  if (!file) return;
  if (isApple() && navigator.canShare?.({ files: [file] })) { try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'), url = URL.createObjectURL(file);
  a.href = url; a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  toast('نزل، تلقاه في التنزيلات');
}
async function printWeek() {
  const img = new Image(), title = document.title;
  img.src = SHEET.img(); img.alt = 'أسبوعي';
  await img.decode().catch(() => {});
  $('print').replaceChildren(img);
  document.title = SHEET.file().name.replace('.pdf', '');
  addEventListener('afterprint', () => { document.title = title; }, { once: true });
  print();
}
// الخريطة الذهنية: الضغط على فرع أو اللي تحته يفتح نفس النافذة
function editNode(node) {
  const n = data.notes.find(x => x.id === sub());
  if (!n) return;
  paper('mind', n.id, MIND.edit(n, node));
  sheet.node = node;
  const k = $('mindk'), j = +k?.dataset.at;
  if (k?.dataset.at) { const l = k.value.split('\n'), from = l.slice(0, j).join('\n').length + (j ? 1 : 0); k.focus(); k.setSelectionRange(from, from + l[j].length); } else $('mindt').focus();
}
function saveNode(off) {
  const n = data.notes.find(x => x.id === sheet.id), t = $('mindt').value.trim(), fail = x => { $('minde').textContent = x; $('minde').hidden = false; };
  if (!n) return $('paper').close();
  if (!off && !t) return fail('اكتب الاسم أول.');
  if (!db) return fail(NOTYET);
  const next = MIND.change(n, sheet.node, off ? null : t, $('mindk')?.value || '');
  $('paper').close();
  patch('notes', n.id, { mind: next }, off ? 'انحذف الفرع' : 'انحفظت الخريطة');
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
    part('الجدول الأسبوعي', [...live('classes')].sort((a, b) => a.day - b.day || byTime(a, b)).map(c => join([DAYS[+c.day], span(c.start, c.end), c.title]))),
    part('لازم أرد على', waiting().map(r => join([r.title, r.from, r.due]))), part('أنتظر ردهم', awaiting().map(r => join([r.title, r.from, r.due]))),
    part('المشاريع', active().map(p => join([p.title, p.due && 'التسليم ' + p.due]) + (stepsOf(p).some(x => !x.done) ? '. الباقي: ' + stepsOf(p).filter(x => !x.done).slice(0, 10).map(x => x.t).join('؛ ') : ''))),
    part('العادات', live('habits').map(h => `${h.title}: ${inWeek(h, weekStart(t))} من ${h.goal || 7} هالأسبوع`)),
    part('الأفكار', live('ideas').slice(0, 20).map(i => String(i.body).slice(0, 200)))].filter(Boolean).join('\n\n');
}
// رابط من محادثة يومي يفتح نافذة الإضافة معبّاة. ما ينحفظ شي إلا إذا ضغطت حفظ
const TAKE = ['appt', 'task', 'exam', 'other', 'note', 'idea', 'habit', 'project', 'link'];
let taken = location.hash.startsWith('#take/') ? sub() : '';
if (taken) history.replaceState(null, '', location.pathname + location.search + '#today');
function take() {
  if (!taken || !Object.keys(data).every(c => got[c]) || document.querySelector('dialog[open]')) return;
  let x; try { x = JSON.parse(taken); } catch { /* رابط ناقص */ }
  taken = '';
  if (!x || !TAKE.includes(x.type)) return toast('الرابط ناقص. ارجع للمحادثة واضغط الزر مرة ثانية.');
  const g = k => typeof x[k] === 'string' ? x[k].slice(0, 800) : '', v = {};
  for (const k of ['title', 'place', 'map', 'with', 'note', 'url', 'group']) if (g(k)) v[k] = g(k);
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
  else if (k === 'mind' || k === 'unmind') saveNode(k === 'unmind');
  else if (k === 'out') { $('paper').close(); exit(true); }
  else if (k === 'px') { const v = Math.round(int($('pxnew').value) * 100) / 100; if (!(v > 0 && v < 1e5)) { $('pxerr').textContent = 'اكتب السعر بالأرقام، مثل 26.44'; $('pxerr').hidden = false; return $('pxnew').focus(); } typedPrice(sheet.id, v); $('paper').close(); }
  else if (k === 'view4') { const t = $('vtext').value.trim(); quiet('stocks', sheet.id, { view: t ? { t, at: today(), px: STOCKS.at(sheet.id)?.v || 0 } : {} }); $('paper').close(); }
  else if (k === 'pic') look4(sheet.col, sheet.of, +b.dataset.at);
  else if (k === 'send') sendPic(sheet.id, sheet.name);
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
  toast(join([r.ok && 'انضافت ' + n, r.full && 'امتلت مساحة الموقع في الجهاز، والباقي ما انضاف', r.same && (r.same === 1 ? 'فيه أغنية موجودة عندك من قبل' : 'فيه أغاني موجودة عندك من قبل'), r.bad && (r.bad === 1 ? 'فيه ملف خربان أو ما ينفع يشتغل' : `فيه ${r.bad === 2 ? 'ملفين خربانين أو ما ينفعون' : 'ملفات خربانة أو ما تنفع'}`)]) || 'ما انضاف شي');
}
let mixOn = null, inTube = false; // البلاي ليست الشغالة، وهل YouTube هو اللي يمشي فيها
function playSong(id, mix = null) {
  const t = songs().find(x => x.id === id), same = mixOn?.id === mix?.id;
  if (!t) return;
  mixOn = mix;
  if (!plays(t)) return guestSong?.id === id && same ? size(false) : openGuest(t);
  if (mix) M.loop();
  if (M.state().now?.id !== id || !same) M.play(mix ? mixSongs(mix) : songs(), id);
  openPlayer();
}
function playMix(id) {
  const m = data.mixes.find(x => x.id === id), l = mixSongs(m);
  if (l.length) playSong((l.find(plays) || l.find(t => M.tubeId(t.url)) || l[0]).id, m); // الملفات أول، لأنها ما توقف إذا طلعت
}
function unmix(id) {
  const m = data.mixes.find(x => x.id === sub()), was = m && mixIds(m);
  if (m) patch('mixes', m.id, { ids: was.filter(x => x !== id) }, 'انشالت من البلاي ليست');
}
const key = (act, name, ic, more = '') => `<button type="button" data-pl="${act}" aria-label="${name}"${more}>${icon(ic)}</button>`;
function openPlayer() {
  if (!M.state().now || !isOn('bigplayer')) return;
  closeGuest(); listed = false;
  $('player').innerHTML = `<div class="wash" id="plwash" aria-hidden="true"></div>
<header>${key('close', 'صغّر المشغل', 'down')}<span>${mixOn ? `<bdi>${esc(mixOn.title)}</bdi>` : 'يشتغل الحين'}</span>${key('list', 'قائمة التشغيل', 'list', ' aria-pressed="false"')}</header>
<div class="stage"><div class="art" id="plart"></div><ol class="songs" id="pllist" hidden></ol></div>
<div class="deck"><div class="what"><h2 id="pltitle"></h2><p id="plartist"></p></div>
<div class="seek" dir="ltr"><input type="range" id="plseek" min="0" max="1000" value="0" step="1" aria-label="مكانك في الأغنية"><span id="plat">0:00</span><span id="pllong"></span></div>
<div class="keys" dir="ltr">${key('mix', 'تشغيل عشوائي', 'mix') + key('prev', 'اللي قبلها', 'prev') + key('toggle', 'تشغيل', 'play', ' class="main"') + key('next', 'اللي بعدها', 'next') + key('again', 'تكرار', 'again')}</div></div>`;
  paintPlayer();
  if (!$('player').open) $('player').showModal();
  awake();
}

/* أغاني التطبيقات (YouTube وغيره): المشغل كبير أو صغير، والأغنية تكمل وأنت تتنقل.
   الإطار ما يتحرك من مكانه في الصفحة، لأنه لو تحرك ترجع الأغنية من أولها. و YouTube يشترط إنه يبقى ظاهر ومقاسه 200 على الأقل */
const guests = () => (mixOn ? mixSongs(mixOn) : songs()).filter(t => !t.local && M.source(t.url).kind === 'embed' && !(mixOn && M.tubeId(t.url)));
const small = () => $('guest').classList.contains('small');
function size(mini) {
  $('guest').classList.toggle('small', mini);
  ROOT.toggleAttribute('data-guest', mini && !!guestSong);
  for (const x of document.querySelectorAll('#app>aside,#app>.page,#up,#tabs')) x.inert = !mini;
  if (mini) lock?.release(); else { awake(); $('guest').querySelector('[data-pl=small]')?.focus(); }
}
function openGuest(t, mini = false) {
  const s = M.source(t.url), tube = mixOn && M.tubeId(t.url) ? mixSongs(mixOn).filter(x => !x.local && M.tubeId(x.url)) : [], more = !tube.length && guests().length > 1;
  if (tube.length) { const i = tube.findIndex(x => x.id === t.id), all = [...tube.slice(i), ...tube.slice(0, i)]; s.src = M.tubeMix(all.map(x => M.tubeId(x.url))); }
  M.stop();
  guestSong = t; inTube = tube.length > 1;
  if (inTube) t = { ...t, title: mixOn.title, artist: songsText(tube.length) + ' من YouTube' }; // YouTube ينتقل لحاله، فما نعرف وش اللي شغالة الحين
  $('guest').innerHTML = `<div class="wash" aria-hidden="true">${t.art ? artOf(t) : ''}</div>
<header>${key('small', 'صغّر المشغل والأغنية تكمل', 'down')}<span>${esc(s.name)}</span>${key('gstop', 'سكّر الأغنية', 'close')}</header>
<div class="gbar"><button type="button" class="on" data-pl="big" aria-label="كبّر المشغل: ${esc(t.title)}"><strong dir="auto">${esc(t.title)}</strong></button>${more ? key('gnext', 'اللي بعدها', 'next') : ''}${key('gstop', 'سكّر الأغنية', 'close')}</div>
<div class="stage"><iframe class="${s.app}${s.tall ? ' tall' : ''}" src="${esc(s.src)}" title="${esc(t.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
<div class="deck"><div class="what"><h2><bdi>${esc(t.title)}</bdi></h2><p>${esc(t.artist || '')}</p></div>
<div class="keys" dir="ltr">${more ? key('gprev', 'اللي قبلها', 'prev') : ''}<a class="sq" href="${esc(t.url)}" target="_blank" rel="noopener" dir="rtl">افتح في ${esc(s.name)}</a>${more ? key('gnext', 'اللي بعدها', 'next') : ''}</div>
<p class="calm">${inTube ? 'تتكرر لين توقفها، وتنتقل بينها من أزرار YouTube. ' : ''}صغّرها وتكمل وأنت تتنقل في يومي. ولو طلعت من يومي أو قفلت الجوال، ممكن يوقفها ${esc(s.name)}.</p></div>`;
  $('guest').hidden = false;
  size(mini);
  if (tab() === 'music') render();
}
function closeGuest() {
  if (!guestSong) return;
  guestSong = null; inTube = false;
  $('guest').hidden = true; $('guest').innerHTML = '';
  size(true);
  if (tab() === 'music') render();
}
const near = n => { const l = guests(), i = l.findIndex(t => t.id === guestSong?.id); if (l.length) openGuest(l[(i + n + l.length) % l.length], small()); };
// تسحب المشغل الصغير من عنوانه لأي زاوية، عشان ما يغطي اللي تقراه
let haul = null;
$('guest').addEventListener('pointerdown', e => { if (small() && !e.button && e.target.closest('.gbar')) haul = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false }; });
addEventListener('pointermove', e => {
  if (!haul || e.pointerId !== haul.id) return;
  const x = e.clientX - haul.x, y = e.clientY - haul.y;
  if (!haul.on && Math.hypot(x, y) < 8) return;
  if (!haul.on) { haul.on = true; $('guest').setPointerCapture(e.pointerId); }
  $('guest').style.transform = `translate(${x}px,${y}px)`;
});
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => {
  if (!haul || e.pointerId !== haul.id) return;
  const on = haul.on, b = $('guest').getBoundingClientRect();
  haul = null;
  if (!on) return;
  dropped = Date.now();
  $('guest').style.transform = '';
  if (x === 'pointerup') $('guest').dataset.at = (b.top + b.height / 2 < innerHeight / 2 ? 't' : 'b') + (b.left + b.width / 2 < innerWidth / 2 ? 'l' : 'r');
});
$('guest').addEventListener('click', e => { if (Date.now() - dropped < 350) { e.preventDefault(); e.stopPropagation(); dropped = 0; } }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && guestSong && !small() && !document.querySelector('dialog[open]')) size(true); });

let drawn = '';
function paintPlayer(e) {
  const st = M.state(), t = st.now, open = $('player').open;
  if (e?.type !== 'timeupdate') {
    $('mini').hidden = !st.now;
    ROOT.toggleAttribute('data-music', !!st.now);
    $('mini').innerHTML = st.now ? `<button type="button" class="on" data-pl="open" aria-label="افتح المشغل"><span class="art">${artOf(st.now)}</span><span><strong><bdi>${esc(st.now.title)}</bdi></strong><small>${esc(st.now.artist || '')}</small></span></button>${key('toggle', st.playing ? 'إيقاف مؤقت' : 'تشغيل', st.playing ? 'pause' : 'play')}${key('stop', 'سكّر المشغل', 'close')}` : '';
    const row = [st.now?.id, mixOn?.id, tab()].join();
    if (row !== drawn) { drawn = row; if (tab() === 'music') render(); }
  }
  if (!t) { if (open) $('player').close(); return; }
  if (!$('pltitle')) return;
  if (e?.type !== 'timeupdate') {
    $('pltitle').innerHTML = `<bdi>${esc(t.title)}</bdi>`; $('plartist').textContent = t.artist || '';
    $('plwash').innerHTML = t.art ? artOf(t) : '';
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
  if (!seeking) { const p = st.long ? st.at / st.long : 0; $('plseek').value = Math.round(p * 1000); $('plseek').style.setProperty('--p', p * 100 + '%'); $('plat').textContent = clock(st.at); $('plseek').setAttribute('aria-valuetext', clock(st.at)); }
  $('pllong').textContent = st.long ? clock(st.long) : '';
}
// الشاشة ما تنطفي والمشغل مفتوح قدامك
async function awake() {
  const big = () => $('player').open || !!guestSong && !small();
  try { if (big() && !document.hidden && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!big()) lock?.release(); } } catch { lock = null; }
}
document.addEventListener('visibilitychange', awake);
M.listen(paintPlayer, t => toast(`ما اشتغلت: ${t.title}. ${t.local ? 'الملف ممكن يكون خربان أو محمي.' : 'تأكد من الرابط.'}`));
$('player').addEventListener('close', () => { $('player').innerHTML = ''; lock?.release(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pl],[data-jump]'), k = b?.dataset.pl;
  if (!b) return;
  if (k === 'stop') mixOn = null;
  if (b.dataset.jump) M.jump(b.dataset.jump);
  else if (k === 'close') $('player').close();
  else if (k === 'open') openPlayer();
  else if (k === 'list') { listed = !listed; paintPlayer(); if (listed) $('pllist').querySelector('.on')?.scrollIntoView({ block: 'center' }); }
  else if (k === 'small' || k === 'big') size(k === 'small');
  else if (k === 'gstop') { mixOn = null; closeGuest(); }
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
  const s = e.target.closest('button')?.dataset || {};
  if (s.wd) { e.target.setAttribute('aria-pressed', e.target.getAttribute('aria-pressed') !== 'true'); paintRep(); paintClash(); }
  else if (s.off) { cur.skip = cur.skip.includes(s.off) ? cur.skip.filter(x => x !== s.off) : [...cur.skip, s.off].sort(); paintRep(); paintClash(); }
  else if (s.free) moveTo(s.free);
  else if (s.unpic) { cur.pics.splice(+s.unpic, 1); paintPics(); $('pics').querySelector('input').focus(); }
});
// نفس الصورة تقدر تختارها مرة ثانية، فنفضي الخانة
$('form').addEventListener('change', e => { if (e.target.type === 'file') { const l = [...e.target.files]; e.target.value = ''; takePics(l); } });
$('form').addEventListener('paste', e => { const l = [...e.clipboardData?.files || []]; if (l.length && $('pics')) { e.preventDefault(); takePics(l); } });
for (const x of ['input', 'change']) $('form').addEventListener(x, e => { if (['date', 'time', 'end', 'repeat', 'stop', 'until'].includes(e.target.name)) { if (x === 'change' || e.target.name === 'repeat') paintRep(); paintClash(); } });
$('form').addEventListener('change', e => { if (e.target.closest('#picks')) { const id = e.target.value; cur.ids = e.target.checked ? [...cur.ids, id] : cur.ids.filter(x => x !== id); } });
$('kinds').addEventListener('change', e => switchKind(e.target.value));
$('say').addEventListener('input', e => fromText(e.target.value));
$('mic').innerHTML = icon('mic');
$('mic').addEventListener('click', () => EAR.start());
$('say').addEventListener('keydown', e => { if (e.key !== 'Enter') return;
  e.preventDefault();
  // فيه تعارض ما شفته؟ نوريك إياه أول، والضغطة الثانية تحفظ
  if (cur.clash && !cur.sure) { cur.sure = true; $('clash').scrollIntoView({ block: 'nearest' }); return $('save').focus(); }
  save();
});
$('dlg').addEventListener('close', () => { cur = null; EAR.stop(); });
$('pick').addEventListener('change', e => { const f = e.target.files[0]; if (f) openBackup(f); e.target.value = ''; });
$('add').addEventListener('click', () => add(NEW_ON[tab()] || 'appt'));
$('ask').addEventListener('click', () => ask());
// زر الرجوع لفوق: يطلع إذا نزلت أكثر من شاشة. #deep علامة طولها شاشة وشوي من أول الصفحة، والمتصفح يعلمنا إذا راحت، فما نتابع النزول نفسه
new IntersectionObserver(([x]) => { $('up').hidden = x.isIntersecting; }).observe($('deep'));
$('up').addEventListener('click', () => { scrollTo({ top: 0, behavior: calmly() ? 'auto' : 'smooth' }); $('title').focus({ preventScroll: true }); });
$('q').addEventListener('input', draw);
// خانة البحث تنطوي بعد الضغطة مو معها، عشان ما يتحرك الزر من تحت أصبعك وتضيع الضغطة
$('q').addEventListener('focus', () => $('q').classList.add('out'));
$('q').addEventListener('blur', () => setTimeout(() => document.activeElement !== $('q') && $('q').classList.remove('out'), 350));
$('q').addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('q').value) { e.preventDefault(); $('q').value = ''; render(); }
  if (e.key !== 'Enter' || !$('q').value.trim()) return;
  // في الجوال تنزل لوحة المفاتيح وتشوف النتايج، وفي الكمبيوتر تنتقل لأول أمر
  if (matchMedia('(pointer:coarse)').matches) $('q').blur(); else $('view').querySelector('.cmds a,.cmds button,.list button,.list a')?.focus();
});
addEventListener('keydown', e => {
  const free = !e.target.closest?.('input,textarea,select') && !document.querySelector('dialog[open]');
  if ($('app').hidden || !((e.ctrlKey || e.metaKey) && e.code === 'KeyK' && !document.querySelector('dialog[open]') || e.key === '/' && free)) return;
  e.preventDefault(); $('q').focus(); $('q').select();
});
document.addEventListener('click', e => {
  const slot = e.target.closest('#tabs [data-slot]'), pull = e.target.closest('[data-drawer]');
  if (pull) { DESK.pull(+pull.dataset.drawer); drawMenu(); $('more').querySelector('[data-drawer][aria-pressed=true]')?.focus({ preventScroll: true }); }
  else if (slot?.dataset.seg || slot?.dataset.to) { if (slot.dataset.to) $('view').querySelector('.' + slot.dataset.to)?.scrollIntoView({ behavior: calmly() ? 'auto' : 'smooth', block: 'center' }); else { scrollTo(0, 0); press(slot); } }
  else if (e.target.closest('a[href^="#"]')) {
    if (e.target.closest('#tabs a')?.hash === location.hash) scrollTo({ top: 0, behavior: calmly() ? 'auto' : 'smooth' });
    if ($('more').open) $('more').close();
    $('q').classList.remove('out');
    if ($('q').value) { $('q').value = ''; render(); }
  } else if (e.target.closest('#moreb')) { DESK.pull(here()); drawMenu(); $('more').showModal(); }
  else if (e.target.closest('.plus')) $('add').click();
  else if (e.target.closest('.find')) { $('more').close(); $('q').classList.add('out'); $('q').focus(); } // يطلع حتى لو الجوال ما فتح الكيبورد لحاله
  else if (e.target.closest('.asks')) { $('more').close(); ask(); }
  else if (e.target.closest('#out,#out2')) { if ($('more').open) $('more').close(); exit(); }
  else if (e.target.closest('.theme')) {
    const t = isDark() ? 'light' : 'dark';
    if (!DEMO) try { localStorage.setItem('theme', t); } catch {}
    ROOT.dataset.theme = t; paintTheme();
  }
});
$('more').addEventListener('click', e => { if (e.target === $('more')) $('more').close(); });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', paintTheme);
$('view').addEventListener('change', e => { if (e.target.dataset.loan || e.target.id === 'salary4') e.target.value = LOAN.commas(e.target.dataset.loan || 'salary', e.target.value); else if (e.target.dataset.aim) { const x = e.target, a = x.dataset, old = (data.prefs.find(p => p.id === 'aims')?.[a.ym] || []).filter(o => o.k !== a.aim); quiet('prefs', 'aims', { [a.ym]: x.checked ? [...old, { k: a.aim, n: +a.n }] : old }); } else if (e.target.id === 'offping') quiet('prefs', 'site', { offping: e.target.checked }); else if (e.target.dataset.divbell) { const x = e.target, c = data.stocks.find(o => o.id === x.dataset.of), ev = STOCKS.dates()?.ev.find(o => String(o.id) === x.dataset.divbell), l = (c?.bells || []).filter(o => String(o.id) !== x.dataset.divbell && o.d >= today()); if (c && ev) quiet('stocks', c.id, { bells: x.checked ? [...l, { id: ev.id, d: ev.d }] : l }); } else if (e.target.dataset.certbell) quiet('certs', e.target.dataset.certbell, { remind: e.target.checked }); else if (e.target.id === 'alerthide') quiet('prefs', 'alerts', { hide: e.target.checked }); else if (e.target.id === 'alertnews') quiet('prefs', 'alerts', { news: e.target.checked }); else if (e.target.id === 'roadon') quiet('prefs', 'roads', { on: e.target.checked }); else if (e.target.id === 'carhide') quiet('prefs', 'car', { hide: e.target.checked }); else if (e.target.dataset.look) setLook({ [e.target.dataset.look]: e.target.checked }); });
// أزرار تغير بياناتك: لو ضغطتها والموقع توه يفتح، تنتظر لين توصل البيانات وبعدها تشتغل لحالها
const WRITES = ['mindin', 'mindnew', 'tick', 'finish', 'tmr', 'undone', 'top', 'done', 'later', 'step', 'unstep', 'point', 'unpoint', 'pack', 'unpack', 'first', 'wake', 'flip', 'skip', 'spread', 'fill', 'ok', 'no', 'hint', 'back2', 'unhome', 'here', 'flip49', 'mode49', 'sector', 'star', 'keep', 'unkeep', 'rate', 'addstock', 'watch', 'unwatch', 'fbuy', 'fsell', 'glearn', 'gnext', 'tale', 'city'];
$('view').addEventListener('click', e => { const g = e.target.closest('g[data-node]'); if (g) editNode(g.dataset.node); });
$('view').addEventListener('keydown', e => { const g = e.target.closest?.('g[data-node]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); editNode(g.dataset.node); } });
$('view').addEventListener('change', e => { const x = e.target; if (x.id === 'pdfweek') SHEET.set('week', x.value); else if (x.dataset.pdf) SHEET.set(x.dataset.pdf, x.checked); else return; render(); });
$('view').addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (!db && WRITES.some(k => k in b.dataset)) {
    const at = location.hash, was = b.getAttribute('aria-pressed');
    b.disabled = true; b.setAttribute('aria-busy', true);
    const ok = await soon();
    b.disabled = false; b.removeAttribute('aria-busy');
    if (!ok) return toast(NOTYET);
    // انتقلت لصفحة ثانية، أو العادة تعلمت من جهاز ثاني؟ ما نقلبها
    if (location.hash !== at || b.dataset.tick && String(!!data.habits.find(h => h.id === b.dataset.tick)?.done?.includes(b.dataset.dayOf)) !== was) return;
  }
  press(b);
});
function press(b) {
  const s = b.dataset;
  if (s.tick) {
    const did = new Set(data.habits.find(h => h.id === s.tick)?.done || []);
    if (!did.delete(s.dayOf)) did.add(s.dayOf);
    quiet('habits', s.tick, { done: [...did].sort() });
  } else if (s.shade) quiet('prefs', 'site', { shade: s.shade });
  else if (market(b, s)) return;
  else if (s.flip49) { const was = isOn(s.flip49), name = featureName(s.flip49); quiet('prefs', 'hide', flipped(data.prefs, s.flip49)); if (db) toast(was ? `انخفت "${name}"، وترجعها من هنا` : `رجعت "${name}" مثل ما كانت`); }
  else if (s.mode49) quiet('prefs', 'hide', { mode: s.mode49 });
  else if (s.open49) { if (!unfolded.delete(s.open49)) unfolded.add(s.open49); render(); }
  else if (s.stuck) ask(NEWER.stuck(s.stuck));
  else if (b.id === 'mic2') { add('appt', {}, { spoken: true }); EAR.start(); }
  else if (s.node) editNode(s.node);
  else if (s.zoom) { MIND.zoom(+s.zoom); render(); }
  else if (s.mindask) { const n = data.notes.find(x => x.id === s.mindask); if (n) ask(mindText(n.title, n.body)); }
  else if (s.mindin) { const n = data.notes.find(x => x.id === s.mindin), m = n && grow(n.title, $('mindin').value); if (!m?.kids.length) return toast('الصق رد كلاود أول.'); $('mindin').value = ''; patch('notes', n.id, { mind: m }, 'انرسمت الخريطة'); scrollTo({ top: 0 }); }
  else if (s.mindnew) { const n = data.notes.find(x => x.id === s.mindnew); if (n) patch('notes', n.id, { mind: grow(n.title, n.body) }, 'انبنت من الملاحظة'); }
  else if (s.mindpic) { const n = data.notes.find(x => x.id === s.mindpic); if (n) document.fonts.ready.then(() => paintMind(MIND.mapOf(n)).toBlob(x => x ? give(new File([x], `${nameOf(n).split('\n')[0].slice(0, 60) || 'خريطة'}.png`, { type: 'image/png' })) : toast('ما ضبطت الصورة. جرّب مرة ثانية.'))); }
  else if (b.id === 'pdfmake') { b.disabled = true; SHEET.make().then(x => { render(); if (x) $('pdfgive')?.scrollIntoView({ block: 'center', behavior: calmly() ? 'instant' : 'smooth' }); }, () => { b.disabled = false; toast('ما ضبط الملف. جرّب مرة ثانية.'); }); }
  else if (b.id === 'pdfgive') give(SHEET.file());
  else if (b.id === 'pdfprint') printWeek();
  else if (s.keep) quiet('words', ...LINGO.add(s.keep));
  else if (s.unkeep) quiet('words', 't-' + s.unkeep, { off: true });
  else if (s.reveal) { LINGO.reveal(s.reveal); render(); $('view').querySelector('.rate button:last-child')?.focus({ preventScroll: true }); }
  else if (s.rate) quiet('words', ...LINGO.rate(s.word, s.rate));
  else if (b.id === 'more5') { LINGO.extra(); render(); }
  else if (s.hear) LINGO.say(s.hear);
  else if (s.lkind) { LOAN.set(b.closest('[data-offer]').dataset.offer, 'kind', s.lkind); for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); $('loanout').innerHTML = LOAN.out(); }
  else if (b.id === 'two4' || b.id === 'one4') { LOAN[b.id.slice(0, 3)](); const to = b.id === 'two4' ? '#loan/two' : '#loan'; if (location.hash === to) render(); else location.hash = to; if (to === '#loan/two') setTimeout(() => $('lb-years')?.focus({ preventScroll: true }), 60); }
  else if (s.saveloan) add('loan', LOAN.get(s.saveloan));
  else if (s.openloan) { const v = data.loans.find(x => x.id === s.openloan); if (v) { LOAN.load(v); if (location.hash === '#loan') { render(); scrollTo({ top: 0 }); } else location.hash = 'loan'; } }
  else if (s.copyvs) copy(VS.text(s.copyvs), 'انتسخت، الصقها في تقريرك');
  else if (s.asktask) add('task', { title: s.asktask });
  else if (s.sector) quiet('prefs', 'site', { sector: s.sector });
  else if (b.id === 'copycerts') copy(CERTS.text(), 'انتسخت، الصقها في سيرتك');
  else if (s.sendcert) { const c = data.certs.find(x => x.id === s.sendcert); if (c) sendPic(picsOf(c)[0]?.id, c.title); }
  else if (s.star) { const p = data.places.find(x => x.id === s.of); if (p) quiet('places', p.id, { star: p.star === +s.star ? 0 : +s.star, want: false }); }
  else if (s.here4) { const p = SPOTS.find(s.here4); if (p) add('appt', { place: p.title, map: p.map || (p.spot ? hudhud(p.spot) : '') }); }
  else if (s.keep4) { const p = SPOTS.find(s.keep4); if (p) add('place', { title: p.title, group: guess(p.title), map: p.map || (p.spot ? hudhud(p.spot) : '') }); }
  else if (s.shot) look4(s.in, s.of, +s.shot);
  else if (s.wake) setNight({ wake: s.wake === NIGHT.plan(nextDay()).wake ? '' : s.wake });
  else if (s.first) { const x = PG.todos().find(o => o.key === s.first); if (x) setNight({ first: { key: x.key, t: x.title } }); }
  else if ('nofirst' in s) setNight({ first: null });
  else if (s.pack) { const day = s.night || nextDay(), l = packOf(day), x = l[+s.pack]; if (x) { x.done = !x.done; setNight({ pack: l }, day); } }
  else if (s.unpack) { const l = packOf(nextDay()); l.splice(+s.unpack, 1); setNight({ pack: l }); }
  else if (b.id === 'samepack') { const old = NIGHT.past(nextDay()).find(p => p.pack.length); if (old) setNight({ pack: old.pack.map(x => ({ t: x.t, done: false })) }); }
  else if (b.id === 'keepall') keepHead(b);
  else if (b.id === 'morehead') { slept = null; render(); $('brain').focus(); }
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
    if (s.unpoint) { if (!db) return toast(NOTYET); const back = dropPart('points', e.id, all[i]); all.splice(i, 1); patch('events', e.id, { points: all }, 'انحذفت النقطة', back); }
    else { all[i].done = !all[i].done; quiet('events', e.id, { points: all }); }
  }
  else if (s.words) { showFormal = s.words === 'formal'; render(); }
  else if (b.id === 'alerton') plugIn();
  else if (b.id === 'alertoff') plugOut().then(() => { render(); toast('وقفت التذكيرات على هذا الجهاز.'); });
  else if (b.id === 'alerttest') plugTest();
  else if (b.id === 'upload') $('tunes').click();
  else if (b.id === 'playall') { mixOn = null; M.play(songs()); openPlayer(); }
  else if (s.mix) playMix(s.mix);
  else if (s.unmix) unmix(s.unmix);
  else if (s.song) playSong(s.song, tab() === 'music' && data.mixes.find(x => x.id === sub()) || null);
  else if (b.id === 'backup') backup();
  else if (b.id === 'restore') $('pick').click();
  else if (b.id === 'bring') bring();
  else if (b.id === 'nobring') { opened = null; render(); }
  else if (b.id === 'install') { installer?.prompt(); installer = null; render(); }
  else if (s.day) { sel = s.day; ym = sel.slice(0, 7); render(); }
  else if (s.see) { sel = s.see; ym = sel.slice(0, 7); location.hash = 'calendar'; }
  else if (s.to) $(s.to)?.scrollIntoView({ behavior: calmly() ? 'auto' : 'smooth', block: 'center' });
  else if (s.mv) go(+s.mv);
  else if (s.copy) copy(s.copy, 'انتسخ الإيميل، الصقه في بحث Gmail');
  else if (s.done) patch('replies', s.done, { done: true, doneAt: today() }, 'تمام، انتقل لـ"خلصت"');
  else if (s.later) patch('replies', s.later, { due: plus(today(), 1) }, 'بذكّرك بكرة');
  else if (s.new) add(s.new, { ...(s.on && { date: s.on }), ...(s.with && { with: s.with }), ...(s.project && { project: s.project }), ...(s.name && { name: s.name }) });
  else if (s.step || s.unstep) {
    const p = data.projects.find(x => x.id === s.pid), i = +(s.step ?? s.unstep), all = p ? stepsOf(p).map(x => ({ ...x })) : [];
    if (!all[i]) return;
    if (s.unstep) return unstep(p.id, i);
    const { doneAt, ...x } = all[i];
    all[i] = x.done ? { ...x, done: false } : { ...x, done: true, doneAt: today() };
    quiet('projects', p.id, { steps: all });
  } else if (s.fill) quiet('projects', s.pid, { steps: PLANS[s.fill][1].map(t => ({ t, done: false })), plan0: s.fill });
  else if (s.flip) { const f = data.files.find(x => x.id === s.flip); if (f) quiet('files', f.id, { state: f.state === 'done' ? 'draft' : 'done' }); }
  else if (s.claude) { const p = data.projects.find(x => x.id === s.claude); if (p) copy(projectText(p), 'انتسخ المشروع، الصقه في محادثة كلاود'); }
  else if (s.turn) {
    const i = data.ideas.find(x => x.id === s.id), text = String(i?.body || '');
    if (!i) return;
    if (s.turn === 'appt') { add('appt', {}, { idea: i.id }); $('say').value = text; fromText(text, { as: 'appt' }); }
    else if (s.turn === 'note') add('note', { body: text }, { idea: i.id });
    else ideaToProject(i);
  } else if (s.think) { const i = data.ideas.find(x => x.id === s.think); if (i) think(i); }
  else if (s.ok) approve(pending.filter(x => x.box === s.ok));
  else if (b.id === 'okall') approve([...pending]);
  else if (s.no) { const x = pending.find(o => o.box === s.no); if (x) refuse(x); }
  else if (s.fix) { const x = pending.find(o => o.box === s.fix); if (x) open(typeOf(x.type, x.next), x.id, x.next, { box: x.box }); }
  else if (s.back) { back = Math.min(0, back + +s.back); render(); }
  else if (b.id === 'report') { const { id: _, ...v } = data.prefs.find(x => x.id === 'report') || {}; open('report', 'report', v); }
  else if (s.stepedit) { const p = data.projects.find(x => x.id === s.pid), x = p && stepsOf(p)[+s.stepedit]; if (x) open('step', p.id, { t: x.t, due: x.due }, { i: +s.stepedit }); }
  else if (s.spread) {
    const p = data.projects.find(x => x.id === s.spread), open = p ? stepsOf(p).filter(x => !x.done) : [], when = p ? spread(open.length, today(), p.due) : [];
    if (open.length) patch('projects', p.id, { steps: stepsOf(p).map(x => x.done ? x : { ...x, due: when[open.indexOf(x)] }) }, 'توزعت الخطوات لين يوم التسليم');
  }
  else if (s.skip) { const e = data.events.find(x => x.id === s.id); if (e) patch('events', e.id, { skip: [...new Set([...(e.skip || []), s.skip])].sort() }, `انلغى موعد ${dlong(s.skip)}، والباقي مثل ما هو`); }
  else if (s.finish) finish(s.finish);
  else if (s.tmr) tomorrow(s.tmr);
  else if (s.undone) patch('tasks', s.undone, { done: false, doneAt: '' }, 'رجعت لمهامك');
  else if (s.top) topDone(s.top);
  else if (s.say) { add(s.as); $('say').value = s.say; fromText(s.say); }
  else if (s.seg) {
    if (s.seg === 'week') sumBy = 'week'; else if (s.seg === 'month' && tab() === 'review') { sumBy = 'month'; mback = 0; } else if (s.seg === 'pdf') sumBy = 'pdf'; else if (s.seg === 'both') { sumBy = 'both'; mback = +today().slice(8) <= 5 ? -1 : 0; } else { calBy = s.seg; if (!DEMO && !['off', 'fixed'].includes(calBy)) try { localStorage.setItem('my-day-cal', calBy); } catch {} }
    render(); if (calNow() === 'hours' && tab() === 'calendar') toHour();
    $('view').querySelector(`[data-seg="${s.seg}"]`)?.focus({ preventScroll: true });
  }
  else if (s.pickday) { sel = s.pickday; ym = sel.slice(0, 7); calBy = 'month'; render(); }
  else if (s.mback) { mback = Math.min(0, mback + +s.mback); render(); }
  else if (s.size) { setLook({ size: +s.size }); $('view').querySelector(`[data-size="${s.size}"]`)?.focus({ preventScroll: true }); }
  else if (s.back2) bringBack(s.back2);
  else if (b.id === 'emptybin') emptyBin(b);
  else if ('unhome' in s) patch('prefs', 'roads', { home: null, places: [] }, 'انحذف موقع بيتك');
  else if ('here' in s) setHome(true);
  else if (b.id === 'roadtest') roadTest();
  else if (b.id === 'caron') carOn();
  else if (b.id === 'caroff') carOff();
  else if (s.kick) kick(s.kick, b);
  else if (b.id === 'retry') { shown = ''; render(); }
  else if (b.id === 'copyfault') copy(fault, 'انتسخ، الصقه في محادثة كلاود');
  else if (b.id === 'checknow') refresh(true);
  else if (b.id === 'openanyway') openAnyway();
  else if (s.edit === 'tunes') { const o = M.tunes.find(x => x.id === s.id); if (o) open('tune', o.id, o); }
  else if (s.edit) { const o = data[s.edit].find(x => x.id === s.id); if (o) open(s.edit === 'events' ? kindOf(o) : s.edit === 'replies' ? (o.wait ? 'wait' : 'reply') : TYPE_OF[s.edit], o.id, o); }
}
$('view').addEventListener('input', e => { if (e.target.dataset.loan) LOAN.set(e.target.closest('[data-offer]').dataset.offer, e.target.dataset.loan, e.target.value); if (e.target.id === 'salary4') LOAN.salary(e.target.value); if (e.target.dataset.loan || e.target.id === 'salary4') $('loanout').innerHTML = LOAN.out(); if (e.target.id === 'howq') { how = e.target.value.trim(); $('hows').innerHTML = NEWER.rows(how); } if (e.target.id === 'brain') { setBrain(e.target.value); paintHead(); } });
$('view').addEventListener('change', e => {
  const x = e.target;
  if (x.dataset.as) { const l = sort(brain, picked, canAdd)[+x.dataset.as]; if (l) picked.set(l.line, x.value); paintHead(); $('view').querySelector(`[data-as="${x.dataset.as}"]`)?.focus({ preventScroll: true }); }
  if (x.id !== 'wake' || !x.value) return;
  // نحفظ الوقت والقائمة مفتوحة، والصفحة نفسها تتحدث بعد ما تخلص
  setNight({ wake: x.value });
  $('view').querySelector('.near em').textContent = 'قم ' + t12(x.value);
});
$('view').addEventListener('focusout', e => { if (e.target.id === 'wake') setTimeout(() => { if (redraw) render(); }, 300); });
$('view').addEventListener('submit', async e => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  if (f.dataset.form === 'how') return $('howq').blur();
  if (f.dataset.form === 'versus') { const [x, y] = ['vs-a', 'vs-b'].map(i => $(i).value); if (x === y) return toast('اختر شركتين مختلفة.'); location.hash = 'versus/' + [x, y].map(encodeURIComponent).join('~'); return; }
  if (f.dataset.form === 'home') return db || await soon() ? setHome() : toast(NOTYET);
  const x = f.querySelector('input'), text = x.value.trim();
  if (!text) return x.focus();
  x.value = '';
  if (!db && !await soon()) { x.value = text; return toast(NOTYET); }
  if (f.dataset.form === 'news') return ask(newsPrompt(text));
  if (f.dataset.form === 'guess') { const v = int(text.replace(/[−–]/g, '-')), c = data.stocks.find(o => o.id === f.dataset.of); if (!v) { x.value = text; return toast('اكتب الربح بالأرقام، بالمليون'); } if (c) patch('stocks', c.id, { guess: { v, at: today() } }, 'انحفظ توقعك'); return; }
  if (f.dataset.form === 'watch') { const c = data.stocks.find(o => o.id === f.dataset.of); if (c) quiet('stocks', c.id, { watch: [...(c.watch || []), { t: text, done: false }].slice(0, 30) }); return; }
  if (f.dataset.form === 'song') return addSong(text);
  if (f.dataset.form === 'place') return addPlace(text);
  if (f.dataset.form === 'quick') { add('appt'); $('say').value = text; fromText(text, { whole: true }); }
  else if (f.dataset.form === 'idea') db.collection('ideas').doc().set({ body: text, created: new Date().toISOString() }).then(() => toast('انحفظت الفكرة'), er => { $('newidea').value = text; toast(why(er)); });
  else if (f.dataset.form === 'point') addPoints(sub(), [text]);
  else if (f.dataset.form === 'task') newTask(text);
  else if (f.dataset.form === 'first') firstTask(text);
  else if (f.dataset.form === 'pack') setNight({ pack: [...packOf(nextDay()), ...text.split(/[،,]/).map(x => x.trim().slice(0, 120)).filter(Boolean).map(t => ({ t, done: false }))].slice(0, 30) });
  else { const p = data.projects.find(o => o.id === f.dataset.pid); if (p) quiet('projects', p.id, { steps: [...stepsOf(p), { t: text, done: false }] }); }
});
// رابط المكان يفتح لك النافذة واسمه فيها إذا الرابط يعرفه. ولو كتبت اسم بدون رابط يصير هو الاسم
async function addPlace(text) {
  const m = readMap(text);
  if (!m) return /https?:|^\S+\.\S+\//i.test(text) ? ($('newplace').value = text, toast('هذا مو رابط مكان. افتح المكان في هدهد أو قوقل مابز، واضغط مشاركة، وانسخ الرابط.')) : add('place', { title: text, group: guess(text) });
  let { name } = m;
  if (!name && !m.spot) { toast('لحظة، نجيب المكان من الرابط…'); name = (await seekSpot(m.map)).name; $('toast').hidden = true; }
  if (tab() === 'places' && !document.querySelector('dialog[open]')) add('place', { title: name || '', group: guess(name || ''), map: m.map });
}
// المهمة تنحفظ على طول، ويومها وتكرارها ينفهم من الجملة
function newTask(text) {
  const { v } = read('مهمة: ' + text), x = solid({ title: v.title || text, date: v.date || '', time: v.time || '', repeat: v.repeat || 'none', days: v.days || [], note: '' });
  if (x.repeat !== 'none') x.date ||= today();
  db.collection('tasks').doc().set({ ...x, title: x.title.slice(0, 200), done: false, created: new Date().toISOString() }).then(() => toast(join(['انضافت', x.date && away(diff(today(), x.date)), x.time && t12(x.time)])), e => { if ($('newtask')) $('newtask').value = text; toast(why(e)); });
}

/* سحب المهمة: يمين خلصت، ويسار بكرة */
let swipe = null;
const FAR = 84;
$('view').addEventListener('touchstart', e => {
  const li = e.target.closest('.swipe'), t = e.touches[0];
  // حافة الشاشة لرجوع الجوال نفسه
  swipe = li && isOn('swipe') && e.touches.length === 1 && t.clientX > 24 && t.clientX < innerWidth - 24 ? { li, top: li.querySelector('.top'), x: t.clientX, y: t.clientY, dx: 0, on: false } : null;
}, { passive: true });
$('view').addEventListener('touchmove', e => {
  if (!swipe) return;
  const dx = e.touches[0].clientX - swipe.x, dy = e.touches[0].clientY - swipe.y;
  if (!swipe.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { swipe = null; return; } if (Math.abs(dx) < 12 || Math.abs(dx) < 1.4 * Math.abs(dy)) return; swipe.on = true; }
  swipe.dx = dx; // الصفحة ما تنزل معها، لأن .swipe في style.css فيها touch-action:pan-y
  swipe.li.dataset.go = dx > 0 ? 'done' : 'later';
  swipe.li.toggleAttribute('data-sure', Math.abs(dx) > FAR);
  swipe.top.style.transform = `translateX(${Math.sign(dx) * Math.min(Math.abs(dx), FAR + Math.max(0, Math.abs(dx) - FAR) * .35)}px)`;
}, { passive: true });
function endSwipe(e) {
  if (!swipe?.on) { swipe = null; return; }
  const { li, top, dx } = swipe, key = li.dataset.sw, sure = Math.abs(dx) > FAR && e.type === 'touchend';
  swipe = null;
  top.style.transition = 'transform .2s'; top.style.transform = sure ? `translateX(${Math.sign(dx) * 100}%)` : '';
  setTimeout(() => {
    if (sure) { if (!DEMO) try { localStorage.setItem('my-day-swiped', 1); } catch {} if (dx > 0) finish(key); else tomorrow(key); }
    if (li.isConnected) { top.style.transition = top.style.transform = ''; delete li.dataset.go; li.removeAttribute('data-sure'); }
    if (redraw) render();
  }, sure ? 200 : 210);
}
for (const x of ['touchend', 'touchcancel']) $('view').addEventListener(x, endSwipe);

/* التقويم بالساعات: سحب الموعد لوقت ثاني. بالماوس على طول، وباللمس بعد ضغطة مطولة عشان ما يخرب نزول الصفحة */
let lift = null, dropped = 0;
// نفتح التقويم على ساعة الحين أو أول موعد
function toHour() {
  const plot = $('plot'), at = plot?.querySelector('.nowline') || plot?.querySelector('.ev');
  if (at) scrollTo({ top: Math.max(0, at.getBoundingClientRect().top + scrollY - innerHeight * .4) });
}
$('view').addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-drag]');
  if (!el || e.button || lift) return;
  const box = el.getBoundingClientRect();
  lift = { el, x: e.clientX, y: e.clientY, grab: e.clientY - box.top, id: e.pointerId, mouse: e.pointerType === 'mouse', on: false };
  if (!lift.mouse) lift.timer = setTimeout(raise, 380);
});
function raise() {
  const { el } = lift, e = data.events.find(x => x.id === el.dataset.drag);
  if (!e || 'again' in el.dataset) { lift = null; if (e) toast('الموعد المتكرر ما ينسحب. غيّر وقته من "تعديل".'); return; }
  const [a, z] = slot(e), plot = $('plot');
  Object.assign(lift, { on: true, e, long: z - a, plot, first: +plot.dataset.first * 60, px: +plot.dataset.px / 60, day: el.dataset.from, at: a, was: a });
  lift.copy = el.cloneNode(true);
  lift.copy.className += ' lift'; lift.copy.removeAttribute('href'); lift.copy.setAttribute('aria-hidden', true);
  Object.assign(lift.copy.style, { insetInlineStart: 0, width: 'calc(100% - 3px)' });
  el.classList.add('ghost');
  navigator.vibrate?.(12);
  carry(lift.x, lift.y);
}
function carry(x, y) {
  const lanes = [...lift.plot.querySelectorAll('.lane')], lane = lanes.find(l => { const b = l.getBoundingClientRect(); return x >= b.left && x <= b.right; }) || lift.copy.parentElement || lanes.find(l => l.dataset.lane === lift.day), top = y - lift.grab - lift.plot.getBoundingClientRect().top;
  const end = lift.first + lift.plot.offsetHeight / lift.px;
  lift.at = Math.max(lift.first, Math.min(end - lift.long, Math.round((lift.first + top / lift.px) / 15) * 15));
  lift.day = lane.dataset.lane;
  lift.copy.style.top = (lift.at - lift.first) * lift.px + 'px';
  if (lift.copy.parentElement !== lane) lane.append(lift.copy);
  lift.copy.innerHTML = `<b>${esc(lift.e.title)}</b><small>${t12(clockOf(lift.at))}</small>`;
}
addEventListener('pointermove', e => {
  if (!lift || e.pointerId !== lift.id) return;
  if (!lift.on) {
    if (Math.hypot(e.clientX - lift.x, e.clientY - lift.y) < (lift.mouse ? 5 : 10)) return;
    if (!lift.mouse) { clearTimeout(lift.timer); lift = null; return; }
    raise();
    if (!lift) return;
  }
  lift.x = e.clientX; lift.y = e.clientY;
  if (!lift.scroll) lift.scroll = setInterval(() => { const d = lift.y < 90 ? -9 : lift.y > innerHeight - 110 ? 9 : 0; if (d) { scrollBy(0, d); carry(lift.x, lift.y); } }, 16);
  carry(e.clientX, e.clientY);
});
$('view').addEventListener('contextmenu', e => { if (lift && e.target.closest('[data-drag]')) e.preventDefault(); });
function letGo(e) {
  if (!lift || e.pointerId !== lift.id) return;
  const l = lift;
  lift = null;
  clearTimeout(l.timer); clearInterval(l.scroll);
  if (!l.on) return;
  dropped = Date.now();
  l.copy.remove(); l.el.classList.remove('ghost');
  if (redraw) render();
  if (e.type !== 'pointerup' || l.at === l.was && l.day === l.el.dataset.from) return;
  const v = { date: l.day, time: clockOf(l.at), ...(l.e.end && { end: clockOf(Math.min(1439, l.at + l.long)) }) }, busyAt = clash({ ...l.e, ...v }, taken4(l.day, l.e.id));
  sel = v.date; ym = sel.slice(0, 7);
  patch('events', l.e.id, v, `انتقل إلى ${dlong(l.day)}، ${t12(v.time)}${busyAt.length ? `. انتبه، عندك ${busyAt[0].title} في نفس الوقت` : ''}`);
}
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, letGo);
// بعد السحب، المتصفح يحسبها ضغطة ويفتح الموعد. نوقفها
$('view').addEventListener('click', e => {
  if (Date.now() - dropped < 350) { e.preventDefault(); e.stopPropagation(); dropped = 0; return; }
  const lane = e.target.closest('.lane');
  if (!lane || e.target.closest('.ev')) return;
  const plot = $('plot'), m = +plot.dataset.first * 60 + (e.clientY - plot.getBoundingClientRect().top) / +plot.dataset.px * 60;
  add('appt', { date: lane.dataset.lane, time: clockOf(Math.min(1410, Math.floor(m / 30) * 30)) });
}, true);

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
// ضغطت إشعار الأخبار والموقع مفتوح؟ ننقلك لها
navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.go === 'news') location.hash = 'news'; });
addEventListener('hashchange', () => {
  if (location.hash.startsWith('#take/')) { taken = sub(); history.replaceState(null, '', location.pathname + location.search + '#today'); render(); return take(); }
  if (location.hash === '#today/tour') { history.replaceState(null, '', location.pathname + location.search + '#today'); scrollTo(0, 0); render(); return void TOUR.start(); }
  if (stay) { stay = false; return; }
  const d = ['think', 'paper', 'dlg', 'player', 'tour'].map($).find(x => x.open);
  if (!d && guestSong && !small()) { stay = true; history.forward(); return size(true); }
  if (d) { stay = true; history.forward(); if (d === $('paper') || d === $('player') || d === $('tour') || d === $('dlg') && draft() === was) d.close(); return; }
  if ($('more').open) $('more').close();
  if (location.hash !== '#night/empty') slept = null;
  scrollTo(0, 0); move(render);
});
let last = today();
setInterval(() => { if (today() !== last) { if (sel === last) { sel = today(); ym = sel.slice(0, 7); } last = today(); render(); } }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('app').hidden) render(); });

/* ---------- أسهمي والمحفظة التجريبية ---------- */
const deals = () => { const [act, code] = sub().split('~'); return { side: act, code }; };
const dealt = () => { const d = deals(); $('fcalc').innerHTML = FOLIO.calc(d.code, d.side, $('fq').value, $('fp').value); };
const picks = () => { const x = $('coq'); $('cohits').innerHTML = STOCKS.hits(x.value, x.closest('.pick4').dataset.go); };
function market(b, s) {
  if (s.addstock) {
    const c = STOCKS.made(s.addstock);
    if (!c) return true;
    if (data.stocks.some(o => o.id === c.code)) location.hash = 'stocks/' + c.code;
    else db.doc('stocks/' + c.code).set(c).then(() => { if ($('coq')) $('coq').value = ''; if ($('cohits')) $('cohits').innerHTML = ''; toast(`انضافت ${c.name}`, () => db.doc('stocks/' + c.code).delete()); }, e => toast(why(e)));
  } else if (s.watch || s.unwatch) {
    const c = data.stocks.find(o => o.id === s.of), i = +(s.watch ?? s.unwatch);
    if (!c?.watch?.[i]) return true;
    if (s.unwatch) patch('stocks', c.id, { watch: c.watch.filter((_, n) => n !== i) }, 'انحذفت');
    else quiet('stocks', c.id, { watch: c.watch.map((x, n) => n === i ? { ...x, done: !x.done } : x) });
  } else if (s.px) paper('px', s.px, `<h3 id="pt" tabindex="-1" autofocus>آخر سعر</h3><p class="calm">اكتب السعر اللي تشوفه في تطبيق الأسهم. وإذا وصل إقفال جديد يتحدث لحاله.</p><label for="pxnew">السعر بالريال</label><input id="pxnew" type="text" inputmode="decimal" autocomplete="off" dir="ltr"><p class="err" id="pxerr" role="alert" hidden></p><div class="acts"><button type="button" class="go" data-paper="px">حفظ</button><button type="button" class="sq" data-paper="close">إلغاء</button></div>`);
  else if (s.view4) { const c = data.stocks.find(o => o.id === s.view4); if (c) paper('view4', c.id, `<h3 id="pt" tabindex="-1" autofocus>رأيي في ${esc(c.name)}</h3><p class="calm">ينحفظ معه تاريخ اليوم والسعر، عشان ترجع له بعدين.</p><label for="vtext">وش رأيك؟ ومتى يتغير؟</label><textarea id="vtext" rows="5" maxlength="1500">${esc(c.view?.t || '')}</textarea><div class="acts"><button type="button" class="go" data-paper="view4">حفظ</button><button type="button" class="sq" data-paper="close">إلغاء</button></div>`); }
  else if (s.stocknote) { const c = data.stocks.find(o => o.id === s.stocknote); if (c) add('note', { title: c.name }); }
  else if (s.dueall !== undefined) { DUES.all(!!s.dueall); render(); }
  else if (s.dueback) { DUES.turn(+s.dueback); render(); $('view').querySelector(`[data-dueback="${s.dueback}"]`)?.focus({ preventScroll: true }); }
  else if (s.glearn || s.gnext) { const c = data.stocks.find(o => o.id === (s.glearn || s.gnext)); if (c?.guess) s.glearn ? patch('stocks', c.id, { guess: { ...c.guess, learn: $('glearn').value.trim() } }, 'انحفظ') : patch('stocks', c.id, { guess: null }, 'اكتب توقعك للي بعدها'); }
  else if (s.tale) { const p = data.prefs.find(o => o.id === 'stories')?.a || {}; patch('prefs', 'stories', { a: { ...p, [s.tale]: $('tanswer').value.trim() } }, 'انحفظ جوابك'); }
  else if (s.okind !== undefined) { OUT.kind(s.okind); render(); $('view').querySelector(`[data-okind="${s.okind}"]`)?.focus({ preventScroll: true }); }
  else if (s.city) { OUT.kind(''); quiet('prefs', 'site', { city: s.city }); }
  else if (s.outing) { const v = OUT.get(s.outing); if (v) add('appt', v); }
  else if (s.span) { PRICES.span(+s.span); render(); $('view').querySelector(`[data-span="${s.span}"]`)?.focus({ preventScroll: true }); }
  else if (s.fstart) { FOLIO.set('pick', +s.fstart); render(); $('view').querySelector(`[data-fstart="${s.fstart}"]`)?.focus({ preventScroll: true }); }
  else if (s.ftag || s.fright) { FOLIO.set(s.ftag ? 'tag' : 'right', s.ftag || s.fright); const was = b.getAttribute('aria-pressed') === 'true'; for (const x of b.parentElement.children) x.setAttribute('aria-pressed', x === b && !was); }
  else if (b.id === 'fgo') { const round = Math.max(0, ...data.trades.map(t => t.round || 1)) + 1; (db ? Promise.resolve(true) : soon()).then(ok => ok ? quiet('prefs', 'folio', { start: FOLIO.start(), since: today(), round, t0: 0, days: {} }) : toast(NOTYET)); }
  else if (b.id === 'fnew') patch('prefs', 'folio', { start: 0, t0: 0, days: {} }, 'خلصت هذي المحفظة، وقراراتك باقية في الدفتر');
  else if (b.id === 'fundo') { const t = FOLIO.last(); if (t && db) { const v = bare('trades', t.id); drop('trades', t.id).then(() => toast('انحذفت آخر عملية', () => undrop('trades', t.id, v).catch(e => toast(why(e)))), e => toast(why(e))); } }
  else if (s.fbuy || s.fsell) {
    const side = s.fbuy ? 'buy' : 'sell', t = FOLIO.take(side, s.fbuy || s.fsell, { q: $('fq').value, p: $('fp').value, why: $('fwhy')?.value || '', exit: $('fexit')?.value || '', learn: $('flearn')?.value || '' });
    if (typeof t === 'string') { $('ferr4').textContent = t; $('ferr4').hidden = false; return true; }
    b.disabled = true;
    db.collection('trades').doc().set(t).then(() => { FOLIO.clear(); location.hash = 'folio'; toast(side === 'buy' ? `شريت ${cash(t.q, 0)} سهم بفلوس وهمية` : 'انثبت البيع، وتلقاه في دفتر قراراتك'); }, e => { b.disabled = false; toast(why(e)); });
  } else return false;
  return true;
}
$('view').addEventListener('input', e => { const x = e.target; if (x.id === 'coq') picks(); else if (x.id === 'fq' || x.id === 'fp') { dealt(); $('ferr4').hidden = true; } });
$('view').addEventListener('pointermove', probe);
$('view').addEventListener('pointerdown', probe);
// إقفال السوق يوصل للصندوق بعد كل إقفال: آخر الأسعار تنحفظ، وتاريخ الشركات اللي تهمك بس
const isClose = doc => doc.type === 'notes' && /^mkt-/.test(doc.id);
async function closing(docs) {
  docs = docs.filter(d => !working.has(d.box));
  if (!docs.length || !db) return;
  docs.forEach(d => working.add(d.box));
  const codes = new Set([...data.stocks.map(s => s.code), ...data.trades.map(t => t.code)]), old = id => bare('prefs', id);
  let closes = old('closes'), h = old('px').h || {}, folio = old('folio'), marked = false;
  if (!closes.date) closes = null;
  for (const x of docs.map(d => { try { return readClose(JSON.parse(d.json)); } catch { return null; } }).filter(Boolean).sort((a, b) => a.date < b.date ? -1 : 1)) {
    const n = afterClose(x, closes, h, codes), f = FOLIO.mark(x.date, x.tasi, table(x.px), folio);
    closes = n.closes; h = n.h;
    if (f) { folio = { ...folio, ...f }; marked = true; }
  }
  try {
    if (closes) await db.doc('prefs/closes').set(closes);
    if (Object.keys(h).length) await db.doc('prefs/px').set({ h });
    if (marked) await db.doc('prefs/folio').set(folio);
    await Promise.all(docs.map(d => db.doc('inbox/' + d.box).delete()));
  } catch {} finally { docs.forEach(d => working.delete(d.box)); }
}
function typedPrice(code, v) {
  const h = { ...(data.prefs.find(p => p.id === 'px')?.h || {}) };
  h[code] = trim({ ...h[code], [today()]: v });
  quiet('prefs', 'px', { h });
}

/* ---------- صندوق الإيميل ---------- */
const working = new Set();
let boxed = [];
async function receive(docs) {
  boxed = docs;
  const wait = [];
  closing(docs.filter(isClose));
  for (const doc of docs) {
    if (isClose(doc)) continue;
    if (working.has(doc.box)) continue;
    const x = parse(doc), known = x && Object.hasOwn(PART, x.type);
    // وقفت هذا النوع من مزاياي؟ يبقى في الصندوق لين ترجعه
    if (known && !isOn(x.data?.src === 'chat' ? 'chat' : 'mail')) continue;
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
  draw();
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
  mode = $('gate').dataset.mode = m;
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
let guest = null, turn = 0, retried = false, ticking, reborn = false; // reborn: توه كتب الرمز، فلو كان الجهاز مطرود يرجع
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
    if (r.done) { reborn = true; return start(guest); }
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
// keep: عندنا آخر نسخة لنفس الحساب ومعروضة، فما نفضي الصفحة لين توصل البيانات
function stop(keep) {
  turn++;
  subs.forEach(f => f());
  subs = []; db = null; letIn(false); pending = []; boxed = []; bin = []; gadgets = []; me = ''; trouble = '';
  unsent.clear(); clearTimeout(holdTimer); clearTimeout(copyTimer);
  for (const c in data) { if (!keep) data[c] = []; delete got[c]; delete fresh[c]; delete gone[c]; }
  brain = ''; slept = null; picked.clear();
  opened = packed = null; PICS.forget(); unfolded.clear(); how = ''; mychat = false; M.closeTunes(); closeGuest();
  if (!keep) { $('q').value = asking = ''; $('q').classList.remove('out'); }
  for (const id of ['dlg', 'more', 'think', 'paper', 'player']) if ($(id).open) $(id).close();
  $('toast').hidden = true;
  clearInterval(ticking);
  render(); // ما تبقى بيانات في الصفحة بعد الخروج
}
async function check(user) {
  const now = turn;
  let ok = false, sure = true;
  guest = user;
  try { ok = await passed(user); } catch { sure = false; /* sendCode يعيد السؤال ويوضح المشكلة */ }
  if (now !== turn) return;
  if (ok) return start(user);
  // ما له إذن؟ ما تبقى نسخة من البيانات على هذا الجهاز لين ينكتب الرمز
  if (sure) { stop(); guest = user; await wipe().catch(() => {}); if (now + 1 !== turn) return; }
  show('gate'); gate('code'); sendCode();
}
let cast = false; // انطرد من جهاز ثاني
onUser(user => {
  stop(!!user && !oob && copied === user.uid);
  copied = '';
  const d = new Date();
  $('gnum').textContent = d.getDate();
  $('gday').textContent = DAYS[d.getDay()] + '، ' + MON[d.getMonth()] + ' ' + d.getFullYear();
  if (user && !oob) return check(user);
  show('gate');
  if (!oob) { gate('in'); if (cast) say('طلعت من هذا الجهاز من جهاز ثاني داخل على حسابك. ادخل برمزك من جديد.', 1); cast = false; return; }
  gate('set'); say('لحظة…'); $('gb').disabled = true;
  resetEmail(oob).then(e => { $('ge').value = e; say(''); $('gp').focus(); }, x => { done(); gate('forgot'); say(AUTH[x?.code] || 'ما ضبط الاتصال. افتح الرابط مرة ثانية.', 1); }).finally(() => $('gb').disabled = false);
});
function start(user) {
  const now = turn, store = dbFor(user.uid), all = Object.keys(data), seen = {}, began = Date.now();
  clearInterval(ticking);
  if (!DEMO) try { const x = JSON.parse(localStorage.getItem(BRAIN)); if (x?.uid === user.uid) brain = x.t; } catch {}
  show('app'); render(); loadFeed(); loadNews(draw); whose(user);
  M.openTunes(user.uid, draw, DEMO).then(use => { if (now === turn) use?.(); }, e => console.warn(e));
  const slow = setTimeout(() => { if (!all.every(c => got[c])) { trouble = 'التحميل ماخذ وقت. تأكد من الاتصال.'; net(); } }, 10000);
  const lost = e => {
    if (now !== turn) return;
    clearTimeout(slow);
    // هذا الدخول ما تأكد برمز، أو انطرد من جهاز ثاني، فنطلب رمز جديد
    if (e?.code === 'permission-denied' && !retried) { retried = true; forget(); stop(); return check(user); }
    trouble = 'انقطع الاتصال ببياناتك. حدّث الصفحة.'; net();
  };
  // التعديل يبدأ بعد ما توصل آخر نسخة من السيرفر، عشان ما نكتب فوق شي تغير من جهاز ثاني. وبدون نت نكتفي بنسخة الجهاز
  let inbox = null;
  const laid = {}; // وصلت وانعرضت
  function ready() {
    const whole = all.every(c => fresh[c]);
    if (!db && (whole || stays() && all.every(c => seen[c]) && (offline() || Date.now() - began > 6000))) {
      for (const c of all) got[c] = 1;
      db = store; clearTimeout(slow); trouble = '';
      letIn(true);
      setTimeout(take); setTimeout(welcome, 2500);
      arrive(user, store, now);
    }
    if (!whole) return;
    heardAt = Date.now();
    tellLater();
    settle();
    sweep();
    // الدمج يبدأ بعد ما توصل كل البيانات
    if (!inbox) { inbox = store.collection('inbox').onSnapshot(i => receive(i.docs.map(x => ({ ...x.data(), box: x.id }))), () => {}); subs.push(inbox); } else if (boxed.length) receive(boxed);
  }
  const retry = setTimeout(() => { if (now === turn) { ready(); draw(); } }, 6100), wake = () => { if (now === turn) ready(); };
  addEventListener('offline', wake);
  subs.push(() => { clearTimeout(slow); clearTimeout(retry); removeEventListener('offline', wake); });
  for (const c of all) subs.push(store.collection(c).onSnapshot(s => {
    const list = s.docs.map(x => ({ ...x.data(), id: x.id }));
    // أول ما يفتح ونسخة الجهاز ما وصلت للحين، نخلي اللي معروض
    if (s.metadata.fromCache && !list.length && !seen[c] && data[c].length && !offline()) { seen[c] = 1; return ready(); }
    // كل حفظ يوصلنا مرتين: وقت ما ينكتب، ووقت ما يأكده السيرفر. والثانية ما فيها شي جديد، فما نعيد الرسم عشانها
    const moved = !laid[c] || !s.docChanges || s.docChanges().length > 0, first = !s.metadata.fromCache && !got[c];
    seen[c] = laid[c] = 1;
    if (moved) {
      data[c] = list.filter(x => !x.gone);
      if (c === 'prefs') setSpot(home(), list.find(p => p.id === 'site')?.city); // أوقات الصلاة من موقع بيتك، أو من مدينتك
      gone[c] = Object.fromEntries(list.filter(x => x.gone).map(x => [x.id, x]));
    }
    const marks = hold(c, s.docs);
    if (!s.metadata.fromCache) fresh[c] = got[c] = 1;
    ready();
    if (moved || first) keepSoon(user);
    if (moved || first || marks) draw();
  }, lost));
  subs.push(store.collection('trash').onSnapshot(s => {
    bin = s.docs.map(x => { const v = x.data(); return { id: x.id, col: v.col, of: v.id, v: v.v || {}, at: v.at || '' }; });
    hold('trash', s.docs);
    // بعد 30 يوم تنحذف نهائيًا
    if (!s.metadata.fromCache) sweep();
    draw();
  }, () => {}));
}

/* الأجهزة الداخلة: كل دخول له بطاقة برقمه. والمطرود يطلع لحاله أول ما يشوف بطاقته */
const deviceName = () => {
  const u = navigator.userAgent, app = !canInstall();
  const os = /iPad/.test(u) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 ? 'آيباد' : /iPhone/.test(u) ? 'آيفون' : /Android/.test(u) ? 'أندرويد' : /Windows/.test(u) ? 'ويندوز' : /Mac/.test(u) ? 'ماك' : /CrOS|Linux/.test(u) ? 'كمبيوتر لينكس' : 'جهاز';
  return `${os}، ${app ? 'تطبيق يومي' : /Edg/.test(u) ? 'Edge' : /OPR/.test(u) ? 'Opera' : /SamsungBrowser/.test(u) ? 'Samsung' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'متصفح'}`;
};
async function arrive(user, store, now) {
  if (DEMO) return;
  const id = String(await login(user) || '');
  if (now !== turn || !id) return;
  me = id;
  let wrote = false;
  subs.push(store.collection('devices').onSnapshot(s => {
    gadgets = s.docs.map(x => ({ ...x.data(), id: x.id }));
    hold('devices', s.docs);
    const mine = gadgets.find(d => d.id === me);
    if (mine?.off && !reborn && !s.metadata.hasPendingWrites) { forget(); cast = true; return void leave(); }
    if (!wrote && !s.metadata.fromCache) {
      wrote = true;
      if (!mine || mine.off || mine.name !== deviceName() || Date.now() - Date.parse(mine.seen) > 36e5) store.doc('devices/' + me).set({ name: deviceName(), since: new Date(+id * 1000).toISOString(), seen: new Date().toISOString(), stay: stays() }).then(() => { reborn = false; }, () => {});
      // بطاقات قديمة ما عاد لها فايدة
      for (const d of gadgets) if (d.id !== me && Date.now() - Date.parse(d.seen) > (d.off || !d.stay ? 7 : 365) * 864e5) store.doc('devices/' + d.id).delete().catch(() => {});
      tellLater();
    }
    draw();
  }, () => {}));
}
async function kick(id, b) {
  const l = id === 'all' ? devicesNow().filter(d => d.id !== me && !d.off) : gadgets.filter(d => d.id === id);
  if (!l.length) return;
  if (!db || offline()) return toast('يحتاج نت. جرّب لما يرجع الاتصال.');
  if (id === 'all' && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'أكيد؟ اضغط مرة ثانية'; return; }
  b.disabled = true;
  try {
    // بطاقته تقول له يطلع ويمسح نسخته، وبعدها ينلغى إذنه في السيرفر عشان ما يعتمد على الجهاز نفسه
    await Promise.all(l.map(({ id, ...d }) => db.doc('devices/' + id).set({ ...d, off: true })));
    const cut = await Promise.allSettled(l.map(d => revoke(guest, d.id)));
    const all = cut.every(x => x.status === 'fulfilled');
    if (!all) console.warn(cut.find(x => x.reason)?.reason);
    toast(all ? (l.length > 1 ? 'طلعت كلها، وما ترجع إلا برمز جديد من إيميلك' : 'طلع، وما يرجع إلا برمز جديد من إيميلك') : 'بيطلع أول ما يفتح الموقع');
  } catch (e) { toast(why(e)); b.disabled = false; }
}

/* آخر نسخة من بياناتك على الجهاز، تطلع أول ما تفتح الموقع */
let copyTimer = 0, copied = '';
function keepSoon(user) {
  if (!Object.keys(data).every(c => got[c])) return;
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { if (guest === user) keepCopy(user.uid, data); }, 1500);
}
$('out').innerHTML = icon('out') + '<span>خروج</span>';
$('ask').innerHTML = icon('ask') + '<span>اكتب لكلاود</span>';
$('up').innerHTML = icon('up');
document.body.insertAdjacentHTML('beforeend', stickers());
$('gart').innerHTML = stick('appt');
for (const li of $('gwhat').children) li.insertAdjacentHTML('afterbegin', stick(li.dataset.stk));
paintTheme();

/* ---------- التحديث ---------- */
// كل ما فتحت الموقع أو رجعت له نسأل عن آخر نسخة. الجديدة تنزل وتنفحص على جهازك في صفحة مخفية، وما تنفتح لك إلا إذا نجحت
const FRESH = 'my-day-fresh', TRIAL = 'my-day-trial', FROM = 'my-day-from';
const editing = () => busy || lift || oob || saving() || document.querySelector('dialog[open]') || [...document.querySelectorAll('input:not([type=checkbox], [type=radio]), textarea')].some(x => x.offsetParent && !x.closest('dialog') && x.value !== x.defaultValue);
const writing = () => editing() || M.state().playing || guestSong;
const lastTrial = () => { try { return JSON.parse(localStorage.getItem(TRIAL)); } catch { return null; } };
let asked = 0, trying = false, touched = 0;
// الفحص يثقّل الصفحة ثواني، فننتظر لين ترفع يدك عنها 4 ثواني. وأكثر شي دقيقة، عشان ما يوقف التحديث
for (const x of ['pointerdown', 'keydown', 'scroll']) addEventListener(x, () => { touched = Date.now(); }, { passive: true, capture: true });
const rested = async () => { for (let i = 0; i < 60 && Date.now() - touched < 4000; i++) await new Promise(r => setTimeout(r, 1000)); };
async function refresh(force) {
  if (CHECK || document.hidden || trying || !force && Date.now() - asked < 60000) return;
  asked = Date.now();
  const x = await current().catch(() => null);
  if (!x) return void (force && toast('ما قدرنا نسأل عن نسخة جديدة. تأكد من الاتصال.'));
  const guarded = !DEMO && navigator.serviceWorker?.controller && globalThis.caches;
  if (x.v <= VERSION) return void (force && toast(`عندك أجدد نسخة، رقمها ${VERSION}`));
  if (!guarded) return reopen(force);
  const old = lastTrial();
  // نسخة ما نجحت، ما نعيد فحصها كل مرة
  if (!force && old?.v === x.v && !old.ok && Date.now() - old.at < 216e5) return;
  trying = true; draw();
  try {
    if (!(old?.v === x.v && old.ok) || force) {
      await stock(x);
      if (!force) await rested();
      const r = await trial(x.v);
      localStorage.setItem(TRIAL, JSON.stringify({ v: x.v, at: Date.now(), ...r }));
      if (!r.ok) { if (force) toast('الفحص لقى عطل، وباقي على نسختك الحالية'); return; }
    }
    try { await pin(x.v); } catch { await stock(x); await pin(x.v); } // ملفاتها انحذفت من الجهاز؟ ننزلها مرة ثانية
    reopen(force);
  } catch (e) { console.warn(e); if (force) toast('ما كمل الفحص. تأكد من الاتصال وجرّب مرة ثانية.'); } finally { trying = false; draw(); }
}
function reopen(force) {
  // تكتب أو تحفظ أو تسمع الحين؟ نفتحها أول ما ترجع للموقع. وإذا ضغطت الزر بنفسك، ما ننتظر الأغنية
  if (force ? editing() : writing()) { asked = 0; return void (force && toast('النسخة الجديدة جاهزة. احفظ اللي تكتبه، واضغط الزر مرة ثانية.')); }
  // محاولة وحدة كل 5 دقايق، عشان ما يدخل في إعادة فتح متكررة
  if (!force && Date.now() - Number(sessionStorage.getItem(FRESH) || 0) < 300000) return;
  sessionStorage.setItem(FRESH, Date.now());
  if (force) sessionStorage.setItem(FROM, VERSION);
  location.reload();
}
async function openAnyway() { const x = lastTrial(); if (x) try { await pin(x.v); location.reload(); } catch { toast('ما قدرنا نفتحها. جرّب مرة ثانية.'); } }
const updateBox = () => {
  if (DEMO) return '';
  const x = lastTrial(), bad = x && !x.ok && x.v > VERSION;
  return `<section class="box" id="version"><h3>تحديث الموقع</h3>${bad ? `<section class="pace bad">${icon('warn')}<span><strong>التحديث وقف</strong><small>النسخة ${x.v} فيها عطل، فخليناك على نسختك</small></span></section>` : ''}<p class="calm">نسختك رقم ${VERSION}. الزر يجيب لك أجدد نسخة ويفتحها، بعد ما يجربها على جهازك.</p>${x?.list?.length ? `<details class="kit"${bad ? ' open' : ''}><summary>آخر فحص، ${clockAt(x.at)}</summary><ul class="checks">${x.list.map(([t, ok]) => `<li${ok ? '' : ' class="no"'}>${icon(ok ? 'habits' : 'close')}${esc(t)}${ok ? '' : '، ما نجح'}</li>`).join('')}</ul></details>` : ''}<div class="acts"><button type="button" class="go" id="checknow"${trying ? ' disabled' : ''}>${trying ? 'نجيب أجدد نسخة…' : 'حدّث الموقع'}</button>${bad ? '<button type="button" class="edit" id="openanyway">افتح الجديدة على أي حال</button>' : ''}</div></section>`;
};
onFail(e => toast(why(e)));
// مخزن الجهاز نفسه وقف؟ يصير في الآيفون بعد ما ينام التطبيق طويل، وبعدها ما ينحفظ شي لين تنفتح الصفحة من جديد. نفتحها لحالها، مرة كل 5 دقايق بالكثير
const STUCK = 'my-day-stuck';
function unstick(e) {
  if (!/INTERNAL ASSERTION FAILED|Indexed Database server lost|AsyncQueue is already failed/i.test(String(e?.message || e)) || Date.now() - Number(sessionStorage.getItem(STUCK) || 0) < 300000) return;
  if (editing()) return toast('الحفظ وقف على هذا الجهاز. انسخ اللي تكتبه، وسكّر الموقع وافتحه.');
  sessionStorage.setItem(STUCK, Date.now());
  location.reload();
}
addEventListener('unhandledrejection', e => unstick(e.reason));
addEventListener('error', e => unstick(e.error));
if (Number(sessionStorage.getItem(FROM) || VERSION) < VERSION) toast(`تحدّث الموقع. نسختك الحين رقم ${VERSION}`);
sessionStorage.removeItem(FROM);
// آخر مكان في الملف، لأن الصفحة اللي تنرسم ممكن تحتاج أي شي فوق
if (!oob && !DEMO) {
  const old = lastCopy();
  if (old?.data) {
    for (const c in data) data[c] = Array.isArray(old.data[c]) ? old.data[c] : [];
    copied = old.uid; heardAt = old.at;
    show('app');
    try { render(); } catch (e) { console.error(e); }
  }
}
if (CHECK) import('./check.js?v=57');
else {
  document.addEventListener('visibilitychange', () => refresh());
  addEventListener('pageshow', () => refresh());
  addEventListener('focus', () => refresh());
  // ملفات هذي النسخة تنحفظ على الجهاز بعد ما يفتح الموقع ويهدا
  setTimeout(async () => {
    if (!DEMO) await tidy(VERSION).catch(e => console.warn(e));
    refresh();
  }, 1500);
}
