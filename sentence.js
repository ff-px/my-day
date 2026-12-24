// يفهم الجملة اللي تكتبها ("أسنان الخميس 5 العصر في عيادة النور") ويطلع منها الخانات.
// اللي ما يفهمه يبقى في العنوان، وأنت تراجع الخانات قبل الحفظ.

import { mapUrl } from './maps.js?v=45';

const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const DAY = { احد: 0, اثنين: 1, اتنين: 1, ثلاثاء: 2, ثلوث: 2, ثلاثا: 2, اربعاء: 3, اربعا: 3, ربوع: 3, خميس: 4, جمعه: 5, سبت: 6 };
const MONTH = { يناير: 1, فبراير: 2, مارس: 3, ابريل: 4, مايو: 5, يونيو: 6, يوليو: 7, اغسطس: 8, سبتمبر: 9, اكتوبر: 10, نوفمبر: 11, ديسمبر: 12 };
const NUM = { وحده: 1, واحده: 1, ثنتين: 2, ثلاث: 3, ثلاثه: 3, اربع: 4, اربعه: 4, خمس: 5, خمسه: 5, ست: 6, سته: 6, سبع: 7, سبعه: 7, ثمان: 8, ثمانيه: 8, تسع: 9, تسعه: 9, عشر: 10, عشره: 10, احدعش: 11, اثنعش: 12, ثنعش: 12 };
const alt = o => Object.keys(o).sort((a, b) => b.length - a.length).join('|');

// نبحث في نسخة مبسطة بنفس الطول، عشان نقص من النص الأصلي بنفس المواضع
const plain = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[،؛]/g, ',');
const S = '(?<![\\p{L}\\d])', E = '(?![\\p{L}\\d])';
const rx = src => new RegExp(S + '(?:' + src + ')' + E, 'u');

const AM = 'الصبح|صباحا|الصباح|ص|الفجر|فجرا', NOON = 'الظهر|ظهرا', PM = 'العصر|عصرا|المغرب|مغربا|العشاء|عشاء|مساء|المساء|المسا|الليل|ليلا|م';
const PART = `(${AM}|${NOON}|${PM})`, HOUR = `(\\d{1,2}|${alt(NUM)})(?::(\\d\\d)|\\s+(ونصف|ونص|وربع|وثلث|الا\\s+ربع|الا\\s+ثلث))?`;

function clock(h, m, extra, part) {
  h = NUM[h] ?? +h; m = +(m || 0);
  if (h > 23 || m > 59) return null;
  if (extra) { const x = extra.replace(/\s+/g, ' '); m = { ونص: 30, ونصف: 30, وربع: 15, وثلث: 20, 'الا ربع': 45, 'الا ثلث': 40 }[x]; if (x.startsWith('الا')) h = h === 1 ? 12 : h - 1; }
  if (h <= 12 && h > 0) {
    const am = part && rx(AM).test(part), noon = part && rx(NOON).test(part), pm = part && rx(PM).test(part);
    if (am) h = h % 12;
    else if (noon) h = h < 10 ? h % 12 + 12 : h;
    else if (pm) h = h === 12 ? (/ليل/.test(part) ? 0 : 12) : h + 12;
    else if (h < 7) h += 12; // بدون "الصبح" أو "العصر": من 1 إلى 6 نحسبها بعد الظهر
  }
  return pad(h) + ':' + pad(m);
}

