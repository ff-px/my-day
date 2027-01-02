// فحص النسخة الجديدة قبل ما تنفتح لك (?demo&check): يشتغل في صفحة مخفية وببيانات وهمية، ويرسل النتيجة للصفحة الأصلية.
// كل فحص يسوي اللي تسويه أنت: يفتح ويضيف ويعدل ويحذف. ولو فشل واحد، تبقى على نسختك الحالية.
import * as T from './days.js?v=57';
import { read } from './sentence.js?v=57';
import { pack, unpack } from './backup.js?v=57';
import { plan, rides, agenda } from './alerts.js?v=57';
import { readMap, way, twin } from './maps.js?v=57';
import { wordsOf, score } from './search.js?v=57';
import { sort } from './night.js?v=57';
import { merge } from './inbox.js?v=57';
import { clean, pings } from './news.js?v=57';
import { shrink } from './pics.js?v=57';
import { offdays } from './offdays.js?v=57';
import { TERMS, pick } from './terms.js?v=57';
import { nextGap } from './lingo.js?v=57';
import { loan } from './loan.js?v=57';
import { grow } from './mind.js?v=57';
import { pdf } from './weekpdf.js?v=57';
import { stopsOn } from './tour.js?v=57';
import { tidySaid } from './voice.js?v=57';
import { table, readClose, afterClose, quote, nextResult } from './market.js?v=57';
import { nextDay } from './outing.js?v=57';
import { due } from './story.js?v=57';
import { books, deal, lessons } from './folio.js?v=57';
import { fromHijri } from './hijri.js?v=57';
import { around } from './prayer.js?v=57';

const $ = q => document.querySelector(q), wait = ms => new Promise(r => setTimeout(r, ms));
const must = (ok, why) => { if (!ok) throw new Error(why); };
const until = async (f, why) => { for (let i = 0; i < 80; i++) { const x = f(); if (x) return x; await wait(50); } throw new Error(why); };
const open = async hash => { location.replace('#' + hash); await until(() => location.hash === '#' + hash && $('#view').childElementCount, hash); await wait(60); };
const has = text => $('#view').textContent.includes(text);
const row = text => [...document.querySelectorAll('#view li, #view article')].find(x => x.textContent.includes(text));
const type = (q, v) => { const x = $(q); x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); };
const NAME = 'مهمة الفحص 4271';

