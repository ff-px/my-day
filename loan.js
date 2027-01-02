// حاسبة التمويل: كم القسط، وكم تدفع بالمجموع، والنسبة الثابتة كم تساوي في السنة فعلًا. والعروض اللي تحفظها في loans { title, price, down, years, rate, kind }
import { num } from './ratios.js?v=56';

// flat ثابتة: الربح على المبلغ كامل كل السنوات. less متناقصة: الربح على الباقي بس.
// apr: النسبة السنوية اللي تخلي قيمة الأقساط اليوم تساوي مبلغ التمويل
export function loan(x) {
  const [price, down, years, rate] = ['price', 'down', 'years', 'rate'].map(f => num(x[f])), a = price - (down || 0), m = Math.round((years || 0) * 12), r = rate / 100;
  if (!price || a <= 0 || m < 1 || m > 600 || rate === null || rate < 0 || rate > 100 || down < 0) return null;
  const pay = x.kind === 'less' ? r ? a * (r / 12) / (1 - (1 + r / 12) ** -m) : a / m : (a + a * r * (m / 12)) / m, all = pay * m;
  let lo = 0, hi = 20;
  for (let i = 0; i < 90; i++) { const y = (lo + hi) / 2; let s = 0; for (let n = 1; n <= m; n++) s += pay / (1 + y) ** (n / 12); s > a ? lo = y : hi = y; }
  return { a, m, pay, all, gain: all - a, out: all + (down || 0), price, apr: lo * 100 };
}

