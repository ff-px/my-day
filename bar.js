// شريط الجوال: "اليوم" وزر الإضافة ثابتين، واللي بينهم خانات الصفحة اللي أنت فيها. الصفحة اللي ما لها خانات يبقى فيها الشريط الكامل.
// الخانة: [الرسمة، الاسم، وين توديك، الميزة اللي لازم تكون شغالة]. وين: '' الصفحة نفسها، 'x' صفحة ‎#القسم/x، '#x' أي صفحة، '=x' تبديل في نفس الصفحة، '>x' تنزل لمكان فيها، '!ask' تكتب لكلاود.
import { today, plus, diff, iso, dlong, dshort, away, weekStart, MON, D, DAYS, days } from './days.js?v=57';

const I = {
  onoff: 'M8 6.500h8a5.500 5.500 0 0 1 0 11H8a5.500 5.500 0 0 1 0-11M16 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', bell: 'M12 4a5.500 5.500 0 0 0-5.500 5.500c0 5-2 6.500-2 6.500h15s-2-1.500-2-6.500A5.500 5.500 0 0 0 12 4M10 19.500a2.200 2.200 0 0 0 4 0',
  folio: 'M4 8h16v11H4zM9 8V5.500h6V8M4 13h16', swap: 'M5 8.500h13M14.500 5 18 8.500 14.500 12M19 15.500H6M9.500 12 6 15.500 9.500 19', chart: 'M4 19.500h16M5 15l4.500-5 3.500 3L19 6.500M14.500 6.500H19V11', compare: 'M4.500 5h6v14h-6zM13.500 5h6v14h-6z', cash: 'M3 7h18v10H3zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5',
  calc: 'M6 4h12v16H6zM9 7.500h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01', list: 'M4 7h16M4 12h16M4 17h10', mark: 'M7 4h10v16l-5-3.500L7 20z', cards: 'M8 4h11v13H8zM5 8v12h10', book: 'M4 5.500c3-1 5.500-.5 8 1.500 2.500-2 5-2.500 8-1.500v13c-3-1-5.500-.5-8 1.500-2.500-2-5-2.500-8-1.500zM12 7v13', bars: 'M5 20v-6M12 20V9M19 20V4',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400', moon: 'M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500', idea: 'M9 17.500h6M10 20.500h4M12 3.500a6 6 0 0 0-3.500 10.900V17.500h7v-3.100A6 6 0 0 0 12 3.500', back: 'M5 7v4.500h4.500M5.300 11.200A7.500 7.500 0 1 1 5 14.500M12 8.500v4l2.800 1.600',
  note: 'M6 4h8.500L19 8.500V20H6zM14 4v5h5M9 13h7M9 16.500h5', image: 'M4 5h16v14H4zM4 16l4.500-4.500 4 4 2.500-2.500 5 4.500M15 8.500h.01', mind: 'M12 9.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400M5.500 4a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800M18.500 4a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800M5.500 16.200a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800M18.500 16.200a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800M7 7.200l3 2.900M17 7.200l-3 2.900M7 16.800l3-2.900M17 16.800l-3-2.900',
  cal: 'M4 6.500h16v13H4zM4 10.500h16M8 4v4M16 4v4', week: 'M4 5h16v14H4zM4 10h16M9.300 5v14M14.700 5v14', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4.500l3 1.800', flag: 'M6 20.500V4.500h11.500l-2.500 4 2.500 4H6', star: 'M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z', cert: 'M12 3.500a5.200 5.200 0 1 0 0 10.400 5.200 5.200 0 0 0 0-10.400M8.800 13 7.500 20.500l4.500-2.500 4.500 2.500L15.200 13',
  file: 'M6 4h8.500L19 8.500V20H6zM14 4v5h5', pin: 'M12 21c-4-4-6.500-7.300-6.500-10.700a6.500 6.500 0 0 1 13 0C18.500 13.700 16 17 12 21M12 8a2.400 2.400 0 1 0 0 4.800A2.400 2.400 0 0 0 12 8', check: 'M4 12.500 8.500 17 20 6', gift: 'M5 11.500h14V20H5zM4 8h16v3.500H4zM12 8v12M12 8C10.500 4 7 4 7.500 6.500 7.800 8 10 8 12 8s4.200 0 4.500-1.500C17 4 13.500 4 12 8', ask: 'M4 5h16v11.500h-8.500L7 20v-3.500H4z', warn: 'M12 4.500 21 19.500H3zM12 10v4M12 16.800h.01',
  folder: 'M4 7.500V18h16V8.500h-8l-2-2.500H4z', build: 'M5 20V5h9v15M14 10h5v10M3.500 20h17M8 9h3M8 13h3', exam: 'M3 9.500 12 5l9 4.500-9 4.500zM7 11.500V16c2.800 2.300 7.200 2.300 10 0v-4.500', music: 'M9.500 17.500V6l10-2v11.500M9.500 17.500a2.800 2.800 0 1 1-5.600 0 2.800 2.800 0 0 1 5.600 0M19.500 15.500a2.800 2.800 0 1 1-5.600 0 2.800 2.800 0 0 1 5.600 0', phone: 'M7.500 3.500h9v17h-9zM11 17.500h2', task: 'M4 7l2 2 3.500-3.500M4 16l2 2 3.500-3.500M13 7.500h7M13 16.500h7',
  mail: 'M3.500 6h17v12.500h-17zM3.500 7l8.500 6.500L20.500 7'
};
const STUDY = [['exam', 'الاختبارات', '#exams', 'exams'], ['week', 'الجدول', '#week', 'week'], ['cert', 'شهاداتي', '#certs', 'certs']];
const STOCK = [['chart', 'شركاتي', '#stocks', 'stocks'], ['cal', 'الأرباح', '#stocks/results', 'results'], ['cash', 'التوزيعات', '#stocks/divs', 'divs'], ['compare', 'قارن', '#versus', 'versus']];
const SLOTS = {
  tasks: [['task', 'الكل', ''], ['week', 'هالأسبوع', 'week'], ['warn', 'المتأخرة', 'late'], ['check', 'خلصت', 'done']],
  projects: [['folder', 'الكل', ''], ['file', 'الملفات', 'files', 'files'], ['build', 'الشركات', 'firms', 'firms'], ['check', 'خلصت', 'done']],
  agenda: [['clock', 'الجاية', ''], ['week', 'الأسبوع', 'week'], ['back', 'الفايتة', 'past']],
  replies: [['mail', 'الكل', ''], ['warn', 'عليك', 'mine'], ['clock', 'تنتظرهم', 'wait', 'await'], ['check', 'خلصت', 'done']],
  notes: [['note', 'الكل', ''], ['mark', 'المثبتة', 'pins'], ['image', 'الصور', 'shots', 'pics'], ['mind', 'الخرائط', 'maps', 'mind']],
  calendar: [['cal', 'الشهر', '=month', 'month'], ['clock', 'بالساعات', '=hours', 'hours'], ['flag', 'الإجازات', '=off', 'off'], ['star', 'المناسبات', '=fixed']],
  exams: STUDY, week: STUDY,
  certs: [['cert', 'شهاداتي', ''], ['bell', 'قرب تنتهي', 'soon'], ['file', 'للسيرة', 'cv']],
  logs: [['note', 'السجل', ''], ['bars', 'ساعاتي', 'hours'], ['file', 'التقرير', 'report']],
  places: [['pin', 'أماكني', ''], ['mark', 'ناوي عليها', 'want'], ['check', 'رحت لها', 'been']],
  outing: [['star', 'الكل', ''], ['week', 'هالأسبوع', 'week'], ['mark', 'ضفتها', 'mine']],
  review: [['week', 'الأسبوع', '=week'], ['bars', 'الشهر', '=month', 'sumup'], ['compare', 'شهر بشهر', '=both', 'months'], ['file', 'ملف PDF', '=pdf', 'pdf']],
  music: [['music', 'أغانيك', ''], ['list', 'القوائم', 'mixes', 'mixes'], ['phone', 'التطبيقات', 'apps', 'songlinks']],
  words: [['cards', 'المراجعة', ''], ['list', 'كلماتي', 'mine'], ['book', 'المصطلحات', 'terms'], ['bars', 'تقدمي', 'stats']],
  loan: [['calc', 'الحساب', ''], ['compare', 'المقارنة', 'two'], ['list', 'الأقساط', 'years'], ['mark', 'المحفوظة', 'saved']],
  folio: [['folio', 'المحفظة', ''], ['swap', 'العمليات', 'deals'], ['chart', 'أنا والسوق', 'us'], ['note', 'قراراتي', 'book']],
  story: [['book', 'القصة', ''], ['idea', 'الدرس', '>lesson4'], ['back', 'السابقة', 'old'], ['note', 'إجاباتي', 'mine']],
  fresh: [['gift', 'الجديد', ''], ['book', 'الشروحات', 'ways'], ['ask', 'اقتراحي', '!ask', 'ask']],
  prefs: [['onoff', 'مزاياي', 'mine'], ['sun', 'الشكل', 'look'], ['bell', 'التذكيرات', 'bells'], ['lock', 'الحماية', 'safe']],
  stocks: STOCK
};
const SAME = { meet: 'agenda', trash: 'prefs', versus: 'stocks' };

