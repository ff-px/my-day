// يفهم الجملة اللي تكتبها ("أسنان الخميس 5 العصر في عيادة النور") ويطلع منها الخانات.
// اللي ما يفهمه يبقى في العنوان، وأنت تراجع الخانات قبل الحفظ.

import { mapUrl } from './maps.js?v=57';
import { fromHijri } from './hijri.js?v=57';
import { around } from './prayer.js?v=57';

const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const DAY = { احد: 0, اثنين: 1, اتنين: 1, ثلاثاء: 2, ثلثاء: 2, ثلوث: 2, ثلاثا: 2, اربعاء: 3, اربعا: 3, ربوع: 3, خميس: 4, جمعه: 5, سبت: 6 };
const MONTH = { يناير: 1, فبراير: 2, مارس: 3, ابريل: 4, مايو: 5, يونيو: 6, يونيه: 6, يوليو: 7, يوليه: 7, اغسطس: 8, سبتمبر: 9, اكتوبر: 10, نوفمبر: 11, ديسمبر: 12 };
// الأشهر الهجرية وكل طرق كتابتها
const MOON = ['محرم', 'صفر', 'ربيع\\s+(?:ال)?(?:اولي?|1)', 'ربيع\\s+(?:ال)?(?:ثاني|تاني|اخر|2)', 'جمادي?\\s+(?:ال)?(?:اولي?|1)', 'جمادي?\\s+(?:ال)?(?:ثاني|ثانيه|اخره?|2)', 'رجب', 'شعبان', 'رمضان', 'شوال', '(?:ذ[ويا]\\s*)?(?:ال)?قعده', '(?:ذ[ويا]\\s*)?(?:ال)?حجه'];
const NUM = { وحده: 1, واحده: 1, ثنتين: 2, ثلاث: 3, ثلاثه: 3, اربع: 4, اربعه: 4, خمس: 5, خمسه: 5, ست: 6, سته: 6, سبع: 7, سبعه: 7, ثمان: 8, ثمانيه: 8, تسع: 9, تسعه: 9, عشر: 10, عشره: 10, احدعش: 11, اثنعش: 12, ثنعش: 12 };
// أرقام الأيام إذا انقالت كلام: "خمسة رمضان"، "خمسطعش شعبان"، "سبعة وعشرين رمضان"
const COUNT = { ...NUM, ثلاطعش: 13, ثلطعش: 13, اربعطعش: 14, خمسطعش: 15, خمستعش: 15, سطعش: 16, سبعطعش: 17, ثمنطعش: 18, ثمانطعش: 18, تسعطعش: 19, عشرين: 20, ثلاثين: 30 };
['ثلاثه', 'اربعه', 'خمسه', 'سته', 'سبعه', 'ثمانيه', 'تسعه'].forEach((w, i) => { COUNT[w + ' عشر'] = 13 + i; });
['واحد', 'اثنين', 'ثلاثه', 'اربعه', 'خمسه', 'سته', 'سبعه', 'ثمانيه', 'تسعه'].forEach((w, i) => { COUNT[w + ' وعشرين'] = 21 + i; });
const alt = o => Object.keys(o).sort((a, b) => b.length - a.length).join('|').replace(/ /g, '\\s+');
const count = s => COUNT[s?.replace(/\s+/g, ' ')] ?? +s;

// نبحث في نسخة مبسطة بنفس الطول، عشان نقص من النص الأصلي بنفس المواضع
export const plain = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[،؛]/g, ',');
const S = '(?<![\\p{L}\\d])', E = '(?![\\p{L}\\d])';
const made = new Map(); // الأنماط ثابتة، والجملة تنقرأ مع كل حرف
const rx = src => { let r = made.get(src); if (!r) made.set(src, r = new RegExp(S + '(?:' + src + ')' + E, 'u')); return r; };

const AM = 'الصبح|صباحا|الصباح|ص|الفجر|فجرا', NOON = 'الظهر|ظهرا', PM = 'العصر|عصرا|المغرب|مغربا|العشاء|العشا|عشاء|مساء|المساء|المسا|الليل|ليلا|م';
const PART = `(${AM}|${NOON}|${PM})`, HOUR = `(\\d{1,2}|${alt(NUM)})(?::(\\d\\d)|\\s+(ونصف|ونص|وربع|وثلث|وخمس|وعشر|الا\\s+(?:ربع|ثلث|خمس|عشر)))?`;
const MORE = { ونص: 30, ونصف: 30, وربع: 15, وثلث: 20, وخمس: 5, وعشر: 10, 'الا ربع': 45, 'الا ثلث': 40, 'الا خمس': 55, 'الا عشر': 50 };
// "2 الليل" و"12 الليل" بعد نص الليل، يعني من اليوم اللي بعده
const past = (h, part) => /ليل/.test(part || '') && ((NUM[h] ?? +h) === 12 || (NUM[h] ?? +h) < 5);

