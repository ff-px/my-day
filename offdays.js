// الإجازات الرسمية: تطلع في التقويم، ولها قائمة فيها كم باقي لكل وحدة.
// البنوك: من جدول البنك المركزي (sama.gov.sa، صفحة Holiday Schedules)، والأعياد فيه محددة بالتاريخ لين 2029.
// القطاع الخاص: من اللائحة التنفيذية لنظام العمل، مادة 24. الفطر 4 أيام من اليوم اللي بعد 29 رمضان، والأضحى 4 أيام من يوم عرفة، بتقويم أم القرى.
import { D, DAYS, MON, plus, diff, today, dshort, days, away } from './days.js?v=55';

const FITR = 'إجازة عيد الفطر', ADHA = 'إجازة عيد الأضحى';
// سنة جديدة؟ ينضاف سطرها هنا من جدول البنك المركزي
const BANK = [
  [FITR, '2026-03-17', '2026-03-23'], [ADHA, '2026-05-24', '2026-05-28'],
  [FITR, '2027-03-07', '2027-03-11'], [ADHA, '2027-05-16', '2027-05-20'],
  [FITR, '2028-02-27', '2028-03-02'], [ADHA, '2028-05-03', '2028-05-09'],
  [FITR, '2029-02-12', '2029-02-18'], [ADHA, '2029-04-22', '2029-04-26']
];
// يوم ثابت وقع في الويكند: الجمعة تتقدم للخميس، والسبت يتأخر للأحد
const onWork = s => { const n = D(s).getDay(); return n === 5 ? plus(s, -1) : n === 6 ? plus(s, 1) : s; };
function labour(from, to) {
  const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric' }), out = [];
  if (f.resolvedOptions().calendar !== 'islamic-umalqura') return out; // متصفح ما يعرف التقويم: لا نعرض تواريخ غلط
  for (let s = from; s <= to; s = plus(s, 1)) {
    const p = Object.fromEntries(f.formatToParts(D(s)).map(x => [x.type, +x.value]));
    if (p.month === 9 && p.day === 29) out.push([FITR, plus(s, 1), plus(s, 4)]);
    if (p.month === 12 && p.day === 9) out.push([ADHA, s, plus(s, 3)]);
  }
  return out;
}
const made = {};
// sector: ‏bank أو work. ترجع مواعيد ثابتة مثل المناسبات، وما تنحفظ مع بياناتك
export function offdays(sector, y = +today().slice(0, 4)) {
  const key = sector + y;
  if (made[key]) return made[key];
  const l = (sector === 'work' ? labour(`${y - 1}-06-01`, `${y + 3}-12-31`) : BANK).map(([title, date, until]) => ({ title, date, until, moon: true }));
  for (let i = -1; i <= 3; i++) for (const [title, md] of [['إجازة يوم التأسيس', '-02-22'], ['إجازة اليوم الوطني', '-09-23']]) l.push({ title, date: onWork(y + i + md) });
  return made[key] = l.sort((a, b) => a.date < b.date ? -1 : 1).map(x => ({ id: 'off-' + x.date, kind: 'off', fixed: true, note: '', ...x }));
}

const inside = (a, b) => a.date <= b.until && (a.until || a.date) >= b.date;
export default function offs(k) {
  const { esc, icon } = k;
  const range = x => !x.until ? `${DAYS[D(x.date).getDay()]}، يوم واحد` : `من ${DAYS[D(x.date).getDay()]} ${x.date.slice(0, 7) === x.until.slice(0, 7) ? D(x.date).getDate() : dshort(x.date)} إلى ${DAYS[D(x.until).getDay()]} ${x.date.slice(0, 7) === x.until.slice(0, 7) ? D(x.until).getDate() : dshort(x.until)}`;
  function page(sector, ping) {
    const t = today(), all = k.list().filter(x => (x.until || x.date) >= t).slice(0, 8), train = k.training(), hit = train ? all.filter(x => inside(x, train)) : [];
    const row = x => { const n = diff(t, x.date); return `<li${n <= 0 ? ' class="on"' : ''}><b><span>${D(x.date).getDate()}</span><small>${MON[D(x.date).getMonth()]}</small></b><span><strong>${esc(x.title.replace('إجازة ', ''))}</strong><small>${range(x)}${x.date.slice(0, 4) !== t.slice(0, 4) ? '، ' + x.date.slice(0, 4) : ''}</small>${hit.includes(x) ? '<span class="tag c-purple">وقت التدريب</span>' : ''}${x.moon ? ' <span class="tag auto">تتأكد بعد الرؤية</span>' : ''}</span><em>${n <= 0 ? 'إجازة الحين' : n < 3 ? away(n) : `<b>${n}</b><small>${n <= 10 ? 'أيام' : 'يوم'}</small>`}</em></li>`; };
    return `<div class="seg" role="group" aria-label="إجازات مين">${[['bank', 'البنوك'], ['work', 'القطاع الخاص']].map(([id, name]) => `<button type="button" data-sector="${id}" aria-pressed="${id === sector}">${name}</button>`).join('')}</div>`
      + (hit.length ? `<p class="nb g">${icon('habits')}<span>${hit.length === 1 ? 'وحدة منها تجي' : hit.length === 2 ? 'ثنتين منها تجي' : `${hit.length} منها تجي`} وقت تدريبك، من ${dshort(train.date)} إلى ${dshort(train.until)}.</span></p>` : '')
      + `<ul class="offs">${all.map(row).join('')}</ul><label class="chk offping"><input type="checkbox" id="offping"${ping ? ' checked' : ''}><span>ذكرني قبلها بأسبوع</span></label>${ping && !k.told() ? '<p class="calm"><a class="lnk" href="#prefs">فعّل التذكيرات من الإعدادات</a> عشان يوصلك.</p>' : ''}<p class="calm">${sector === 'work' ? 'محسوبة من نظام العمل وتقويم أم القرى. وإذا وقعت الإجازة في الويكند تتعوض، وشركتك تحدد متى.' : 'من جدول البنك المركزي السعودي.'} والأعياد تتأكد بعد إعلان الرؤية، وجهتك ممكن تعطيك أكثر.</p>`;
  }
  // تذكير قبلها بأسبوع، الساعة 10 الصباح
  const pings = to => k.list().filter(x => plus(x.date, -7) >= today() && plus(x.date, -7) <= to).map(x => ({ remark: true, title: x.title + ' بعد أسبوع', date: plus(x.date, -7), text: `تبدأ ${DAYS[D(x.date).getDay()]} ${dshort(x.date)}. خلّص اللي وراك قبلها.` }));
  return { page, pings };
}