export default function loans(k) {
  const { data, esc, icon, btn, join } = k, NO = { price: '', down: '', years: '', rate: '', kind: 'flat' };
  let a = { ...NO }, b = null, duo = false, pay = ''; // العرض الأول والثاني، والراتب. الراتب ما ينحفظ في أي مكان
  const n = x => Math.round(x).toLocaleString('en-US'), yrs = m => m % 12 ? `${m} شهر` : m === 12 ? 'سنة' : m === 24 ? 'سنتين' : m / 12 + (m <= 120 ? ' سنوات' : ' سنة');
  const commas = (f, v) => ['price', 'down', 'salary'].includes(f) && num(v) !== null ? num(v).toLocaleString('en-US') : v;
  const KIND = { flat: 'ثابتة', less: 'متناقصة' };
  const box = (o, who) => `<div class="pair lform" data-offer="${who}">${[['price', 'السعر', 'ريال'], ['down', 'الدفعة الأولى', 'ريال'], ['years', 'كم سنة', ''], ['rate', 'النسبة', '%']].map(([f, t, u]) => `<label><span>${t}</span><span class="unit"><input id="l${who}-${f}" data-loan="${f}" type="text" inputmode="decimal" autocomplete="off" dir="ltr" value="${esc(commas(f, o[f]))}">${u && `<i>${u}</i>`}</span></label>`).join('')}<div class="seg" role="group" aria-label="نوع النسبة">${Object.entries(KIND).map(([id, t]) => `<button type="button" data-lkind="${id}" aria-pressed="${o.kind === id}">${t}</button>`).join('')}</div></div>`;
  const keys = x => `<p class="lgd"><span><i></i>أصل المبلغ${x ? ' ' + n(x.a) : ''}</span><span><i></i>ربحهم${x ? ' ' + n(x.gain) : ''}</span></p>`;
  const share = x => num(pay) > 0 ? Math.round(x.pay / num(pay) * 100) : 0;
  const HINT = '<p class="calm">الثابتة تنحسب على المبلغ كامل كل السنوات، والمتناقصة على اللي باقي عليك بس.</p>';

  function single(x) {
    return `<section class="card lone"><span class="soft">القسط الشهري</span><p><b>${n(x.pay)}</b> <span class="soft">ريال لمدة ${x.m} شهر</span></p><div class="ltot"><strong>بتدفع لهم بالمجموع</strong><b>${n(x.all)}</b></div><div class="split"><i style="width:${x.a / x.all * 100}%"></i><i></i></div>${keys(x)}</section>`
      + (x.apr - num(a.rate) >= .05 ? `<p class="nb o">${icon('warn')}<span>${a.kind === 'less' ? `<b>مع احتساب كل شهر، تطلع ${x.apr.toFixed(1)}% في السنة.</b>` : `<b>النسبة الثابتة ${esc(a.rate)}% تعادل ${x.apr.toFixed(1)}% في السنة.</b> لأنهم يحسبونها على المبلغ كامل حتى وأنت تسدد. اسأل دايم عن "معدل النسبة السنوي".`}</span></p>` : '')
      + (share(x) ? `<section class="card"><p><b>القسط ياخذ ${share(x)}% من راتبك،</b> ويبقى لك ${n(num(pay) - x.pay)} ريال.</p></section>` : '');
  }
  function both(x, y) {
    const top = Math.max(x.all, y.all), d = x.out - y.out, name = d > 0 ? 'الثاني' : 'الأول', dp = (d > 0 ? y.pay - x.pay : x.pay - y.pay);
    const tell = Math.abs(x.price - y.price) >= 1 ? `<b>السعرين مختلفة،</b> فقارن بالنسبة السنوية: الأول ${x.apr.toFixed(1)}%، والثاني ${y.apr.toFixed(1)}%.`
      : Math.abs(d) < 1 ? '<b>العرضين نفس التكلفة بالمجموع.</b>' : `<b>العرض ${name} يوفر لك ${n(Math.abs(d))} ريال،</b> ${Math.abs(dp) < 1 ? 'وقسطهم نفسه.' : dp > 0 ? `بس قسطه أعلى بـ ${n(dp)} ريال كل شهر.` : `وقسطه أقل بـ ${n(-dp)} ريال كل شهر.`}`;
    return `<div class="pair offers">${[['العرض الأول', x, a], ['العرض الثاني', y, b]].map(([t, o, v], i) => `<section class="card${(d > 0) === !!i && Math.abs(d) >= 1 && Math.abs(x.price - y.price) < 1 ? ' best' : ''}"><strong>${t}</strong><small>${yrs(o.m)}، ${esc(v.rate)}% ${KIND[v.kind]}</small><small>القسط</small><b>${n(o.pay)}</b><small>ربحهم</small><b>${n(o.gain)}</b><small>في السنة فعلًا</small><b>${o.apr.toFixed(1)}%</b></section>`).join('')}</div>
<section class="card"><h3>كم تدفع بالمجموع</h3>${[['الأول', x], ['الثاني', y]].map(([t, o]) => `<div class="obar"><span>${t}</span><div><div class="split" style="width:${o.all / top * 100}%"><i style="width:${o.a / o.all * 100}%"></i><i></i></div></div><b>${n(o.all)}</b></div>`).join('')}${keys()}</section><p class="nb g">${icon('check')}<span>${tell}</span></p>${share(x) ? `<section class="card"><strong>يناسب راتبك؟</strong><p class="calm">القسط الأول ياخذ ${share(x)}% منه، والثاني ${share(y)}%.</p></section>` : ''}`;
  }
  function out() {
    const x = loan(a), y = duo && b && loan(b), any = ['price', 'years', 'rate'].every(f => String(a[f]).trim());
    return (!x ? any ? '<p class="calm">راجع الأرقام: السعر لازم يكون أكبر من الدفعة الأولى، والمدة والنسبة أرقام.</p>' : HINT : y ? both(x, y) : single(x) + (duo ? '<p class="calm">كمّل أرقام العرض الثاني وتطلع المقارنة.</p>' : ''))
      + (x ? `<div class="acts">${duo ? '<button type="button" class="sq" id="one4">شيل العرض الثاني</button>' : '<button type="button" class="go" id="two4">قارنه بعرض ثاني</button>'}<button type="button" class="sq" data-saveloan="a">احفظ ${duo ? 'الأول' : 'العرض'}</button>${y ? '<button type="button" class="sq" data-saveloan="b">احفظ الثاني</button>' : ''}</div><p class="calm">الحساب بدون الرسوم الإدارية والتأمين، فقارنه بعقد الممول.</p>` : '');
  }
  const row = v => { const x = loan(v); return `<li><button type="button" data-openloan="${esc(v.id)}"><span><strong>${esc(v.title)}</strong><small>${x ? join([`القسط ${n(x.pay)}`, yrs(x.m), `${esc(v.rate)}% ${KIND[v.kind] || KIND.flat}`]) : ''}</small></span></button>${btn('loans', v.id, 'edit', 'تعديل')}</li>`; };
  // كل سنة: كم تدفع، وكم يبقى من أصل المبلغ. الباقي بالنسبة الفعلية، مثل ما تنحسب لو سددت بدري
  function table(x) {
    const i = (1 + x.apr / 100) ** (1 / 12) - 1, l = []; let left = x.a;
    for (let m = 1, paid = 0, gain = 0; m <= x.m; m++) { const g = left * i; gain += g; paid += x.pay; left = Math.max(0, left + g - x.pay); if (m % 12 === 0 || m === x.m) { l.push([Math.ceil(m / 12), paid, gain, left]); paid = gain = 0; } }
    return `<section class="card years"><table><thead><tr><th>السنة</th><th>تدفع</th><th>منها ربحهم</th><th>يبقى من الأصل</th></tr></thead><tbody>${l.map(([y, p, g, r]) => `<tr><th>${y}</th><td>${n(p)}</td><td>${n(g)}</td><td>${n(r)}</td></tr>`).join('')}</tbody></table></section><p class="calm">تقريبي وللفهم: في البداية أغلب القسط ربح، ومع الوقت يصير أغلبه من الأصل. الرقم الرسمي للسداد المبكر من الممول.</p>`;
  }
  const kept = l => l.length ? `<ul class="words loans">${l.map(row).join('')}</ul>` : '';
  function page(id) {
    const l = k.live('loans'), x = loan(a);
    if (id === 'saved') return '<div class="head"><h2>عروض حفظتها</h2></div>' + (kept(l) || `<div class="empty">${icon('loan')}<p>احسب أي عرض واضغط "احفظ العرض"، وتلقاه هنا.</p></div>`);
    if (id === 'years') return '<div class="head"><h2>الأقساط سنة بسنة</h2></div>' + (x ? `<p class="hint">القسط ${n(x.pay)} ريال، لمدة ${x.m} شهر.</p>` + table(x) : `<div class="empty">${icon('loan')}<p>اكتب أرقام العرض في "الحساب"، وتطلع هنا سنة بسنة.</p></div>`);
    duo = id === 'two'; if (duo) b ??= { ...a };
    return (duo ? '<h3 class="group flat">العرض الأول</h3>' : '') + box(a, 'a') + (duo ? '<h3 class="group flat">العرض الثاني</h3>' + box(b, 'b') : '')
      + `<label class="salary"><span>راتبك الشهري (اختياري، وما ينحفظ)</span><input id="salary4" type="text" inputmode="decimal" autocomplete="off" dir="ltr" value="${esc(commas('salary', pay))}"></label><div id="loanout" aria-live="polite">${out()}</div>`
      + (l.length ? `<h3 class="group">عروض حفظتها</h3>` + kept(l) : '');
  }
  const set = (who, f, v) => { (who === 'b' ? b : a)[f] = v; };
  const load = v => { a = { ...NO, ...Object.fromEntries(Object.keys(NO).filter(f => v[f]).map(f => [f, String(v[f])])) }; b = null; };
  return { page, commas, out, row, set, load, salary: v => { pay = v; }, two: () => { b = { ...a }; duo = true; }, one: () => { b = null; duo = false; }, get: who => ({ ...(who === 'b' ? b : a) }), blank: () => !a.price && !b };
}
