// قبل النوم: صفحتين. "بكرة أول ما تقوم" فيها متى تقوم وأول شي تسويه ووش تجهز، و"فرّغ راسك" توزع اللي تكتبه على أقسام الموقع.
// كل دالة ترجع نص أو بيانات بس. الضغط والحفظ في app.js، والأدوات المشتركة تجي في k.
import { D, DAYS, plus, diff, today, nowTime, t12, dlong, dshort, mins, clockOf } from './days.js?v=57';
import { read } from './sentence.js?v=57';

const DAWN = '05:00', DUSK = '20:00', NOON = '12:00';
// بعد نص الليل "بكرة" هي الصباح اللي جاي، يعني نفس تاريخ اليوم
export const nextDay = () => nowTime() < DAWN ? today() : plus(today(), 1);

/* ---------- وين يروح كل سطر ---------- */
const plain = s => String(s).replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
const starts = l => new RegExp('^(?:' + l + ')(?![\\p{L}])', 'u');
const TODO = starts('لازم|ضروري|محتاج|يحتاج|تحتاج|ابي|ابغي|ابغا|ذكرني|باقي|ناقص|لا انسي|ما انسي|لا تنسي|شراء|دفع|سداد|حجز|تجديد|ارسال|تسليم|متابعه|مراجعه|مذاكره|اتصال|طباعه|تجهيز|ترتيب|تنظيف|تغيير|تعديل|تحديث|كتابه|تحويل|استلام|صيانه|الغاء|شحن|جيب|خذ|كلم|رد|جدد|اشتر');
const IDEA = starts('تطبيق|برنامج|بودكاست|قناه|متجر|منتج|لو|ليش ما|ليه ما|وش رايك|ودي|يا ليت|نسوي|نجرب|ممكن نسوي');
// أول كلمة فعل عن نفسك: "أرسل" و"أدفع". الكلمات اللي على وزن "اجتماع" و"أسعار" مو أفعال، إلا القليل
const VERB = new Set(['اسال', 'احتاج', 'اختار']), NOUN = new Set(['اسم', 'امي', 'امنا', 'ابوي', 'ابو', 'اخوي', 'اخوان', 'اختي', 'اهلي', 'انا', 'اول', 'اخر', 'اهم', 'احد', 'احس', 'اخاف', 'اكثر', 'اقل', 'افضل', 'احسن', 'احلي', 'اسبوع', 'اسعار', 'اغنيه', 'اجازه', 'ايميل', 'ايفون', 'ايش', 'اين', 'اذا', 'الي', 'اربع', 'اربعه', 'اثنين', 'استماره', 'اسنان', 'اشعه', 'ادويه', 'اجهزه', 'اسئله', 'افلام', 'اشياء']);
const does = s => { const w = s.split(/\s+/)[0]; return VERB.has(w) || /^ا(?!ل)\p{L}{2,}$/u.test(w) && !NOUN.has(w) && !/^ا\p{L}{1,4}ا\p{L}$/u.test(w); };
const LEAD = /^\s*(?:فكرة|فكره|ملاحظة|ملاحظه|مهمة|مهمه)\s*[:،,-]?\s+/u;