const CHECKS = {
  'كل الصفحات تفتح': async () => {
    await until(() => !$('#app').hidden && document.querySelectorAll('#nav a').length > 10, 'app');
    await until(() => has('عرض المشروع'), 'data');
    for (const id of [...document.querySelectorAll('#nav a')].map(a => a.hash.slice(1)).concat('trash', 'projects/p1', 'people/k1', 'meet/a3')) { await open(id); must(!$('#view .broken') && $('#view').textContent.trim().length > 5, id); }
  },
  'اليوم والأدراج': async () => {
    await open('today');
    must(document.querySelectorAll('.wk [data-see]').length === 7 && $('#view .near') && $('#title').textContent.trim() && $('#up svg') && $('#deep') && $('#tabs a[href="#news"]'), 'today');
    must(getComputedStyle($('.wk')).gridTemplateColumns.split(' ').length === 7, 'week row');
    $('#moreb').click();
    await until(() => $('#more').open, 'menu');
    must($('#top .asks') && $('#top a[href="#agenda"]'), 'top');
    const l = [], faces = () => [...document.querySelectorAll('#more [data-drawer]')];
    must(faces().length > 1, 'faces');
    for (let i = faces().length; i--;) { faces()[i].click(); must(faces()[i].getAttribute('aria-pressed') === 'true', 'pull'); l.push(...document.querySelectorAll('#more .drawer a')); }
    must(new Set(l.map(a => a.hash)).size === l.length && l.length > 10 && l.every(a => $(a.querySelector('use').getAttribute('href'))), 'stickers');
    faces()[0].click(); [...document.querySelectorAll('#more .drawer a')].find(a => a.hash === '#tasks').click();
    await until(() => !$('#more').open && location.hash === '#tasks' && $('#newtask'), 'drawer');
  },
  'الشريط يتغير': async () => {
    const bar = () => [...document.querySelectorAll('#tabs [data-slot]')], on = () => $('#tabs [data-slot][aria-current]');
    await open('today'); must(!bar().length && $('#moreb'), 'full');
    for (const at of ['tasks', 'notes', 'projects', 'agenda', 'replies', 'certs', 'places', 'logs', 'words', 'loan', 'stocks', 'folio', 'news', 'story', 'outing', 'fresh', 'music', 'exams']) {
      await open(at); must(bar().length > 1 && on() && !$('#moreb') && $('#tabs a[href="#today"]') && $('#tabs .plus'), at);
      for (const h of bar().filter(x => x.hash).map(x => x.hash.slice(1))) { await open(h); must(!$('#view .broken') && $('#view').textContent.trim().length > 5 && (h === 'certs' || h === 'versus' || on()), h); }
    }
    for (const at of ['calendar', 'review']) { await open(at); for (let i = bar().length; i--;) { bar()[i].click(); await wait(40); must(bar()[i].hasAttribute('aria-current') && !$('#view .broken'), at + i); } }
    await open('habits'); must($('#moreb'), 'back to full');
  },
  'الإضافة والتعديل': async () => {
    await open('tasks');
    type('#newtask', NAME); $('#newtask').form.requestSubmit();
    (await until(() => row(NAME), 'add')).querySelector('[data-edit]').click();
    await until(() => $('#dlg').open, 'dialog');
    type('#f-title', NAME + ' معدلة'); $('#save').click();
    await until(() => !$('#dlg').open && has(NAME + ' معدلة'), 'edit');
  },
  'الحذف والرجوع': async () => {
    row(NAME).querySelector('[data-edit]').click();
    (await until(() => $('#dlg').open && $('#del'), 'dialog')).click();
    await until(() => !$('#dlg').open && !row(NAME), 'delete');
    await open('trash');
    (await until(() => row(NAME), 'bin')).querySelector('[data-back2]').click();
    await until(() => !row(NAME), 'restore');
    await open('tasks'); must(row(NAME), 'back');
  },
  'البلاي ليست': async () => {
    await open('music');
    type('#newsong', 'https://example.com/f.mp3'); $('#newsong').form.requestSubmit();
    await until(() => $('[data-new=mix]') && $('[data-song]'), 'song');
    $('[data-new=mix]').click();
    await until(() => $('#dlg').open && $('#picks input'), 'dialog');
    type('#f-title', NAME); $('#picks input').click(); $('#save').click();
    await until(() => !$('#dlg').open && row(NAME)?.querySelector('[data-mix]'), 'save');
  },
  'قبل النوم': async () => {
    must(sort('أرسل التقرير بكرة\nسباكة المطبخ الجمعة 4 العصر\nتطبيق للوصفات\nمقاس الستارة 2.40').map(x => x.type).join() === 'task,appt,idea,note', 'sort');
    await open('night/empty');
    type('#brain', 'أشتري ' + NAME); (await until(() => $('#keepall'), 'rows')).click();
    await until(() => $('.rest-well') && has(NAME), 'keep');
    await open('tasks'); must(row('أشتري ' + NAME), 'task');
    await open('night');
    type('#newpack', NAME); $('#newpack').form.requestSubmit();
    (await until(() => row(NAME), 'pack')).querySelector('[data-pack]').click();
    await until(() => row(NAME)?.querySelector('[aria-pressed=true]'), 'tick');
    must($('.near em') && $('#wake'), 'wake');
  },
  'إخفاء الميزات': async () => {
    await open('prefs/mine');
    const flip = id => $(`[data-flip49="${id}"]`), off = id => until(() => flip(id)?.getAttribute('aria-checked') === 'false', id + ' off'), on = id => until(() => flip(id)?.getAttribute('aria-checked') === 'true', id + ' on');
    flip('notes').click(); await off('notes');
    must(!$('#nav a[href="#notes"]') && $('#nav a[href="#links"]'), 'drawer');
    await open('notes'); must($('#view a[href="#prefs/mine"]') && !$('#view article'), 'page');
    await open('prefs/mine'); flip('notes').click(); await on('notes');
    await open('notes'); must(has('ملاحظات المشرف'), 'same');
    await open('prefs/mine'); $('[data-open49=tasks]').click(); await until(() => flip('swipe'), 'inside');
  },
  'الصور والجديد': async () => {
    const c = document.createElement('canvas'); c.width = 2400; c.height = 1200; c.getContext('2d').fillRect(0, 0, 900, 900);
    const x = await shrink(await new Promise(r => c.toBlob(r)));
    must(x.w === 1600 && x.h === 800 && x.img.startsWith('data:image/jpeg'), 'shrink');
    await open('notes'); must(row('ملاحظات المشرف').querySelector('[data-shot] img[data-pic]'), 'note');
    await open('fresh'); must(document.querySelectorAll('#view .news-list a').length > 10 && $('#howq'), 'list');
    await open('fresh/pics'); must($('#view .ways li') && $('#view .go'), 'steps');
  },
  'الإجازات والشهادات والأماكن': async () => {
    const at = l => l.map(x => x.date + (x.until ? '/' + x.until : '')).join();
    must(at(offdays('bank', 2027)).includes('2027-02-22,2027-03-07/2027-03-11,2027-05-16/2027-05-20,2027-09-23'), 'bank');
    must(at(offdays('work', 2027)).includes('2027-03-09/2027-03-12') && at(offdays('work', 2027)).includes('2027-05-15/2027-05-18'), 'work');
    must(plan([{ remark: true, title: 'أ', date: '2030-01-02', text: 'ب' }], false)[0][3] === 'ب', 'ping');
    await open('calendar'); $('[data-seg=off]').click(); await until(() => document.querySelectorAll('.offs li').length > 4, 'list'); $('[data-seg=month]').click(); await until(() => $('#grid'), 'grid');
    await open('certs'); must(document.querySelectorAll('.certs li').length === 2 && $('#copycerts'), 'certs');
    await open('certs/c2'); must($('#view [data-shot]') && $('[data-certbell]').checked, 'cert');
    await open('places'); must(document.querySelectorAll('.places li').length > 2 && $('#newplace'), 'places');
    await open('places/s1'); $('[data-star="3"]').click(); await until(() => document.querySelectorAll('.stars [aria-pressed=true]').length === 3, 'star'); must($('#view a.go[href^="https://l.hudhud.sa/l/"]'), 'hudhud');
  },
  'المصطلحات والكلمات': async () => {
    must(new Set(TERMS.map(t => t.id)).size === TERMS.length && TERMS.every(t => t.ar && t.say && t.ex && /\*.+\*/.test(t.line)), 'terms');
    must(pick([{ title: 'برنت ينزل', sum: '' }], {}).term === 'brent' && pick([{ title: 'برنت ينزل', sum: '' }], { brent: '2030-01-01' }).term !== 'brent', 'pick');
    must([nextGap(0, 'yes'), nextGap(7, 'yes'), nextGap(15, 'no'), nextGap(0, 'so')].join() === '7,15,1,3', 'gap');
    await open('words'); $('[data-reveal]').click(); await until(() => $('.rate'), 'reveal'); const was = $('.flash h3').textContent; $('.rate .yes').click(); await until(() => $('.flash h3')?.textContent !== was, 'rate');
    await open('words/t-dbr'); $('[data-keep]').click(); await until(() => $('[data-unkeep]'), 'keep'); await open('words/terms'); must(document.querySelectorAll('.words a').length >= TERMS.length, 'list');
  },
  'الحاسبة والمقارنات': async () => {
    const x = loan({ price: '100,000', down: '20000', years: '5', rate: '4', kind: 'flat' }), y = loan({ price: 120000, years: 1, rate: 0, kind: 'less' });
    must(Math.round(x.pay) === 1600 && Math.round(x.gain) === 16000 && x.apr.toFixed(1) === '7.7' && Math.round(y.pay) === 10000 && y.apr < .01 && !loan({ price: 5, down: 9, years: 1, rate: 1 }), 'loan');
    await open('loan'); const i = $('#la-years'); i.value = '4'; i.dispatchEvent(new Event('input', { bubbles: true })); must($('#loanout').textContent.includes('48 شهر'), 'live'); $('#two4').click(); await until(() => $('.offers'), 'two');
    await open('versus/f1~f2'); must(document.querySelectorAll('.vsl .good').length === 4 && document.querySelectorAll('.qs li').length > 2, 'versus');
    await open('review'); $('[data-seg=both]').click(); await until(() => $('.cmps'), 'months'); $('[data-seg=week]').click(); await until(() => !$('.cmps'), 'week');
  },
  'الخريطة والملف والجولة والصوت': async () => {
    const m = grow('أ', 'الطرق ثلاث: التدفقات، والمضاعفات، والأصول.\nالتدفقات تحتاج التدفق الحر، ومعدل الخصم.\nالمضاعفات مثل مكرر الربح.'), o = grow('ب', '- واحد\n  - اثنين\n  - ثلاثة\n- أربعة');
    must(m.kids.map(x => x.t + x.kids.length).join() === 'التدفقات2,المضاعفات1,الأصول0' && o.kids.length === 2 && o.kids[0].kids.length === 2, 'grow');
    await open('notes/n3'); must(document.querySelectorAll('.mapbox g[data-node]').length > 9, 'map');
    $('[data-node="0"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); await until(() => $('#paper').open && $('#mindk'), 'node'); type('#mindk', NAME); $('[data-paper=mind]').click(); await until(() => !$('#paper').open && $('.mapbox').textContent.includes('4271'), 'save');
    const f = new TextDecoder('latin1').decode(pdf(new Uint8Array([1, 2, 3]), 10, 20)), at = +f.match(/startxref\n(\d+)/)[1];
    must(f.startsWith('%PDF-1.4') && f.slice(at, at + 4) === 'xref' && +f.slice(at).match(/\n(\d{10}) 00000 n/)[1] === f.indexOf('1 0 obj'), 'pdf');
    await open('review'); $('[data-seg=pdf]').click(); (await until(() => $('#pdfmake'), 'file')).click(); await until(() => $('.sheet4') && $('#pdfgive'), 'sheet'); $('[data-seg=week]').click(); await until(() => !$('#pdfmake'), 'week');
    await open('today'); must(stopsOn().length > 3, 'stops'); location.hash = 'today/tour'; await until(() => $('#tour').open && $('[data-tour=next]'), 'tour'); $('[data-tour=end]').click(); await until(() => !$('#tour').open, 'end');
    must(tidySaid(' موعد أسنان  بكرة 5 العصر. ') === 'موعد أسنان بكرة 5 العصر' && $('#mic2') && $('#mic svg'), 'voice');
  },
  'أسهمي والمحفظة والذهب': async () => {
    const day = n => T.plus(T.today(), n), one = readClose({ date: day(-1), tasi: 9700, px: '2222:26.44;1120:95;x:1' });
    must(one && table(one.px).size === 2 && !readClose({ date: day(1), px: '2222:26' }) && !readClose({ date: 'x' }), 'close');
    const a = afterClose(one, null, {}, ['2222']), b = afterClose({ ...one, date: day(0), px: '2222:27' }, a.closes, a.h, ['2222']), q = quote('2222', [{ id: 'closes', ...b.closes }, { id: 'px', h: b.h }]);
    must(q.v === 27 && q.was === 26.44 && Object.keys(b.h).join() === '2222' && !quote('9999', []), 'quote');
    const buy = { code: '1', name: 'أ', side: 'buy', q: 100, p: 10, tag: 'crowd', created: '1' }, s = books(5000, [buy, { ...buy, side: 'sell', q: 40, p: 12, created: '2' }]);
    must(deal(100, 10).all === 1001.78 && s.have[0].q === 60 && s.sold[0].gain === 78.44 && s.money === 4477.37, 'books');
    must(lessons([{ tag: 'crowd', cost: 10, gain: -1 }, { tag: 'crowd', cost: 10, gain: -2 }]).note[1] === 'o', 'lessons');
    must(nextResult('1', { res: [['1', '', 'الربع الثالث 2026', 1, 2]] }, '2027-01-02').d === '2027-03-31' && nextResult('1', { res: [['1', '', 'الربع الرابع 2026', 1, 2]] }, '2027-04-01').per === 'الربع الأول 2027', 'next');
    await open('stocks'); await until(() => has('28.12') && has('46.90'), 'inbox'); type('#coq', '2222'); (await until(() => $('[data-addstock="2222"]'), 'names')).click(); await until(() => $('.stocks a[href="#stocks/2222"]'), 'add');
    await open('stocks/2222'); type('#newwatch', NAME); $('[data-form=watch]').requestSubmit(); await until(() => $('.watch')?.textContent.includes(NAME), 'watch');
    $('[data-px]').click(); await until(() => $('#paper').open && $('#pxnew'), 'price'); type('#pxnew', '٢٦٫٥'); $('[data-paper=px]').click(); await until(() => $('.quote').textContent.includes('26.50'), 'typed');
    await open('folio/buy~2222'); type('#fq', '10'); must($('#fcalc .tot').textContent.includes('265.47'), 'calc'); $('[data-ftag=read]').click(); $('[data-fbuy]').click(); await until(() => location.hash === '#folio' && $('#view').textContent.includes('10 سهم'), 'buy');
    await open('folio/sell~2222'); $('[data-fright=yes]').click(); $('[data-fsell]').click(); await until(() => location.hash === '#folio' && !$('a[href="#folio/sell~2222"]'), 'sell'); await open('folio/book'); must($('.sums4').textContent.startsWith('2'), 'book');
    await open('news'); await until(() => $('.golds a'), 'gold'); await open('news/brent'); await until(() => $('.lc path'), 'chart');
  },
  'مواعيد الشركات والقصة والفعاليات': async () => {
    must(nextDay({ d: '2027-01-02', until: '2027-01-30', days: [5] }, '2027-01-02') === '2027-01-08' && nextDay({ d: '2027-01-02' }, '2027-01-02') === '2027-01-02' && !nextDay({ d: '2027-01-02' }, '2027-01-03'), 'nextday');
    must(due([{ id: 'a', from: '2027-01-01' }, { id: 'b', from: '2027-01-10' }, { id: 'c', from: '2027-02-01' }], '2027-01-12').map(x => x.id).join() === 'b,a', 'story day');
    await open('stocks/results'); await until(() => $('.dues a[href="#stocks/res~0102"]') && has('أعلنت بعد توقعك'), 'results'); $('[data-dueall="1"]').click(); await until(() => has('آخر النتائج'), 'all');
    await open('stocks/res~0102'); must(document.querySelectorAll('.bar4').length === 3 && $('.diff4').textContent.includes('5.0%'), 'compare');
    await open('stocks/res~0101'); type('#newguess', '٣٤٠'); $('[data-form=guess]').requestSubmit(); await until(() => $('.why4').textContent.includes('340.0'), 'guess');
    await open('stocks/divs'); await until(() => $('.divs4 .ex') || $('[data-dueback="1"]'), 'divs'); await open('stocks/div~a1'); must($('.quote').textContent.includes('160.00'), 'share');
    $('[data-divbell]').click(); await wait(80); must($('[data-divbell]').checked, 'bell');
    await open('story'); await until(() => $('.tale'), 'story'); type('#tanswer', NAME); $('[data-tale]').click(); await wait(80); must($('#tanswer').value === NAME, 'answer');
    await open('outing'); await until(() => $('#view .out4, #view .empty'), 'outing');
    if ($('.out4')) { location.hash = $('.out4').hash; await until(() => $('[data-outing]'), 'event'); $('[data-outing]').click(); await until(() => $('#dlg').open && $('#f-title').value, 'add'); $('#dlg').close(); }
  },
  'أخبار اليوم': async () => {
    const o = { title: 'أ', sum: 'ب', src: 'ج', url: 'https://example.com/a', hit: 'د', tone: 'up', day: '2030-01-01' };
    const x = clean({ date: '2030-01-02', saudi: Array(12).fill(o), world: [o, { ...o, url: 'javascript:1' }, { ...o, src: '' }], invest: null });
    must(x.saudi.length === 10 && x.world.length === 1 && x.invest.length === 0 && !x.pm && !clean({ date: '2030-01-02', saudi: [] }), 'clean');
    must(clean({ date: '2030-01-02', part: 'pm', saudi: [{ ...o, time: '15:20' }] }).pm, 'evening');
    const l = plan(pings().map(p => ({ ...p, date: '2030' + p.date.slice(4) })), true);
    const am = l.filter(x => x[2] === 'أخبار اليوم'), pm = l.filter(x => x[2] === 'أخبار المساء');
    must(am.length > 12 && pm.length > 8 && am.every(x => x[0] % 1440 === 300) && pm.every(x => x[0] % 1440 === 870), 'ping');
    await open('news'); must(has('أخبار اليوم') && has('أخبار حفظتها') && $('#newsq') && $('.halves a + a'), 'page');
    await open('news/2020-01-01'); await until(() => has('ما فيه ملخص صباح') || has('ما قدرنا'), 'archive');
    await open('news/2020-01-03-pm'); must(has('السوق مسكر'), 'friday');
  },
  'فهم الجملة': () => {
    const x = read('اجتماع مع خالد الخميس 5 العصر', new Date(2026, 11, 22, 9));
    must(x.type === 'appt' && x.v.date === '2026-12-24' && x.v.time === '17:00' && x.v.with === 'خالد', 'sentence');
    must(score(wordsOf('اجتمع خالد'), 'اجتماع مع خالد'), 'search');
    const now = new Date(2027, 0, 2, 10), kind = s => read(s, now).type;
    must(kind('واجب الرياضيات بكرة') === 'task' && kind('مشروع العمل') === 'task' && kind('آخر يوم لتسليم الواجب الأحد') === 'appt', 'kind');
    // الجهاز اللي ما يعرف التقويم الهجري، أو توقيته بعيد عن المدينة، يرجع فاضي وما يتعطل
    const h = fromHijri(1, 9, 1446, now), p = around('2027-01-02', 'asr');
    must((!h || h === '2025-03-01') && (p == null || p > 840 && p < 1020), 'hijri');
  },
  'التكرار والتعارض': () => {
    const e = { date: '2026-12-22', time: '18:00', end: '19:00', repeat: 'weekly', days: [2, 4], skip: ['2026-12-24'] };
    must(T.times(e, '2026-12-22', 3).join() === '2026-12-22,2026-12-29,2026-12-31', 'repeat');
    must(T.clash({ time: '18:30' }, [e]).length === 1 && !T.clash({ time: '19:00' }, [e]).length, 'clash');
  },
  'الإضافة المتكررة من كلاود': () => {
    const raw = { title: 'أ', date: '2027-01-17', time: '19:00', end: '19:50', repeat: 'weekly', days: [0, 2], stop: '2027-02-02', skip: ['2027-01-26'], src: 'chat', received: '2026-12-24T10:00:00Z' }, x = merge('events', raw);
    must(T.times(x, x.date, 9).join() === '2027-01-17,2027-01-19,2027-01-24,2027-01-31,2027-02-02', 'times');
    must(merge('events', { ...raw, received: '2026-12-25T10:00:00Z' }, { ...x, skip: ['2027-01-19'] }).skip.length === 2 && merge('events', { title: 'ب', date: '2027-01-17', received: raw.received }).repeat === 'none', 'merge');
  },
  'التذكيرات': () => { const l = plan([{ title: 'أ', date: '2030-01-02', time: '10:00', when: 'الساعة 10' }], false); must(l.length === 2 && l[1][1] - l[1][0] === 60, 'plan'); const [w] = plan([{ wake: true, date: '2030-01-02', time: '06:45', text: 'ب' }], false); must(w[3] === 'ب' && w[1] - w[0] === 120, 'wake');
    const d = { title: 'أ', date: '2030-01-02', time: '10:00', when: 'الساعة 10' };
    must(plan([{ ...d, sharp: true }], false).length === 3 && plan([{ ...d, early: false, sharp: true }], false).length === 1, 'sharp');
    const c = plan([{ ...d, chore: true }, { chore: true, date: d.date, names: ['ب', 'ج'] }], false); must(c.length === 2 && c[0][3] === 'ب، ج' && c[1][2] === 'أ', 'chore');
  },
  'مكان الموعد والطريق': async () => {
    const g = readMap('https://www.google.com/maps/place/A/@24.7,46.7,17z/data=!3d24.7136!4d46.6753');
    must(way(g).url === 'https://l.hudhud.sa/l/th3hw4gzjkfn' && !readMap('https://example.com/maps/@24.7,46.7'), 'link');
    const two = 'https://l.hudhud.sa/p/01A#https://maps.app.goo.gl/b';
    must(twin(two).aim === 'https://maps.app.goo.gl/b' && way({ map: two }).url === 'https://l.hudhud.sa/p/01A' && !twin(two.slice(0, 27)), 'twin');
    const l = rides([{ title: 'أ', date: '2030-01-02', time: '10:00', when: 'الساعة 10', ...g, home: [24.8, 46.62] }], false);
    must(l.length === 1 && l[0].length === 10 && l[0][2] === 'أ' && l[0][1] - l[0][0] === 120 && l[0][8] === way(g).url, 'ride');
    await open('meet/a3'); must($('#view a.way[href^="https://l.hudhud.sa/l/"]'), 'button');
    must(read('عشاء بكرة 8 المساء https://maps.app.goo.gl/abc').v.map === 'https://maps.app.goo.gl/abc', 'sentence');
  },
  'تقويم السيارة': () => {
    const [a, b, c] = agenda([{ id: 'x', title: 'أ', date: '2030-01-02', time: '10:00', place: 'ب' }, { id: 'y', title: 'ج', date: '2030-01-02', until: '2030-01-04' }, { id: 'z', title: 'د', date: '2030-01-02', time: '23:00', end: '01:00' }], false);
    must(a[2] - a[1] === 60 && a[4] === 'ب' && b[1] === '20300102' && b[2] === '20300105' && c[2] - c[1] === 120, 'agenda');
    must(agenda([{ id: 'x', title: 'أ', date: '2030-01-02' }], true)[0][3] === 'موعد', 'hide');
  },
  'النسخة الاحتياطية': () => { const x = unpack(pack({ notes: [{ id: 'a', body: 'ب' }] }, 'x'), { notes: [] }); must(x.missing.length === 1 && x.missing[0].v.body === 'ب', 'backup'); },
  // الدخول ما ينفع نجربه بحسابك، فنتأكد إن ملفاته موجودة وتركب على بعضها
  'ملفات الدخول والحفظ': async () => {
    const text = await (await fetch('./store.js?v=57')).text(), lib = await import(text.match(/from '(\.\/firebase\.js\?v=\d+)'/)[1]);
    for (const [, name] of text.matchAll(/\bF\.(\w+)/g)) must(name in lib, name);
    const need = (await (await fetch('./app.js?v=57')).text()).match(/import \{([^}]+)\} from '\.\/store\.js/)[1].split(',').map(x => x.trim());
    for (const name of need) must(new RegExp(`export (?:const|async function|function) ${name}\\b`).test(text), name);
  }
};

const list = [];
for (const [name, f] of Object.entries(CHECKS)) {
  try { await f(); list.push([name, true]); } catch (e) { console.warn(name, e); list.push([name, false]); }
}
parent.postMessage({ yawmi: Number(new URL(import.meta.url).searchParams.get('v')), list }, location.origin);