export default function bar(k) {
  const { data, live, isOn, icon, esc, head, empty, btn } = k, C = k.cards;
  const pic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
  // خانات الصفحة، أو فاضي إذا يبقى الشريط الكامل. خانة وحدة ما تسوى شريط
  function slots(at, id) {
    const t = SAME[at] || at;
    if (t === 'news') {
      const s = k.sides(id);
      return [['sun', 'الصباح', '#news/' + s.am], isOn('pm') && ['moon', 'المساء', '#news/' + s.pm], isOn('gold') && ['chart', 'الأسعار', '#news/gold'], isOn('saved') && ['mark', 'المحفوظة', '#news/saved']].filter(Boolean);
    }
    const l = (SLOTS[t] || []).filter(x => (!x[3] || isOn(x[3])) && (x[2] !== '=fixed' || isOn('islam') || isOn('match'))).map(([i, name, to]) => [i, name, /^[#=>!]/.test(to) ? to : '#' + t + (to && '/' + to)]);
    return l.length > 1 ? l : null;
  }
  // كل خانة رابط أو زر. اللي مفتوح يتعلّم في mark بعد الرسم
  const html = l => l.map(([i, name, to]) => to[0] === '#' ? `<a data-slot href="${esc(to)}">${pic(i)}<span>${name}</span></a>` : `<button type="button" data-slot${to === '!ask' ? ' class="asks"' : to[0] === '=' ? ` data-seg="${to.slice(1)}"` : ` data-to="${to.slice(1)}"`}>${pic(i)}<span>${name}</span></button>`).join('');
  function mark(box, at, id) {
    const all = [...box.querySelectorAll('[data-slot]')], links = all.filter(x => x.hash), now = k.segNow(at), s = at === 'news' ? k.sides(id) : null;
    const here = all.find(x => x.dataset.seg ? x.dataset.seg === now : x.hash && (decodeURIComponent(x.hash) === '#' + at + (id && '/' + id)))
      || (s && !['saved', 'gold', 'brent'].includes(id) ? links.find(x => x.hash === '#news/' + s.now) : s && id === 'brent' ? links.find(x => x.hash === '#news/gold') : at === 'trash' ? links.find(x => x.hash === '#prefs/safe') : at === 'stocks' ? links.find(x => x.hash === (id.startsWith('res~') ? '#stocks/results' : id.startsWith('div~') ? '#stocks/divs' : '#stocks')) : at === 'words' && id.startsWith('t-') ? links.find(x => x.hash === '#words/terms') : at === 'versus' ? links.find(x => x.hash === '#versus') : at === 'fresh' && id ? links.find(x => x.hash === '#fresh/ways') : at === 'prefs' ? null : !all.some(x => x.dataset.seg) ? links[0] : null);
    for (const x of all) x === here ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current');
  }

  /* ---------- صفحات الخانات ---------- */
  const none = (i, t) => `<div class="empty">${pic(i)}<p>${t}</p></div>`, group = (t, h) => `<h3 class="group">${t}</h3>${h}`, cards = l => `<div class="cards">${l.join('')}</div>`;
  const byMonth = (l, at, row, tag = 'list') => Object.entries(l.reduce((o, x) => ((o[at(x).slice(0, 7)] ??= []).push(x), o), {})).map(([m, x]) => group(MON[+m.slice(5) - 1] + (m.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + m.slice(0, 4)), `<ul class="${tag}">${x.map(row).join('')}</ul>`)).join('');
  const PAGES = {
    tasks: { week: () => k.PG.tasks('week'), late: () => k.PG.tasks('late'), done: () => k.PG.tasks('done') },
    projects: {
      files() {
        const l = live('files'), by = {};
        for (const f of l) (by[C.projOf(f)?.title || ''] ??= []).push(f);
        return `<div class="head"><h2>الملفات</h2><button type="button" class="go" data-new="file">أضف ملف</button></div>` + (l.length ? Object.keys(by).sort().map(t => group(esc(t) || 'بدون مشروع', C.files(by[t]))).join('') : none('file', 'ما أضفت ملفات للحين.'));
      },
      firms: () => `<div class="head"><h2>الشركات</h2><button type="button" class="go" data-new="company">أضف شركة</button></div>` + (live('companies').length ? `<div class="cards firms">${live('companies').map(C.company).join('')}</div>${C.versus(live('companies'))}` : none('build', 'أضف بطاقة شركة بأرقامها، وتنحسب نسبها لحالها.')),
      done() { const l = live('projects').filter(p => p.state === 'done'), off = live('projects').filter(p => p.state === 'paused'); return head('مشاريع خلصت') + (l.length ? cards(l.map(C.project)) : none('check', 'ما خلصت مشاريع للحين.')) + (off.length ? group('موقفة', cards(off.map(C.project))) : ''); }
    },
    agenda: {
      week() {
        const t = today(); let h = '';
        for (let i = 0; i < 7; i++) { const s = plus(t, i), l = C.on(s).filter(e => !e.fixed); if (l.length) h += `<h3 class="group">${dlong(s)} <small>${away(i)}</small></h3><ul class="list">${l.map(e => C.event(e)).join('')}</ul>`; }
        return head('مواعيد 7 أيام') + (h || empty('ما عندك مواعيد خلال 7 أيام.', 'appt'));
      },
      past() { const l = live('events').filter(e => !C.next(e)).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 80); return head('مواعيد فاتت') + (l.length ? byMonth(l, e => e.date, e => C.event(e, dshort(e.date))) : none('back', 'ما فيه مواعيد فاتت للحين.')); }
    },
    replies: {
      mine: () => head('تنتظر ردك') + (C.waiting().length ? cards(C.waiting().map(C.reply)) : empty('ما فيه أحد ينتظر ردك.', 'reply')),
      wait: () => head('أنتظر ردهم') + (C.awaiting().length ? cards(C.awaiting().map(C.reply)) : empty('ما تنتظر رد من أحد.', 'wait')),
      done() { const l = live('replies').filter(r => r.done && (!r.wait || isOn('await'))).sort((a, b) => String(b.doneAt || b.received || b.due).localeCompare(String(a.doneAt || a.received || a.due))); return head('ردود خلصت') + (l.length ? `<ul class="list">${l.slice(0, 80).map(r => C.replyRow(r, r.doneAt ? dshort(r.doneAt) : '')).join('')}</ul>` : none('check', 'ما خلصت ردود للحين.')); }
    },
    notes: {
      pins: () => some('ملاحظات مثبتة', n => n.pinned, 'mark', 'ثبّت أي ملاحظة من "تعديل"، وتلقاها هنا.'),
      shots: () => some('ملاحظات فيها صور', n => C.pics(n).length, 'image', 'أي ملاحظة تضيف لها صورة تطلع هنا.'),
      maps: () => some('خرائطك الذهنية', n => n.mind, 'mind', 'افتح أي ملاحظة طويلة واضغط "خلها خريطة ذهنية"، وتلقاها هنا.')
    },
    certs: {
      soon() { const l = live('certs').filter(c => c.until).sort((a, b) => a.until.localeCompare(b.until)), t = today(), on = l.filter(c => c.until >= t), off = l.filter(c => c.until < t).reverse(); return head('قرب تنتهي') + (on.length ? `<ul class="certs">${on.map(C.cert).join('')}</ul>` : none('cert', 'ما عندك شهادات لها تاريخ انتهاء قدام.')) + (off.length ? group('انتهت', `<ul class="certs">${off.map(C.cert).join('')}</ul>`) : ''); },
      cv: () => head('شهاداتك للسيرة') + (live('certs').length ? `<section class="card cvtext"><p>${esc(C.certText()).replace(/\n/g, '<br>')}</p></section><button type="button" class="go wide" id="copycerts">انسخها</button>` : none('file', 'أضف شهاداتك، وتطلع هنا قائمة جاهزة للسيرة.'))
    },
    logs: {
      hours() {
        const l = live('logs').filter(x => +x.hours), by = {}, top = [];
        for (const x of l) by[weekStart(x.date)] = (by[weekStart(x.date)] || 0) + +x.hours;
        const w = Object.entries(by).sort((a, b) => a[0] < b[0] ? 1 : -1), max = Math.max(...w.map(x => x[1]), 1), all = l.reduce((n, x) => n + +x.hours, 0), r = n => Math.round(n * 10) / 10;
        if (w.length) top.push(`<div class="stats"><div><b>${r(all)}</b><small>ساعة كلها</small></div><div><b>${r(all / new Set(l.map(x => x.date)).size)}</b><small>ساعة في اليوم</small></div><div><b>${r(w[0][1])}</b><small>${w[0][0] === weekStart(today()) ? 'هالأسبوع' : 'آخر أسبوع'}</small></div></div>`);
        return head('ساعات تدريبك') + (w.length ? top + `<section class="card box4 hours5"><h3>كل أسبوع</h3>${w.slice(0, 20).map(([s, n]) => `<div class="bar4"><small>أسبوع ${dshort(s)}</small><p><i class="b1" style="width:${n / max * 72}%"></i><b>${r(n)}</b></p></div>`).join('')}</section>` : none('bars', 'اكتب الساعات في سجل يومك، ويطلع مجموعها هنا.'));
      },
      report: () => head('التقرير والعرض') + (data.logs.length ? C.report() || none('file', 'خيارات التقرير مخفية من مزاياي.') : none('file', 'أول ما تكتب سجلك، تطلع هنا خيارات التقرير والعرض.'))
    },
    places: { want: () => k.SPOTS.page('want'), been: () => k.SPOTS.page('been') },
    music: {
      mixes: () => `<div class="head"><h2>البلاي ليست</h2><button type="button" class="go" data-new="mix">جديدة</button></div>` + (data.mixes.length ? `<ul class="songs">${[...data.mixes].sort((a, b) => k.AR.compare(String(a.title), String(b.title))).map(C.mix).join('')}</ul>` : none('list', 'اختر أغاني وحطها مع بعض، وتشتغل وتتكرر لين توقفها.')),
      apps() { const l = C.apps(); return head('من التطبيقات') + `<form class="inline" data-form="song"><label for="newsong">رابط أغنية</label><input id="newsong" type="text" inputmode="url" dir="ltr" autocomplete="off" enterkeyhint="go" placeholder="https://"><button class="go">أضف</button></form>` + (l.length ? `<ul class="songs">${l.map(t => C.song(t)).join('')}</ul>` : none('phone', 'الصق رابط من YouTube أو Spotify أو Apple Music أو SoundCloud، ويطلع هنا.')); }
    },
    news: { saved: () => head('أخبار حفظتها') + C.saved() },
    prefs: { look: () => head('الشكل') + C.look(), bells: () => head('التذكيرات') + C.bells(), safe: () => head('الحماية') + C.safe() }
  };
  function some(t, f, i, no) { const l = live('notes').filter(f).sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || ''))); return head(t) + (l.length ? cards(l.map(C.note)) : none(i, no)); }
  // في اللابتوب ما فيه شريط، فنحط رابط للصفحة كاملة
  function page(at, id) {
    const f = PAGES[at]?.[id], x = f && SLOTS[at]?.find(s => s[2] === id);
    if (!f || x?.[3] && !isOn(x[3]) || at === 'news' && !isOn('saved')) return null;
    return `<a class="lnk up full" href="#${at}">الصفحة كاملة</a>` + f();
  }
  // المناسبات في التقويم: الجاي منها لين 4 شهور
  const fixed = l => { const t = today(), x = l.filter(e => (e.until || e.date) >= t && diff(t, e.date) <= 120 && e.kind !== 'off').sort((a, b) => a.date.localeCompare(b.date)); return x.length ? byMonth(x, e => e.date < t ? t : e.date, e => C.event(e, DAYS[D(e.date).getDay()] + ' ' + D(e.date).getDate())) : none('star', 'ما فيه مناسبات خلال 4 شهور.'); };
  return { slots, html, mark, page, fixed, part: (at, id) => !!PAGES[at]?.[id] };
}
