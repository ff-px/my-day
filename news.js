// أخبار اليوم: 3 أقسام تتجمع كل صباح من مصادرها، ويلخصها كلاود في مهمة مجدولة (القواعد في news/README.md).
// كل يوم ملف لحاله في news/، و list.json فيه الأيام الموجودة. ما فيها شي من بيانات الحساب، فما تنحفظ معها ولا تدخل النسخة الاحتياطية.
import { dlong, dshort, MON, plus, diff } from './days.js?v=44';

// [القسم، اسمه، اسمه القصير، كم خبر نبي، وش يغطي]
export const PARTS = [
  ['saudi', 'السوق السعودي', 'السوق', 10],
  ['world', 'من العالم وتأثر على سوقنا', 'العالم', 5],
  ['invest', 'الاستثمار في السعودية', 'الاستثمار', 5]
];
const TONE = { up: ['إيجابي', 'c-green'], down: ['سلبي', 'c-rose'], mix: ['متباين', 'c-amber'], flat: ['محدود', 'c-gray'] };
const DATE = /^\d{4}-\d\d-\d\d$/, WEB = /^https:\/\/[^\s"'<>]+$/;
const str = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
export const PING = 'أخبار اليوم'; // عنوان الإشعار. sw.js يعرفه ويتأكد إن الملخص جهز قبل ما يعرضه
export const riyadh = (now = Date.now()) => new Date(now + 3 * 36e5).toISOString().slice(0, 10); // الأخبار تمشي بيوم الرياض وين ما كنت

// الخبر الناقص ما ينعرض: لازم عنوان وملخص ومصدر ورابط وأثر
const story = x => {
  const o = { title: str(x?.title, 200), sum: str(x?.sum, 500), src: str(x?.src, 60), url: WEB.test(x?.url) ? x.url : '', hit: str(x?.hit, 300), tone: Object.hasOwn(TONE, x?.tone) ? x.tone : '', day: DATE.test(x?.day) ? x.day : '' };
  return o.title && o.sum && o.src && o.url && o.hit ? o : null;
};
export function clean(raw) {
  if (!DATE.test(raw?.date)) return null;
  const day = { date: raw.date, at: Date.parse(raw.at) || 0 };
  let n = 0;
  for (const [k, , , max] of PARTS) n += (day[k] = (Array.isArray(raw[k]) ? raw[k] : []).map(story).filter(Boolean).slice(0, max)).length;
  return n ? day : null;
}

let list = [], state = 'wait', asked = 0; // list: الأيام من الأحدث، و state: wait أو ok أو off (ما قدرنا نوصل لها)
const kept = new Map(), lost = new Set();
const pull = async name => { const r = await fetch('news/' + name + '.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(name); return r.json(); };
async function fetchDay(date) {
  try { const x = clean(await pull(date)); if (!x) throw new Error(date); kept.set(date, x); lost.delete(date); } catch { lost.add(date); }
}
// تنقرأ مع فتح الموقع، وإذا رجعت له وملخص اليوم ما وصل
export async function load(done, again) {
  lost.clear();
  if (again && (Date.now() - asked < 6e4 || list[0]?.d === riyadh() && kept.has(list[0].d))) return;
  asked = Date.now();
  try {
    const x = await pull('list');
    list = (Array.isArray(x.days) ? x.days : []).filter(o => DATE.test(o?.d)).map(o => ({ d: o.d, n: Number(o.n) || 0, top: str(o.top, 200) })).sort((a, b) => a.d < b.d ? 1 : -1);
    state = 'ok';
    if (list[0]) await fetchDay(list[0].d);
  } catch { if (!list.length) state = 'off'; }
  done();
}

export default function news(k) {
  const { esc, icon } = k;
  const many = n => n === 1 ? 'خبر واحد' : n === 2 ? 'خبرين' : n <= 10 ? `${n} أخبار` : `${n} خبر`;
  const total = x => PARTS.reduce((n, [p]) => n + x[p].length, 0);
  const clock = at => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(at).replace(/\s?AM/, ' ص').replace(/\s?PM/, ' م');
  const card = (x, date) => {
    const tone = TONE[x.tone];
    return `<li class="story"><h4>${esc(x.title)}</h4><p>${esc(x.sum)}</p><p class="hit"><b>الأثر المتوقع</b>${tone ? ` <span class="tag ${tone[1]}">${tone[0]}</span>` : ''} ${esc(x.hit)}</p><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(x.src)}${x.day && x.day !== date ? `<small>${dshort(x.day)}</small>` : ''}</span><b>الخبر الأصلي</b></a></li>`;
  };
  const part = (x, [key, name, , max]) => {
    const l = x[key], few = l.length < max;
    return `<section id="n-${key}"><h3 class="group">${name}</h3>${few ? `<p class="calm">${l.length ? `لقينا ${many(l.length)} بس في هذا القسم.` : 'ما لقينا أخبار جديدة في هذا القسم.'}</p>` : ''}${l.length ? `<ol class="stories">${l.map(o => card(o, x.date)).join('')}</ol>` : ''}</section>`;
  };
  const sheet = x => `<p class="calm">${many(total(x))}${x.at ? `، تجمعت الساعة ${clock(x.at)}` : ''}. <b>للمعلومة فقط، وليست نصيحة استثمارية.</b> الملخص والأثر المتوقع يكتبهم كلاود من نص الخبر، فارجع للخبر الأصلي قبل أي قرار.</p>
<div class="seg jump" role="group" aria-label="أقسام الأخبار">${PARTS.map(([key, name, short]) => `<button type="button" data-to="n-${key}" aria-label="${name}، ${x[key].length}">${short} <b>${x[key].length}</b></button>`).join('')}</div>${PARTS.map(p => part(x, p)).join('')}`;
  const ask = date => { if (!kept.has(date) && !lost.has(date) && list.some(o => o.d === date)) fetchDay(date).then(k.draw); };

  // id: يوم من الأرشيف، أو فاضي لآخر ملخص
  function page(id) {
    const now = riyadh(), last = list[0]?.d, date = DATE.test(id) ? id : last, old = date && date !== last, x = kept.get(date);
    if (date) ask(date);
    const h = `<div class="head"><h2>${old ? 'أخبار ' + dlong(date) : 'أخبار اليوم'}</h2>${old ? '<a class="sq" href="#news">آخر ملخص</a>' : ''}</div>`;
    if (x) return h + (!old && date !== now ? `<p class="calm"><b>ملخص اليوم ما جهز للحين.</b> يجهز كل يوم بين 7 و10 الصباح بتوقيت السعودية، وهذا ملخص ${diff(date, now) === 1 ? 'أمس' : dlong(date)}.</p>` : '') + sheet(x);
    const none = state === 'wait' || date && !lost.has(date) && list.some(o => o.d === date) ? 'لحظة، نجيب الأخبار…' : old ? 'ما فيه ملخص محفوظ لهذا اليوم.' : state === 'off' || last ? 'ما قدرنا نجيب الأخبار. تأكد من الاتصال وارجع للصفحة.' : 'أول ملخص يجهز بين 7 و10 الصباح بتوقيت السعودية.';
    return h + `<div class="empty">${icon('news')}<p>${none}</p></div>`;
  }
  // الأرشيف: شهر ورا شهر، وكل يوم معه أهم عنوان فيه
  function archive(id) {
    const l = list.filter(o => o.d !== (DATE.test(id) ? id : list[0]?.d)), months = {};
    for (const o of l) (months[o.d.slice(0, 7)] ??= []).push(o);
    return l.length ? `<div class="head sec"><h2>الأرشيف</h2></div>` + Object.entries(months).map(([m, days], i) => `<details class="old"${i ? '' : ' open'}><summary>${MON[+m.slice(5) - 1]} ${m.slice(0, 4)} (${days.length})</summary><ul class="list">${days.map(o => `<li><a class="row" href="#news/${o.d}"><small>${dshort(o.d)}</small><span><strong>${esc(o.top || 'ملخص اليوم')}</strong><small>${many(o.n)}</small></span></a></li>`).join('')}</ul></details>`).join('') : '';
  }
  // في صفحة اليوم: أول 3 عناوين، وما تطلع إلا إذا جهز ملخص اليوم
  function brief() {
    const x = kept.get(riyadh());
    return x ? `<ul class="list heads">${PARTS.flatMap(([p]) => x[p].slice(0, p === 'saudi' ? 3 : 0)).concat(x.saudi.length ? [] : [...x.world, ...x.invest].slice(0, 3)).map(o => `<li><a href="#news">${esc(o.title)}</a></li>`).join('')}</ul><a class="sq" href="#news">كل أخبار اليوم (${total(x)})</a>` : '';
  }
  return { page, archive, brief };
}
// تذكير الساعة 8 بتوقيت السعودية لأيام قدام. أسبوعين تكفي، لأن القائمة تتجدد كل ما ينفتح الموقع
export const pings = () => Array.from({ length: 14 }, (_, i) => ({ news: true, date: plus(riyadh(), i) }));
