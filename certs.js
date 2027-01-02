// شهاداتي: الشهادة وصورتها ومتى تنتهي، وقائمة جاهزة للسيرة. محفوظة في certs { title, org, date, until, no, url, pics, remind }
import { D, MON, plus, diff, today, dlong, dshort, days } from './days.js?v=55';
const WARN = 60; // كم يوم قبل النهاية نعلّم عليها
const AHEAD = 30; // والتذكير قبلها بكم
const monthOf = s => `${MON[D(s).getMonth()]} ${s.slice(0, 4)}`;

export default function certs(k) {
  const { data, esc, icon, stick, btn, join, empty, head, pic, web } = k;
  const left = c => c.until ? diff(today(), c.until) : null;
  const tag = c => { const n = left(c); return n === null ? '<span class="tag c-green">ما تنتهي</span>' : n < 0 ? '<span class="tag late">انتهت</span>' : n <= WARN ? `<span class="tag late">${n ? 'باقي ' + days(n) : 'تنتهي اليوم'}</span>` : `<span class="tag">لين ${monthOf(c.until)}</span>`; };
  const list = () => [...k.live('certs')].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const row = c => `<li><a href="#certs/${esc(encodeURIComponent(c.id))}"><span class="thumb">${pic(c) || stick('certs')}</span><span><strong>${esc(c.title)}</strong><small>${esc(join([c.org, c.date && monthOf(c.date)]))}</small>${tag(c)}</span>${icon('go')}</a></li>`;
  const count = n => n === 1 ? 'شهادة وحدة' : n === 2 ? 'شهادتين' : n + (n <= 10 ? ' شهادات' : ' شهادة');
  function page(id) {
    const c = id && data.certs.find(x => x.id === id);
    if (c) return one(c);
    if (id && k.got.certs) return head('شهاداتي') + '<div class="empty"><p>هذي الشهادة محذوفة.</p><a href="#certs">ارجع لشهاداتك</a></div>';
    const l = list(), soon = l.filter(x => left(x) >= 0 && left(x) !== null && left(x) <= WARN).sort((a, b) => left(a) - left(b))[0];
    if (!l.length) return head('شهاداتي') + empty('شهاداتك وصورها في مكان وحد، ونذكرك قبل ما تنتهي.', 'cert');
    return `<div class="head"><h2>${count(l.length)}</h2><button type="button" class="go" data-new="cert">أضف شهادة</button></div>`
      + (soon ? `<p class="nb o">${icon('warn')}<span><b>${esc(soon.title)} ${left(soon) ? 'تنتهي بعد ' + days(left(soon)) : 'تنتهي اليوم'}.</b> جدّدها قبل ${dshort(soon.until)}.</span></p>` : '')
      + `<ul class="certs">${l.map(row).join('')}</ul><section class="card cv">${stick('logs')}<span><strong>قائمة جاهزة للسيرة</strong><small>مرتبة من الأحدث، تنسخها وتلصقها</small></span><button type="button" class="sq" id="copycerts">انسخ</button></section>`;
  }
  function one(c) {
    const id = esc(c.id), bell = c.until && left(c) >= 0, rows = [c.date && ['تاريخها', dlong(c.date)], ['تنتهي', c.until ? dlong(c.until) : 'ما تنتهي'], c.no && ['رقمها', `<bdi>${esc(c.no)}</bdi>`]].filter(Boolean), url = web(c.url) ? c.url : '';
    return `<a class="lnk up" href="#certs">شهاداتي</a>${c.pics?.length ? k.shot(c) : ''}<div class="head"><h2>${esc(c.title)}</h2>${btn('certs', c.id, 'sq', 'تعديل')}</div><p class="hint">${esc(c.org || '')} ${tag(c)}</p>
<section class="card kv"><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${bell ? `<label class="chk"><input type="checkbox" data-certbell="${id}"${c.remind ? ' checked' : ''}><span>نبهني قبلها بـ ${AHEAD} يوم</span></label>${c.remind && !k.told() ? '<p class="calm"><a class="lnk" href="#prefs">فعّل التذكيرات من الإعدادات</a> عشان يوصلك.</p>' : ''}` : ''}</section>
${c.pics?.length || url ? `<div class="acts two">${c.pics?.length ? `<button type="button" class="go" data-sendcert="${id}">${navigator.canShare ? 'شارك صورتها' : 'نزّل صورتها'}</button>` : ''}${url ? `<a class="sq" href="${esc(url)}" target="_blank" rel="noopener">رابط التحقق</a>` : ''}</div>` : ''}`;
  }
  const text = () => list().map(c => '- ' + join([c.title, c.org, c.date && monthOf(c.date)])).join('\n');
  const pings = to => k.live('certs').filter(c => c.remind && c.until).map(c => ({ remark: true, title: `شهادتك تنتهي بعد ${days(AHEAD)}`, date: plus(c.until, -AHEAD), text: `${c.title}، آخر يوم لها ${dshort(c.until)}.` })).filter(x => x.date >= today() && x.date <= to);
  return { page, row, text, pings };
}