// early: كلام عن مدرسة أو دوام، فـ 5 و6 بدون "الصبح" تعني الصبح
function clock(h, m, extra, part, early) {
  h = NUM[h] ?? +h; m = +(m || 0);
  if (h > 23 || m > 59) return null;
  if (extra) { const x = extra.replace(/\s+/g, ' '); m = MORE[x]; if (x.startsWith('الا')) h = h === 1 ? 12 : h - 1; }
  if (h <= 12 && h > 0) {
    const am = part && rx(AM).test(part), noon = part && rx(NOON).test(part), pm = part && rx(PM).test(part);
    if (am) h = h % 12;
    else if (noon) h = h < 10 ? h % 12 + 12 : h;
    else if (pm) h = past(h, part) ? h % 12 : h === 12 ? 12 : h + 12;
    else if (h < (early ? 5 : 7)) h += 12; // بدون "الصبح" أو "العصر": من 1 إلى 6 نحسبها بعد الظهر
  }
  return pad(h) + ':' + pad(m);
}

/* ---------- التاريخ ---------- */
const WD = `(${alt(DAY)})`, THE = `(?:(?:يوم|هذا|ذا)\\s+)?(?:ال|هال|لل|بال)${WD}|يوم\\s+${WD}`;
const SUN = `(${alt(MONTH)})`, LUNE = `(${MOON.map(x => '(?:ال)?' + x).join('|')})`, NEXT = '(?:الجاي|الجايه|القادم|القادمه|المقبل|المقبله|الياي|اليايه)';
const NTH = `(\\d{1,2}|${alt(COUNT)})`, OF = '\\s*(?:من\\s+شهر|في\\s+شهر|شهر|من|في)?\\s*', HINT = `(?:يوم\\s+)?(?:(?:ال|هال)(?:${alt(DAY)})\\s*,?\\s+)?(?:(?:بتاريخ|تاريخ|يوم)\\s+)?`;
const YEAR = '(?:\\s*(?:/|,|سنه|عام)?\\s*(1[34]\\d\\d|20\\d\\d)(?:\\s*(?:هجري|ميلادي|ه|م))?)?';
const SPAN = `(?:(${NTH}\\s+)?(يوم|ايام|يومين|اسبوع|اسابيع|اسبوعين|شهر|شهور|اشهر|شهرين|سنه|سنوات|سنين|سنتين))`; // عدد، ثم الوحدة
const moonOf = s => MOON.findIndex(x => new RegExp('^(?:ال)?' + x + '$', 'u').test(s)) + 1;
const EID = '(?:ال)?عيد(?:\\s+(?:ال)?(فطر|اضحي|اضحيه|رمضان|حج))?';