// يرجع { type, title, v } لنوع معين، أو null إذا النوع ما ينفع لهذا السطر (موعد بدون يوم)
export function as(type, line, now = new Date()) {
  const text = line.replace(LEAD, ''), x = read(type === 'task' ? 'مهمة: ' + text : text, now), at = new Date().toISOString();
  const when = { date: x.v.date || '', repeat: x.v.repeat || 'none', days: x.v.days || [] };
  if (type === 'task') return { type, col: 'tasks', title: x.v.title || text, v: { title: (x.v.title || text).slice(0, 200), ...when, time: x.v.time || '', note: '', done: false, created: at } };
  if (type === 'idea') return { type, col: 'ideas', title: text, v: { body: text, created: at } };
  if (type === 'note') return { type, col: 'notes', title: text, v: { title: '', body: text, updated: at } };
  if (type === 'link') { if (x.type !== 'link') return null; const title = x.v.title || x.v.url.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0]; return { type, col: 'links', title, v: { title, url: x.v.url.replace(/^http:/i, 'https:'), group: '' } }; }
  if (type === 'reply') return x.type === 'reply' ? { type, col: 'replies', title: /^رد على/.test(x.v.title) ? x.v.title : `رد على ${x.v.from}: ${x.v.title}`, v: { title: x.v.title, from: x.v.from || '', due: x.v.due || '', note: '', done: false, wait: false } } : null;
  if (!x.v.date) return null;
  const title = x.v.title || text;
  return { type, col: 'events', title, v: { title, ...when, time: x.v.time || '', end: x.v.end || '', place: x.v.place || '', ...(x.v.map && { map: x.v.map }), with: x.v.with || '', note: '', kind: type } };
}
// الأقرب لكل سطر. وصاحب الموقع يشوفه قبل الحفظ ويغيره
export function guess(line, now = new Date()) {
  const x = read(line, now), dated = !!x.v.date, s = plain(!x.v.title || x.type === 'link' ? line.replace(LEAD, '') : dated ? x.v.title : line);
  if (/^\s*(?:مهمة|مهمه)(?![\p{L}])/u.test(line)) return 'task';
  if (['link', 'reply', 'idea', 'note'].includes(x.type)) return x.type;
  if (x.type === 'exam' && dated) return 'exam';
  // الواجب والمشروع مهمة، وآخر يوم له أو تسليمه موعد
  if (x.end) return 'appt';
  if (x.type === 'task') return 'task';
  if (dated && x.v.time) return 'appt';
  if (TODO.test(s) || does(s)) return 'task';
  if (dated) return x.type === 'project' ? 'task' : 'appt';
  return IDEA.test(s) ? 'idea' : 'note';
}
export const lines = text => String(text).split('\n').map(x => x.replace(/^\s*(?:[-*•]|[\d٠-٩]{1,2}[.)-](?=\s))\s*/, '').trim().slice(0, 1000)).filter(Boolean).slice(0, 60);
// can: الأقسام اللي أخفيتها ما يروح لها شي، فيصير السطر ملاحظة أو مهمة أو موعد
export function sort(text, picked = new Map(), can = () => true) {
  // بعد نص الليل نفهم "بكرة" على الصباح اللي جاي، وما نرجع ليوم مضى
  const day = nextDay(), now = day === today() ? new Date(D(plus(day, -1)).setHours(23)) : new Date();
  return lines(text).map(line => {
    const first = guess(line, now), auto = can(first) ? first : ['note', 'task'].find(can) || 'appt', x = as(picked.get(line) || auto, line, now) || as(auto, line, now) || as('note', line, now);
    for (const f of ['date', 'due']) if (x.v[f] && x.v[f] < today()) x.v[f] = today();
    if (x.type === 'reply') x.v.due ||= day;
    return { ...x, line, auto, dated: !!as('appt', line, now) };
  });
}

const NAME = { task: 'مهمة', appt: 'موعد', idea: 'فكرة', note: 'ملاحظة', exam: 'اختبار', reply: 'رد', link: 'رابط' };
const ART = { task: 'tasks', appt: 'appt', idea: 'ideas', note: 'notes', exam: 'exams', reply: 'people', link: 'links' };
const PAGE = { task: 'tasks', appt: 'agenda', idea: 'ideas', note: 'notes', exam: 'exams', reply: 'replies', link: 'links' };

