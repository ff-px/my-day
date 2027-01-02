// أسهمي: الشركات اللي تتابعها (المجموعة stocks، ورقم كل وحدة رمزها في السوق)، ورأيك فيها ووش تراقب. ما تنصح بشي.
import { today, diff, plus, dshort, away } from './days.js?v=57';
import { norm } from './search.js?v=57';
import { feed, quote, company, lookup, letters, cash, pct, closeDay, chart, nextResult, lastResult } from './market.js?v=57';

export const NOTE = '<p class="calm">للمتابعة والتعلم، <b>وليست نصيحة استثمارية.</b></p>';
const TONES = ['o', '', 'g', 'p'];

export default function stocks(k) {
  const { data, live, isOn, esc, icon, stick, btn, join } = k;
  const names = () => feed('names', k.draw);
  // نسخة التجربة شركاتها مو حقيقية، فنضيف لها مواعيد من عندنا
  let from = null, demo = null;
  function dates() {
    const d = feed('dates', k.draw);
    if (!k.demo || !d) return d;
    if (from !== d) {
      const e = (id, n, kind, c, name, amt) => ({ id, d: plus(today(), n), k: kind, c, n: name, ...(amt && { amt, per: 'النصف الثاني 2026' }) });
      from = d;
      demo = { ...d, ev: [...d.ev, e('a1', 5, 'ex', '0101', 'مثال للطاقة', .8), e('a2', 18, 'pay', '0101', 'مثال للطاقة', .8), e('a3', 9, 'res', '0102', 'مثال للألبان')].sort((x, y) => x.d < y.d ? -1 : 1), res: [...d.res, ['0101', plus(today(), -60), 'الربع الثالث 2026', 312, 338.5], ['0102', plus(today(), -1), 'الربع الثالث 2026', 82, 94.5]] };
    }
    return demo;
  }
  const list = () => [...live('stocks')].sort((a, b) => String(a.created || '').localeCompare(String(b.created || '')));
  const at = code => quote(code, data.prefs);
  const logo = (code, name) => `<i class="logo ${TONES[+code % 4]}">${esc(letters(name))}</i>`;
  const link = (code, ins = '') => `#stocks/${code}${ins}`;
  // خبر اليوم اللي فيه اسمها
  const storyOf = s => { const n = norm(s.name).replace(/(?:^| )(?:السعوديه|السعودي|القابضه|ريت)(?= |$)/g, '').trim(), re = n.length > 2 && new RegExp(`(?:^|[^\\p{L}])(?:[وبلف]|ال|وال|بال|لل)?${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'u'); return re ? k.stories().find(x => re.test(norm(x.title))) : null; };
  function soon(s) {
    const d = dates(), r = nextResult(s.code, d), n = r && diff(today(), r.d), ex = d?.ev?.find(x => x.c === s.code && x.k === 'ex' && x.d >= today());
    if (ex && diff(today(), ex.d) < 15) return [`أحقية أرباحها ${dshort(ex.d)}، ${away(diff(today(), ex.d))}`, 'loan'];
    return r && n < 46 ? [r.sure ? `تعلن أرباحها ${away(n)}` : `مهلة إعلان أرباحها تنتهي ${away(n)}`, 'alarm'] : null;
  }

  /* ---------- اختيار الشركة ---------- */
  // نفس الخانة هنا وفي المحفظة. go: رابط أو زر لكل نتيجة
  const picker = (label, go) => `<div class="pick4" data-go="${go}"><label for="coq">${label}</label><input id="coq" class="keep" type="text" autocomplete="off" enterkeyhint="search" placeholder="اسمها أو رمزها"><div id="cohits" aria-live="polite"></div></div>`;
  function hits(q, go) {
    if (!q.trim()) return '';
    const l = lookup(q, names());
    if (!names()) return '<p class="calm">لحظة، نجيب أسماء الشركات…</p>';
    return l.length ? `<ul class="words">${l.map(([c, n, sec]) => { const html = `${logo(c, n)}<span><strong>${esc(n)}</strong><small>${c}، ${esc(sec)}</small></span>`; return `<li>${go === 'add' ? `<button type="button" data-addstock="${c}">${html}${icon('add')}</button>` : `<a href="#folio/buy~${c}">${html}${icon('go')}</a>`}</li>`; }).join('')}</ul>` : '<p class="calm">ما لقينا شركة في السوق السعودي بهذا الاسم.</p>';
  }

  /* ---------- القائمة ---------- */
  function card(s) {
    const q = at(s.code), news = storyOf(s), next = soon(s);
    return `<li><a class="card stock" href="${link(s.code)}"><div>${logo(s.code, s.name)}<span><strong>${esc(s.name)}</strong><small>${join([s.code, q && closeDay(q.d)])}</small></span>${q ? `<span class="px"><b>${cash(q.v)}</b>${q.was ? pct((q.v / q.was - 1) * 100) : ''}</span>` : ''}</div>${s.why ? `<p>${esc(s.why)}</p>` : ''}${news ? `<p class="nb">${icon('news')}<span><b>خبر اليوم:</b> ${esc(news.title)}</span></p>` : next ? `<p class="nb o">${icon(next[1])}<span>${next[0]}</span></p>` : ''}</a></li>`;
  }
  const waitPrice = () => live('stocks').length && !live('stocks').some(s => at(s.code)) ? `<p class="nb">${icon('agenda')}<span>الأسعار توصل بعد إقفال السوق، الأحد إلى الخميس. وتقدر تكتب السعر بنفسك من صفحة الشركة.</span></p>` : '';
  const tabs = now => { const l = [['', 'شركاتي'], ['results', 'إعلان الأرباح'], ['divs', 'التوزيعات']].filter(x => !x[0] || k.more?.[x[0]] && isOn(x[0])); return l.length > 1 ? `<nav class="seg inbar" aria-label="أسهمي">${l.map(([id, t]) => `<a href="#stocks${id && '/' + id}"${id === now ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>` : ''; };
  function page(id) {
    const [act, x] = String(id || '').split('~');
    if ((act === 'results' || act === 'res') && isOn('results')) return x ? k.more.result(x) : k.more.results();
    if ((act === 'divs' || act === 'div') && isOn('divs')) return x ? k.more.one(x) : k.more.divs();
    const s = id && live('stocks').find(x => x.id === id);
    if (s) return one(s);
    const l = list();
    names();
    return tabs('') + NOTE + waitPrice() + (l.length ? `<ul class="stocks">${l.map(card).join('')}</ul>` : `<div class="empty">${stick('stocks', 'big')}<p>أضف الشركات اللي تبي تتابعها، واكتب ليش تهمك. وتشوف سعرها وأخبارها ومواعيدها هنا.</p></div>`) + picker(l.length ? 'شركة ثانية' : 'أول شركة', 'add');
  }

  /* ---------- صفحة الشركة ---------- */
  function one(s) {
    const q = at(s.code), c = company(s.code, names()), d = dates(), v = s.view || {}, w = Array.isArray(s.watch) ? s.watch : [], news = storyOf(s), r = nextResult(s.code, d), last = lastResult(s.code, d), ev = (d?.ev || []).filter(x => x.c === s.code && x.k !== 'res' && x.d >= today()).slice(0, 2), h = q?.hist.slice(-90) || [];
    const since = v.px && q && q.v !== v.px ? `، ${q.v > v.px ? 'وارتفع' : 'ونزل'} ${pct((q.v / v.px - 1) * 100, 1)} من يومها` : '';
    const coming = [r && [r.d, r.sure ? 'إعلان الأرباح' : 'آخر مهلة لإعلان الأرباح', r.per], ...ev.map(x => [x.d, x.k === 'ex' ? 'أحقية الأرباح' : 'صرف الأرباح', x.amt ? `${cash(x.amt)} ريال للسهم` : ''])].filter(Boolean).sort((a, b) => a[0] < b[0] ? -1 : 1);
    return `<a class="lnk up" href="#stocks">شركاتي</a><section class="card quote"><div>${logo(s.code, s.name)}<span><h2>${esc(s.name)}</h2><small>${join([s.code, esc(s.sector || c?.sector || ''), c?.nomu && 'نمو'])}</small></span></div>${q ? `<p><b>${cash(q.v)}</b> <span class="soft">ريال</span>${q.was ? pct((q.v / q.was - 1) * 100) : ''}</p><small>${closeDay(q.d)}</small>` : '<p class="calm">ما وصل سعرها للحين.</p>'}<button type="button" class="lnk" data-px="${s.code}">${q ? 'عدّل السعر' : 'اكتب السعر'}</button></section>
${h.length > 4 ? `<section class="card qchart"><h3>السعر من يوم بديت تتابعها</h3>${chart('stock', [{ name: s.name, p: h }])}</section>` : ''}
${news ? `<p class="nb">${icon('news')}<span><b>خبر اليوم:</b> <a href="${esc(news.url)}" target="_blank" rel="noopener">${esc(news.title)}</a></span></p>` : ''}
<section class="card mine4"><div class="cardtop"><h3>رأيي فيها</h3><button type="button" class="edit" data-view4="${s.code}">${v.t ? 'عدّله' : 'اكتبه'}</button></div>${v.t ? `<p>${esc(v.t)}</p><small>كتبته ${dshort(v.at)}${v.px ? `، وكان السعر ${cash(v.px)}${since}` : ''}</small>` : '<p class="calm">وش يعجبك فيها؟ ومتى تغير رأيك؟ ترجع له بعد شهور وتعرف كنت صح أو لا.</p>'}</section>
<section class="card mine4"><h3>وش أراقب</h3>${w.length ? `<ul class="watch">${w.map((x, i) => `<li><button type="button" class="tick" aria-pressed="${!!x.done}" data-watch="${i}" data-of="${s.code}" aria-label="${esc(x.t)}">${icon('habits')}</button><span${x.done ? ' class="did"' : ''}>${esc(x.t)}</span><button type="button" class="edit" data-unwatch="${i}" data-of="${s.code}" aria-label="احذف ${esc(x.t)}">${icon('close')}</button></li>`).join('')}</ul>` : ''}<form class="inline" data-form="watch" data-of="${s.code}"><label for="newwatch" class="sr">شي تراقبه</label><input id="newwatch" type="text" autocomplete="off" maxlength="160" placeholder="شي تراقبه"><button class="go">أضف</button></form></section>
${coming.length || last ? `<section class="card mine4"><h3>أرباحها</h3><dl class="facts4">${last ? `<div><dt>${esc(last.per)}</dt><dd>${cash(last.now, 1)} مليون ${last.was ? pct((last.now - last.was) / Math.abs(last.was) * 100, 1) : ''}</dd></div>` : ''}${coming.map(([x, t, more]) => `<div><dt>${t}${more ? `<small>${esc(more)}</small>` : ''}</dt><dd>${dshort(x)}<small>${away(diff(today(), x))}</small></dd></div>`).join('')}</dl>${isOn('results') ? `<a class="lnk" href="#stocks/res~${s.code}">${s.guess ? 'توقعك لأرباحها' : 'توقّع أرباحها الجاية'}</a>` : ''}</section>` : ''}
${s.why ? `<section class="card mine4"><h3>ليش تهمني</h3><p>${esc(s.why)}</p></section>` : ''}
<div class="acts two">${isOn('folio') ? `<a class="go" href="#folio/buy~${s.code}">جرّبها وهميًا</a>` : ''}${isOn('notes') ? `<button type="button" class="sq" data-stocknote="${s.code}">${icon('add')}ملاحظة عنها</button>` : ''}</div><div class="acts">${btn('stocks', s.id, 'sq', s.why ? 'عدّل أو احذف' : 'اكتب ليش تهمك')}${c ? `<a class="lnk" href="${c.page}" target="_blank" rel="noopener">كل أرقامها في أرقام</a>` : ''}</div>${NOTE}`;
  }
  const made = code => { const c = company(code, names()); return c && { code, name: c.name, sector: c.sector, why: '', watch: [], created: new Date().toISOString() }; };
  return { page, card, picker, hits, made, logo, at, tabs, list, names, dates, waitPrice };
}
