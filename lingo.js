// مصطلح اليوم وكلمات الشغل. المصطلحات في terms.js، وهنا صفحاتها ومراجعتها.
// words: كلماتك { term: رقم المصطلح، أو en و ar و note و line لكلمة كتبتها أنت، gap كم يوم بين المراجعات، due موعدها، at آخر مراجعة، off شلتها }
// prefs/terms: مصطلح اليوم { day، term، from، url، seen: { رقمه: يومه } }
import { TERMS, AREAS, BY, pick } from './terms.js?v=57';
import { plus, diff, today, dshort, days } from './days.js?v=57';
const A_DAY = 5, FIXED = 30; // كم كلمة في اليوم، والكلمة ثبتت إذا صار بين مراجعاتها شهر

// النسيان يرجعها بكرة، والمعرفة تبعدها أكثر كل مرة: أسبوع، 15 يوم، 33 يوم...
export const nextGap = (gap, how) => how === 'no' ? 1 : how === 'so' ? Math.max(3, Math.round((gap || 0) / 2)) : (gap || 0) < 7 ? 7 : Math.min(Math.round(gap * 2.2), 180);

export default function lingo(k) {
  const { data, esc, icon, stick, btn, head, isOn } = k;
  let open = '', more = 0, ring = ''; // الكلمة اللي كشفت معناها، وكم كلمة زيادة طلبتها اليوم، واللي تسمعها
  const en = (s, cls = '') => `<bdi dir="ltr" lang="en"${cls && ` class="${cls}"`}>${esc(s)}</bdi>`;
  const line = s => en(s).replace(/\*(.+?)\*/, '<b>$1</b>');
  const nav = now => `<nav class="seg inbar" aria-label="كلمات الشغل">${[['', 'المراجعة'], ['mine', 'كلماتي'], ['terms', 'المصطلحات']].map(([id, t]) => `<a href="#words${id && '/' + id}"${id === now ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</nav>`;
  const hear = s => 'speechSynthesis' in window ? `<button type="button" class="hear" data-hear="${esc(s.replace(/\s*\(.*\)/, ''))}" aria-label="اسمع نطقها">${icon('sound')}</button>` : '';
  const ipa = s => s ? `<small class="ipa">${en('/' + s + '/')}</small>` : '';

  /* ---------- مصطلح اليوم ---------- */
  const saved = () => data.prefs.find(p => p.id === 'terms') || {};
  function now() {
    const s = saved(), t = today();
    if (s.day === t && BY.has(s.term)) return s;
    return k.got.prefs ? { ...pick(k.stories(), s.seen || {}), day: t } : null;
  }
  // أول ما تشوفه ينحفظ، فما يتغير باقي اليوم وما يتكرر بعدين. يرجع اللي ينحفظ أو فاضي
  function see() {
    const s = saved(), n = isOn('term') && now();
    return !n || !k.ready() || s.day === n.day ? null : { day: n.day, term: n.term, from: n.from || '', url: n.url || '', seen: { ...s.seen, [n.term]: n.day } };
  }
  const has = id => data.words.find(w => w.term === id && !w.off);
  const keep = t => !isOn('words') ? '' : has(t.id) ? `<button type="button" class="yes" data-unkeep="${t.id}" aria-pressed="true">${icon('check')}في كلماتك</button>` : `<button type="button" class="yes" data-keep="${t.id}">${icon('add')}لكلماتي</button>`;
  const sum = t => t.sum ? `<p class="sum"><bdi dir="ltr">${t.sum}</bdi></p>` : '';
  function card() {
    const n = isOn('term') && k.ready() && now(), t = n && BY.get(n.term);
    return t ? `<section class="term"><em>مصطلح اليوم</em><div><div class="ttop"><span><h3>${t.ar}</h3>${en(t.en)}</span>${stick('words')}</div><p>${t.say} ${t.ex}</p>${sum(t)}<div class="acts">${keep(t)}${isOn('words') ? `<a class="lnk" href="#words/t-${t.id}">اقرا أكثر</a>` : ''}</div></div></section>` : '';
  }
  function one(t) {
    const s = saved(), from = s.term === t.id && s.from, [a, b] = t.bar || [], all = t.bar && a[1] + b[1];
    return `<a class="lnk up" href="#words/terms">كل المصطلحات</a><section class="card gloss"><span class="tag">${AREAS[t.area]}</span><h2>${t.ar}</h2><p class="enrow">${en(t.en)}${hear(t.en)}</p>${ipa(t.ipa)}<p>${t.say}</p><div class="acts">${keep(t)}</div></section>
<section class="card gloss"><h3>مثال</h3><p>${t.ex}</p>${t.bar ? `<div class="split" role="img" aria-label="${a[0]} ${a[1]}، ${b[0]} ${b[1]}"><i style="width:${a[1] / all * 100}%"></i><i></i></div><p class="lgd"><span><i></i>${a[0]} ${a[1].toLocaleString('en-US')}</span><span><i></i>${b[0]} ${b[1].toLocaleString('en-US')}</span></p>` : ''}${sum(t)}</section>
<section class="card gloss"><h3>في جملة</h3><p class="enline">${line(t.line)}</p></section>${from ? `<p class="nb">${icon('news')}<span><b>وين طلع؟</b> ${/^https:\/\//.test(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(from)}</a>` : esc(from)}</span></p>` : ''}`;
  }
  const termRow = (t, sub) => `<li><a href="#words/t-${t.id}"><span><strong>${t.ar}</strong>${en(t.en, 'soft')}</span><small>${sub}</small></a></li>`;
  function terms() {
    const seen = Object.entries(saved().seen || {}).filter(x => BY.has(x[0])).sort((a, b) => b[1].localeCompare(a[1])), when = d => { const n = diff(d, today()); return n < 1 ? 'اليوم' : n === 1 ? 'أمس' : dshort(d); };
    return nav('terms') + card() + (seen.length > 1 ? `<h3 class="group flat">مصطلحات مرت عليك (${seen.length})</h3><ul class="words">${seen.slice(0, 30).map(([id, d]) => termRow(BY.get(id), when(d))).join('')}</ul>` : '')
      + `<div class="head sec"><h2>كل المصطلحات</h2></div>` + Object.entries(AREAS).map(([a, name]) => { const l = TERMS.filter(t => t.area === a); return `<details class="old"><summary>${name} (${l.length})</summary><ul class="words">${l.map(t => termRow(t, has(t.id) ? 'في كلماتك' : '')).join('')}</ul></details>`; }).join('');
  }

  /* ---------- كلمات الشغل ---------- */
  // الكلمة جاهزة للعرض، من المصطلحات أو من اللي كتبتها
  const full = w => w.term ? BY.has(w.term) ? { ...BY.get(w.term), ...w, id: w.id } : null : { ...w, say: w.note || '', area: '' };
  const mine = () => k.live('words').filter(w => !w.off).map(full).filter(Boolean);
  const fromTerm = t => ({ ...t, term: t.id, id: 't-' + t.id });
  function queue() {
    const t = today(), all = mine(), did = all.filter(w => w.at === t).length, left = Math.max(0, A_DAY + more - did), open = all.filter(w => w.at !== t);
    const due = open.filter(w => w.at && w.due <= t).sort((a, b) => a.due.localeCompare(b.due)), fresh = open.filter(w => !w.at).sort((a, b) => String(a.created || '').localeCompare(String(b.created || '')));
    // ما كفت كلماتك؟ نكمل من المصطلحات: اللي مرت عليك أول، وبعدها من كل مجال واحد
    const known = new Set(data.words.map(w => w.term)), seen = saved().seen || {}, nth = {};
    const lib = TERMS.filter(x => !known.has(x.id)).map(x => [seen[x.id] ? -1 : nth[x.area] = (nth[x.area] || 0) + 1, x]).sort((a, b) => a[0] - b[0]).map(x => fromTerm(x[1]));
    return { did, l: [...due, ...fresh, ...lib].slice(0, left) };
  }
  function bars() {
    const l = mine(), ok = l.filter(w => w.gap >= FIXED).length, mid = l.filter(w => w.at && !(w.gap >= FIXED)).length, fresh = l.length - ok - mid, w = n => `style="width:${n / l.length * 100}%"`;
    return l.length ? `<section class="card gloss"><h3>كلماتك</h3><div class="split three" role="img" aria-label="ثبتت ${ok}، تراجعها ${mid}، جديدة ${fresh}"><i ${w(ok)}></i><i ${w(mid)}></i><i ${w(fresh)}></i></div><p class="lgd three"><span><i></i>ثبتت ${ok}</span><span><i></i>تراجعها ${mid}</span><span><i></i>جديدة ${fresh}</span></p></section>` : '';
  }
  const wait = n => n === 1 ? 'بكرة' : n === 7 ? 'بعد أسبوع' : 'بعد ' + days(n);
  function review() {
    const { did, l } = queue(), goal = did + l.length, w = l[0];
    const top = goal ? `<div class="head wtop"><h2>كلمات اليوم</h2><span>${did} من ${goal}</span></div><div class="pg" aria-hidden="true">${Array.from({ length: goal }, (_, i) => `<i${i < did ? ' class="on"' : ''}></i>`).join('')}</div>` : '';
    if (!w) return nav('') + top + `<section class="card done5">${stick('words')}<h2>خلصت كلمات اليوم</h2><p class="calm">ترجع لك كل كلمة قبل ما تنساها.</p><div class="acts"><button type="button" class="go" id="more5">${A_DAY} كلمات زيادة</button></div></section>` + bars();
    const show = open === w.id, rate = [['no', 'نسيتها'], ['so', 'شوي'], ['yes', 'عرفتها']];
    return nav('') + top + `<section class="card flash" aria-live="polite">${w.area ? `<span class="tag">${AREAS[w.area]}</span>` : ''}<h3>${en(w.en)}</h3>${ipa(w.ipa)}${hear(w.en)}<div>${show ? `<strong>${esc(w.ar)}</strong>${w.say ? `<p>${esc(w.say)}${w.ex ? ' ' + esc(w.ex) : ''}</p>` : ''}` : w.line ? `<p class="enline">${line(w.line)}</p>` : '<p class="calm">حاول تتذكر معناها.</p>'}</div></section>`
      + (show ? `<div class="rate">${rate.map(([how, t]) => `<button type="button" class="${how}" data-rate="${how}" data-word="${esc(w.id)}"><b>${t}</b><small>${wait(nextGap(w.gap, how))}</small></button>`).join('')}</div>` : `<button type="button" class="go wide" data-reveal="${esc(w.id)}">وريني المعنى</button>`)
      + (!show && l.length > 1 ? `<ul class="words rest"><li><h3>الباقي اليوم</h3></li>${l.slice(1).map(x => `<li><div>${en(x.en)}<span class="tag">${AREAS[x.area] || 'كلمتك'}</span></div></li>`).join('')}</ul>` : '') + (show ? bars() : '');
  }
  const state = w => w.gap >= FIXED ? 'ثبتت' : w.at ? 'ترجع ' + (w.due <= today() ? 'اليوم' : w.due === plus(today(), 1) ? 'بكرة' : dshort(w.due)) : 'جديدة';
  const row = w => `<li>${w.term ? `<a href="#words/t-${w.term}">` : `<button type="button" data-edit="words" data-id="${esc(w.id)}">`}<span><strong>${en(w.en)}</strong><span class="soft">${esc(w.ar)}</span></span><small>${state(w)}</small>${w.term ? '</a>' : '</button>'}</li>`;
  function list() {
    const l = mine().sort((a, b) => a.en.localeCompare(b.en));
    return nav('mine') + `<div class="head"><h2>${l.length ? `كلماتي (${l.length})` : 'كلماتي'}</h2><button type="button" class="go" data-new="word">أضف كلمة</button></div>` + bars() + (l.length ? `<ul class="words">${l.map(row).join('')}</ul>` : '<p class="calm">أي كلمة تراجعها أو تضيفها تطلع هنا، ومتى ترجع لك.</p>');
  }
  // تقدمي: وش ثبت، ووش يرجع لك ومتى
  function stats() {
    const l = mine(), t = today(), due = l.filter(w => w.at && !(w.gap >= FIXED)), box = (n, s) => `<div><b>${n}</b><small>${s}</small></div>`, ok = l.filter(w => w.gap >= FIXED).sort((a, b) => a.en.localeCompare(b.en));
    return nav('stats') + '<div class="head"><h2>تقدمي</h2></div>' + (l.length ? bars() + `<div class="stats">${box(due.filter(w => w.due <= t).length, 'ترجع اليوم')}${box(due.filter(w => w.due === plus(t, 1)).length, 'بكرة')}${box(due.filter(w => w.due > plus(t, 1) && w.due <= plus(t, 7)).length, 'خلال أسبوع')}</div>` + (ok.length ? `<h3 class="group">ثبتت عندك</h3><ul class="words">${ok.map(row).join('')}</ul>` : '<p class="calm">الكلمة تثبت إذا عرفتها كم مرة ورا بعض، وبينهم أيام أكثر كل مرة.</p>') : '<p class="calm">راجع أول كلمة، ويطلع تقدمك هنا.</p>');
  }
  const page = id => id === 'stats' ? stats() : id === 'mine' ? list() : id === 'terms' ? terms() : id.startsWith('t-') && BY.has(id.slice(2)) ? one(BY.get(id.slice(2))) : review();

  // بعد تقييمك: [رقم الوثيقة، اللي ينحفظ]
  function rate(id, how) {
    const w = data.words.find(x => x.id === id), t = today(), gap = nextGap(w?.gap, how);
    open = '';
    return [id, { ...(!w && { term: id.slice(2), created: new Date().toISOString() }), gap, due: plus(t, gap), at: t }];
  }
  const add = id => ['t-' + id, { term: id, off: false, ...(!data.words.some(w => w.id === 't-' + id) && { created: new Date().toISOString() }) }];
  function say(text) {
    const S = window.speechSynthesis, u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = .85;
    const v = S.getVoices().filter(v => /^en[-_]US/i.test(v.lang)).sort((a, b) => b.localService - a.localService)[0];
    if (v) u.voice = v;
    S.cancel(); S.speak(u);
  }
  // في البحث: المصطلحات بالعربي والإنجليزي، حتى اللي ما ضفتها
  const find = score => isOn('words') ? TERMS.map(t => [score(t.ar + ' ' + t.en), t]).filter(x => x[0]) : [];
  return { page, card, see, rate, add, say, row: w => row(full(w)), find, termRow, reveal: id => { open = id; }, extra: () => { more += A_DAY; } };
}
