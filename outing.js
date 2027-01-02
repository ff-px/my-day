// فعاليات مدينتك: من weekly/events.json، يجمعها كلاود كل خميس ومع كل وحدة رابطها. وهنا نشيك على جدولك قبل ما تضيفها.
import { today, diff, dshort, dlong, plus, span, t12, DAYS, D, away } from './days.js?v=56';

const KIND = { expo: 'معارض', show: 'حفلات وعروض', culture: 'ثقافة', sport: 'رياضة', food: 'أكل وأسواق', work: 'شغل ومال' };
const ICO = { expo: 'hall', show: 'music', culture: 'ideas', sport: 'habits', food: 'basket', work: 'projects' };
let file = null, asked = 0;
// اليوم الجاي اللي الفعالية مفتوحة فيه. days: أيام الأسبوع إذا مو كل يوم
export function nextDay(x, t = today()) {
  for (let s = x.d > t ? x.d : t, end = x.until || x.d; s <= end; s = plus(s, 1)) if (!x.days || x.days.includes(D(s).getDay())) return s;
  return null;
}
export default function outing({ data, esc, icon, draw, eventsOn, classesOn, clashes, canAdd }) {
  let kind = '';
  function load() {
    if (Date.now() - asked < 18e5) return;
    asked = Date.now();
    fetch('weekly/events.json', { cache: 'no-cache' }).then(r => r.json()).then(x => { file = x; draw(); }, () => { asked = Date.now() - 17e5; file ??= false; draw(); });
  }
  const city = () => { const c = data.prefs.find(p => p.id === 'site')?.city; return file.cities.includes(c) ? c : file.cities[0]; };
  const price = x => x.price === 0 ? '<span class="tag c-green">مجاني</span>' : x.price > 0 ? `<span class="tag c-amber">من ${x.price} ريال</span>` : '';
  const when = x => !x.until ? `${dlong(x.d)}${x.time ? '، ' + t12(x.time) : ''}` : x.d <= today() ? `لين ${dlong(x.until)}` : `${dlong(x.d)} إلى ${dshort(x.until)}`;
  const web = u => /^https:\/\//.test(u) ? esc(u) : '#outing';
  const row = x => `<li><a class="card out4" href="#outing/${esc(x.id)}"><i class="k-${x.kind}">${icon(ICO[x.kind] || 'places')}</i><span><strong>${esc(x.t)}</strong><small>${when(x)}</small><small>${esc(x.place)}</small>${price(x)}</span></a></li>`;
  function page(id) {
    load();
    if (!file) return file === null ? '<p class="calm">لحظة، نجيب الفعاليات…</p>' : '<p class="calm">ما قدرنا نوصل للفعاليات. تأكد من الاتصال وجرّب مرة ثانية.</p>';
    if (id === 'week' || id === 'mine') {
      const end = plus(today(), 7), l = file.list.filter(e => id === 'mine' ? data.events.some(v => v.note === e.url) : e.city === city() && nextDay(e) && nextDay(e) <= end).sort((a, b) => a.d < b.d ? -1 : 1);
      return `<div class="head"><h2>${id === 'mine' ? 'فعاليات ضفتها' : 'فعاليات هالأسبوع'}</h2></div>` + (l.length ? `<ul class="outs">${l.map(row).join('')}</ul>` : `<div class="empty">${icon('outing')}<p>${id === 'mine' ? 'افتح أي فعالية واضغط "لمواعيدي"، وتلقاها هنا.' : 'ما لقينا فعاليات مؤكدة هالأسبوع في ' + city() + '.'}</p></div>`);
    }
    const x = id && file.list.find(e => e.id === id);
    if (x) return one(x);
    const now = city(), all = file.list.filter(e => e.city === now && nextDay(e)).sort((a, b) => nextDay(a) < nextDay(b) ? -1 : nextDay(a) > nextDay(b) ? 1 : (a.until || a.d) < (b.until || b.d) ? -1 : 1), kinds = Object.keys(KIND).filter(k => all.some(e => e.kind === k)), l = all.filter(e => !kind || (kind === 'free' ? e.price === 0 : e.kind === kind)), end = plus(today(), 7), part = (t, x) => x.length ? `<h3 class="group">${t}</h3><ul class="outs">${x.map(row).join('')}</ul>` : '';
    return (file.cities.length > 1 ? `<div class="seg" role="group" aria-label="المدينة">${file.cities.map(c => `<button type="button" data-city="${esc(c)}" aria-pressed="${c === now}">${esc(c)}</button>`).join('')}</div>` : '') + (all.length ? `<div class="chips4 top4" role="group" aria-label="النوع">${[['', 'الكل'], ...kinds.map(k => [k, KIND[k]]), ...(all.some(e => e.price === 0) ? [['free', 'مجاني']] : [])].map(([k, t]) => `<button type="button" data-okind="${k}" aria-pressed="${k === kind}">${t}</button>`).join('')}</div>` : '')
      + (part('هالأسبوع', l.filter(e => nextDay(e) <= end)) + part('بعدها', l.filter(e => nextDay(e) > end)) || `<div class="empty">${icon('calendar')}<p>ما لقينا فعاليات مؤكدة ${kind ? 'من هذا النوع' : 'هنا'} الحين.</p></div>`) + `<p class="nb">${icon('ask')}<span>تتجدد كل خميس. آخر مرة ${dshort(file.at)}${diff(file.at, today()) > 9 ? '، فتأكد من رابط الفعالية' : ''}.</span></p>`;
  }
  function one(x) {
    const d = nextDay(x), v = d && { date: d, time: x.time || '', end: x.end || '' }, hit = v?.time ? clashes(v) : [], that = d ? [...eventsOn(d).filter(e => e.kind !== 'off' && !e.fixed), ...classesOn(D(d).getDay())] : [];
    const said = !d ? '' : hit.length ? `<p class="nb o">${icon('warn')}<span><b>يتعارض مع ${esc(hit[0].title)}</b> ${esc(span(hit[0].time || hit[0].start, hit[0].end))} في نفس الوقت.</span></p>` : `<p class="nb${that.length ? '' : ' g'}">${icon('calendar')}<span>${that.length ? `عندك ${DAYS[D(d).getDay()]} ${dshort(d)}: ${esc(that.slice(0, 3).map(e => e.title).join('، '))}${v.time ? '، ووقت الفعالية فاضي' : ''}.` : `${DAYS[D(d).getDay()]} ${dshort(d)} فاضي عندك.`}</span></p>`;
    const facts = [['متى', when(x) + (x.until && x.d > today() ? '' : x.until ? '' : '، ' + away(diff(today(), x.d)))], x.hours && ['الساعات', x.hours], ['وين', x.place], ['التذكرة', x.price === 0 ? 'مجاني' : x.price > 0 ? `من ${x.price} ريال` : 'في صفحة الفعالية'], x.age && ['العمر', x.age]].filter(Boolean);
    return `<a class="lnk up" href="#outing">كل الفعاليات</a><section class="card box4"><span class="tag c-purple">${KIND[x.kind] || 'فعالية'}</span><h2>${esc(x.t)}</h2>${x.sum ? `<p>${esc(x.sum)}</p>` : ''}<dl class="facts4">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>${d ? said : '<p class="calm">خلصت هذي الفعالية.</p>'}<div class="acts two">${d && canAdd('appt') ? `<button type="button" class="go" data-outing="${esc(x.id)}">${icon('add')}لمواعيدي</button>` : ''}<a class="sq" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.place + '، ' + x.city)}" target="_blank" rel="noopener">${icon('places')}مكانها في الخريطة</a></div><div class="acts"><a class="lnk" href="${web(x.url)}" target="_blank" rel="noopener">${x.tick ? 'صفحة التذاكر' : 'صفحة الفعالية'}</a></div><p class="calm">${x.src?.length ? 'تأكدنا منها في: ' + x.src.map(u => `<bdi dir="ltr">${esc(u)}</bdi>`).join('، ') + '. ' : ''}المواعيد تتغير أحيانًا، فشيك على الصفحة قبل ما تروح.</p>`;
  }
  return { page, kind: v => { kind = v; }, get: id => { const x = file && file.list.find(e => e.id === id), d = x && nextDay(x); return d && { title: x.t, date: d, time: x.time || '', end: x.end || '', place: x.place, note: x.url }; } };
}
