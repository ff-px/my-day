// المحفظة التجريبية: فلوس وهمية وأسعار إقفال حقيقية، عشان تتعلم قراراتك. العمليات في trades، والبداية والأيام في prefs/folio.
import { today, dshort, diff } from './days.js?v=57';
import { cash, pct, chart, closeDay, ltr } from './market.js?v=57';

export const RATE = .00155, VAT = .15; // أعلى عمولة للوسيط، والضريبة عليها
export const TAGS = { read: 'قريت القوائم', cheap: 'سعرها أقل من قيمتها', div: 'توزيعاتها', news: 'خبر عنها', crowd: 'الكل يشتري', feel: 'إحساس' };
const RIGHT = { yes: 'إيه', half: 'نص نص', no: 'لا، حظ' };
const r2 = n => Math.round(n * 100) / 100;
export const deal = (q, p, sell) => { const v = r2(q * p), c = r2(v * RATE), t = r2(c * VAT); return { v, c, t, all: r2(sell ? v - c - t : v + c + t) }; };
// كل العمليات بالترتيب: كم كاش عندك، وكم سهم بكم، وكل بيعة كم ربحت
export function books(start, trades) {
  const have = {}, sold = [];
  let money = start, fees = 0;
  for (const t of [...trades].sort((a, b) => String(a.created).localeCompare(String(b.created)))) {
    const d = deal(t.q, t.p, t.side === 'sell'), h = have[t.code] ??= { code: t.code, name: t.name, q: 0, cost: 0, buys: [] };
    fees += d.c + d.t;
    if (t.side === 'sell') {
      const q = Math.min(t.q, h.q), cost = h.q ? r2(h.cost * q / h.q) : 0;
      sold.push({ ...t, cost, gain: r2(d.all - cost), tag: t.tag || h.buys.at(-1)?.tag || '' });
      h.q -= q; h.cost = r2(h.cost - cost); money = r2(money + d.all);
      if (!h.q) { h.cost = 0; h.buys = []; }
    } else { h.q += t.q; h.cost = r2(h.cost + d.all); h.buys.push(t); money = r2(money - d.all); }
  }
  return { money, fees: r2(fees), have: Object.values(have).filter(h => h.q > 0), sold };
}
// متوسط ربح كل سبب، والملاحظة اللي تطلع من الدفتر
export function lessons(sold) {
  const by = {};
  for (const s of sold) if (TAGS[s.tag] && s.cost) (by[s.tag] ??= []).push(s.gain / s.cost * 100);
  const l = Object.entries(by).map(([k, v]) => ({ k, n: v.length, avg: v.reduce((a, b) => a + b, 0) / v.length, lost: v.every(x => x < 0), won: v.every(x => x > 0) })).sort((a, b) => b.avg - a.avg);
  const bad = l.findLast(x => x.lost && x.n > 1), good = l.find(x => x.won && x.n > 1);
  return { l, note: bad ? [`كل مرة كان سببك "${TAGS[bad.k]}"، خسرت.`, 'o'] : good ? [`كل مرة كان سببك "${TAGS[good.k]}"، ربحت.`, 'g'] : null };
}
export const int = s => { const n = +String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[،,\s]/g, '').replace('٫', '.'); return Number.isFinite(n) ? n : 0; };