export function read(text, now = new Date()) {
  let raw = String(text).replace(/[\u064b-\u0652\u0640]/g, '').replace(/\s+/g, ' ').trim(), low = plain(raw);
  const v = {}, base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = n => { const d = new Date(base); d.setDate(d.getDate() + n); return iso(d); };
  // يقص اللي انفهم ويحط مكانه فاصل
  const cut = (src, use) => {
    const m = low.match(src instanceof RegExp ? src : rx(src));
    if (!m || use(m) === false) return false;
    raw = raw.slice(0, m.index) + ' | ' + raw.slice(m.index + m[0].length);
    low = low.slice(0, m.index) + ' | ' + low.slice(m.index + m[0].length);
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

  /* التكرار */
  const DAYSET = `(?:ال)?(?:${alt(DAY)})`;
  cut(`كل\\s+(?:يوم\\s+)?(${DAYSET}(?:\\s*(?:,|و)\\s*(?:و\\s*)?${DAYSET})+)`, m => {
    v.repeat = 'weekly';
    v.days = [...new Set([...m[1].matchAll(new RegExp(alt(DAY), 'gu'))].map(x => DAY[x[0]]))].sort((a, b) => a - b);
    v.date = day(Math.min(...v.days.map(d => (d - base.getDay() + 7) % 7)));
  }) ||
  cut(`كل\\s+(?:يوم\\s+)?(?:ال)?(${alt(DAY)})`, m => { v.repeat = 'weekly'; const n = (DAY[m[1]] - base.getDay() + 7) % 7; v.date = day(n); })
    || cut('كل\\s+يوم|يوميا', () => { v.repeat = 'daily'; })
    || cut('كل\\s+اسبوعين', () => { v.repeat = 'biweekly'; })
    || cut('كل\\s+اسبوع|اسبوعيا', () => { v.repeat = 'weekly'; })
    || cut('كل\\s+شهر|شهريا', () => { v.repeat = 'monthly'; })
    || cut('كل\\s+سنه|سنويا', () => { v.repeat = 'yearly'; });

  /* التاريخ */
  const real = (y, m, d) => { const x = new Date(y, m - 1, d); return x.getMonth() === m - 1 && x.getDate() === d ? x : null; };
  const nearest = (m, d, y) => {
    if (y) { const x = real(y < 100 ? 2000 + y : y, m, d); return x && iso(x); }
    let x = real(base.getFullYear(), m, d);
    if (!x || x < base) x = real(base.getFullYear() + 1, m, d);
    return x && iso(x);
  };
  const put = s => { if (!s) return false; v.date = s; };
  const hint = `(?:يوم\\s+)?(?:ال(?:${alt(DAY)})\\s+)?`; // "الخميس 15 يناير": التاريخ أدق من اسم اليوم
  if (!v.date) cut('(\\d{4})-(\\d{1,2})-(\\d{1,2})', m => put(nearest(+m[2], +m[3], +m[1])))
    || cut(`${hint}(\\d{1,2})\\s+(${alt(MONTH)})(?:\\s+(20\\d\\d))?`, m => put(nearest(MONTH[m[2]], +m[1], +m[3] || 0)))
    || cut(`${hint}(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}|\\d\\d))?`, m => put(nearest(+m[2], +m[1], +m[3] || 0)))
    || cut('بعد\\s+(?:بكره|بكرا|غد|غدا)', () => put(day(2)))
    || cut('(?:يوم\\s+)?(?:بكره|بكرا|غدا)', () => put(day(1)))
    || cut('اليوم|الليله', m => { put(day(0)); if (m[0] === 'الليله') v.night = 1; })
    || cut('بعد\\s+(\\d{1,2})\\s+(ايام|يوم|اسابيع|اسبوع)', m => put(day(+m[1] * (/سب|ساب/.test(m[2]) ? 7 : 1))))
    || cut('بعد\\s+(يومين|اسبوعين|اسبوع|يوم)', m => put(day({ يوم: 1, يومين: 2, اسبوع: 7, اسبوعين: 14 }[m[1]])))
    || cut(`(?:يوم\\s+)?ال(${alt(DAY)})(\\s+(?:ال)?اسبوع\\s+(?:الجاي|القادم|الياي)|\\s+(?:الجاي|القادم|الجايه|القادمه))?`, m => {
      const n = DAY[m[1]] - base.getDay();
      put(m[2] && /سبوع/.test(m[2]) ? day(n + 7) : day(n > 0 || (n === 0 && !m[2]) ? n : n + 7));
    })
    || cut('الاسبوع\\s+(?:الجاي|القادم)', () => put(day(7)))
    || cut('يوم\\s+(\\d{1,2})', m => { let x = real(base.getFullYear(), base.getMonth() + 1, +m[1]); if (!x || x < base) x = real(base.getFullYear(), base.getMonth() + 2, +m[1]); return put(x && iso(x)); });

  if (task) { const title = clean(raw); return { type: 'task', v: { ...v, ...(title && { title }) } }; }

  /* الوقت */
  const night = v.night ? 'الليل' : ''; delete v.night;
  // "عشاء العائلة الجمعة 8" يعني الليل، مو الصبح
  const late = rx('عشاء|سهره|عرس|زواج').test(plain(text)) && !rx(AM).test(plain(text)) ? 'مساء' : '', at = (h, m, x, p) => clock(h, m, x, p || night || late);
  const PRE = '(?:(?:علي\\s+)?الساعه\\s+)?';
  cut(`(?:من\\s+)?${PRE}${HOUR}(?:\\s*${PART})?\\s*(?:-|الي|الى|ل|لين)\\s*${PRE}${HOUR}(?:\\s*${PART})?`, m => {
    if (!/من|الساعه|:/.test(m[0]) && !m[4] && !m[8]) return false;
    const end = at(m[5], m[6], m[7], m[8] || m[4]);
    let start = at(m[1], m[2], m[3], m[4] || m[8]);
    if (!start || !end) return false;
    // "من 11 إلى 1 الظهر": البداية قبل الظهر
    if (start >= end && !m[4]) start = clock(m[1], m[2], m[3], 'الصبح');
    v.time = start;
    if (end > start) v.end = end;
  }) || cut(`(?:علي\\s+)?الساعه\\s+${HOUR}(?:\\s*${PART})?`, m => { const t = at(m[1], m[2], m[3], m[4]); if (!t) return false; v.time = t; })
    || cut(`${HOUR}\\s*${PART}`, m => { const t = at(m[1], m[2], m[3], m[4]); if (!t) return false; v.time = t; })
    || cut('(\\d{1,2}):(\\d\\d)', m => { const t = at(m[1], m[2]); if (!t) return false; v.time = t; })
    || (v.date && cut('(\\d{1,2})(?=\\s*(?:$|\\||مع|في|ب))', m => { const t = +m[1] <= 12 && +m[1] > 0 && at(m[1]); if (!t) return false; v.time = t; }));
  if (v.time && !v.date) v.date = v.time > pad(now.getHours()) + ':' + pad(now.getMinutes()) ? day(0) : day(1);

  /* النوع */
  let type = null;
  if (/^\s*(?:لازم\s+)?(?:ارد|رد)\s+علي\s/u.test(low)) {
    cut(/^\s*(?:لازم\s+)?(?:ارد|رد)\s+علي\s+/u, () => {});
    type = 'reply';
    if (v.date) v.due = v.date;
    const [who, ...rest] = raw.split('|').map(s => s.trim()).filter(Boolean).join(' ').split(/\s+(?:بخصوص|عن|بشأن)\s+/);
    return { type, v: { from: who, title: rest.join(' ') || 'رد على ' + who, ...(v.due && { due: v.due }) } };
  }
  if (cut('اختبار|امتحان|كويز|فاينل|ميدتيرم', () => { type = 'exam'; })) { /* العنوان يبقى اسم المادة */ }
  else if (/^\s*مشروع\s+\S/u.test(low) && !v.time) {
    cut(/^\s*مشروع\s+/u, () => {});
    const title = clean(raw.replace(/(^|\s)(?:تسليمه|يتسلم|التسليم|موعد تسليمه)(?=\s|$)/u, ' '));
    return { type: 'project', v: { title, ...(v.date && { due: v.date }) } };
  }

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
  take('مع\\s+([^|,]+?)', 'with');
  take('في\\s+([^|,]+?)', 'place');
  if (!v.place) { take('ب(ال\\p{L}{3,}[^|,]*?)', 'place'); }
  if (!v.place) take('(قاعه\\s+[^|,]+?)', 'place');

  const title = clean(raw);
  if (title) v.title = title;
  if (!type && (v.date || v.time)) type = 'appt';
  if (!type && v.map) return { type: 'link', v: { url: v.map, ...(title && { title }) } };
  return { type, v };
}

function clean(s) {
  s = s.replace(/[|,،]/g, ' ').replace(/\s+/g, ' ').trim();
  let last;
  do { last = s; s = s.replace(/^(?:عندي|عندنا|ذكرني|ضيف|أضف|اضف|حط|سجل|لي|في|يوم|و)\s+/u, '').replace(/(?:^|\s)(?:في|يوم|الساعة|على|من|مع|بـ|ب)$/u, '').trim(); } while (s !== last);
  return s;
}