export default function night(k) {
  const { data, esc, icon, stick, join, eventBtn, btn, eventsOn, classesOn, stepsOf, clashes, isOn, live, canAdd } = k;
  const label = s => { const n = diff(today(), s); return n === 1 ? 'بكرة' : n > 1 && n < 7 ? DAYS[D(s).getDay()] : n ? dshort(s) : nextDay() === today() ? DAYS[D(s).getDay()] : 'اليوم'; };

  /* ---------- الخطة ---------- */
  // محفوظة في prefs/night، خطة لكل يوم، ونبقي آخر 3
  const all = () => data.prefs.find(p => p.id === 'night')?.plans || [];
  const plan = day => all().find(p => p.day === day) || { day, wake: '', first: null, pack: [] };
  const past = day => all().filter(p => p.day < day).sort((a, b) => b.day.localeCompare(a.day));
  const change = (day, v) => [...all().filter(p => p.day !== day), { ...plan(day), ...v }].sort((a, b) => a.day.localeCompare(b.day)).slice(-3);
  // أول شي: مهمة أو خطوة مشروع. لو انحذفت يرجع null
  function job(f, day) {
    if (!f) return null;
    const [id, i] = f.key.split('|');
    if (i === undefined) { const t = live('tasks').find(x => x.id === id); return t ? { key: id, title: t.title, done: !!t.done || !!t.move && t.move > day } : null; }
    const l = stepsOf(live('projects').find(p => p.id === id) || {}), n = l[+i]?.t === f.t ? +i : l.findIndex(x => x.t === f.t);
    return n < 0 ? null : { key: id + '|' + n, title: l[n].t, done: !!l[n].done };
  }
  const agenda = day => [...eventsOn(day).filter(e => e.time && !e.fixed && (!e.until || e.date === day)).map(e => ({ e, at: e.time })), ...classesOn(D(day).getDay()).filter(c => c.start).map(e => ({ e, at: e.start, cls: true }))].sort((a, b) => a.at.localeCompare(b.at));
  const left = p => p.pack.filter(x => !x.done).map(x => x.t);
  const nameOf = e => (e.kind === 'exam' && !/^اختبار/.test(e.title) ? 'اختبار ' : '') + e.title;
  // نفس الكلام يطلع في الصفحة وفي التذكير
  function hello(p) {
    const f = job(p.first, p.day), x = agenda(p.day)[0], l = left(p);
    return [f && !f.done && `أول شي: ${f.title}.`, x && `${f && !f.done ? 'وعندك' : 'عندك'} ${nameOf(x.e)} ${t12(x.at)}.`, l.length && `باقي تجهز: ${l.join('، ')}.`].filter(Boolean).join(' ') || 'ما عندك مواعيد اليوم.';
  }
  const wakes = () => all().filter(p => p.wake && p.day >= today()).map(p => ({ wake: true, date: p.day, time: p.wake, text: hello(p) }));

  /* ---------- بكرة أول ما تقوم ---------- */
  const tabs = at => !isOn('brain') ? '' : `<nav class="seg" aria-label="قبل النوم">${[['', 'بكرة أول ما تقوم'], ['/empty', 'فرّغ راسك']].map(([h, t]) => `<a href="#night${h}"${h === at ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  const todo = (x, act, off) => `<li><button type="button" class="tick c-green" ${act} aria-pressed="${!!x.done}" aria-label="${esc(x.t)}">${x.done ? icon('habits') : ''}</button><span${x.done ? ' class="did"' : ''}>${esc(x.t)}</span><button type="button" class="x" ${off} aria-label="شيل ${esc(x.t)}">${icon('close')}</button></li>`;
  const form = (name, label, hint) => `<form class="inline" data-form="${name}"><label for="new${name}">${label}</label><input id="new${name}" type="text" autocomplete="off" enterkeyhint="done" placeholder="${hint}"><button class="sq">أضف</button></form>`;
  const box = (t, body) => `<section class="box"><h2>${t}</h2>${body}</section>`;
  function morning() {
    const day = nextDay(), p = plan(day), old = past(day), l = agenda(day), x = l[0], f = job(p.first, day), last = old.find(o => o.wake)?.wake, kit = old.find(o => o.pack.length)?.pack || [];
    const em = `<em>${p.wake ? 'قم ' + t12(p.wake) : 'متى تقوم؟'}</em>`, then = l.slice(1, 3).map(o => `${nameOf(o.e)} ${t12(o.at)}`);
    const text = x && `${em}<strong>${esc(nameOf(x.e))}</strong><b>${t12(x.at)}</b><small>${esc(join([x.cls && 'محاضرة', x.e.place, x.e.with && 'مع ' + x.e.with]))}</small>${then.length ? `<small>وبعدها ${esc(then.join('، '))}</small>` : ''}${stick(x.cls ? 'week' : x.e.kind === 'exam' ? 'exams' : 'appt', 'big')}`;
    const card = !x ? `<div class="near">${em}<strong>ما عندك مواعيد</strong><small>صباحك لك.</small>${stick('night', 'big')}</div>` : x.cls ? btn('classes', x.e.id, 'near', text) : eventBtn(x.e, 'near', text);
    // الوقت المقترح ينحسب من أول موعد إذا كان قبل الظهر، ومن آخر مرة
    const early = x && x.at < NOON ? [[60, 'قبلها بساعة'], [90, 'بساعة ونص'], [120, 'بساعتين']].map(([n, t]) => [mins(x.at) - n, t]).filter(o => o[0] >= 180).map(([m, t]) => [clockOf(m), t]) : [];
    const picks = [...(last && !early.some(o => o[0] === last) ? [[last, 'مثل آخر مرة']] : []), ...early], own = p.wake && !picks.some(o => o[0] === p.wake);
    const todos = f ? [] : k.todos().filter(t => t.due && t.due <= day).slice(0, 4);
    return tabs('') + `<p class="hint">${dlong(day)}</p><div class="cols"><div>${card}
<div class="wakes" role="group" aria-label="متى تقوم">${picks.map(([t, name]) => `<button type="button" data-wake="${t}" aria-pressed="${t === p.wake}"><b>${t12(t)}</b><small>${name}</small></button>`).join('')}<label${own ? ' class="on"' : ''}><input type="time" id="wake" dir="ltr" value="${own ? p.wake : ''}" aria-label="وقت تختاره"><small>${picks.length ? 'وقت ثاني' : 'اختر الوقت'}</small></label></div>
${p.wake ? `<section class="hello"><h3>وهذا اللي يوصلك الصبح</h3><div><img src="icon-192.png" alt="" width="44" height="44"><p><b>صباح الخير</b><small>${t12(p.wake)}</small><span>${esc(hello(p))}</span></p></div><p class="calm">${k.told() ? 'هذا تذكير وممكن يتأخر كم دقيقة، فخل المنبه من جوالك.' : 'عشان يوصلك، <a href="#prefs">فعّل التنبيهات من الإعدادات</a>. وخل المنبه من جوالك.'}</p></section>` : ''}</div>
<div>${box('أول شي تسويه', f ? `<ul class="steps">${todo({ t: f.title, done: f.done }, f.done ? 'disabled' : `data-finish="${esc(f.key)}"`, 'data-nofirst')}</ul>` : `${todos.length ? `<div class="hints"><small>من مهامك، اضغط واختر</small>${todos.map(t => `<button type="button" data-first="${esc(t.key)}">${esc(t.title)}</button>`).join('')}</div>` : ''}${form('first', 'أول شي تسويه', 'اكتب شي واحد تبدأ به')}`)}
${box('جهّز الليلة', `${p.pack.length ? `<ul class="steps">${p.pack.map((o, i) => todo(o, `data-pack="${i}"`, `data-unpack="${i}"`)).join('')}</ul>` : kit.length ? `<p class="calm">آخر مرة جهزت: ${esc(kit.map(o => o.t).join('، '))}.</p><button type="button" class="sq" id="samepack">جهّز نفسها</button>` : '<p class="calm">اكتب اللي تبي تلقاه جاهز الصبح.</p>'}${form('pack', 'وش تجهز', 'اكتب شي تجهزه')}`)}</div></div>`;
  }

  /* ---------- فرّغ راسك ---------- */
  const when = x => x.type === 'reply' ? 'ذكرني ' + label(x.v.due) : x.v.date ? join([label(x.v.date), x.v.time && t12(x.v.time)]) : '';
  const row = (x, i) => {
    const kinds = [...new Set([x.auto, 'task', 'appt', 'idea', 'note'])].filter(t => t === x.auto || canAdd(t)), hit = x.col === 'events' && x.v.time ? clashes(x.v)[0] : null;
    return `<li class="k-${x.type}">${stick(ART[x.type])}<div><strong>${esc(x.title)}</strong><p><span class="pick"><select data-as="${i}" aria-label="وين يروح: ${esc(x.title)}">${kinds.map(t => `<option value="${t}"${t === x.type ? ' selected' : ''}${t === 'appt' && !x.dated ? ' disabled' : ''}>${NAME[t]}</option>`).join('')}</select>${icon('down')}</span><small>${esc(when(x))}</small></p>${hit ? `<small class="late">نفس وقت ${esc(hit.title)}</small>` : ''}</div></li>`;
  };
  const sorted = l => l.length ? `<h2>كل سطر يروح لمكانه</h2><p class="calm">اضغط على النوع إذا تبي تغيره. والموعد لازم تكتب يومه في السطر.</p><ul class="sorted">${l.map(row).join('')}</ul><button type="button" class="go wide" id="keepall">${l.length === 1 ? 'احفظه' : 'احفظها كلها'}</button>` : '';
  const count = n => n === 1 ? 'سطر واحد' : n === 2 ? 'سطرين' : n + (n <= 10 ? ' سطور' : ' سطر');
  const empty = kept => tabs('/empty') + (kept ? `<section class="rest-well">${stick('night', 'big')}<h2>كله محفوظ، نم مرتاح</h2><p class="calm">${count(kept.length)}، وكل واحد في مكانه.</p><div class="acts"><a class="go" href="#night">جهّز بكرة</a><button type="button" class="sq" id="morehead">اكتب شي ثاني</button></div></section><ul class="sorted">${kept.map(x => `<li class="k-${x.type}">${stick(ART[x.type])}<a href="#${PAGE[x.type]}"><strong>${esc(x.title)}</strong><p><span class="tag">${NAME[x.type]}</span><small>${esc(when(x))}</small></p></a></li>`).join('')}</ul>`
    : `<label class="brain"><span>اكتب كل اللي شاغل بالك، كل شي في سطر</span><textarea id="brain" rows="6" enterkeyhint="enter"></textarea></label><section id="sorted"></section>`);

  /* ---------- في صفحة اليوم ---------- */
  const evening = () => nowTime() >= DUSK || nowTime() < DAWN;
  const dawn = () => { if (!isOn('dawn')) return null; const t = nowTime(), p = plan(today()), f = t >= DAWN && t < NOON ? job(p.first, today()) : null; return f && !f.done ? f : null; };
  function strip() {
    const t = nowTime();
    if (!isOn('night')) return '';
    if (evening()) {
      const p = plan(nextDay()), f = job(p.first, p.day), set = join([p.wake && 'قم ' + t12(p.wake), f && !f.done && 'أول شي: ' + f.title]);
      return `<section class="eve">${stick('night')}<div><h2>قبل النوم</h2>${set ? `<small>${esc(set)}</small>` : ''}</div>${isOn('brain') ? '<a class="sq" href="#night/empty">فرّغ راسك</a>' : ''}<a class="sq" href="#night">${set ? 'خطة بكرة' : 'جهّز بكرة'}</a></section>`;
    }
    const f = dawn(), p = plan(today()), l = t < NOON && isOn('dawn') ? p.pack.map((x, i) => ({ ...x, i })).filter(x => !x.done) : [];
    if (!f && !l.length) return '';
    const li = (act, title, sub) => `<li><button type="button" class="tick c-green" ${act} aria-pressed="false" aria-label="خلصت: ${esc(title)}"></button><span><strong>${esc(title)}</strong><small>${sub}</small></span></li>`;
    return `<section class="best dawn"><h2>صباح الخير</h2><ol>${f ? li(`data-finish="${esc(f.key)}"`, f.title, 'أول شي تسويه') : ''}${l.map(x => li(`data-pack="${x.i}" data-night="${p.day}"`, x.t, 'ما جهزته أمس')).join('')}</ol></section>`;
  }
  return { morning, empty, sorted, strip, dawn, plan, past, change, wakes };
}
