// أخبار اليوم: ملخص الصباح وملخص المساء، وكل واحد 3 أقسام. يجمعها كلاود من مصادرها في مهمة مجدولة (القواعد في news/README.md).
// كل ملخص ملف لحاله في news/، و list.json فيه الموجود منها. ما فيها شي من بيانات الحساب، فما تنحفظ معها ولا تدخل النسخة الاحتياطية.
import { dlong, dshort, MON, plus, diff, t12 } from './days.js?v=57';

// [القسم، اسمه، اسمه القصير، كم خبر نبي، وش يغطي]
export const PARTS = [
  ['saudi', 'السوق السعودي', 'السوق', 10],
  ['world', 'من العالم وتأثر على سوقنا', 'العالم', 5],
  ['invest', 'الاستثمار في السعودية', 'الاستثمار', 5]
];
const TONE = { up: ['إيجابي', 'c-green'], down: ['سلبي', 'c-rose'], mix: ['متباين', 'c-amber'], flat: ['محدود', 'c-gray'] };
const DATE = /^\d{4}-\d\d-\d\d$/, WEB = /^https:\/\/[^\s"'<>]+$/;
const str = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const KEY = /^(\d{4}-\d\d-\d\d)(-pm)?$/; // اسم الملف: يوم الصباح، ومعه ‎-pm للمساء
const SEEN = 'my-day-news'; // آخر ملخص فتحته
const HALF = { am: 'الصباح', pm: 'المساء' };
export const riyadh = (now = Date.now()) => new Date(now + 3 * 36e5).toISOString().slice(0, 10); // الأخبار تمشي بيوم الرياض وين ما كنت
const closed = date => new Date(date).getUTCDay() > 4; // الجمعة والسبت السوق مسكر، فما فيه ملخص مساء
const late = (now = Date.now()) => new Date(now + 3 * 36e5).getUTCHours() >= 17; // أخبار المساء من 10 الصباح إلى 4:59 العصر، وتتجمع بعدها

// الخبر الناقص ما ينعرض: لازم عنوان وملخص ومصدر ورابط وأثر
const story = x => {
  const o = { title: str(x?.title, 200), sum: str(x?.sum, 500), src: str(x?.src, 60), url: WEB.test(x?.url) ? x.url : '', hit: str(x?.hit, 300), tone: Object.hasOwn(TONE, x?.tone) ? x.tone : '', day: DATE.test(x?.day) ? x.day : '', time: /^([01]\d|2[0-3]):[0-5]\d$/.test(x?.time) ? x.time : '' };
  return o.title && o.sum && o.src && o.url && o.hit ? o : null;
};
export function clean(raw) {
  if (!DATE.test(raw?.date)) return null;
  const day = { date: raw.date, pm: raw.part === 'pm', at: Date.parse(raw.at) || 0 };
  let n = 0;
  for (const [k, , , max] of PARTS) n += (day[k] = (Array.isArray(raw[k]) ? raw[k] : []).map(story).filter(Boolean).slice(0, max)).length;
  return n ? day : null;
}

// list: الأيام من الأحدث، وكل يوم { d, am, pm } واللي ما جهز منها فاضي. و state: wait أو ok أو off (ما قدرنا نوصل لها)
let list = [], state = 'wait', asked = 0;
const kept = new Map(), lost = new Set();
const pull = async name => { const r = await fetch('news/' + name + '.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(name); return r.json(); };
const inList = key => { const [, d, pm] = KEY.exec(key); return !!list.find(o => o.d === d)?.[pm ? 'pm' : 'am']; };
async function fetchOne(key) {
  try { const x = clean(await pull(key)); if (!x || x.date + (x.pm ? '-pm' : '') !== key) throw new Error(key); kept.set(key, x); lost.delete(key); } catch { lost.add(key); }
}
const keys = o => o ? [o.am && o.d, o.pm && o.d + '-pm'].filter(Boolean) : [];
// تنقرأ مع فتح الموقع، وإذا رجعت له وفيه ملخص جا وقته وما وصل
export async function load(done, again) {
  lost.clear();
  const now = riyadh(), due = [now, ...(late() && !closed(now) ? [now + '-pm'] : [])];
  if (again && (Date.now() - asked < 6e4 || due.every(k => kept.has(k)))) return;
  asked = Date.now();
  try {
    const x = await pull('list'), days = new Map();
    for (const [half, l] of [['am', x.days], ['pm', x.pm]]) for (const o of Array.isArray(l) ? l : []) if (DATE.test(o?.d)) days.set(o.d, { d: o.d, ...days.get(o.d), [half]: { n: Number(o.n) || 0, top: str(o.top, 200) } });
    list = [...days.values()].sort((a, b) => a.d < b.d ? 1 : -1);
    state = 'ok';
    await Promise.all(keys(list[0]).map(fetchOne));
  } catch { if (!list.length) state = 'off'; }
  done();
}

export default function news(k) {
  const { esc, icon, isOn } = k;
  const keysOf = o => keys(o).filter(x => isOn('pm') || !x.endsWith('-pm')); // أخبار المساء تنخفي من مزاياي
  const many = n => n === 1 ? 'خبر واحد' : n === 2 ? 'خبرين' : n <= 10 ? `${n} أخبار` : `${n} خبر`;
  const total = x => PARTS.reduce((n, [p]) => n + x[p].length, 0);
  const clock = at => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(at).replace(/\s?AM/, ' ص').replace(/\s?PM/, ' م');
  const card = (x, day) => {
    const at = [x.day && x.day !== day.date && dshort(x.day), day.pm && x.time && t12(x.time)].filter(Boolean).join('، ');
    const tone = TONE[x.tone];
    return `<li class="story"><h4>${esc(x.title)}</h4><p>${esc(x.sum)}</p><p class="hit"><b>الأثر المتوقع</b>${tone ? ` <span class="tag ${tone[1]}">${tone[0]}</span>` : ''} ${esc(x.hit)}</p><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(x.src)}${at ? `<small>${at}</small>` : ''}</span><b>الخبر الأصلي</b></a></li>`;
  };
  const part = (x, [key, name, , max]) => {
    const l = x[key], few = l.length < max;
    return `<section id="n-${key}"><h3 class="group">${name}</h3>${few ? `<p class="calm">${l.length ? `لقينا ${many(l.length)} بس في هذا القسم.` : 'ما لقينا أخبار جديدة في هذا القسم.'}</p>` : ''}${l.length ? `<ol class="stories">${l.map(o => card(o, x)).join('')}</ol>` : ''}</section>`;
  };
  const sheet = x => `<p class="calm">${many(total(x))}${x.pm ? '، من 10:00 الصباح إلى 4:59 العصر' : ''}${x.at ? `، تجمعت الساعة ${clock(x.at)}` : ''}. <b>للمعلومة فقط، وليست نصيحة استثمارية.</b> الملخص والأثر المتوقع يكتبهم كلاود من نص الخبر، فارجع للخبر الأصلي قبل أي قرار.</p>
<div class="seg jump" role="group" aria-label="أقسام الأخبار">${PARTS.map(([key, name, short]) => `<button type="button" data-to="n-${key}" aria-label="${name}، ${x[key].length}">${short} <b>${x[key].length}</b></button>`).join('')}</div>${PARTS.map(p => part(x, p)).join('')}`;
  const ask = key => { if (!kept.has(key) && !lost.has(key) && inList(key)) fetchOne(key).then(k.draw); };
  const newest = () => keysOf(list[0]).at(-1) || '';
  const pick = id => KEY.test(id) ? isOn('pm') ? id : id.slice(0, 10) : newest() || riyadh();
  // نقطة الجديد: تطلع لين تفتح آخر ملخص. تنحفظ على الجهاز نفسه، ونسخة التجربة ما تحفظها عشان فحص التحديث ما يطفيها عليك
  let seen = '';
  if (!k.demo) try { seen = localStorage.getItem(SEEN) || ''; } catch {}
  const fresh = () => newest() > seen;
  function see(id) {
    if (!fresh() || pick(id) !== newest() || !kept.has(newest())) return;
    seen = newest();
    if (!k.demo) try { localStorage.setItem(SEEN, seen); } catch {}
  }
  const none = (date, pm, now) => {
    if (state === 'wait' || inList(date + (pm ? '-pm' : '')) && !lost.has(date + (pm ? '-pm' : ''))) return 'لحظة، نجيب الأخبار…';
    if (state === 'off' || inList(date + (pm ? '-pm' : ''))) return 'ما قدرنا نجيب الأخبار. تأكد من الاتصال وارجع للصفحة.';
    if (pm && closed(date)) return 'السوق مسكر الجمعة والسبت، فما فيه ملخص مساء.';
    if (date !== now) return `ما فيه ملخص ${pm ? 'مساء' : 'صباح'} محفوظ لهذا اليوم.`;
    return pm ? 'ملخص المساء يجهز بعد الساعة 5 العصر بتوقيت السعودية في أيام التداول، وفيه أخبار السوق من 10:00 الصباح إلى 4:59 العصر.' : 'ملخص الصباح يجهز بين 7 و10 بتوقيت السعودية.';
  };

  // id: ملخص بعينه (يوم، أو يوم ومعه ‎-pm)، أو فاضي لآخر واحد جهز
  function page(id) {
    const now = riyadh(), key = pick(id), [, date, pm] = KEY.exec(key), last = list[0]?.d || now, old = date !== now && date !== last, x = kept.get(key), day = list.find(o => o.d === date);
    ask(key);
    const side = (half, to) => `<a href="#news/${to}"${to === key ? ' aria-current="true"' : ''}><b>${HALF[half]}</b><small>${day?.[half] ? many(day[half].n) : half === 'pm' && closed(date) ? 'السوق مسكر' : date === now ? 'ما جهز للحين' : 'ما فيه ملخص'}</small></a>`;
    const h = `<div class="head"><h2>${old ? 'أخبار ' + dlong(date) : 'أخبار اليوم'}</h2>${old ? '<a class="sq" href="#news">آخر ملخص</a>' : ''}</div>`
      + (date !== now && !old ? `<p class="calm"><b>أخبار اليوم ما جهزت للحين.</b> ملخص الصباح يجهز بين 7 و10 بتوقيت السعودية، وهذي أخبار ${diff(date, now) === 1 ? 'أمس' : dlong(date)}.</p>` : '')
      + (isOn('pm') ? `<nav class="seg halves inbar" aria-label="الصباح أو المساء">${side('am', date)}${side('pm', date + '-pm')}</nav>` : '');
    if (x) return h + sheet(x);
    const before = pm && date === now && list.find(o => o.pm && o.d < date); // ما جهز؟ هذا آخر مساء موجود
    return h + `<div class="empty">${icon('news')}<p>${none(date, !!pm, now)}</p>${before ? `<a class="sq" href="#news/${before.d}-pm">مساء ${dlong(before.d)}</a>` : ''}</div>`;
  }
  // الأرشيف: شهر ورا شهر، وكل يوم معه أهم عنوان فيه. الضغطة تفتح اليوم، وفوقه الصباح والمساء
  function archive(id) {
    const [, shown] = KEY.exec(pick(id)), l = list.filter(o => o.d !== shown && keysOf(o).length), months = {};
    for (const o of l) (months[o.d.slice(0, 7)] ??= []).push(o);
    const count = o => o.am && o.pm && isOn('pm') ? `الصباح ${o.am.n}، والمساء ${o.pm.n}` : (o.am ? 'الصباح ' : 'المساء ') + (o.am || o.pm).n;
    return l.length ? `<div class="head sec"><h2>الأرشيف</h2></div>` + Object.entries(months).map(([m, days], i) => `<details class="old"${i ? '' : ' open'}><summary>${MON[+m.slice(5) - 1]} ${m.slice(0, 4)} (${days.length})</summary><ul class="list">${days.map(o => `<li><a class="row" href="#news/${keysOf(o)[0]}"><small>${dshort(o.d)}</small><span><strong>${esc((o.am || o.pm).top || 'ملخص اليوم')}</strong><small>${count(o)}</small></span></a></li>`).join('')}</ul></details>`).join('') : '';
  }
  // في صفحة اليوم: أول 3 عناوين من آخر ملخص جهز اليوم. يرجع [عنوان الصندوق، محتواه]
  function brief() {
    if (!isOn('news')) return null;
    const now = riyadh(), x = isOn('pm') && kept.get(now + '-pm') || kept.get(now);
    return x ? [x.pm ? 'أخبار المساء' : 'أخبار اليوم', `<ul class="list heads">${(x.saudi.length ? x.saudi : [...x.world, ...x.invest]).slice(0, 3).map(o => `<li><a href="#news">${esc(o.title)}</a></li>`).join('')}</ul><a class="sq" href="#news">${x.pm ? 'كل أخبار المساء' : 'كل أخبار اليوم'} (${total(x)})</a>`] : null;
  }
  // أخبار آخر ملخص وصل، لمصطلح اليوم
  const stories = () => { const x = kept.get(newest()) || [...kept.values()].sort((a, b) => a.date < b.date ? 1 : -1)[0]; return x ? PARTS.flatMap(([p]) => x[p]) : []; };
  // الصباح والمساء لليوم المفتوح، لشريط الجوال
  const sides = id => { const now = pick(id), d = now.slice(0, 10); return { am: d, pm: d + '-pm', now }; };
  return { page, sides, archive, brief, fresh, see, stories, ready: () => state !== 'wait' };
}
// تذكير الصباح كل يوم وتذكير المساء في أيام التداول. أسبوعين قدام تكفي، لأن القائمة تتجدد كل ما ينفتح الموقع
export const pings = () => Array.from({ length: 14 }, (_, i) => plus(riyadh(), i)).flatMap(date => [{ news: 'am', date }, ...(closed(date) ? [] : [{ news: 'pm', date }])]);