// يلقى أوضح تاريخ في الجملة: { at, size, date, loose: اسم يوم بس، keep: كلمات تبقى في العنوان }
// head: لازم يكون التاريخ في أول النص (نهاية فترة "من ... إلى ...")
function findDate(low, base, head) {
  const real = (y, m, d) => { const x = new Date(y, m - 1, d); return d > 0 && x.getMonth() === m - 1 && x.getDate() === d ? iso(x) : null; };
  const day = n => iso(new Date(base.getFullYear(), base.getMonth(), base.getDate() + n)), now = iso(base);
  const shift = (s, n, unit = 'd') => { const [y, m, d] = s.split('-').map(Number); if (unit === 'd') return iso(new Date(y, m - 1, d + n)); const last = new Date(y, m - 1 + n + 1, 0).getDate(); return iso(new Date(y, m - 1 + n, Math.min(d, last))); };
  const sun = (d, m, y) => { if (y) return real(y < 100 ? 2000 + y : y, m, d); const x = real(base.getFullYear(), m, d); return x && x >= now ? x : real(base.getFullYear() + 1, m, d); };
  const moon = (d, m, y) => fromHijri(d, m, y, base);
  const any = (d, m, y) => y >= 1300 && y < 1500 || y >= 40 && y < 60 ? moon(d, m, y) : sun(d, m, y); // "15/8/1448" و"15/8/48" هجري
  const move = (s, n, u) => { const two = /ين$/.test(u) && !/سنين/.test(u) ? 2 : count(n) || 1; return /يوم|ايام/.test(u) ? shift(s, two) : /سبوع|سابيع/.test(u) ? shift(s, two * 7) : shift(s, two * (/سن/.test(u) ? 12 : 1), 'm'); };
  const back = (s, n, u) => { const [a, b] = [s, move(s, n, u)], x = Math.round((new Date(b) - new Date(a)) / 864e5); return shift(a, -x); };
  const coming = w => day((DAY[w] - base.getDay() + 7) % 7);
  const eid = k => { const f = moon(1, 10), a = moon(10, 12); return /فطر|رمضان/.test(k || '') ? f : /اضح|حج/.test(k || '') ? a : f && a && (f < a ? f : a); };
  const inMonth = (d, next) => { const m = base.getMonth() + 1 + (next ? 1 : 0), x = d ? new Date(base.getFullYear(), m - 1, d) : new Date(base.getFullYear(), m, 0); return !next && d && iso(x) < now ? iso(new Date(base.getFullYear(), m, d)) : iso(x); };
  // [النمط، التاريخ، وش يبقى في الجملة]. الأوضح أول
  const RULES = [
    [`${HINT}(\\d{4})[-/](\\d{1,2})[-/](\\d{1,2})(?:\\s*(?:هجري|ميلادي|ه|م))?`, m => any(+m[3], +m[2], +m[1])],
    [`${HINT}(\\d{1,2})[-/](\\d{1,2})[-/](\\d{4}|\\d\\d)(?:\\s*(?:هجري|ميلادي|ه|م))?`, m => any(+m[1], +m[2], +m[3])],
    [`${HINT}(\\d{1,2})/(\\d{1,2})\\s*(?:هجري|ه)`, m => moon(+m[1], +m[2])],
    [`${HINT}(\\d{1,2})/(\\d{1,2})`, m => sun(+m[1], +m[2])],
    [`${HINT}${NTH}${OF}${SUN}${YEAR}`, m => sun(count(m[1]), MONTH[m[2]], +m[3] || 0)],
    [`${HINT}(?<!الساعه\\s)${NTH}${OF}${LUNE}${YEAR}`, m => moon(count(m[1]), moonOf(m[2]), +m[3] || 0)],
    [`${HINT}${SUN}\\s+(\\d{1,2})(?!\\s*(?::|ونص|وربع|وثلث|${PART}${E}))${YEAR}`, m => sun(+m[2], MONTH[m[1]], +m[3] || 0)],
    [`${HINT}(\\d{1,2})\\s+(?:من\\s+)?شهر\\s*(\\d{1,2})`, m => sun(+m[1], +m[2])],
    ['(اول|بدايه|مطلع|نص|نصف|منتصف|اخر|نهايه)\\s+(?:يوم\\s+)?(?:في\\s+|من\\s+|ب)?(?:شهر\\s+)?' + `(?:${SUN}|${LUNE})`, m => { const d = /اخر|نها/.test(m[1]) ? 0 : /نص|منتصف/.test(m[1]) ? 15 : 1; if (m[3]) return moon(d, moonOf(m[3])); const k = MONTH[m[2]], y = base.getFullYear(), x = d ? real(y, k, d) : iso(new Date(y, k, 0)); return x >= now ? x : d ? real(y + 1, k, d) : iso(new Date(y + 1, k, 0)); }],
    [`(اول|بدايه|نص|نصف|منتصف|اخر|نهايه)\\s+(?:يوم\\s+)?(?:في\\s+|من\\s+|ب)?(?:ال|هال)شهر(\\s+${NEXT})?`, m => inMonth(/اخر|نها/.test(m[1]) ? 0 : /نص|منتصف/.test(m[1]) ? 15 : 1, m[2])],
    [`(?:نهايه|اخر)\\s+(?:ال|هال)اسبوع|الويكند|الويك\\s*اند`, () => base.getDay() === 6 ? now : coming('جمعه')],
    ['(?:نهايه|اخر)\\s+(?:ال|هال)سنه', () => base.getFullYear() + '-12-31'],
    // أيام لها اسم: تبقى في العنوان، لأنها ممكن تكون اسم المناسبة نفسها
    ['يوم\\s+التاسيس', () => sun(22, 2), 1], ['اليوم\\s+الوطني', () => sun(23, 9), 1], ['يوم\\s+العلم', () => sun(11, 3), 1], ['يوم\\s+عرفه', () => moon(9, 12), 1], ['(?:يوم\\s+)?عاشوراء', () => moon(10, 1), 1],
    [`(قبل|بعد)\\s+${EID}(?:\\s+ب${SPAN})?`, m => { const e = eid(m[2]); return e && (m[1] === 'قبل' ? m[5] ? back(e, m[4], m[5]) : shift(e, -1) : m[5] ? move(e, m[4], m[5]) : shift(e, 3)); }],
    [`ليله\\s+${EID}`, m => { const e = eid(m[1]); return e && shift(e, -1); }, 1],
    [`(?:(اول|ثاني|ثالث|رابع)\\s+(?:(?:يوم|ايام)\\s+)?|(?:يوم|ايام|صباح)\\s+)${EID}`, m => { const e = eid(m[2]); return e && shift(e, { ثاني: 1, ثالث: 2, رابع: 3 }[m[1]] || 0); }, 1],
    ['عيد\\s+(?:ال)?(?:فطر|اضحي)', m => eid(m[0]), 1],
    [`(قبل|بعد)\\s+(?:شهر\\s+)?${LUNE}(?:\\s+ب${SPAN})?`, m => { const k = moonOf(m[2]), a = moon(1, k), z = a && moon(1, k % 12 + 1); return a && (m[1] === 'قبل' ? m[5] ? back(a, m[4], m[5]) : shift(a, -1) : m[5] ? move(z, m[4], m[5]) : z); }],
    [`(?:في\\s+|خلال\\s+|ب)(?:شهر\\s+)?${LUNE}`, m => { const k = moonOf(m[1]), a = moon(1, k), z = moon(0, k); return a && z && z < a ? now : a; }],
    [`(?:في\\s+|خلال\\s+|ب)(?:شهر\\s+)?${SUN}`, m => MONTH[m[1]] === base.getMonth() + 1 ? now : sun(1, MONTH[m[1]])],
    // بعد كم
    ['(?:بعد|عقب)\\s+(?:بكره|بكرا|باكر|غد|غدا)', () => day(2)],
    [`(?:${THE})\\s+بعد\\s+${SPAN}|بعد\\s+${SPAN},?\\s+(?:${THE})`, m => { const w = m[1] || m[2] || m[9] || m[10], u = m[5] || m[8]; return /سبوع|سابيع/.test(u) ? move(coming(w), m[4] || m[7], u) : null; }],
    [`بعد\\s+${SPAN}(?:\\s+من\\s+(?:اليوم|الحين|الان|الحين))?`, m => move(now, m[2], m[3])],
    [`(?:${THE})\\s+(?:من\\s+)?(?:ال)?اسبوع\\s+${NEXT}|(?:ال)?اسبوع\\s+${NEXT},?\\s+(?:${THE})`, m => day(DAY[m[1] || m[2] || m[3] || m[4]] - base.getDay() + 7)],
    ['(?:يوم\\s+)?(?:بكره|بكرا|باكر)', () => day(1)],
    ['اليوم|الليله|هالليله|هاليوم|الحين|الان', () => now],
    ['ليله\\s+(?:ال)?جمعه', () => shift(coming('جمعه'), coming('جمعه') > now ? -1 : 6), 0],
    [`(?:${THE})\\s+(?:(?:اللي|الي)\\s+)?(?:بعد\\s+${NEXT}|بعده|بعدها|عقبه)`, m => shift(coming(m[1] || m[2]), 7)],
    [`(?:${THE})(\\s+${NEXT})?`, m => { const w = m[1] || m[2], n = (DAY[w] - base.getDay() + 7) % 7; return day(!n && m[3] ? 7 : n); }, 0, 1],
    [`(?:${HINT}${NTH}|يوم\\s+${NTH})\\s+(?:(?:من|في|ب)\\s*)?(?:ال|هال)?شهر\\s+${NEXT}`, m => inMonth(count(m[1] || m[2]), 1)],
    [`(?:يوم\\s+)?${NTH}\\s+(?:(?:من|في)\\s+|ب)?(?:ال|هال)شهر`, m => inMonth(count(m[1]))],
    [`(?:ال)?اسبوع\\s+${NEXT}`, () => day(7)], [`(?:ال)?شهر\\s+${NEXT}`, () => inMonth(1, 1)],
    ['(?:يوم|تاريخ|بتاريخ)\\s+(\\d{1,2})(?!\\s*[:/])', m => +m[1] > 0 && +m[1] < 32 ? inMonth(+m[1]) : null],
    ['غدا', () => day(1)]
  ];
  for (const [src, get, keep, loose] of RULES) {
    const m = low.match(rx(src)), date = m && (!head || m.index <= head) && get(m);
    if (date) return { at: m.index, size: m[0].length, date, keep, loose };
  }
  return null;
}
// "غدا عند أهلي الجمعة" و"غدا مع العائلة": وجبة، مو بكرة. و"غدًا" بالتنوين بكرة دايم
const LUNCH = new RegExp('^\\s*(?:(?:عزومه|عزيمه|دعوه|عندي|عندنا|يوم)\\s+)*غدا(?=\\s+(?:عند|مع|في\\s+(?:بيت|مطعم|المطعم|البيت)|عمل|العمل|العائله|عائلي|الاهل|اهلي|الشباب|الدوام))(?!.*الساعه\\s+(?:[5-9]|10)(?!\\d))', 'u');

