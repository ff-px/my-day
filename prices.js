// الذهب وبرنت فوق الأخبار، وصفحة لكل واحد (#news/gold و #news/brent). الأرقام من market/prices.json وتتحدث مع كل ملخص ينتشر.
import { plus, today, dshort, diff, t12 } from './days.js?v=55';
import { feed, chart, spark, pct, cash } from './market.js?v=55';

const WHAT = {
  gold: { name: 'الذهب', unit: 'دولار للأونصة', why: ['الذهب ملاذ، يعني الناس تروح له وقت الخوف. إذا ارتفع بقوة مع نزول الأسهم، فغالبًا المستثمرين قلقانين.', 'يتأثر بالفايدة الأمريكية: كل ما ارتفعت، صار أقل جاذبية لأنه ما يعطي عائد.', 'في سوقنا يمس شركات التعدين مثل معادن، ومحلات الذهب.'], find: /ذهب/ },
  brent: { name: 'نفط برنت', unit: 'دولار للبرميل', why: ['النفط أكبر دخل للدولة. ارتفاعه يزيد قدرتها على الصرف والمشاريع، وهذا يوصل للبنوك والمقاولات.', 'أرامكو أكبر شركة في المؤشر، وربحها مربوط بسعره.', 'البتروكيماويات تتأثر من الجهتين: سعر منتجاتها يرتفع معه، وتكلفتها بعد.'], find: /نفط|برنت|أوبك/ }
};
export const isPrice = id => Object.hasOwn(WHAT, id);
const SPANS = [[31, 'شهر'], [92, '3 أشهر'], [366, 'سنة']];

export default function prices({ esc, icon, draw, stories }) {
  let span = 31;
  const data = () => feed('prices', draw);
  const stamp = x => { const [d, t] = String(x.at || '').split('T'); return d ? `آخر تحديث ${d === today() ? 'اليوم' : dshort(d)} ${t12(t.slice(0, 5))}` : ''; };
  // فوق ملخص الأخبار
  function strip() {
    const x = data();
    if (!x?.gold?.length) return '';
    return `<div class="golds">${Object.entries(WHAT).map(([k, w]) => { const p = x[k]; return `<a class="card" href="#news/${k}"><span><strong>${w.name}</strong>${Number.isFinite(x.chg?.[k]) ? pct(x.chg[k]) : ''}</span><b>${cash(p.at(-1)[1])}</b><small>${w.unit}</small>${spark(p.slice(-22))}</a>`; }).join('')}</div>`;
  }
  function page(id) {
    const x = data(), w = WHAT[id], up = '<a class="lnk up" href="#news">الأخبار</a>';
    if (!x?.[id]?.length) return up + `<p class="calm">${x === null ? 'ما قدرنا نوصل للأسعار. تأكد من الاتصال وجرّب مرة ثانية.' : 'لحظة، نجيب الأسعار…'}</p>`;
    const all = x[id], from = plus(all.at(-1)[0], -span), p = all.filter(q => q[0] >= from), first = p[0][1], last = p.at(-1)[1], news = stories().filter(s => w.find.test(s.title)).slice(0, 4);
    return up + `<section class="card quote"><h2>${w.name}</h2><p><b>${cash(last)}</b> <span class="soft">${w.unit}</span>${Number.isFinite(x.chg?.[id]) ? pct(x.chg[id]) : ''}</p><small>${stamp(x)}</small></section>
<div class="seg" role="group" aria-label="المدة">${SPANS.map(([n, t]) => `<button type="button" data-span="${n}" aria-pressed="${n === span}">${t}</button>`).join('')}</div>
<section class="card qchart">${p.length > 1 ? chart('price', [{ name: w.name, p }], { show: v => cash(v, v < 1000 ? 1 : 0) }) : ''}<p>${first === last ? 'نفس السعر من أول المدة.' : `${last > first ? 'ارتفع' : 'نزل'} ${pct((last / first - 1) * 100, 1)} من ${dshort(p[0][0])}. أعلى سعر ${cash(Math.max(...p.map(q => q[1])), 0)}، وأقل سعر ${cash(Math.min(...p.map(q => q[1])), 0)}.`}</p></section>
<section class="card qwhy"><h3>ليش يهم سوقنا؟</h3><ul>${w.why.map(t => `<li>${t}</li>`).join('')}</ul></section>
${news.length ? `<h3 class="group">من أخبار اليوم</h3><ul class="words">${news.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener"><span><strong>${esc(s.title)}</strong><small>${esc(s.src)}</small></span>${icon('go')}</a></li>`).join('')}</ul>` : ''}
<p class="calm">المصدر: أرقام. ${diff(from, '2027-01-02') > 0 ? `واللي قبل 2027 تقريبي، ${id === 'gold' ? 'من أسعار الصرف الفورية' : 'من السعر الفوري لإدارة معلومات الطاقة الأمريكية'}. ` : ''}للمعلومة بس، وليست نصيحة استثمارية.</p>`;
  }
  return { strip, page, span: n => { span = n; } };
}
