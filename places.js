// أماكني: قائمة أماكن تفتح بهدهد، ومعها تقييمك وملاحظتك وكم مرة رحت. محفوظة في places { title, group, map, spot, note, star, want }
// ومكان أي موعد يطلع هنا لحاله بدون ما ينحفظ مرتين، وكم مرة رحت له ينحسب من مواعيدك.
import { D, DAYS, diff, today, t12, dlong, away, times, repeats } from './days.js?v=56';
import { way, far } from './maps.js?v=56';
// نوعه من اسمه، وتقدر تغيره
export const guess = t => /قهوة|قهوه|كافيه|كافي|مقهى|مطعم|مطبخ|برجر|بيتزا|شاورما|مخبز|حلويات|coffee|cafe|café|restaurant|burger|pizza|bakery/i.test(t) ? 'food' : /جامع[ةه] |جامعة$|كلية|مكتبة|معهد|أكاديمية|university|college|library|academy/i.test(t) ? 'study' : /نادي|جيم|ملعب|رياضي|لياقة|gym|fitness|padel|بادل/i.test(t) ? 'sport' : /شركة|بنك|مصرف|مكتب|هيئة|وزارة|company|bank|office/i.test(t) ? 'work' : /حديقة|منتزه|مول|سينما|بوليفارد|شاطئ|متحف|park|mall|cinema|museum/i.test(t) ? 'fun' : 'other';
export const KINDS = { food: 'قهوة ومطاعم', study: 'دراسة', work: 'شغل', sport: 'رياضة', fun: 'طلعات', other: 'أماكن ثانية' };
const ART = { food: 'cup', study: 'book', sport: 'gym', work: 'projects' };
const NEAR = .15; // كيلو. أقرب من كذا يعني نفس المكان

