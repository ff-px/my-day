// شكل المكتب: شريط الجوال، والأدراج (القائمة) وملصقاتها، وأول صفحة "اليوم": أيامك، وبطاقة أقرب شي، وأوراق يومك.
// كل دالة ترجع نص بس. الضغط والحفظ في app.js، والأدوات المشتركة تجي في k.
import { D, DAYS, MON, plus, diff, today, nowTime, t12, dlong, dshort, days, away, mins } from './days.js?v=57';

/* ---------- الملصقات ---------- */
// ألوانها ثابتة في الفاتح والداكن. كل ملصق مرسوم مرتين: قصة الورق البيضاء تحت، والرسمة فوقها
const P = '#7a3352', P2 = '#5c2440', A = '#f2b277', A2 = '#d98c4c', G = '#8fa37a', K = '#ddbfd0', K2 = '#c58aa4', C = '#fff9f2';
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rect = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const ball = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const oval = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const path = (d, c) => `<path d="${d}" fill="${c}"/>`;
const STICK = {
  tasks: rect(9, 8, 30, 36, 4, P) + rect(13.5, 13, 21, 27, 2, C) + rect(17, 4, 14, 8, 3, A) + line('M17.5 21l2 2 3.5-4M17.5 31l2 2 3.5-4', P, 2.4) + line('M27 21.5h4.5M27 31.5h4.5', A2, 2.6),
  projects: path('M5 13a4 4 0 0 1 4-4h9l4 5h17a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z', A2) + path('M5 21h38v16a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z', A),
  ideas: path('M24 4a14 14 0 0 0-8 25.5V34h16v-4.5A14 14 0 0 0 24 4z', A) + rect(17, 35.5, 14, 4, 2, P) + rect(19.5, 40.5, 9, 3.5, 1.7, P) + line('M19 18l5 5 5-5M24 23v10', C, 2.6),
  notes: rect(7, 5, 27, 38, 3, G) + line('M13 14h15M13 21h15M13 28h9', C, 2.8) + path('M42 13 27 35l-2 8 7-4L46.5 16.5z', A) + path('M27 35l-2 8 7-4z', P),
  links: `<g transform="rotate(-42 24 24)"><rect x="3" y="17" width="23" height="14" rx="7" fill="none" stroke="${P}" stroke-width="6"/><rect x="22" y="17" width="23" height="14" rx="7" fill="none" stroke="${A}" stroke-width="6"/></g>`,
  exams: path('M11 24v10c6 6 20 6 26 0V24l-13 6z', K2) + path('M24 9 1 20l23 11 23-11z', P) + line('M41 22v13', A, 3) + ball(41, 37, 3.6, A),
  week: rect(4, 6, 40, 36, 4, G) + [0, 1, 2].map(i => rect(8.5 + i * 11, 16, 9, 9.5, 1.5, i === 1 ? A : C) + rect(8.5 + i * 11, 28.5, 9, 9.5, 1.5, i === 2 ? P : C)).join(''),
  logs: rect(8, 4, 32, 40, 4, P) + rect(8, 4, 7, 40, 3, P2) + path('M27 4h8v18l-4-3.5-4 3.5z', A),
  habits: ball(24, 24, 19.5, G) + line('M15 25l6.5 6.5L33 18', C, 5),
  night: ball(24, 24, 19.5, P2) + path('M27 9.5a14.5 14.5 0 1 0 11 21A12.5 12.5 0 0 1 27 9.5z', A) + ball(34, 15.5, 2, C) + ball(37.5, 23, 1.5, K) + ball(30, 21.5, 1.3, K),
  music: line('M18 35V12l20-5v22', P, 5) + oval(13, 36, 7, 6, A) + oval(33, 30, 7, 6, A),
  news: path('M36 15h8v22a4 4 0 0 1-8 3z', K2) + rect(4, 7, 34, 35, 3, K) + rect(9, 13, 12, 11, 1.5, P) + line('M26 14.5h7M26 22h7M9.5 30h23M9.5 36h15', P, 2.6),
  people: ball(34, 18, 6.8, K2) + path('M30 42V29c9-2 15 3 16 13z', G) + ball(17, 15, 8, A) + path('M2 42c1-11 6-16 15-16s14 5 15 16z', P),
  review: rect(5, 24, 10, 19, 2.5, A) + rect(19, 14, 10, 29, 2.5, P) + rect(33, 5, 10, 38, 2.5, G),
  prefs: line('M5 15h38M5 33h38', K2, 5) + ball(31, 15, 7.5, P) + ball(16, 33, 7.5, A),
  adding: ball(24, 24, 19.5, P) + line('M24 14.5v19M14.5 24h19', C, 5),
  bell: path('M24 6a13 13 0 0 0-13 13v9l-4 7h34l-4-7v-9A13 13 0 0 0 24 6z', A) + path('M18 38h12a6 6 0 0 1-12 0z', P) + ball(24, 6.5, 3, P),
  find: line('M31 31l11 11', A, 6) + `<circle cx="20" cy="20" r="13" fill="${C}" stroke="${P}" stroke-width="5"/>` + line('M14 20a6 6 0 0 1 6-6', K2, 2.6),
  fresh: path('M6 21h36v20a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z', P) + rect(4, 13, 40, 10, 2.5, A) + rect(20, 13, 8, 31, 0, K) + line('M24 13c-3-8-12-9-12-4 0 4 7 4 12 4 5 0 12 0 12-4 0-5-9-4-12 4z', G, 3.2),
  certs: rect(3, 7, 42, 28, 3, K) + line('M10 14.5h18M10 21h12', P, 3) + path('M29 31l-2 13 7-4 7 4-2-13z', P) + ball(34, 27, 8.5, A) + ball(34, 27, 3.8, C),
  pdf: path('M9 4h21l9 9v31H9z', C) + path('M30 4l9 9h-9z', K2) + rect(9, 25, 30, 12, 0, P) + line('M15 13h9M15 19h16', K2, 2.6) + line('M15 31h18', C, 3),
  mind: line('M24 24L10 11M24 24L39 13M24 24L9 36M24 24L38 37', P, 3) + ball(10, 11, 6.5, A) + ball(39, 13, 6.5, G) + ball(9, 36, 6.5, K2) + ball(38, 37, 6.5, A2) + ball(24, 24, 9.5, P) + ball(24, 24, 3.6, C),
  tour: ball(24, 24, 20, P) + ball(24, 24, 14.5, C) + path('M33 15l-5.5 12.5L15 33l5.5-12.5z', A) + ball(24, 24, 2.6, P),
  mic: rect(16, 4, 16, 26, 8, P) + line('M9 22a15 15 0 0 0 30 0M24 37v6M16 43.5h16', A, 4),
  stocks: rect(4, 5, 40, 38, 5, C) + rect(10, 27, 6, 11, 1.5, K2) + rect(20, 21, 6, 17, 1.5, G) + rect(30, 15, 6, 23, 1.5, P) + line('M9 21l9-7 7 4 12-10', A, 3.6) + path('M33 5.5h7v7z', A),
  folio: path('M17 13V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4h-4V10h-6v3z', P2) + rect(4, 13, 40, 29, 5, P) + rect(4, 24, 40, 4, 0, K2) + ball(24, 26, 7.5, A) + ball(24, 26, 3.4, C),
  story: path('M3 12c8-4 15-2 21 2v29c-6-4-13-6-21-2z', K2) + path('M45 12c-8-4-15-2-21 2v29c6-4 13-6 21-2z', P) + path('M34.5 17l2.2 4.600 5 .6-3.700 3.500 1 5-4.500-2.500-4.500 2.500 1-5-3.700-3.500 5-.6z', A),
  outing: `<g transform="rotate(-10 24 24)">${path('M4 14h40v7a4.500 4.500 0 0 0 0 9v7H4v-7a4.500 4.500 0 0 0 0-9z', A)}${line('M33 15.500v4M33 23.500v4M33 31.500v4', P, 2.600)}${path('M18 18l2.300 4.800 5.200.7-3.800 3.600 1 5.200-4.700-2.600-4.700 2.600 1-5.200-3.800-3.600 5.200-.7z', P)}</g>`,
  due: rect(5, 8, 38, 35, 4, C) + rect(5, 8, 38, 11, 4, P) + line('M14 5v7M34 5v7', A, 3.400) + rect(12, 31, 6, 7, 1.500, K2) + rect(21, 27, 6, 11, 1.500, G) + rect(30, 23, 6, 15, 1.500, A),
  coins: oval(20, 38, 15, 5.500, A2) + oval(20, 32, 15, 5.500, A) + oval(20, 26, 15, 5.500, A2) + oval(20, 20, 15, 5.500, A) + ball(36, 15, 9.500, P) + line('M36 10v9M32 15.500l4 4 4-4', C, 2.800),
  gold: path('M14 9h20l4 11H10z', A) + path('M5 24h17l4 14H1z', A2) + path('M27 24h17l4 14H31z', A) + line('M17 13h13', C, 2.6),
  loan: rect(8, 4, 32, 40, 4, K2) + rect(13, 9, 22, 9, 2, C) + [0, 1, 2].map(i => rect(13 + i * 8, 22, 6, 6, 1.5, P) + rect(13 + i * 8, 31, 6, 6, 1.5, i === 2 ? A : P)).join(''),
  words: `<g transform="rotate(-9 24 24)">${rect(5, 10, 27, 31, 4, K2)}</g>` + rect(15, 6, 28, 33, 4, A) + line('M22 29l7-16 7 16M24.5 24h9', P, 3.4),
  versus: rect(4, 8, 18, 33, 4, P) + rect(26, 8, 18, 33, 4, A) + line('M9 16h8M9 22h5', C, 3) + line('M31 16h8M31 22h5', P, 3) + rect(9, 30, 8, 7, 1.5, K2) + rect(31, 27, 8, 10, 1.5, P),
  places: oval(24, 40, 15, 5, G) + path('M24 41C15 31 9 25 9 17.5a15 15 0 0 1 30 0C39 25 33 31 24 41z', P) + ball(24, 17.5, 6.5, A),
  holiday: rect(5, 8, 38, 35, 4, C) + rect(5, 8, 38, 11, 4, G) + line('M14 5v7M34 5v7', P, 3.4) + path('M24 21.5l2.7 5.6 6.2.8-4.5 4.3 1.1 6.1-5.5-3-5.5 3 1.1-6.1-4.5-4.3 6.2-.8z', A),
  cup: path('M7 13h27v12a11 11 0 0 1-11 11h-5A11 11 0 0 1 7 25z', A) + line('M34.5 17h3a5.5 5.5 0 0 1 0 11h-4', A, 3.4) + oval(20.5, 13, 13.5, 3.4, P2) + rect(5, 39, 31, 4, 2, P),
  book: path('M3 11c8-4 15-2 21 2 6-4 13-6 21-2v28c-8-4-15-2-21 2-6-4-13-6-21-2z', P) + path('M7 13.5c6-2 11-1 15 2v20c-5-3-10-3-15-1.5zM41 13.5c-6-2-11-1-15 2v20c5-3 10-3 15-1.5z', C),
  gym: rect(16, 20.5, 16, 7, 2, K2) + rect(9, 11, 9, 26, 3, P) + rect(30, 11, 9, 26, 3, P) + rect(3, 16, 7, 16, 2.5, A) + rect(38, 16, 7, 16, 2.5, A),
  // فنجان على كتاب، لبطاقة الموعد
  appt: rect(3, 33, 42, 11, 3, P) + rect(6, 38.5, 39, 3.2, 1, C) + path('M13 13h20v9a9 9 0 0 1-9 9h-2a9 9 0 0 1-9-9z', A) + line('M33.5 15.5h2.5a4 4 0 0 1 0 8h-3', A, 2.8) + oval(23, 13, 10, 2.6, P2) + line('M20 8c-1.5-1.5 1.5-2.5 0-4.5M26 8c-1.5-1.5 1.5-2.5 0-4.5', K2, 2)
};
// تنحط في الصفحة مرة وحدة، وكل مكان يأشر عليها برقمها
export const stickers = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(STICK).map(([id, art]) => `<symbol id="s-${id}" viewBox="-5 -5 58 58"><g class="cut">${art}</g>${art}</symbol>`).join('')}</svg>`;
export const stick = (id, cls = '') => `<svg class="stk${cls && ' ' + cls}" aria-hidden="true"><use href="#s-${id}"/></svg>`;

export default function desk(k) {
  const { data, DRAWERS, isOn, live, PG, esc, icon, btn, join, eventBtn, catTag, range, eventsOn, classesOn, coming, waiting, active, nextExams, kindOf, got, wayTo } = k;
  const IN = new Set(DRAWERS.flatMap(x => x[1])); // اللي في الأدراج، والباقي يومك

  /* ---------- التنقل ---------- */
  // القسم المفتوح يتعلّم في mark بعد الرسم، عشان ما تنرسم القائمة كلها من جديد مع كل انتقال
  const link = (id, html, cls = '') => `<a${cls && ` class="${cls}"`} href="#${id}">${html}</a>`;
  // t: القسم المفتوح، أو فاضي إذا كنت تبحث
  function mark(box, t) {
    const on = (x, yes) => yes ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current');
    for (const a of box.querySelectorAll('a:not([data-slot])')) on(a, a.hash === '#' + t);
    if (box.querySelector('[data-slot]')) k.bar.mark(box, ...k.place());
    const more = box.querySelector('#moreb');
    if (more) on(more, t !== 'news' && IN.has(t));
  }
  const count = id => {
    if (id === 'news' || id === 'fresh') return (id === 'news' ? k.newNews() : k.newFresh()) ? '<i class="new" role="img" aria-label="فيها جديد"></i>' : '';
    const n = id === 'replies' ? waiting().length : id === 'today' ? k.pending().length : 0;
    return n ? `<b class="count" aria-label="${n} ${id === 'today' ? 'ينتظر موافقتك' : 'تنتظر ردك'}">${n}</b>` : '';
  };
  // رقم قصير جنب كل قسم في الأدراج
  const num = id => {
    const t = today(), size = l => l.length || '';
    if (id === 'exams') { const x = nextExams()[0], n = x && diff(t, x.date); return !x ? '' : n < 2 ? away(n) : days(n); }
    if (id === 'habits') return data.habits.length ? `${data.habits.filter(h => h.done?.includes(t)).length}/${data.habits.length}` : '';
    return size({ tasks: PG.todayTodos(), projects: active(), week: classesOn(D(t).getDay()) }[id] || (['ideas', 'notes', 'links', 'logs', 'people', 'stocks'].includes(id) ? data[id] : ''));
  };
  const cell = (art, numbers) => ([id, name]) => link(id, `${art(id)}<span><span>${name}</span>${count(id) || (numbers && num(id) !== '' ? `<b>${num(id)}</b>` : '')}</span>`);
  // درج كل أقسامه مخفية ما يطلع
  const drawers = numbers => { const on = new Map(k.tabs().map(x => [x[0], x])); return DRAWERS.map(([name, ids], i) => [name, ids.filter(x => on.has(x)), i + 1]).filter(x => x[1].length).map(([name, ids, i]) => `<section class="drawer d${i}"><h3>${name}</h3><div>${ids.map(x => cell(stick, numbers)(on.get(x))).join('')}</div></section>`).join(''); };
  const side = () => `<div class="drawer"><div>${k.tabs().filter(x => !IN.has(x[0])).map(x => cell(icon)(x)).join('')}</div></div>` + drawers();
  // المواعيد وكلاود فوق في الجوال، عشان يبقى مكان لزر الإضافة عند الإبهام
  const asks = () => isOn('ask') ? `<button type="button" class="asks" aria-label="اكتب لكلاود">${icon('ask')}</button>` : '';
  const top = () => asks() + link('agenda', icon('agenda') + '<span>المواعيد</span>', 'meets');
  // الشريط: خانات الصفحة إذا لها خانات، وإلا الشريط الكامل اللي فيه الأدراج
  const PLUS = `<button type="button" class="plus" aria-label="إضافة">${icon('add')}</button>`;
  const tabs = () => {
    const name = id => k.tabs().find(x => x[0] === id), one = ([id, t]) => link(id, icon(id) + `<span>${t}</span>` + count(id)), own = k.bar.slots(...k.place());
    return own && name('today') ? one(name('today')) + '<i class="cutoff" aria-hidden="true"></i>' + k.bar.html(own) + PLUS
      : ['today', 'calendar', 'news', 'replies'].map(name).filter(Boolean).map(one).join('') + `<button type="button" id="moreb" aria-haspopup="dialog">${icon('projects')}<span>الأدراج</span></button>` + PLUS;
  };
  // الأدراج في الجوال: درج واحد مفتوح، والباقي فوق مثل فواصل الملف. يفتح على درج الصفحة اللي أنت فيها، أو آخر درج فتحته
  const SHORT = ['شغلي', 'الدراسة', 'متابعتي', 'المالية'], ORDER = [0, 1, 3, 2], FACE = ['tasks', 'exams', 'habits', 'stocks'];
  let open = 0;
  try { open = +localStorage.getItem('my-day-drawer') || 0; } catch {}
  function pull(x) {
    const i = typeof x === 'number' ? x : DRAWERS.findIndex(d => d[1].includes(x));
    if (i < 0) return;
    open = i; try { localStorage.setItem('my-day-drawer', i); } catch {}
  }
  function cabinet() {
    const on = new Map(k.tabs().map(x => [x[0], x])), l = ORDER.map(i => [i, DRAWERS[i][1].filter(x => on.has(x))]).filter(x => x[1].length), now = l.find(x => x[0] === open) || l[0];
    if (!now) return '';
    const face = ([i, ids]) => `<button type="button" class="d${i + 1}" data-drawer="${i}" aria-pressed="${i === now[0]}" aria-label="${DRAWERS[i][0]}">${stick(ids.includes(FACE[i]) ? FACE[i] : ids[0])}<span>${SHORT[i]}</span>${i !== now[0] && ids.some(x => count(x).includes('class="new"')) ? '<i class="new" role="img" aria-label="فيه جديد"></i>' : ''}</button>`;
    const tile = id => { const n = num(id); return link(id, `${stick(id)}<span>${on.get(id)[1]}</span>${count(id) || (n !== '' ? `<b class="n">${n}</b>` : '')}`, 'tile'); };
    return `<div class="faces" role="group" aria-label="الأدراج" style="--n:${l.length}">${l.map(face).join('')}</div><section class="drawer d${now[0] + 1}" aria-label="${DRAWERS[now[0]][0]}"><div>${now[1].map(tile).join('')}</div></section>`;
  }
  const menu = () => `<header><h2>الأدراج</h2><button type="button" class="find" aria-label="ابحث في كل شي">${icon('find')}</button>${asks()}<button type="button" class="theme" aria-label="${k.isDark() ? 'الوضع الفاتح' : 'الوضع الداكن'}">${icon(k.isDark() ? 'light' : 'dark')}</button><button type="button" id="out2" aria-label="خروج">${icon('out')}</button><form method="dialog"><button aria-label="إغلاق">${icon('close')}</button></form></header>` + cabinet();

  /* ---------- اليوم ---------- */
  const dateText = () => { const d = new Date(); return `${DAYS[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };
  // 7 أيام، والنقطة تحت اليوم اللي فيه شي، والضغطة توديك له في التقويم
  const week = () => `<div class="wk" role="group" aria-label="7 أيام الجاية">${[0, 1, 2, 3, 4, 5, 6].map(i => {
    const s = plus(today(), i), n = eventsOn(s).filter(e => !e.until || s === e.date || s === e.until).length + PG.todos().filter(x => x.due === s).length + k.projectsOn(s).length + k.repliesOn(s).length;
    return `<button type="button" data-see="${s}"${i ? '' : ' class="on"'}${n ? ' data-has' : ''} aria-label="${dlong(s)}${n ? `، ${n}${n > 2 ? ' بنود' : ' بند'}` : ''}"><small>${DAYS[D(s).getDay()].replace('ال', '')}</small><b>${+s.slice(8)}</b></button>`;
  }).join('')}</div>`;
  const soon = t => { const m = mins(t) - mins(nowTime()); return m <= 0 ? 'الحين' : m === 1 ? 'بعد دقيقة' : m === 2 ? 'بعد دقيقتين' : m < 60 ? `بعد ${m} ${m < 11 ? 'دقايق' : 'دقيقة'}` : m < 120 ? 'بعد ساعة' : m < 180 ? 'بعد ساعتين' : `بعد ${Math.floor(m / 60)} ${m < 660 ? 'ساعات' : 'ساعة'}`; };
  const near = () => coming()[0];
  function card() {
    const x = near();
    if (!x) {
      let hijri = '';
      try { hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch {}
      return `<div class="near none"><strong>${got.events ? 'ما عندك مواعيد جاية' : 'أهلًا'}</strong><small>${esc(hijri)}</small>${stick('appt', 'big')}</div>`;
    }
    const { e, s } = x, n = diff(today(), s), kind = kindOf(e);
    const text = `<em>${n ? away(n) : e.time ? soon(e.time) : 'اليوم'}</em><strong>${esc(e.title)}</strong><b>${e.time ? t12(e.time) : dshort(s)}</b><small>${esc(join([n && e.time ? dlong(s) : '', range(e), e.place, e.with && 'مع ' + e.with]))}</small>${stick(kind === 'appt' ? 'appt' : kind === 'exam' ? 'exams' : 'week', 'big')}`;
    return eventBtn(e, 'near', text) + wayTo(e, 'sq');
  }
  // يومك ورقة ورقة: الجاي أول، واللي راح تحت. أقرب موعد فوق في البطاقة فما نكرره
  function slips() {
    const t = today(), now = nowTime(), x = isOn('near') ? near() : null, first = x?.s === t ? x.e : null;
    const l = [...eventsOn(t).filter(e => (!e.until || t === e.date || t === e.until) && e !== first), ...classesOn(D(t).getDay())].map(e => ({ e, at: e.time || e.start || '', end: e.end || '' })).sort((a, b) => a.at.localeCompare(b.at));
    const gone = o => !!o.at && (o.end > o.at ? o.end : o.at) < now;
    const row = ({ e, at, end }, past) => {
      const html = `<b>${at ? t12(at) : e.kind === 'match' ? 'ما تحدد' : 'اليوم'}</b><span><strong>${esc(e.title)}</strong>${e.start || e.fixed ? '' : catTag(e)}<small>${esc(join([e.start && 'محاضرة', !past && end > at && at && 'لين ' + t12(end), range(e), e.place, e.with && 'مع ' + e.with, e.cup, e.hijri, e.moon && 'حسب إعلان الرؤية']))}</small></span>${past ? icon('habits') : ''}`;
      const pin = past ? '' : wayTo(e);
      return `<li${past || pin ? ` class="${past ? 'past' : 'at'}"` : ''}>${e.start ? btn('classes', e.id, 'slip', html) : eventBtn(e, 'slip', html)}${pin}</li>`;
    };
    if (!l.length) return first ? '' : '<p class="calm free">يومك فاضي.</p>';
    return `<ul class="slips" aria-label="جدول اليوم">${l.filter(o => !gone(o)).map(o => row(o)).join('')}${l.filter(gone).map(o => row(o, true)).join('')}</ul>`;
  }
  return { side, top, tabs, menu, pull, mark, dateText, week, card, slips };
}
