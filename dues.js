// مواعيد الشركات: إعلان الأرباح (#stocks/results)، وتقويم التوزيعات (#stocks/divs). المواعيد من market/dates.json، واللي يهمك من أسهمي ومحفظتك.
import { today, diff, plus, dshort, dlong, away, MON, D, iso, DAYS } from './days.js?v=57';
import { cash, pct, ltr, nextResult, lastResult } from './market.js?v=57';
import { NOTE } from './stocks.js?v=57';

// told: التوقع اللي أعلنت شركته بعده
export default function dues({ data, live, isOn, esc, icon, S }) {
  let all = false, back = 0; // كل السوق أو اللي تتابعها، وأي شهر في تقويم التوزيعات
  const mine = () => { const m = new Map(live('stocks').map(s => [s.code, s])); return m; };
  const chips = () => `<div class="chips4 top4" role="group" aria-label="وش يطلع">${[[false, 'اللي أتابعها'], [true, 'كل السوق']].map(([v, t]) => `<button type="button" data-dueall="${v ? 1 : ''}" aria-pressed="${v === all}">${t}</button>`).join('')}</div>`;
  const none = t => `<div class="empty">${icon('stocks')}<p>${t}</p><a class="go" href="#stocks">أضف شركة</a></div>`;
  const wait = d => d === null ? '<p class="calm">ما قدرنا نوصل للمواعيد. تأكد من الاتصال وجرّب مرة ثانية.</p>' : '<p class="calm">لحظة، نجيب المواعيد…</p>';
  const stamp = d => `<p class="calm">المصدر: أرقام، آخر تحديث ${dshort(d.at.slice(0, 10))}. الموعد ممكن يتغير، فتأكد من إعلان الشركة في تداول.</p>`;
  const nameOf = c => mine().get(c)?.name || S.names()?.list?.find(x => x[0] === c)?.[1] || c;
  const by = l => l.reduce((o, x) => ((o[x.d.slice(0, 7)] ??= []).push(x), o), {});
  const month = k => MON[+k.slice(5) - 1] + (k.slice(0, 4) !== today().slice(0, 4) ? ' ' + k.slice(0, 4) : '');

  /* ---------- إعلان الأرباح ---------- */
  const net = (v, n = 1) => ltr(cash(v, n).replace('-', '−')), unit = v => `${net(v, Math.abs(v) < 100 ? 2 : 1)} مليون`; // الخسارة بالسالب
  const row = x => { const n = diff(today(), x.d); return `<li><a href="#stocks/res~${x.c}">${S.logo(x.c, nameOf(x.c))}<span><strong>${esc(nameOf(x.c))}</strong><small>${x.per ? esc(x.per) + '، ' : ''}${x.sure ? dlong(x.d) : 'آخر مهلة ' + dshort(x.d)}</small><span class="tag ${x.sure ? 'c-green' : 'auto'}">${x.sure ? 'أكدته الشركة' : 'المهلة النظامية'}</span></span><span class="left4${x.sure ? '' : ' soft'}"><b>${n || 'اليوم'}</b>${n ? `<small>${n > 10 ? 'يوم' : n === 1 ? 'يوم' : 'أيام'}</small>` : ''}</span></a></li>`; };
  const told = c => { const g = mine().get(c)?.guess, r = lastResult(c, S.dates()); return g && r && r.at > g.at ? r : null; };
  function results() {
    const d = S.dates();
    if (!d) return S.tabs('results') + wait(d);
    const codes = [...mine().keys()], now = today();
    if (all) {
      const end = d.ev.find(x => x.k === 'end' && x.d >= now), sure = d.ev.filter(x => x.k === 'res' && x.d >= now).map(x => ({ ...x, sure: true })), last = [...d.res].sort((a, b) => a[1] < b[1] ? 1 : -1).slice(0, 30);
      return S.tabs('results') + chips() + (end ? `<p class="nb">${icon('alarm')}<span><b>${dlong(end.d)}</b> آخر يوم تعلن فيه الشركات نتائجها، ${away(diff(now, end.d))}.</span></p>` : '') + Object.entries(by(sure)).map(([k, l]) => `<h3 class="group">${month(k)}</h3><ul class="words dues">${l.map(row).join('')}</ul>`).join('') + `<h3 class="group">آخر النتائج</h3><ul class="words dues">${last.map(([c, at, per, was, v]) => `<li><a href="#stocks/res~${c}">${S.logo(c, nameOf(c))}<span><strong>${esc(nameOf(c))}</strong><small>${esc(per)}، ${dshort(at)}</small></span><span class="px"><b>${net(v)}</b>${was ? pct((v - was) / Math.abs(was) * 100, 1) : ''}</span></a></li>`).join('')}</ul><p class="calm">صافي الربح بالمليون ريال، ومقارنته بنفس الفترة من السنة اللي قبلها.</p>` + stamp(d) + NOTE;
    }
    if (!codes.length) return S.tabs('results') + chips() + none('أضف الشركات اللي تتابعها، ويطلع لك هنا متى تعلن كل وحدة أرباحها.');
    const out = codes.filter(told), l = codes.map(c => { const r = nextResult(c, d, now); return r && { c, ...r }; }).filter(Boolean).sort((a, b) => a.d < b.d ? -1 : 1), no = codes.filter(c => !l.some(x => x.c === c));
    return S.tabs('results') + chips() + (out.length ? `<h3 class="group">أعلنت بعد توقعك</h3><ul class="words dues">${out.map(c => `<li><a href="#stocks/res~${c}">${S.logo(c, nameOf(c))}<span><strong>${esc(nameOf(c))}</strong><small>${esc(told(c).per)}. شف توقعك كم بعد عنها</small></span>${icon('go')}</a></li>`).join('')}</ul>` : '') + Object.entries(by(l)).map(([k, x]) => `<h3 class="group">${month(k)}</h3><ul class="words dues">${x.map(row).join('')}</ul>`).join('') + (no.length ? `<p class="calm">ما عندنا موعد لـ: ${no.map(c => esc(nameOf(c))).join('، ')}.</p>` : '') + stamp(d) + NOTE;
  }
  const bar = (t, v, top, cls) => `<div class="bar4"><small>${t}</small><p><i class="${cls}" style="width:${Math.max(1, Math.abs(v) / top * 72)}%"></i><b>${net(v)}</b></p></div>`;
  function result(c) {
    const d = S.dates(), up = '<a class="lnk up" href="#stocks/results">إعلان الأرباح</a>';
    if (!d) return up + wait(d);
    const s = mine().get(c), r = lastResult(c, d), n = nextResult(c, d), g = s?.guess, done = g && r && r.at > g.at, head = `<section class="card quote"><div>${S.logo(c, nameOf(c))}<span><h2>${esc(nameOf(c))}</h2><small>${done ? esc(r.per) + '، أعلنتها ' + dshort(r.at) : n ? `${esc(n.per)}، ${n.sure ? dlong(n.d) : 'آخر مهلة ' + dshort(n.d)}` : 'ما عندنا موعدها الجاي'}</small></span>${done ? '<span class="tag c-green">وصلت</span>' : n ? `<span class="left4"><b>${diff(today(), n.d)}</b><small>يوم</small></span>` : ''}</div></section>`;
    const compare = (l, top = Math.max(...l.map(x => Math.abs(x[1])), 1)) => `<section class="card box4"><h3>صافي الربح، بالمليون</h3>${l.map(([t, v, k]) => bar(t, v, top, k)).join('')}`;
    const learn = `<section class="box4 why4"><label for="glearn">وش تعلمت من توقعك؟</label><textarea id="glearn" class="keep" rows="3" maxlength="600">${esc(g?.learn || '')}</textarea><div class="acts"><button type="button" class="go" data-glearn="${c}">احفظ</button><button type="button" class="sq" data-gnext="${c}">توقّع للي بعدها</button></div></section>`;
    if (done) { const off = (r.now - g.v) / Math.abs(g.v) * 100; return up + head + compare([...(r.was ? [['السنة اللي قبلها', r.was, 'b0']] : []), ['توقعك', g.v, 'b2'], ['اللي صار', r.now, 'b1']]) + `<p class="diff4"><span>${Math.abs(off) < 1 ? 'قريب مرة من توقعك' : off > 0 ? 'أعلى من توقعك بـ' : 'أقل من توقعك بـ'}</span>${pct(off, 1)}</p></section>` + learn + NOTE; }
    return up + head + (r ? compare([...(r.was ? [['نفس الفترة من السنة اللي قبلها', r.was, 'b0']] : []), [r.per, r.now, 'b1']]) + '</section>' : '') + (!s ? `<p class="calm">تبي تكتب توقعك لأرباحها الجاية؟ أضفها لشركاتك أول.</p><button type="button" class="go wide" data-addstock="${c}">تابعها</button>` : `<section class="card box4 why4"><h3>توقعك</h3>${g ? `<p>كتبت ${dshort(g.at)}: <b>${unit(g.v)}</b></p>` : ''}<form class="inline" data-form="guess" data-of="${c}"><label for="newguess">كم مليون؟</label><input id="newguess" type="text" inputmode="decimal" autocomplete="off" dir="ltr" placeholder="${n ? 'ربح ' + esc(n.per) : 'الربح الجاي'}"><button class="go">${g ? 'غيّره' : 'احفظ'}</button></form><small>إذا أعلنت، نوريك اللي صار جنب توقعك.</small></section>`) + NOTE;
  }

  /* ---------- التوزيعات ---------- */
  const per4 = v => cash(v, Math.abs(v * 100 - Math.round(v * 100)) > 1e-6 ? 3 : 2), KIND = { ex: ['أحقية', 'c-amber'], pay: ['صرف', 'c-green'] }, shares = c => +mine().get(c)?.shares || 0;
  const money = x => x.amt ? `${per4(x.amt)} ريال للسهم` : '';
  const div = x => `<li><a href="#stocks/div~${x.id}"><span class="tag ${KIND[x.k][1]}">${KIND[x.k][0]}</span><span><strong>${esc(x.n)}</strong><small>${DAYS[D(x.d).getDay()]} ${dshort(x.d)}${x.amt ? '، ' + (x.k === 'pay' && shares(x.c) ? `لك منها ${cash(shares(x.c) * x.amt)} ريال` : money(x)) : ''}</small></span>${icon('go')}</a></li>`;
  function divs() {
    const d = S.dates(), t = today();
    if (!d) return S.tabs('divs') + wait(d);
    const f = D(t.slice(0, 7) + '-01'); f.setMonth(f.getMonth() + back);
    const first = iso(f), ym = first.slice(0, 7), ev = d.ev.filter(x => KIND[x.k]), on = s => ev.filter(x => x.d === s), start = plus(first, -f.getDay()), cells = Math.ceil((f.getDay() + new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate()) / 7) * 7, own = mine();
    const cell = s => { const l = on(s), k = ['ex', 'pay'].filter(x => l.some(e => e.k === x)); return `<span class="${[s.slice(0, 7) !== ym && 'out', ...k, l.some(e => own.has(e.c)) && 'own', s === t && 'now'].filter(Boolean).join(' ')}"${k.length ? ` role="img" aria-label="${dshort(s)}: ${l.map(e => KIND[e.k][0] + ' ' + e.n).join('، ')}"` : ''}>${+s.slice(8)}</span>`; };
    const inM = ev.filter(x => x.d.slice(0, 7) === ym), me = ev.filter(x => own.has(x.c) && x.d >= t), list = (h, l) => l.length ? `<h3 class="group">${h}</h3><ul class="words dues">${l.map(div).join('')}</ul>` : '';
    return S.tabs('divs') + `<div class="head"><h2>${MON[f.getMonth()]} ${f.getFullYear()}</h2><span class="trio"><button type="button" class="sq" data-dueback="-1"${first <= d.from ? ' disabled' : ''}>السابق</button><button type="button" class="sq" data-dueback="1"${back > 2 ? ' disabled' : ''}>التالي</button></span></div><p class="lgd divk"><span><i></i>أحقية</span><span><i></i>صرف</span></p><div class="divs4">${DAYS.map(x => `<b>${x.replace('ال', '')}</b>`).join('')}${Array.from({ length: cells }, (_, i) => cell(plus(start, i))).join('')}</div>`
      + (own.size ? list('اللي يهمك', me) || '<p class="calm">ما فيه توزيعات معلنة للشركات اللي تتابعها.</p>' : '') + (list('كل السوق هالشهر', inM.filter(x => !me.includes(x))) || (inM.length ? '' : '<p class="calm">ما فيه توزيعات معلنة في هذا الشهر للحين.</p>')) + stamp(d) + NOTE;
  }
  function one(id) {
    const d = S.dates(), up = '<a class="lnk up" href="#stocks/divs">التوزيعات</a>', x = d?.ev.find(e => String(e.id) === id);
    if (!x) return up + (d ? '<p class="calm">ما لقينا هذا التوزيع.</p>' : wait(d));
    const pair = d.ev.filter(e => e.c === x.c && KIND[e.k] && e.per === x.per && e.amt === x.amt), ex = pair.find(e => e.k === 'ex'), pay = pair.find(e => e.k === 'pay'), s = mine().get(x.c), n = shares(x.c), t = today();
    const step = (e, h, p) => `<li class="${e && e.d <= t ? 'on' : ''}"><b>${e ? `${dlong(e.d)}، ${h}` : h}</b><span>${p}</span></li>`;
    return up + `<section class="card quote"><div>${S.logo(x.c, x.n)}<span><h2>${esc(x.n)}</h2><small>${x.per ? 'توزيع ' + esc(x.per) : x.c}</small></span></div>${n && x.amt ? `<small>عندك ${cash(n, 0)} سهم، ويجيك</small><p><b>${cash(n * x.amt)}</b> <span class="soft">ريال</span></p>` : x.amt ? `<p><b>${per4(x.amt)}</b> <span class="soft">ريال للسهم</span></p>` : ''}${s ? `<button type="button" class="lnk" data-edit="stocks" data-id="${x.c}">${n ? 'عدّل كم سهم عندك' : 'اكتب كم سهم عندك'}</button>` : ''}</section>
<section class="card box4"><ul class="tl4">${ex ? step(ex, 'الأحقية', 'لازم السهم يكون عندك مع نهاية تداول هذا اليوم. اللي يشتري بعده ما له في هذا التوزيع.') : ''}${step(pay, 'الصرف', pay ? 'المبلغ ينزل في حسابك الاستثماري.' : 'ما انعلن للحين.')}</ul></section>
<p class="nb o">${icon('warn')}<span><b>انتبه:</b> السهم عادة ينزل بعد الأحقية بقيمة التوزيع تقريبًا، فالتوزيع مو ربح مجاني.</span></p>${ex && s && ex.d > plus(t, 2) ? `<label class="chk card bell4"><input type="checkbox" data-divbell="${ex.id}" data-of="${x.c}"${(s.bells || []).some(b => b.id === ex.id) ? ' checked' : ''}><span>ذكرني قبل الأحقية بيومين</span></label>${k4() ? '' : '<p class="calm">التذكير يحتاج الإشعارات شغالة، من الإعدادات.</p>'}` : ''}${s ? '' : `<button type="button" class="sq" data-addstock="${x.c}">تابع ${esc(x.n)}</button>`}${stamp(d)}${NOTE}`;
  }
  let k4 = () => true;
  const pings = to => live('stocks').flatMap(s => (s.bells || []).map(b => ({ remark: true, title: 'أحقية أرباح بعد يومين', date: plus(b.d, -2), text: `${s.name}، ${DAYS[D(b.d).getDay()]} ${dshort(b.d)}.` }))).filter(x => x.date >= today() && x.date <= to);
  return { results, divs, result, one, pings, told: f => { k4 = f; }, all: v => { all = v; }, turn: n => { back = Math.max(-1, Math.min(3, back + n)); } };
}