export default function places(k) {
  const { data, esc, icon, stick, btn, join, empty, head, norm } = k;
  const same = (p, e) => p.spot && e.spot ? far(p.spot, e.spot) < NEAR : !!p.map && p.map === e.map || !!e.place && norm(e.place) === norm(p.title);
  const at = p => data.events.filter(e => e.date && same(p, e));
  // مواعيد لها مكان وما حفظته
  const found = k.memo(() => {
    const out = [];
    for (const e of data.events) if ((e.map || e.spot) && !data.places.some(p => same(p, e)) && !out.some(p => same(p, e))) out.push({ id: 'e-' + e.id, title: e.place || e.title, map: e.map || '', spot: e.spot || null, auto: true });
    return out;
  }, 'events', 'places');
  const visits = p => { const t = today(); return at(p).flatMap(e => (repeats(e) ? times(e, e.date, 400).filter(s => s < t) : !e.until && (e.date < t || e.date === t && k.over(e, t)) ? [e.date] : []).map(s => ({ s, e }))).sort((a, b) => a.s < b.s ? 1 : -1); };
  const went = n => n === 1 ? 'رحت له مرة' : n === 2 ? 'رحت له مرتين' : `رحت له ${n} ${n <= 10 ? 'مرات' : 'مرة'}`;
  const first = s => String(s || '').split('\n')[0].slice(0, 70);
  const row = p => { const n = visits(p).length; return `<li><a href="#places/${esc(encodeURIComponent(p.id))}">${stick(ART[p.group] || 'places')}<span><strong>${esc(p.title)}</strong><small>${esc(join([p.want && 'ناوي أجربه', n && went(n), p.star && `تقييمك ${p.star} من 5`, !(n && p.star) && first(p.note)]) || (p.auto ? 'من مواعيدك' : 'ما رحت له للحين'))}</small></span></a>${pin(p)}</li>`; };
  const pin = p => { const w = way(p); return w ? `<a class="pin" href="${esc(w.url)}" target="_blank" rel="noopener" aria-label="${w.hudhud ? 'افتح بهدهد' : 'افتح المكان'}: ${esc(p.title)}">${icon('pin')}</a>` : ''; };
  const form = `<form class="inline" data-form="place"><label for="newplace">رابط المكان</label><input id="newplace" type="text" autocomplete="off" enterkeyhint="go" placeholder="الصق رابط المكان من هدهد أو قوقل"><button class="go">أضف</button></form>`;
  function page(id) {
    const p = id && (data.places.find(x => x.id === id) || found().find(x => x.id === id));
    if (p) return one(p);
    if (id === 'want' || id === 'been') {
      const l = [...data.places, ...(id === 'been' ? found() : [])].filter(x => id === 'want' ? x.want : visits(x).length).sort((a, b) => id === 'want' ? k.order(a.title, b.title) : visits(b).length - visits(a).length);
      return head(id === 'want' ? 'ناوي عليها' : 'أماكن رحت لها') + (id === 'want' ? form : '') + (l.length ? `<ul class="places">${l.map(row).join('')}</ul>` : `<div class="empty">${icon('places')}<p>${id === 'want' ? 'احفظ مكان وعلّم عليه "ناوي أجربه"، وتلقاه هنا.' : 'أي موعد فيه رابط مكان، مكانه يطلع هنا بعد ما يعدي وقته.'}</p></div>`);
    }
    if (id && k.got.places && k.got.events) return head('أماكني') + '<div class="empty"><p>هذا المكان محذوف.</p><a href="#places">ارجع لأماكنك</a></div>';
    const auto = found(), groups = Object.entries(KINDS).map(([g, t]) => [t, data.places.filter(p => (KINDS[p.group] ? p.group : 'other') === g).sort((a, b) => !!a.want - !!b.want || (b.star || 0) - (a.star || 0) || k.order(a.title, b.title))]).filter(x => x[1].length);
    return head('أماكني') + form + groups.map(([t, l]) => `<h3 class="group">${t}</h3><ul class="places">${l.map(row).join('')}</ul>`).join('')
      + (auto.length ? `<h3 class="group">من مواعيدك</h3><ul class="places">${auto.slice(0, 20).map(row).join('')}</ul>` : '')
      + (groups.length || auto.length ? `<p class="nb">${icon('links')}<span>أي موعد فيه رابط مكان، مكانه يطلع هنا لحاله.</span></p>` : empty('احفظ الأماكن اللي تروح لها أو ناوي تجربها، وتفتح لك بهدهد بضغطة.', 'place'));
  }
  const STAR = 'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z';
  function one(p) {
    const w = way(p), v = visits(p), t = today(), id = esc(p.id), next = at(p).map(e => ({ e, s: k.nextOf(e) })).filter(x => x.s).sort((a, b) => k.order(a.s, b.s))[0];
    return `<a class="lnk up" href="#places">كل الأماكن</a><section class="card spot"><div>${stick(ART[p.group] || 'places')}<span><h2>${esc(p.title)}</h2><small>${join([KINDS[p.group], v.length ? went(v.length) : p.want ? 'ناوي أجربه' : ''])}</small></span>${p.auto ? '' : btn('places', p.id, 'edit', 'تعديل')}</div><div class="acts two">${w ? `<a class="go" href="${esc(w.url)}" target="_blank" rel="noopener">${icon('pin')}${w.hudhud ? 'افتح بهدهد' : 'افتح المكان'}</a>` : ''}<button type="button" class="sq" data-here4="${id}">${icon('add')}موعد هنا</button></div></section>
${p.auto ? `<section class="card"><p>هذا المكان جا من مواعيدك. احفظه عشان تقيّمه وتكتب ملاحظتك عنه.</p><button type="button" class="sq" data-keep4="${id}">احفظه في أماكني</button></section>` : `<section class="card"><div class="stars"><h3>تقييمك</h3><span role="group" aria-label="تقييمك من 5">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-star="${n}" data-of="${id}" aria-pressed="${n <= (p.star || 0)}" aria-label="${n} من 5"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}"/></svg></button>`).join('')}</span></div>${p.note ? `<p class="about">${k.rich(p.note)}</p>` : ''}</section>`}
${next ? `<p class="nb o">${icon('agenda')}<span><b>${esc(next.e.title)} هنا</b> ${next.s === t || diff(t, next.s) === 1 ? away(diff(t, next.s)) : DAYS[D(next.s).getDay()] + (diff(t, next.s) > 6 ? ' ' + dlong(next.s).split(' ').slice(1).join(' ') : '')}${next.e.time ? ' ' + t12(next.e.time) : ''}</span></p>` : ''}
${v.length ? `<section class="card"><h3>آخر مرات رحت له</h3><ul class="went">${v.slice(0, 5).map(x => `<li><strong>${dlong(x.s)}</strong><small>${esc(join([x.e.title !== p.title && x.e.title, x.e.with && 'مع ' + x.e.with]))}</small></li>`).join('')}</ul></section>` : ''}`;
  }
  return { page, row, find: id => data.places.find(x => x.id === id) || found().find(x => x.id === id) };
}