/* ---------- مهمة أو موعد ---------- */
const at0 = l => new RegExp('^(?:' + l + ')(?![\\p{L}])', 'u');
const ASK = /^\s*(?:(?:عندي|عندنا|ذكرني|ضيف|اضف|حط|سجل|لازم|ضروري|محتاج|يحتاج|ابي|ابغي|ابغا|علي|باقي|ناقص|بكره|اليوم|و)\s+|[|,]\s*)+/u;
const NEED = /^\s*(?:[|,]\s*)*(?:لازم|ضروري|محتاج|يحتاج|تحتاج|ابي|ابغي|ابغا|باقي|ناقص|لا\s+(?:ا|ت)نسي|ما\s+انسي)(?![\p{L}])/u;
// شي تسويه أنت
const DOING = at0('اشتري|ادفع|اسدد|ارسل|اكلم|اتصل|اذاكر|احفظ|اراجع|احل|اكتب|اخلص|اكمل|انهي|اجهز|احجز|اجدد|اطبع|ارتب|انظف|اغسل|اكوي|اصلح|اجيب|اسوي|احول|اقرا|اتابع|اطلب|ابحث|اقدم|اسجل|انقل|ارفع|اعدل|اجمع|اسال|اشيك|اتاكد|اعبي|اوقع|اغير|افحص|الغي|استلم|ابيع|اصور|احمل|انزل|ارد|ابدا|ازور|نشتري|ندفع|نرتب|نجهز|نخلص');
const CHORE = at0('شراء|دفع|سداد|تجديد|ارسال|مذاكره|كتابه|تجهيز|ترتيب|تنظيف|غسيل|تصليح|مقاضي|اغراض|حل|طباعه|حجز');
// الواجب والمشروع، دراسة أو شغل: مهمة. إلا إذا الجملة عن مقابلة أو مناسبة
const WORK = at0('(?:ال)?(?:واجب|واجبات|مشروع|مشاريع|بحث|بحوث|تقرير|اسايمنت|اساينمنت|هوموورك|هومورك|assignment|homework|project)');
const MEET = rx('(?:ال)?(?:اجتماع|مقابله|مناقشه|لقاء|زياره|محاضره|ورشه|دوره|عزاء|عزا|حفل|حفله|معرض)|موعد\\s+(?:مع|عند)');
const VISIT = at0('(?:ال)?(?:موعد|عزومه|عزيمه|غداء|عشاء|فطور|قهوه|طلعه|سفر|سفره|رحله|عرس|زواج|ملكه|مباراه|عمره|استراحه)');
// آخر يوم له، أو تسليمه: موعد
const ENDS = rx('اخر\\s+(?:يوم|موعد|مهله|فرصه|وقت)|(?:ال)?مهله|(?:ال|لل|ل|ب)?تسليم(?:ه|ها|هم)?|(?:ي|ت|بي|بت)(?:ت)?سلم|نسلم|اسلم\\s+(?:ال)?(?:واجب|مشروع|بحث|تقرير|ملف|عرض|نموذج|شغل|عمل)|(?:ي|ت|بي|بت)(?:نتهي|خلص|قفل|سكر)|(?:ال)?انتهاء|اغلاق|(?:ال)?نهايه|(?:ال)?ديد\\s*لاين|deadline|due');