export default function folio(k) {
  const { data, esc, icon, stick, S } = k;
  let pick = 100000, tag = '', right = '';
  const fake = '<span class="tag c-purple">فلوس وهمية</span>';
  const now = () => data.prefs.find(p => p.id === 'folio') || {};
  const trades = () => data.trades.filter(t => (t.round || 1) === (now().round || 1));
  const state = () => books(now().start || 0, trades());
  const price = (code, fall) => S.at(code)?.v || fall;
  const worth = (b, at = price) => r2(b.money + b.have.reduce((n, h) => n + h.q * (at(h.code) || h.cost / h.q), 0));
  const held = () => now().start ? state().have.map(h => h.code) : [];

  const first = () => `<section class="card done6">${stick('folio')}<h2>تعلّم السوق بدون ما تخسر ريال</h2><p>تشتري وتبيع بفلوس وهمية، وبأسعار إقفال السوق.</p></section><section class="card box4"><h3>كم تبي تبدأ فيه؟</h3><div class="three4">${[50000, 100000, 200000].map(n => `<button type="button" data-fstart="${n}" aria-pressed="${n === pick}">${cash(n, 0)}</button>`).join('')}</div><dl class="facts4"><div><dt>عمولة كل عملية</dt><dd>${ltr('0.155%')}</dd></div><div><dt>الضريبة على العمولة</dt><dd>${ltr('15%')}</dd></div></dl><small>مثل أعلى عمولة في السوق الحقيقي، عشان تتعود تحسبها.</small></section><button type="button" class="go wide" id="fgo">ابدأ بـ ${cash(pick, 0)} ريال وهمي</button><p class="calm">ما ترتبط بأي بنك ولا بمحفظتك الحقيقية.</p>${data.trades.length ? '<p><a class="lnk" href="#folio/book">دفتر قراراتي القديمة</a></p>' : ''}`;
  const row = h => { const p = price(h.code), v = (p || h.cost / h.q) * h.q, g = v - h.cost; return `<li><a href="#folio/sell~${h.code}">${S.logo(h.code, h.name)}<span><strong>${esc(h.name)}</strong><small>${cash(h.q, 0)} سهم، ${p ? 'السعر ' + cash(p) : 'بـ ' + cash(h.cost / h.q)}</small></span><span class="px"><b>${cash(v)}</b>${pct(g / h.cost * 100)}</span></a></li>`; };
  const tradeRow = t => `<li><div><span class="tag ${t.side === 'sell' ? 'c-rose' : 'c-green'}">${t.side === 'sell' ? 'بيع' : 'شراء'}</span><span><strong>${cash(t.q, 0)} سهم من ${esc(t.name)}</strong><small>${dshort(t.at)}، بـ ${cash(t.p)}${TAGS[t.tag] && t.side !== 'sell' ? '، والسبب: ' + TAGS[t.tag] : ''}</small></span></div></li>`;
  // محفظتك وتاسي بالنسبة من يوم بديت
  function lines() {
    const f = now();
    const d = Object.entries(f.days || {}).sort(([a], [c]) => a < c ? -1 : 1), t0 = f.t0 || d.find(x => x[1].t)?.[1].t, me = d.map(([s, x]) => [s, (x.v / f.start - 1) * 100]), tasi = t0 ? d.filter(x => x[1].t).map(([s, x]) => [s, (x.t / t0 - 1) * 100]) : [];
    return { me, tasi };
  }
  const graph = (me, tasi) => `<section class="card qchart"><h3>أنت والسوق من يوم بديت</h3><p class="lgd vs4"><span><i></i>محفظتك</span>${tasi.length > 2 ? '<span><i></i>تاسي</span>' : ''}</p>${chart('folio', [{ name: 'محفظتك', p: me }, ...(tasi.length > 2 ? [{ name: 'تاسي', p: tasi }] : [])], { from: 0, show: v => ltr(`${v > 0.004 ? '+' : v < -0.004 ? '−' : ''}${Math.abs(v).toFixed(1)}%`) })}</section>`;
  function home() {
    const f = now(), b = state(), all = worth(b), gain = all - f.start, inS = r2(all - b.money), l = [...trades()].sort((a, c) => String(c.created).localeCompare(String(a.created)));
    const { me, tasi } = lines();
    return `<section class="card quote"><div class="cardtop"><span class="soft">كل اللي عندك</span>${fake}</div><p><b>${cash(all)}</b> <span class="soft">ريال</span>${Math.abs(gain) >= .01 ? pct(gain / f.start * 100) : ''}</p><div class="split"><i style="width:${Math.max(0, inS / all * 100)}%"></i><i></i></div><p class="lgd"><span><i></i>أسهم ${cash(inS)}</span><span><i></i>كاش ${cash(b.money)}</span></p></section>
${b.have.length && Math.abs(gain + b.fees) < 1 ? `<p class="nb">${icon('ask')}<span><b>ليش نقصت ${cash(b.fees)}؟</b> هذي العمولة وضريبتها. يعني أي سهم لازم يرتفع شوي عشان ترجع لرأس مالك.</span></p>` : ''}
${me.length > 2 ? graph(me, tasi) : b.have.length ? `<p class="calm">بعد 3 أيام تداول يطلع لك رسم يقارن محفظتك بتاسي.</p>` : ''}
${b.have.length ? `<h3 class="group">أسهمك</h3><ul class="words">${b.have.map(row).join('')}</ul><p class="nb o">${icon('warn')}<span>الربح والخسارة هنا على الورق بس، وتثبت إذا بعت. اضغط على السهم وتبيعه.</span></p>` : `<p class="calm">ما عندك أسهم للحين. اختر شركة واكتب ليش تشتريها.</p>`}
<div class="acts two"><a class="go" href="#folio/buy">${icon('add')}شراء</a><a class="sq" href="#folio/book">دفتر قراراتي</a></div>
${l.length ? `<h3 class="group">آخر العمليات</h3><ul class="words trades">${l.slice(0, 5).map(tradeRow).join('')}</ul><p><button type="button" class="lnk" id="fundo">احذف آخر عملية</button></p>` : ''}<details class="kit"><summary>أبدأ من جديد</summary><p class="calm">يرجع رصيدك مثل أول يوم، وقراراتك القديمة تبقى في الدفتر.</p><button type="button" class="sq" id="fnew">ابدأ محفظة جديدة</button></details>`;
  }

  // العمليات كلها، وأنا والسوق: لشريط الجوال
  function deals() {
    const l = [...trades()].sort((a, c) => String(c.created).localeCompare(String(a.created)));
    return '<div class="head"><h2>العمليات</h2></div>' + (l.length ? `<ul class="words trades">${l.map(tradeRow).join('')}</ul><p class="calm">دفعت عمولة وضريبة ${cash(state().fees)} ريال من يوم بديت.</p>` : `<div class="empty">${icon('folio')}<p>أول ما تشتري أو تبيع، تطلع عملياتك هنا.</p></div>`);
  }
  function us() {
    const { me, tasi } = lines(), at = l => l.length ? l.at(-1)[1] : null, a = at(me), b = at(tasi);
    return '<div class="head"><h2>أنا والسوق</h2></div>' + (me.length > 2 ? graph(me, tasi) + (b === null ? '' : `<dl class="facts4 card"><div><dt>محفظتك</dt><dd>${pct(a)}</dd></div><div><dt>تاسي</dt><dd>${pct(b)}</dd></div><div class="tot"><dt>${Math.abs(a - b) < .05 ? 'نفس السوق' : a > b ? 'سبقت السوق بـ' : 'السوق سبقك بـ'}</dt><dd>${ltr(Math.abs(a - b).toFixed(2) + '%')}</dd></div></dl>`) : `<div class="empty">${icon('stocks')}<p>بعد 3 أيام تداول يطلع هنا رسم يقارن محفظتك بتاسي.</p></div>`);
  }

  /* ---------- شراء ---------- */
  const bill = (rows, last, cls = '') => `<dl class="facts4">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}<div class="tot"><dt>${last[0]}</dt><dd class="${cls}">${last[1]}</dd></div></dl>`;
  const num4 = (id, label, unit, v) => `<label><span>${label}</span><span class="unit"><input id="${id}" class="keep" type="text" inputmode="decimal" autocomplete="off" dir="ltr" value="${v}"><i>${unit}</i></span></label>`;
  function buyCalc(q, p) {
    const d = deal(q, p), left = state().money;
    return !q || !p ? '<p class="calm">اكتب كم سهم، ويطلع لك كم تدفع.</p>' : bill([['قيمة الأسهم', cash(d.v)], ['العمولة', cash(d.c)], ['الضريبة عليها', cash(d.t)]], ['يطلع من رصيدك', cash(d.all)]) + (d.all > left ? `<p class="err">رصيدك ${cash(left)}، وما يكفي. أكثر شي تقدر عليه ${cash(Math.floor(left / (p * (1 + RATE * (1 + VAT)))), 0)} سهم.</p>` : '');
  }
  function buy(code) {
    const up = '<a class="lnk up" href="#folio">المحفظة</a>';
    if (!code) { const l = S.list(); return up + `<div class="head"><h2>شراء</h2>${fake}</div>` + S.picker('أي شركة؟', 'buy') + (l.length ? `<h3 class="group">من أسهمي</h3><ul class="words">${l.map(s => `<li><a href="#folio/buy~${s.code}">${S.logo(s.code, s.name)}<span><strong>${esc(s.name)}</strong><small>${s.code}</small></span>${icon('go')}</a></li>`).join('')}</ul>` : ''); }
    const c = S.made(code) || S.list().find(s => s.code === code), q = S.at(code);
    if (!c) return up + `<p class="calm">${S.names() ? 'ما لقينا هذي الشركة.' : 'لحظة، نجيب بيانات الشركة…'}</p>`;
    return up + `<div class="head"><h2>شراء</h2>${fake}</div><section class="card quote"><div>${S.logo(code, c.name)}<span><h3>${esc(c.name)}</h3><small>${q ? `${closeDay(q.d)}: ${cash(q.v)} ريال` : 'ما وصل سعرها، اكتبه من تطبيق الأسهم'}</small></span><a class="edit" href="#folio/buy">غيّرها</a></div></section><div class="pair lform">${num4('fq', 'كم سهم؟', 'سهم', '')}${num4('fp', 'السعر', 'ريال', q ? q.v.toFixed(2) : '')}</div><section class="card box4" id="fcalc" aria-live="polite">${buyCalc(0, 0)}</section>
<section class="box4 why4"><h3>ليش تشتريها؟</h3><div class="chips4" role="group" aria-label="السبب">${Object.entries(TAGS).map(([id, t]) => `<button type="button" data-ftag="${id}" aria-pressed="${id === tag}">${t}</button>`).join('')}</div><label for="fwhy">اكتبها بكلامك</label><textarea id="fwhy" class="keep" rows="3" maxlength="600"></textarea><label for="fexit">ومتى تطلع منها؟ (اختياري)</label><input id="fexit" class="keep" type="text" autocomplete="off" maxlength="200"></section><p class="err" id="ferr4" role="alert" hidden></p><button type="button" class="go wide" data-fbuy="${code}">اشترِ بفلوس وهمية</button>`;
  }
  /* ---------- بيع ---------- */
  function sellCalc(h, q, p) {
    if (!q || !p) return '<p class="calm">اكتب كم سهم تبيع.</p>';
    if (q > h.q) return `<p class="err">عندك ${cash(h.q, 0)} سهم بس.</p>`;
    const d = deal(q, p, true), cost = r2(h.cost * q / h.q), g = r2(d.all - cost);
    return bill([['قيمة البيع', cash(d.v)], ['العمولة وضريبتها', ltr('−' + cash(d.c + d.t))], ['دفعت فيها يوم شريتها', ltr('−' + cash(cost))]], [g < 0 ? 'خسارتك' : 'ربحك', ltr(`${g < 0 ? '−' : '+'}${cash(Math.abs(g))}`)], g < 0 ? 'fall' : 'rise');
  }
  function sell(code) {
    const h = state().have.find(x => x.code === code), up = '<a class="lnk up" href="#folio">المحفظة</a>';
    if (!h) return up + '<p class="calm">ما عندك أسهم من هذي الشركة.</p>';
    const q = S.at(code), p = q?.v, said = h.buys.at(-1);
    return up + `<div class="head"><h2>بيع</h2>${fake}</div><section class="card quote"><div>${S.logo(code, h.name)}<span><h3>${esc(h.name)}</h3><small>عندك ${cash(h.q, 0)} سهم، بمتوسط ${cash(h.cost / h.q)}${q ? `. ${closeDay(q.d)}: ${cash(p)}` : ''}</small></span><a class="edit" href="#folio/buy~${code}">زيد منها</a></div></section><div class="pair lform">${num4('fq', 'كم سهم تبيع؟', 'سهم', h.q)}${num4('fp', 'السعر', 'ريال', p ? p.toFixed(2) : '')}</div><section class="card box4" id="fcalc" aria-live="polite">${sellCalc(h, h.q, p || 0)}</section>${said?.why || TAGS[said?.tag] ? `<section class="nb p4"><span><b>قلت يوم شريت:</b> ${esc([TAGS[said.tag], said.why].filter(Boolean).join('. '))}${said.exit ? `<br><b>ومتى تطلع:</b> ${esc(said.exit)}` : ''}</span></section>` : ''}
<section class="box4 why4"><h3>السبب طلع صح؟</h3><div class="three4">${Object.entries(RIGHT).map(([id, t]) => `<button type="button" data-fright="${id}" aria-pressed="${id === right}">${t}</button>`).join('')}</div><label for="flearn">وش تعلمت؟</label><textarea id="flearn" class="keep" rows="3" maxlength="600"></textarea></section><p class="err" id="ferr4" role="alert" hidden></p><button type="button" class="go wide" data-fsell="${code}">ثبّت البيع</button>`;
  }
  /* ---------- الدفتر ---------- */
  function book() {
    const rounds = {}, up = '<a class="lnk up" href="#folio">المحفظة</a><div class="head"><h2>دفتر قراراتي</h2></div>';
    for (const t of data.trades) (rounds[t.round || 1] ??= []).push(t);
    const sold = Object.values(rounds).flatMap(l => books(0, l).sold).sort((a, b) => String(b.created).localeCompare(String(a.created)));
    if (!sold.length) return up + `<div class="empty">${icon('notes')}<p>إذا بعت أول سهم، تلقى هنا قرارك: ليش شريت، وكم ربحت، ووش تعلمت.</p></div>`;
    const { l, note } = lessons(sold), won = sold.filter(s => s.gain > 0).length, top = Math.max(...l.map(x => Math.abs(x.avg)), 1);
    return up + `<div class="three4 sums4"><div><b>${sold.length}</b><small>قرارات</small></div><div><b class="rise">${won}</b><small>ربحت</small></div><div><b class="fall">${sold.length - won}</b><small>خسرت</small></div></div>${l.length ? `<section class="card box4"><h3>قراراتك حسب سببها</h3><small>كم ربّحك كل سبب بالمتوسط</small>${l.map(x => `<div class="why5"><p><span>${TAGS[x.k]} <small>${x.n === 1 ? 'مرة' : x.n + ' مرات'}</small></span>${pct(x.avg, 1)}</p><i class="${x.avg < 0 ? 'fall' : 'rise'}" style="width:${Math.max(2, Math.abs(x.avg) / top * 100)}%"></i></div>`).join('')}</section>` : ''}${note ? `<p class="nb ${note[1]}">${icon('ask')}<span><b>من دفترك:</b> ${note[0]}</span></p>` : ''}<ul class="words">${sold.map(s => `<li><div><span><strong>${esc(s.name)}</strong><small>${dshort(s.at)}${s.right ? `، السبب صح؟ ${RIGHT[s.right]}` : ''}</small>${s.learn ? `<span class="soft">${esc(s.learn)}</span>` : ''}</span><span class="px"><b>${ltr(`${s.gain < 0 ? '−' : '+'}${cash(Math.abs(s.gain))}`)}</b>${s.cost ? pct(s.gain / s.cost * 100) : ''}</span></div></li>`).join('')}</ul>`;
  }
  function page(id) {
    const [act, code] = String(id || '').split('~');
    if (act === 'book') return book();
    if (!now().start) return first();
    if (act === 'deals') return deals();
    if (act === 'us') return us();
    return act === 'buy' ? buy(code) : act === 'sell' ? sell(code) : home();
  }
  // اللي ينحفظ من صفحة الشراء أو البيع، أو رسالة بالناقص
  function take(side, code, v) {
    const b = state(), q = Math.floor(int(v.q)), p = r2(int(v.p)), d = deal(q, p), h = b.have.find(x => x.code === code), c = S.made(code) || S.list().find(s => s.code === code) || h;
    if (q < 1) return 'اكتب كم سهم.';
    if (!(p > 0)) return 'اكتب السعر.';
    const t = { side, code, name: c?.name || code, q, p, at: today(), round: now().round || 1, created: new Date().toISOString() };
    if (side === 'sell') return !h || q > h.q ? `عندك ${cash(h?.q || 0, 0)} سهم بس.` : { ...t, tag: h.buys.at(-1)?.tag || '', right, learn: v.learn.trim() };
    if (d.all > b.money) return 'رصيدك الوهمي ما يكفي.';
    return !tag && !v.why.trim() ? 'اختر السبب أو اكتبه. هذا أهم شي في المحفظة التجريبية.' : { ...t, tag, why: v.why.trim(), exit: v.exit.trim() };
  }
  const calc = (code, side, q, p) => side === 'sell' ? sellCalc(state().have.find(x => x.code === code) || { q: 0, cost: 0 }, Math.floor(int(q)), int(p)) : buyCalc(Math.floor(int(q)), int(p));
  // قيمة المحفظة يوم الإقفال، تنحفظ عشان الرسم
  function mark(date, tasi, at, f) { if (!f.start || date < f.since) return null; const b = books(f.start, data.trades.filter(t => (t.round || 1) === (f.round || 1) && t.at <= date)); return { t0: f.t0 || tasi || 0, days: Object.fromEntries(Object.entries({ ...f.days, [date]: { v: worth(b, c => at.get(c) || price(c)), t: tasi || 0 } }).sort(([a], [c]) => a < c ? -1 : 1).slice(-400)) }; }
  const last = () => [...trades()].sort((a, b) => String(a.created).localeCompare(String(b.created))).at(-1);
  return { page, take, calc, held, mark, last, now, start: () => pick, set: (x, v) => { if (x === 'pick') pick = v; else if (x === 'tag') tag = tag === v ? '' : v; else right = right === v ? '' : v; }, clear: () => { tag = right = ''; } };
}