export function read(text, now = new Date()) {
  const sure = /غد(?:اً|ًا)/.test(text); // بكرة أكيد
  let raw = String(text).replace(/[\u064b-\u0652\u0640]/g, '').replace(/\s+/g, ' ').trim(), low = plain(raw);
  const v = {}, base = new Date(now.getFullYear(), now.getMonth(), now.getDate()), today = iso(base), nowAt = pad(now.getHours()) + ':' + pad(now.getMinutes());
  const plus = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
  // يقص اللي انفهم ويحط مكانه فاصل
  const snip = (at, size) => { raw = raw.slice(0, at) + ' | ' + raw.slice(at + size); low = low.slice(0, at) + ' | ' + low.slice(at + size); };
  const cut = (src, use) => {
    const m = low.match(src instanceof RegExp ? src : rx(src));
    if (!m || use(m) === false) return false;
    snip(m.index, m[0].length);
    return true;
  };

  const url = raw.match(/https?:\/\/\S+/i);
  if (url && mapUrl(url[0])) { // مكان الموعد داخل الجملة
    const off = t => t.slice(0, url.index) + ' | ' + t.slice(url.index + url[0].length);
    v.map = url[0]; raw = off(raw); low = off(low);
  } else if (url) {
    const title = raw.replace(url[0], ' ').replace(/^\s*(رابط|لينك)(?!\p{L})/u, '').replace(/\s+/g, ' ').trim();
    return { type: 'link', v: { url: url[0], ...(title && { title }) } };
  }
  const lead = low.match(/^(فكره|ملاحظه)\s*[:,-]?\s+/u);
  let task = false;
  if (lead) return lead[1] === 'فكره' ? { type: 'idea', v: { body: raw.slice(lead[0].length) } } : { type: 'note', v: { body: raw.slice(lead[0].length) } };

  // "مهمة: أجدد الرخصة السبت"
  if (cut(/^\s*(?:مهمه|مهمتي)\s*[:,-]?\s+/u, () => {})) task = true;
  const all = low; // الجملة كاملة، عشان نعرف نوعها بعد ما نقص منها

  /* التكرار */
  const DAYSET = `(?:ال)?(?:${alt(DAY)})`;
  cut(`كل\\s+يوم\\s+(\\d{1,2})(?:\\s+(?:(?:من|في)\\s+|ب)(?:ال|كل\\s+)?شهر|(?=\\s*(?:\\||,|$)))`, m => { if (+m[1] < 1 || +m[1] > 31 || / الساعه /.test(m[0])) return false; v.repeat = 'monthly'; v.date = findDate('يوم ' + m[1], base)?.date; }) ||
  cut(`(?:كل|ايام)\\s+(?:يوم\\s+)?(${DAYSET}(?:\\s*(?:,|و)\\s*(?:و\\s*)?${DAYSET})+)`, m => {
    v.repeat = 'weekly';
    v.days = [...new Set([...m[1].matchAll(new RegExp(alt(DAY), 'gu'))].map(x => DAY[x[0]]))].sort((a, b) => a - b);
    v.date = plus(today, Math.min(...v.days.map(d => (d - base.getDay() + 7) % 7)));
  }) ||
  cut(`كل\\s+(?:يوم\\s+)?(?:ال)?(${alt(DAY)})`, m => { v.repeat = 'weekly'; v.date = plus(today, (DAY[m[1]] - base.getDay() + 7) % 7); })
    || cut('كل\\s+يوم|يوميا', () => { v.repeat = 'daily'; })
    || cut('كل\\s+اسبوعين', () => { v.repeat = 'biweekly'; })
    || cut('كل\\s+اسبوع|اسبوعيا', () => { v.repeat = 'weekly'; })
    || cut('كل\\s+شهر|شهريا', () => { v.repeat = 'monthly'; })
    || cut('كل\\s+سنه|سنويا', () => { v.repeat = 'yearly'; });
  const cycle = v.repeat && v.date; // له أيامه، فاليوم اللي فات وقته ينتقل للمرة الجاية

  /* التاريخ */
  let loose = false, night = '', meal = !sure && LUNCH.test(low);
  if (!v.date) {
    const span = low.match(rx(`(?:من\\s+)?(?:يوم\\s+)?(\\d{1,2})\\s*(?:الي|-|لين|ل)\\s*(\\d{1,2})\\s+(?:${SUN}|${LUNE})`)); // "من 10 إلى 15 يناير"
    if (span && +span[1] < +span[2]) {
      const mon = span[0].match(rx(`(?:${SUN}|${LUNE})`))[0], a = findDate(span[1] + ' ' + mon, base)?.date, z = findDate(span[2] + ' ' + mon, base)?.date;
      if (a && z && a < z) { v.date = a; v.until = z; snip(span.index, span[0].length); }
    }
    const x = !v.date && findDate(meal ? low.replace('غدا', '   ') : low, base);
    if (x) {
      let { at, size, date, keep } = x;
      v.date = date; loose = !!x.loose;
      if (/^(?:الليله|هالليله|ليله)/.test(low.slice(at, at + size))) night = 'الليل';
      // "قبل الخميس" و"بعد 15 رمضان بأسبوع"
      const turn = keep ? null : low.slice(0, at).match(/(?<![\p{L}])(قبل|بعد|عقب|ليله)\s+$/u), far = turn && low.slice(at + size).match(new RegExp('^\\s+ب' + SPAN + E, 'u'));
      if (turn && !(turn[1] === 'بعد' && /جمعه$/.test(low.slice(at, at + size)) && !far)) {
        const n = far ? (/ين$/.test(far[3]) ? 2 : count(far[2]) || 1) * (/سبوع|سابيع/.test(far[3]) ? 7 : /شهر|شهور/.test(far[3]) ? 30 : 1) : 1;
        v.date = plus(date, turn[1] === 'بعد' || turn[1] === 'عقب' ? n : -n);
        if (v.date < today) v.date = today;
        if (turn[1] === 'ليله') night = 'الليل';
        at -= turn[0].length; size += turn[0].length + (far ? far[0].length : 0); loose = false;
      }
      // "من الخميس إلى السبت"، و"الخميس لمدة 3 أيام"
      if (!keep) {
        const rest = low.slice(at + size), to = rest.match(/^\s*(?:الي|لين|لحد|حتي|-)\s+/u), z = to && findDate(rest.slice(to[0].length), new Date(...v.date.split('-').map((n, i) => +n - (i === 1))), 0);
        if (z && !z.at && !z.keep && z.date > v.date) { v.until = z.date; size += to[0].length + z.size; const from = low.slice(0, at).match(/(?<![\p{L}])من\s+$/u); if (from) { at -= from[0].length; size += from[0].length; } }
        snip(at, size);
        // اسم اليوم مكتوب مع التاريخ: "15 يناير الخميس"
        if (!x.loose) { const w = (v.date && new Date(...v.date.split('-').map((n, i) => +n - (i === 1)))).getDay(), m = low.match(new RegExp(`\\|\\s*(?:يوم\\s+)?ال(${alt(DAY)})${E}|${S}(?:يوم\\s+)?ال(${alt(DAY)})\\s*\\|`, 'u')); if (m && DAY[m[1] || m[2]] === w) snip(m.index, m[0].length); }
        if (cut('الموافق(?=\\s*\\|)', () => {}) || rx('الموافق').test(low)) { const y = findDate(low, base); if (y && !y.keep) snip(y.at, y.size); cut('الموافق', () => {}); }
      }
    }
    if (v.date) cut(`لمده\\s+${SPAN}`, m => { const n = (/ين$/.test(m[3]) ? 2 : count(m[2]) || 1) * (/سبوع|سابيع/.test(m[3]) ? 7 : /شهر|شهور/.test(m[3]) ? 30 : 1); if (n < 2) return false; v.until = plus(v.date, n - 1); });
  }

  /* الوقت */
  // "بعد ساعة" و"بعد 20 دقيقة" من الحين
  let fixed = false;
  cut(`بعد\\s+(?:(نص|نصف|ربع|ثلث)\\s+ساعه|(${NTH}\\s+)?(ساعه|ساعات|ساعتين|دقيقه|دقايق|دقائق)(\\s+(?:ونص|ونصف|وربع))?)`, m => {
    if (v.date && v.date !== today) return false;
    const n = m[1] ? { نص: 30, نصف: 30, ربع: 15, ثلث: 20 }[m[1]] : /ساع/.test(m[4]) ? (/ين$/.test(m[4]) ? 2 : count(m[3]) || 1) * 60 + (m[5] ? /ربع/.test(m[5]) ? 15 : 30 : 0) : count(m[3]) || 1, d = new Date(now.getTime() + n * 6e4);
    v.date = iso(d); v.time = pad(d.getHours()) + ':' + pad(d.getMinutes()); fixed = true;
  });
  const words = plain(text), SAYS = l => rx(l).test(words);
  const early = SAYS('(?:ال|لل)?(?:باص|مدرسه|مدارس|روضه|حضانه|طابور|دوام|دوامي|جامعه)');
  // "عشاء العائلة الجمعة 8" يعني الليل، مو الصبح
  const late = SAYS('عشاء|عشا|سهره|عرس|زواج|ملكه|استراحه|عزومه|عزيمه|حفله|مباراه|سينما|فيلم') && !SAYS(AM) && !meal ? 'مساء' : '';
  let over = false; // "12 الليل" من اليوم اللي بعده
  const at = (h, m, x, p) => { const part = p || night || late; const t = clock(h, m, x, part, early); if (t && past(h, p || night)) over = true; return t; };
  const PRE = '(?:(?:علي\\s+)?الساعه\\s+)?', SOFT = '\\s*(?:بعد\\s+)?(?:صلاه\\s+)?';
  if (!v.time) cut(`(?:من\\s+)?${PRE}${HOUR}(?:\\s*${PART})?\\s*(?:-|الي|ل|لين)\\s*${PRE}${HOUR}(?:\\s*${PART})?`, m => {
    if (!/من|الساعه|:/.test(m[0]) && !m[4] && !m[8]) return false;
    const end = at(m[5], m[6], m[7], m[8] || m[4]);
    let start = at(m[1], m[2], m[3], m[4] || m[8]);
    if (!start || !end) return false;
    // "من 11 إلى 1 الظهر": البداية قبل الظهر
    if (start >= end && !m[4] && !past(m[5], m[8])) start = clock(m[1], m[2], m[3], 'الصبح');
    // "من 10 إلى 12 الليل": يبدأ نفس اليوم، ويخلص بعد نص الليل
    if (past(m[5], m[8] || m[4])) { over = false; if (!m[4]) start = clock(m[1], m[2], m[3], past(m[1], m[8]) ? m[8] : 'مساء'); if (past(m[1], m[4] || m[8])) over = true; }
    v.time = start;
    if (end > start) v.end = end;
  }) || cut(`(?:علي\\s+)?الساعه\\s+${HOUR}(?:${SOFT}${PART})?`, m => { const t = at(m[1], m[2], m[3], m[4]); if (!t) return false; v.time = t; })
    || cut(`${HOUR}${SOFT}${PART}`, m => { const t = at(m[1], m[2], m[3], m[4]); if (!t) return false; v.time = t; })
    || cut(`(الصبح|الصباح|الفجر|الظهر|العصر|المغرب|المسا|المساء|الليل)\\s+(?:الساعه\\s+)?${HOUR}(?=\\s*(?:$|\\||,|مع|في|ب))`, m => { const t = at(m[2], m[3], m[4], m[1]); if (!t) return false; v.time = t; })
    || cut('(\\d{1,2}):(\\d\\d)', m => { const t = at(m[1], m[2]); if (!t) return false; v.time = t; })
    || (v.date && cut(`(?:علي\\s+)?${HOUR}(?=\\s*(?:$|\\||,|مع|في|ب))`, m => { const h = NUM[m[1]] ?? +m[1], t = h <= 12 && h > 0 && at(m[1], m[2], m[3]); if (!t) return false; v.time = t; }))
    || salah();
  // "بعد العصر"، "قبل المغرب بساعة"، "مع أذان العشاء"، و"بكرة المغرب": من أوقات الصلاة في ذاك اليوم
  function salah() {
    const PR = { فجر: 'fajr', ظهر: 'noon', عصر: 'asr', مغرب: 'sunset', عشاء: 'night', عشا: 'night', تراويح: 'tarawih', جمعه: 'friday' };
    const OFF = '(?:\\s+ب(?:(نص|نصف|ربع|ثلث)\\s+ساعه|(ساعتين|ساعه)|(\\d{1,2})\\s+(?:دقيقه|دقايق|دقائق)))?';
    const set = (name, side, gap) => {
      const key = PR[name], get = d => around(d, key, side, gap);
      if (key === 'friday' && !v.date) v.date = plus(today, (5 - base.getDay() + 7) % 7);
      let d = v.date || today, t = get(d);
      if (t == null) return false;
      if (!v.date && t <= now.getHours() * 60 + now.getMinutes()) t = get(d = plus(today, 1));
      v.date = d; v.time = pad(Math.floor(t / 60)) + ':' + pad(t % 60); fixed = true;
    };
    const gap = (a, b, c) => a ? { نص: 30, نصف: 30, ربع: 15, ثلث: 20 }[a] : b ? /ين/.test(b) ? 120 : 60 : +c || 0;
    if (v.date && new Date(...v.date.split('-').map((n, i) => +n - (i === 1))).getDay() === 5 && cut(/(?<![\p{L}])بعد\s+(?:(?:ال)?صلاه\s*)?(?=\||,|$)/u, () => set('جمعه', 1, 0))) return true;
    return cut(`(بعد|عقب|قبل)\\s+(?:(?:ال)?صلاه\\s+|اذان\\s+)?(?:ال)?(فجر|ظهر|عصر|مغرب|عشاء|عشا|تراويح|جمعه)${OFF}`, m => set(m[2], m[1] === 'قبل' ? -1 : 1, gap(m[3], m[4], m[5])))
      || cut('(?:مع|وقت|عند|علي)\\s+(?:(?:ال)?اذان\\s+|صلاه\\s+)(?:ال)?(فجر|ظهر|عصر|مغرب|عشاء|عشا)', m => set(m[1], 0, 0))
      || cut('بين\\s+المغرب\\s+و\\s*العشاء?', () => set('مغرب', 1, 0))
      || cut('(?:صلاه\\s+)?التراويح', m => set('تراويح', 0, 0) === false ? false : undefined)
      // الوقت لحاله لازم يكون جنب اليوم أو في آخر الجملة، عشان ما نغلط في "رحلة المغرب" و"العصر الحديث"
      || !SAYS('(?:ال)?(?:رحله|سفر|سفره|سياحه|فيزا|تذاكر|طيران|دوله|حي|تاريخ)') && (cut(/(?<=\|\s*)ال(ظهر|عصر|مغرب)(?![\p{L}])/u, m => set(m[1], 1, 0)) || cut(/(?<![\p{L}])ال(ظهر|عصر|مغرب)(?=\s*(?:\||,|$))/u, m => set(m[1], 1, 0)));
  }
  if (over && !v.repeat) v.date = plus(v.date || today, 1);
  if (v.time && !v.date) v.date = v.time > nowAt ? today : plus(today, 1);
  // "السبت 9 الصبح" وأنت في السبت بعد 9: تقصد الجاي
  else if (v.time && !fixed && v.date === today && v.time <= nowAt && (loose || cycle && v.repeat !== 'monthly')) v.date = v.days?.length > 1 ? plus(today, Math.min(...v.days.map(d => (d - base.getDay() + 6) % 7 + 1))) : plus(today, 7);
  if (task) { const title = clean(raw); delete v.until; return { type: 'task', v: { ...v, ...(title && { title }) } }; }

  /* النوع */
  let type = null;
  const rest = low.replace(ASK, '').trim(), doing = DOING.test(rest), ends = ENDS.test(low) && !!v.date;
  if (/^\s*(?:لازم\s+)?(?:ارد|رد)\s+علي\s/u.test(low)) {
    cut(/^\s*(?:لازم\s+)?(?:ارد|رد)\s+علي\s+/u, () => {});
    type = 'reply';
    if (v.date) v.due = v.date;
    const [who, ...more] = raw.split('|').map(s => s.trim()).filter(Boolean).join(' ').split(/\s+(?:بخصوص|عن|بشأن)\s+/);
    return { type, v: { from: who, title: more.join(' ') || 'رد على ' + who, ...(v.due && { due: v.due }) } };
  }
  const work = WORK.test(rest) && !MEET.test(low);
  // "مشروع" من صفحة المشاريع يبقى مشروع بخطواته. plan يحمل اسمه وموعد تسليمه
  let plan;
  if (/^مشروع\s+\S/u.test(rest) && work && !v.time) { const name = raw.slice(low.length - low.replace(ASK, '').trimStart().length); plan = { title: clean(name.replace(/^\s*مشروع\s+/u, '').replace(/(^|\s)(?:تسليمه|يتسلم|التسليم|موعد تسليمه)(?=\s|$)/u, ' ')), ...(v.date && { due: v.date }) }; }
  const study = doing || CHORE.test(rest) && !v.time || work;
  if (!study && cut('اختبار|امتحان|كويز|فاينل|ميدتيرم', () => { type = 'exam'; })) delete v.until; // العنوان يبقى اسم المادة
  if (!type && (ends ? !doing || /اسلم|نسلم/.test(rest) : false)) type = 'appt';
  else if (!type && (study || NEED.test(all) && !v.date && !MEET.test(low))) { type = 'task'; delete v.until; }

  /* مع مين، ووين. كل وحدة توقف عند الثانية أو عند شي انفهم قبلها */
  const stop = '(?=\\s+(?:مع|في|ب?ال?قاعه)\\s|\\s*\\||\\s*,|\\s*$)';
  const take = (src, key, skip = 0) => {
    const m = low.match(new RegExp(S + src + stop, 'u'));
    if (!m) return;
    const from = m.index + m[0].length - m[1].length - skip;
    v[key] = raw.slice(from, m.index + m[0].length).trim();
    raw = raw.slice(0, m.index) + ' | ' + raw.slice(m.index + m[0].length);
    low = low.slice(0, m.index) + ' | ' + low.slice(m.index + m[0].length);
  };
  // المهمة ما لها خانة شخص أو مكان، فيبقون في اسمها
  if (type !== 'task') {
    take('مع\\s+([^|,]+?)', 'with');
    take('في\\s+([^|,]+?)', 'place');
    if (!v.place) { take('ب(ال\\p{L}{3,}[^|,]*?)', 'place'); }
    if (!v.place) take('(قاعه\\s+[^|,]+?)', 'place');
  }

  // "مشروع التسويق يتسلم 20 يناير": اسم الموعد "تسليم مشروع التسويق"
  const title = clean(raw).replace(/^(.+?)\s+(?:يتسلم|تسليمه|تسليمها|التسليم|موعد تسليمه|موعد تسليمها)$/u, 'تسليم $1');
  if (title) v.title = title;
  if (!type && (v.date || v.time)) type = 'appt';
  if (!type && v.map) return { type: 'link', v: { url: v.map, ...(title && { title }) } };
  // end: يوم التسليم أو آخر يوم، و meet: لقاء أو عزومة حتى لو بدون يوم
  return { type, v, ...(plan && { plan }), ...(type === 'appt' && ends && { end: true }), ...((MEET.test(all) || meal || VISIT.test(rest)) && { meet: true }) };
}

function clean(s) {
  s = s.replace(/[|,،]/g, ' ').replace(/\s+/g, ' ').trim();
  let last;
  do { last = s; s = s.replace(/^(?:عندي|عندنا|ذكرني|ضيف|أضف|اضف|حط|سجل|لي|في|يوم|إن|ان|لازم|و)\s+/u, '').replace(/(?:^|\s)(?:في|يوم|الساعة|الساعه|على|من|مع|إلى|الى|قبل|بتاريخ|تاريخ|الموافق|بـ|ب|و)$/u, '').trim(); } while (s !== last);
  return s;
}
