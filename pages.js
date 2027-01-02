// أقسام الموقع الجديدة: المهام، وأهم 3 اليوم، والتقويم بالساعات، وصفحة الشخص، وأرقام الشهر، وسلة المحذوفات، والأجهزة.
// كل دالة ترجع نص الصفحة بس. الضغط والحفظ في app.js، والأدوات المشتركة تجي في k.
import { D, DAYS, MON, plus, diff, today, nowTime, t12, span, dlong, dshort, days, away, iso, weekStart, repeats, repText, times, mins, slot, lanes } from './days.js?v=57';

export default function pages(k) {
  const { data, esc, icon, btn, join, empty, stepsOf, active, waiting, awaiting, eventsOn, classesOn, projOf, catOf, emailOf, isOn, live } = k;
  const head = (t, more = '') => `<div class="head"><h2>${t}</h2>${more}</div>`;

  /* ---------- المهام ---------- */
  // خطوات المشاريع اللي لها تاريخ تطلع مع المهام، وتخلص من هنا أو من صفحة المشروع
  const dueOf = t => t.move || t.date || '';
  const todos = k.memo(() => [
    ...live('tasks').filter(t => !t.done).map(t => ({ key: t.id, title: t.title, due: dueOf(t), time: dueOf(t) && t.time || '', sub: join([dueOf(t) && t.time && t12(t.time), projOf(t)?.title, repText({ ...t, date: t.date || today() })]), note: t.note, tag: catOf(t), edit: `data-edit="tasks" data-id="${esc(t.id)}"`, order: t.created || '' })),
    ...active().flatMap(p => stepsOf(p).map((x, i) => ({ x, i })).filter(o => !o.x.done && o.x.due).map(({ x, i }) => ({ key: p.id + '|' + i, step: true, title: x.t, due: x.due, time: '', sub: 'خطوة في ' + p.title, href: '#projects/' + encodeURIComponent(p.id), order: String(i).padStart(3, '0') })))
  ].sort((a, b) => k.order(a.due || '9', b.due || '9') || k.order(a.time || '9', b.time || '9') || k.order(a.order, b.order)), 'tasks', 'projects', 'cats', 'prefs');
  const todoRow = (t, when) => {
    const late = t.due && t.due < today(), text = `<strong>${esc(t.title)}</strong><small>${esc(join([when && t.due && !late ? (diff(today(), t.due) < 2 ? away(diff(today(), t.due)) : diff(today(), t.due) < 7 ? DAYS[D(t.due).getDay()] : dshort(t.due)) : '', t.sub, t.note]))}</small>`;
    return `<li class="swipe" data-sw="${esc(t.key)}"><div class="under" aria-hidden="true"><b>${icon('habits')}خلصت</b><b>بكرة${icon('agenda')}</b></div><div class="top"><button type="button" class="tick c-green" data-finish="${esc(t.key)}" aria-pressed="false" aria-label="خلصت: ${esc(t.title)}"></button>${t.href ? `<a class="body" href="${esc(t.href)}">${text}</a>` : `<button type="button" class="body" ${t.edit}>${text}</button>`}${late ? `<span class="tag late">متأخرة ${days(-diff(today(), t.due))}</span>` : ''}<button type="button" class="sq tmr" data-tmr="${esc(t.key)}">بكرة</button></div></li>`;
  };
  const doneRow = t => `<li><div class="top"><button type="button" class="tick c-green" data-undone="${esc(t.id)}" aria-pressed="true" aria-label="رجّعها: ${esc(t.title)}">${icon('habits')}</button>${btn('tasks', t.id, 'body', `<strong class="did">${esc(t.title)}</strong><small>${t.doneAt ? 'خلصت ' + away(diff(today(), t.doneAt)) : ''}</small>`)}</div></li>`;
  const todayTodos = () => todos().filter(t => t.due && t.due <= today());
  function tasks(only) {
    const all = todos(), t = today(), end = plus(t, 7), done = data.tasks.filter(x => x.done).sort((a, b) => String(b.doneAt).localeCompare(String(a.doneAt))).slice(0, 40);
    const part = (name, l, when) => l.length ? `<h3 class="group flat">${name}</h3><ul class="todo">${l.map(x => todoRow(x, when)).join('')}</ul>` : '';
    const few = (name, l, no) => head(name) + (l || `<div class="empty">${icon('tasks')}<p>${no}</p></div>`), late = all.filter(x => x.due && x.due < t);
    if (only === 'late') return few('مهام متأخرة', late.length ? `<ul class="todo">${late.map(x => todoRow(x)).join('')}</ul>` : '', 'ما عليك شي متأخر.');
    if (only === 'week') return few('مهام هالأسبوع', part('متأخرة', late) + part('اليوم', all.filter(x => x.due === t)) + part('خلال 7 أيام', all.filter(x => x.due > t && x.due <= end), 1), 'ما عليك مهام خلال 7 أيام.');
    if (only === 'done') return few('مهام خلصت', done.length ? `<ul class="todo">${done.map(doneRow).join('')}</ul>` : '', 'ما خلصت مهام للحين.');
    return head('المهام') + `<form class="inline" data-form="task"><label for="newtask">مهمة جديدة</label><input id="newtask" type="text" autocomplete="off" enterkeyhint="done" placeholder="اكتب المهمة، ومتى إذا لها وقت"><button class="go">أضف</button></form>`
      + (all.length ? (k.swiped() ? '' : '<p class="calm touch">اسحب المهمة يمين يعني خلصت، ويسار يعني بكرة.</p>')
        + part('اليوم', all.filter(x => x.due && x.due <= t)) + part('خلال 7 أيام', all.filter(x => x.due > t && x.due <= end), 1) + part('بعدين', all.filter(x => x.due > end), 1) + part('بدون تاريخ', all.filter(x => !x.due))
        : `<div class="empty">${icon('tasks')}<p>ما عليك مهام. اكتب فوق أي شي لازم تسويه، ومتى إذا له وقت.</p></div>`)
      + (done.length ? `<details><summary>خلصت (${done.length})</summary><ul class="todo">${done.map(doneRow).join('')}</ul></details>` : '');
  }

  /* ---------- أهم 3 اليوم ---------- */
  // الترتيب: اللي ينتظره منك أحد، ثم أقرب تسليم، ثم المتأخر. مشروع واحد ما ياخذ أكثر من سطر
  function best() {
    if (!isOn('best')) return [];
    const t = today(), now = nowTime(), off = data.prefs.find(p => p.id === 'top'), hidden = new Set([...(off?.day === t ? off.off : []), k.dawn()?.key]), l = [], used = new Set();
    const put = (rank, key, title, why, act, project) => { if (!hidden.has(key)) l.push({ rank, key, title, why, act, project }); };
    const meets = eventsOn(t).filter(e => e.time && e.time > now && e.with);
    for (const r of waiting()) if (r.due && r.due <= t) {
      const m = meets.find(e => r.from && k.namesOf(e).some(n => k.norm(n) === k.norm(r.from))), n = -diff(t, r.due);
      put(200 + (m ? 100 : 0) + n, 'r:' + r.id, r.title, m ? `${r.from} ينتظرها، ومعاكم موعد الساعة ${t12(m.time)}` : join([(r.from || 'فيه أحد') + ' ينتظر ردك', n > 0 && 'متأخر ' + days(n)]), 'href="#replies"');
    }
    if (isOn('exams')) for (const e of data.events) if (e.kind === 'exam' && e.date >= t && diff(t, e.date) <= 5 && !(e.date === t && e.time && e.time <= now)) {
      const n = diff(t, e.date);
      put(150 - n * 6, 'e:' + e.id, 'راجع ' + e.title, n ? `اختبارك ${away(n)}` : `اختبارك اليوم${e.time ? ' الساعة ' + t12(e.time) : ''}`, 'href="#exams"');
    }
    for (const p of active()) {
      const i = stepsOf(p).findIndex(x => !x.done), x = stepsOf(p)[i], n = p.due ? diff(t, p.due) : 99;
      if (x && n <= 5) put(148 - n * 6, `${p.id}|${i}`, x.t, n < 0 ? `فات تسليم ${p.title} ${away(n)}` : `تسليم ${p.title} ${away(n)}`, `href="#projects/${esc(encodeURIComponent(p.id))}"`, p.id);
    }
    for (const x of todayTodos()) {
      const n = -diff(t, x.due);
      put(n ? 110 + Math.min(n, 9) : x.step ? 90 : 100, x.key, x.title, n ? `${x.step ? x.sub + '، ' : ''}متأخرة ${days(n)}` : x.step ? x.sub : join(['عليك اليوم', x.sub]), x.href ? `href="${esc(x.href)}"` : 'href="#tasks"', x.step && x.key.split('|')[0]);
    }
    for (const r of awaiting()) if (k.ripe(r)) put(50, 'w:' + r.id, 'تابع مع ' + (r.from || 'اللي تنتظر رده'), 'ما جاك رد على: ' + r.title, 'href="#replies"');
    return l.sort((a, b) => b.rank - a.rank).filter(x => { const key = x.project || x.key; return !used.has(key) && used.add(key); }).slice(0, 3);
  }
  function top3() {
    const l = best();
    if (!l.length) return '';
    // اللي تأخر يبان بلون ثاني
    const why = x => esc(x.why).replace(/(?:متأخرة?|فات) [^،]+/, '<em>$&</em>');
    return `<section class="best"><h2>${l.length === 3 ? 'أهم 3 اليوم' : l.length === 2 ? 'أهم شيئين اليوم' : 'أهم شي اليوم'}</h2><ol>${l.map(x => `<li><button type="button" class="tick c-green" data-top="${esc(x.key)}" aria-pressed="false" aria-label="خلصت: ${esc(x.title)}"></button><a ${x.act}><strong>${esc(x.title)}</strong><small>${why(x)}</small></a></li>`).join('')}</ol></section>`;
  }

  /* ---------- التقويم بالساعات ---------- */
  const PX = 56; // ارتفاع الساعة
  function hours(sel, wide) {
    const n = wide ? 7 : 3, a = wide ? weekStart(sel) : sel, list = Array.from({ length: n }, (_, i) => plus(a, i)), t = today();
    const cols = list.map(s => ({ s, timed: [...eventsOn(s).filter(e => e.time && !e.until), ...classesOn(D(s).getDay()).filter(c => c.start)], day: [...eventsOn(s).filter(e => !e.time || e.until).map(e => [k.tone(e), e.title, e]), ...k.projectsOn(s).map(p => ['appt', 'تسليم: ' + p.title, null, '#projects/' + encodeURIComponent(p.id)]), ...todos().filter(x => s === t ? x.due && x.due <= t : x.due === s && s > t).map(x => ['other', x.title, null, x.href || '#tasks'])] }));
    const all = cols.flatMap(c => c.timed.map(slot)), from = Math.min(8, ...all.map(x => Math.floor(x[0] / 60))), to = Math.max(20, ...all.map(x => Math.ceil(x[1] / 60))), y = m => (m / 60 - from) * PX;
    const block = (s, [x, i, of]) => {
      const [p, q] = slot(x), h = Math.max(24, y(q) - y(p) - 2), cls = x.start ? 'c-gray' : k.tone(x), box = `style="top:${y(p)}px;height:${h}px;inset-inline-start:${i / of * 100}%;width:calc(${100 / of}% - 3px)"`, text = `<b>${esc(x.title)}</b>${h > 44 ? `<small>${t12(x.time || x.start)}</small>` : ''}`, name = ` aria-label="${esc(x.title)}، ${dlong(s)}، ${span(x.time || x.start, x.end)}"`;
      if (x.start) return `<button type="button" class="ev ${cls}" ${box} data-edit="classes" data-id="${esc(x.id)}"${name}>${text}</button>`;
      if (x.fixed) return `<div class="ev ${cls}" ${box}${name} role="img">${text}</div>`;
      const drag = isOn('drag') ? ` data-drag="${esc(x.id)}" data-from="${s}"${repeats(x) ? ' data-again' : ''}` : '';
      return k.kindOf(x) === 'appt' && isOn('meet') ? `<a class="ev ${cls}" ${box}${drag}${name} draggable="false" href="#meet/${esc(encodeURIComponent(x.id))}">${text}</a>` : `<button type="button" class="ev ${cls}" ${box}${drag}${name} data-edit="events" data-id="${esc(x.id)}">${text}</button>`;
    };
    const any = cols.some(c => c.day.length), h = (to - from) * PX;
    const chip = ([cls, title, e, href]) => e?.fixed ? `<span class="pill ${cls}">${esc(title)}</span>` : e ? (k.kindOf(e) === 'appt' && isOn('meet') ? `<a class="pill ${cls}" href="#meet/${esc(encodeURIComponent(e.id))}">${esc(title)}</a>` : `<button type="button" class="pill ${cls}" data-edit="events" data-id="${esc(e.id)}">${esc(title)}</button>`) : `<a class="pill ${cls}" href="${esc(href)}">${esc(title)}</a>`;
    return `<div class="hours" style="--n:${n}"><div class="hd"><i></i>${cols.map(c => `<button type="button" data-pickday="${c.s}"${c.s === t ? ' class="now"' : ''} aria-label="${dlong(c.s)}"><small>${DAYS[D(c.s).getDay()].replace('ال', '')}</small><b>${+c.s.slice(8)}</b></button>`).join('')}</div>
${any ? `<div class="hd all"><small>بدون وقت</small>${cols.map(c => `<div>${c.day.slice(0, 3).map(chip).join('')}${c.day.length > 3 ? `<button type="button" class="more" data-pickday="${c.s}">+${c.day.length - 3}</button>` : ''}</div>`).join('')}</div>` : ''}
<div class="plot" id="plot" data-first="${from}" data-px="${PX}" style="height:${h}px"><div class="rule">${Array.from({ length: to - from }, (_, i) => `<small style="top:${i * PX}px">${t12(String(from + i).padStart(2, '0') + ':00').replace(':00', '')}</small>`).join('')}</div>${cols.map(c => `<div class="lane" data-lane="${c.s}" style="background-size:100% ${PX}px">${lanes(c.timed).map(x => block(c.s, x)).join('')}${c.s === t && mins(nowTime()) / 60 >= from && mins(nowTime()) / 60 <= to ? `<i class="nowline" style="top:${y(mins(nowTime()))}px"></i>` : ''}</div>`).join('')}</div></div>
<p class="calm">اضغط على وقت فاضي وتضيف فيه موعد.${!isOn('drag') ? '' : ` وعشان تنقل موعد، ${matchMedia('(pointer:coarse)').matches ? 'اضغط عليه مطولًا ثم اسحبه' : 'اسحبه لوقته الجديد'}.`}</p>`;
  }

  /* ---------- صفحة الشخص ---------- */
  // رقم الاتصال، ورقم الواتساب إذا كان جوال أو معه مفتاح الدولة
  const phoneOf = p => {
    const n = String(p.phone || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, '').replace(/^00/, '+'), wa = /^05\d{8}$/.test(n) ? '966' + n.slice(1) : /^\+\d{9,15}$/.test(n) ? n.slice(1) : /^966\d{9}$/.test(n) ? n : '';
    return { tel: wa ? '+' + wa : n, wa };
  };
  const letter = p => esc([...String(p.name || '').replace(/^(د|م|أ)\.\s*/, '').trim()][0] || '؟');
  function person(p) {
    const t = today(), mine = data.events.filter(e => k.namesOf(e).some(n => k.isWith(p, n))), l = [], replies = live('replies').filter(r => k.isWith(p, r.from, r.email) && (!r.wait || isOn('await')));
    const put = (d, text, href, sub = '') => d && l.push({ d, text, href, sub });
    for (const e of mine) {
      const href = k.kindOf(e) === 'appt' && isOn('meet') ? '#meet/' + encodeURIComponent(e.id) : '#agenda', talked = (e.points || []).filter(x => x.done).map(x => x.t);
      const back = repeats(e) ? times(e, plus(t, -120), 60).filter(s => s <= t).slice(-6) : e.date <= t ? [e.date] : [];
      back.forEach(s => put(s + (e.time || ''), e.title, href, talked.length ? 'تكلمتوا عن: ' + talked.join('، ') : join([span(e.time, e.end), e.place])));
      const s = k.nextOf(e);
      if (s && !back.includes(s)) put(s + (e.time || ''), e.title, href, join([e.time && span(e.time, e.end), e.place]));
    }
    for (const r of replies) {
      const at = k.mailDay(r) || (r.created ? iso(new Date(r.created)) : '');
      if (at) put(at, (r.wait ? 'أرسلت له: ' : 'وصلك منه: ') + r.title, '#replies');
      (r.nudged || []).forEach(d => put(d, 'تابعته على: ' + r.title, '#replies'));
      if (r.done && r.doneAt) put(r.doneAt, (r.wait ? 'رد عليك: ' : 'رديت عليه: ') + r.title, '#replies');
    }
    const key = k.norm(p.name).split(' ').filter(w => w.length > 2 && w !== 'د.').join(' ');
    if (key) live('notes').filter(n => k.norm(`${n.title || ''} ${n.body}`).includes(key)).forEach(n => put(n.updated && iso(new Date(n.updated)), 'ملاحظة: ' + (n.title || String(n.body).split('\n')[0].slice(0, 80)), '#notes'));
    l.sort((a, b) => b.d.localeCompare(a.d));
    const met = new Set(mine.flatMap(e => repeats(e) ? times(e, e.date, 400).filter(s => s < t) : e.date < t || e.date === t && k.over(e, t) ? [e.date] : [])), last = [...met].sort().at(-1), open = replies.filter(r => !r.done && !r.wait).length, ask = replies.filter(r => !r.done && r.wait).length;
    const { tel, wa } = phoneOf(p), acts = [tel && `<a class="sq" href="tel:${tel}">اتصل</a>`, wa && `<a class="sq" href="https://wa.me/${wa}" target="_blank" rel="noopener">واتساب</a>`, p.email && `<a class="sq" href="mailto:${esc(encodeURIComponent(p.email).replace(/%40/g, '@'))}">إيميل</a>`, /^https:\/\//i.test(p.social || '') && `<a class="sq" href="${esc(p.social)}" target="_blank" rel="noopener">حسابه</a>`].filter(Boolean);
    return `<a class="lnk up" href="#people">كل الأشخاص</a><div class="head who"><span class="face" aria-hidden="true">${letter(p)}</span><div><h2>${esc(p.name)}</h2><small>${esc(p.role || '')}</small></div>${btn('people', p.id, 'sq', 'تعديل')}</div>
<div class="acts reach">${acts.join('')}<button type="button" class="${acts.length ? 'sq' : 'go'}" data-new="appt" data-with="${esc(p.name)}">أضف موعد معه</button></div>
${p.note ? `<p class="about">${k.rich(p.note)}</p>` : ''}<div class="stats wide nums"><div><b>${met.size}</b><small>${met.size > 10 || !met.size ? 'لقاء' : 'لقاءات'}</small></div>${last ? `<div><b class="word">${last === t ? 'اليوم' : last === plus(t, -1) ? 'أمس' : 'قبل ' + days(diff(last, t))}</b><small>آخر لقاء</small></div>` : ''}<div${open ? ' class="bad"' : ''}><b>${open}</b><small>ينتظر ردك</small></div><div><b>${ask}</b><small>تنتظر رده</small></div></div>
<h3 class="group flat">كل اللي بينكم</h3>${l.length ? `<ol class="line">${l.slice(0, 60).map(x => { const d = x.d.slice(0, 10), after = d > t; return `<li${after ? ' class="next-up"' : d === t ? ' class="on"' : ''}><b>${after || diff(d, t) < 2 ? away(diff(t, d)) + '، ' : ''}${dlong(d)}</b><a href="${esc(x.href)}">${esc(x.text)}</a>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</li>`; }).join('')}</ol>` : '<p class="calm">ما فيه مواعيد ولا ردود باسمه. أول ما تضيفها تطلع هنا بالترتيب.</p>'}`;
  }

  /* ---------- أرقام الشهر ---------- */
  const inMonth = ym => d => !!d && String(d).slice(0, 7) === ym;
  // upto: لين أي يوم منه، عشان نقارن نفس الأيام
  function count(ym, upto = 31) {
    const inMine = inMonth(ym), inside = d => inMine(d) && +String(d).slice(8, 10) <= upto, done = [], late = new Set(), t = today();
    const see = (key, due, at) => { if (at && inside(at)) done.push(at); if (due && inside(due) && (at ? at > due : due < t)) late.add(key); };
    live('tasks').forEach(x => { (x.history || []).forEach(d => inside(d) && done.push(d)); see('t' + x.id, x.done ? x.date : dueOf(x), x.done && x.doneAt); });
    live('replies').filter(r => !r.wait).forEach(r => see('r' + r.id, r.due, r.done && r.doneAt));
    live('projects').forEach(p => stepsOf(p).forEach((x, i) => see(p.id + i, x.due, x.done && x.doneAt)));
    const [y, m] = ym.split('-').map(Number), last = new Date(y, m, 0).getDate(), time = {};
    let meets = 0;
    for (let i = 1; i <= Math.min(last, upto); i++) {
      const s = ym + '-' + String(i).padStart(2, '0');
      for (const e of eventsOn(s)) {
        if (e.fixed || e.until || !k.over(e, s)) continue;
        meets++;
        if (!e.time || !e.end) continue;
        const [a, z] = slot(e), name = projOf(e)?.title || catOf(e)?.name || { appt: 'مواعيد ثانية', exam: 'اختبارات', other: 'شخصي' }[k.kindOf(e)];
        time[name] = (time[name] || 0) + (z - a) / 60;
      }
    }
    const logs = live('logs').filter(l => inside(l.date)).reduce((n, l) => n + (+l.hours || 0), 0);
    if (logs) time['التدريب'] = logs;
    return { done, late: late.size, meets, logs, time: Object.entries(time).sort((a, b) => b[1] - a[1]) };
  }
  function month(back) {
    const now = new Date(), at = n => iso(new Date(now.getFullYear(), now.getMonth() + n, 1)).slice(0, 7), ym = at(back), x = count(ym), w = count(at(back - 1)), name = MON[+ym.slice(5) - 1], old = MON[+at(back - 1).slice(5) - 1];
    const r = n => Math.round(n * 10) / 10, any = w.done.length || w.meets || w.logs || w.late;
    const box = (n, label, was, cls = '') => `<div${cls ? ` class="${cls}"` : ''}><b>${n}</b><small>${label}</small>${any ? `<i>${old}${back ? '' : ' كله'} ${was}</i>` : ''}</div>`;
    const top = x.time[0]?.[1] || 1, wd = {};
    [...x.done, ...w.done].forEach(d => { const i = D(d).getDay(); wd[i] = (wd[i] || 0) + 1; });
    const best = Object.entries(wd).sort((a, b) => b[1] - a[1]), sum = x.done.length + w.done.length;
    return `<div class="head"><h2>أرقامك في ${name}${ym.slice(0, 4) !== String(now.getFullYear()) ? ' ' + ym.slice(0, 4) : ''}</h2><button type="button" class="sq" data-mback="-1">اللي قبله</button>${back ? '<button type="button" class="sq" data-mback="1">اللي بعده</button>' : ''}</div>
<div class="stats wide nums">${box(x.done.length, 'خلصت', w.done.length)}${box(x.meets, x.meets > 10 || !x.meets ? 'موعد مضى' : 'مواعيد مضت', w.meets)}${box(x.late, x.late ? 'تأخر عن يومه' : 'ما تأخر شي', w.late, x.late ? 'bad' : '')}${x.logs || w.logs ? box(r(x.logs), 'ساعة تدريب', r(w.logs)) : ''}</div>
<p class="calm">"خلصت" تحسب المهام وخطوات المشاريع والردود.</p>
${x.time.length ? `<section class="box"><h2>وين راح وقتك</h2><p class="calm">من مواعيدك اللي كتبت لها بداية ونهاية، ومن سجل التدريب.</p><ul class="bars">${x.time.slice(0, 7).map(([t, n]) => `<li><span>${esc(t)}<b>${k.hoursText(r(n))}</b></span><i style="width:${n / top * 100}%"></i></li>`).join('')}</ul></section>` : ''}
${sum >= 8 && best[0][1] > (best[1]?.[1] || 0) ? `<section class="tip"><strong>أكثر يوم تنجز فيه: ${DAYS[best[0][0]]}</strong><small>${best[0][1]} من ${sum} شي خلصتها في ${old} و${name}</small></section>` : ''}`;
  }

  /* ---------- شهر بشهر ---------- */
  const monthAt = n => { const d = new Date(); return iso(new Date(d.getFullYear(), d.getMonth() + n, 1)).slice(0, 7); }, monthName = ym => MON[+ym.slice(5) - 1], lastDay = ym => new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate();
  // التزامك بالعادات: كم يوم سويتها من اللي تبيه، من أول يوم بدأت فيه
  function kept(ym, upto) {
    let want = 0, got = 0;
    const a = ym + '-01', z = ym + '-' + String(Math.min(upto, lastDay(ym))).padStart(2, '0');
    for (const h of live('habits')) {
      const did = [...new Set(h.done || [])].sort(), from = did[0] > a ? did[0] : a;
      if (!did[0] || did[0] > z) continue;
      const w = Math.max(1, Math.round((+h.goal || 7) * (diff(from, z) + 1) / 7));
      want += w; got += Math.min(w, did.filter(d => d >= from && d <= z).length);
    }
    return want ? Math.round(got / want * 100) : null;
  }
  const facts = (ym, upto) => { const c = count(ym, upto); return { ...c, all: c.done.length, habits: kept(ym, upto) }; };
  const WEEK = ['الأول', 'الثاني', 'الثالث', 'الرابع'], weekOf = d => Math.min(3, Math.floor((+d.slice(8, 10) - 1) / 7));
  const weeks = done => done.reduce((l, d) => { l[weekOf(d)]++; return l; }, [0, 0, 0, 0]);
  // [الهدف، نصه، وش وصلت له، تحقق؟]
  const AIM = {
    late: [n => n ? `اللي يتأخر ${n} أو أقل` : 'ما يتأخر شي', x => x.late, (v, n) => v <= n],
    all: [n => `أخلص ${n} أو أكثر`, x => x.all, (v, n) => v >= n],
    habits: [n => `ألتزم بعاداتي ${n}% أو أكثر`, x => x.habits ?? 0, (v, n) => v >= n]
  };
  const aimsOf = ym => (data.prefs.find(p => p.id === 'aims')?.[ym] || []).filter(a => AIM[a.k]);
  function versus(back) {
    const ym = monthAt(back), was = monthAt(back - 1), day = back ? 31 : +today().slice(8, 10), x = facts(ym, day), w = facts(was, day), name = monthName(ym), old = monthName(was), next = monthAt(back + 1), r = n => Math.round(n * 10) / 10;
    const nav = `<div class="head"><h2>${name} مقابل ${old}</h2><span class="trio"><button type="button" class="sq" data-mback="-1">اللي قبله</button>${back ? '<button type="button" class="sq" data-mback="1">اللي بعده</button>' : ''}</span></div>`;
    const key = `<p class="lgd vsk"><span><i></i>${name}</span><span><i></i>${old}${back ? '' : '، نفس الأيام'}</span></p>`, rows = [['خلصت', x.all, w.all, '', 1], ['التزامك بعاداتك', x.habits, w.habits, '%', 1], ['مواعيد رحت لها', x.meets, w.meets, '', 0], ['تأخر عن يومه', x.late, w.late, '', -1], ['ساعات التدريب', r(x.logs), r(w.logs), '', 1]].filter(v => v[1] !== null && v[2] !== null && (v[1] || v[2]));
    if (!rows.length) return nav + `<div class="empty">${icon('review')}<p>ما فيه أرقام في هالشهرين للحين. أول ما تخلص مهام وتروح لمواعيد تطلع المقارنة.</p></div>`;
    const cmp = ([t, a, b, u, good]) => { const m = Math.max(a, b), d = r(a - b), way = d > 0 ? 'up' : 'down'; return `<section class="card cmp"><div><strong>${t}</strong>${d ? `<span class="${good && (d > 0) === (good > 0) ? 'good' : good ? 'late' : 'soft'}" aria-label="${d > 0 ? 'زاد' : 'نقص'} ${Math.abs(d)}${u}">${icon(way)}<bdi>${Math.abs(d)}${u}</bdi></span>` : '<small>نفسه</small>'}</div>${[a, b].map(v => `<p>${v ? `<i style="width:${Math.max(1, v / m * 78)}%"></i>` : ''}<b><bdi>${v}${u}</bdi></b></p>`).join('')}</section>`; };
    const A = weeks(x.done), B = weeks(w.done), top = Math.max(...A, ...B), full = back ? 4 : weekOf(today()) + 1, done = A.slice(0, full), hi = Math.max(...done), best = done.indexOf(hi), only = hi > 0 && done.filter(n => n === hi).length === 1 && full > 1;
    const chart = top ? `<section class="card"><h3>اللي خلصته كل أسبوع</h3><div class="wkb" role="img" aria-label="${WEEK.map((t, i) => `الأسبوع ${t}: ${A[i]} مقابل ${B[i]}`).join('، ')}">${WEEK.map((t, i) => `<div><p><i style="height:${A[i] / top * 100}%"><b>${i < full ? A[i] : ''}</b></i><i style="height:${B[i] / top * 100}%"></i></p><small>الأسبوع ${i + 1}</small></div>`).join('')}</div>${key}</section>` : '';
    // أضعف أسبوع ينذكر إذا كان فيه سبب واضح: اختبارات
    const low = back && done.indexOf(Math.min(...done)), exams = low === false ? 0 : Array.from({ length: lastDay(ym) }, (_, i) => `${ym}-${String(i + 1).padStart(2, '0')}`).filter(s => weekOf(s) === low).reduce((n, s) => n + eventsOn(s).filter(e => e.kind === 'exam').length, 0);
    const tips = (only ? `<p class="nb g">${icon('up')}<span><b>أحسن أسبوع كان ${WEEK[best]}:</b> خلصت فيه ${hi}.</span></p>` : '') + (exams && low !== best ? `<p class="nb o">${icon('down')}<span><b>الأسبوع ${WEEK[low]} كان أقل:</b> وقتها عندك ${exams === 1 ? 'اختبار' : exams === 2 ? 'اختبارين' : exams + ' اختبارات'}.</span></p>` : '');
    const set = aimsOf(ym), goals = set.length ? `<section class="card aims"><h3>أهدافك في ${name}</h3><ul>${set.map(a => { const v = AIM[a.k][1](x), ok = AIM[a.k][2](v, a.n); return `<li><span>${AIM[a.k][0](a.n)}</span><b class="${ok ? 'good' : back || a.k === 'late' ? 'late' : 'soft'}">${back ? ok ? 'تحقق' : 'ما تحقق' : a.k === 'late' ? ok ? 'ماشي تمام' : 'تجاوزته' : ok ? 'وصلت' : `وصلت ${v}${a.k === 'habits' ? '%' : ''}`}</b></li>`; }).join('')}</ul></section>` : '';
    // أهداف الشهر الجاي، من أرقام هالشهر. تنعرض للشهر الحالي واللي قبله بس
    const on = aimsOf(next), ideas = [x.late ? { k: 'late', n: Math.floor(x.late / 2) } : null, x.all ? { k: 'all', n: Math.max(x.all, w.all) } : null, x.habits !== null ? { k: 'habits', n: Math.min(100, Math.max(50, Math.ceil(x.habits / 10) * 10)) } : null].filter(Boolean).map(a => on.find(o => o.k === a.k) || a);
    const ask = (back === -1 || !back && day > 14) && ideas.length ? `<section class="card aims"><h3>أهداف ${monthName(next)}</h3><p class="calm">علّم على اللي تبيه، ونوريك هنا وين وصلت.</p>${ideas.map(a => `<label class="chk"><input type="checkbox" data-aim="${a.k}" data-n="${a.n}" data-ym="${next}"${on.some(o => o.k === a.k) ? ' checked' : ''}><span>${AIM[a.k][0](a.n)}</span></label>`).join('')}</section>` : '';
    return nav + goals + key + `<div class="cmps">${rows.map(cmp).join('')}</div>` + chart + tips + ask;
  }

  /* ---------- خريطة العادة ---------- */
  function habitMap(h, cls) {
    const did = new Set(h.done || []), first = [...did].sort()[0], t = today(), n = innerWidth > 860 ? 26 : 18, a = plus(weekStart(t), -7 * (n - 1)), goal = +h.goal || 7;
    if (!first) return '';
    let cells = '', marks = '', month = '';
    for (let w = 0; w < n; w++) {
      const s = plus(a, w * 7), m = plus(s, 6).slice(0, 7);
      // أول شهر ينكتب إذا له مكان قبل اسم الشهر اللي بعده
      if (m !== month && w < n - 1 && (w || plus(s, 20).slice(0, 7) === m)) { marks += `<small style="grid-column:${w + 1}">${MON[+m.slice(5) - 1]}</small>`; month = m; }
      for (let d = 0; d < 7; d++) { const x = plus(s, d); cells += x > t ? '<i class="no"></i>' : `<i${did.has(x) ? ' class="on"' : ''}></i>`; }
    }
    // النسبة من أول أسبوع بدأت فيه، وهالأسبوع ينحسب بالأيام اللي مضت منه
    let want = 0, got = 0, from = weekStart(first) > a ? weekStart(first) : a, best = 0, run = 0;
    for (let w = from; w <= t; w = plus(w, 7)) {
      let c = 0;
      for (let d = 0; d < 7; d++) if (did.has(plus(w, d))) c++;
      const g = plus(w, 6) > t ? Math.min(goal, diff(w, t) + 1) : goal;
      want += g; got += Math.min(c, g);
    }
    if (goal === 7) for (let s = first; s <= t; s = plus(s, 1)) { run = did.has(s) ? run + 1 : 0; best = Math.max(best, run); }
    else for (let w = weekStart(first); w <= t; w = plus(w, 7)) { let c = 0; for (let d = 0; d < 7; d++) if (did.has(plus(w, d))) c++; if (c >= goal) best = Math.max(best, ++run); else if (plus(w, 6) < t) run = 0; }
    const long = goal === 7 ? days(best) : best === 1 ? 'أسبوع' : best === 2 ? 'أسبوعين' : best + (best <= 10 ? ' أسابيع' : ' أسبوع'), pc = Math.round(got / want * 100);
    return `<div class="map ${cls}" style="--w:${n}" role="img" aria-label="${esc(h.title)}: التزمت ${pc}% من هدفك"><div>${cells}</div><p>${marks}</p></div><small>التزمت <b>${pc}%</b> من هدفك${best > 1 ? '، وأطول التزام ' + long : ''}</small>`;
  }

  /* ---------- سلة المحذوفات والأجهزة ---------- */
  const NAMES = { events: 'موعد', classes: 'حصة بالجدول', notes: 'ملاحظة', links: 'رابط', people: 'شخص', replies: 'رد', habits: 'عادة', logs: 'يوم تدريب', projects: 'مشروع', files: 'ملف', ideas: 'فكرة', companies: 'بطاقة شركة', cats: 'تصنيف', songs: 'أغنية', mixes: 'بلاي ليست', tasks: 'مهمة', certs: 'شهادة', places: 'مكان', words: 'كلمة', loans: 'عرض تمويل', stocks: 'شركة تتابعها', trades: 'عملية وهمية', steps: 'خطوة', points: 'نقطة', pics: 'صورة', prefs: 'إعداد' };
  const KEEP = 30;
  function trash(list) {
    const l = [...list].sort((a, b) => b.at.localeCompare(a.at));
    return `<a class="lnk up" href="#prefs">الإعدادات</a>` + head('سلة المحذوفات', l.length ? '<button type="button" class="sq" id="emptybin">فضّها</button>' : '') + `<p class="calm">أي شي تحذفه يبقى هنا ${KEEP} يوم، وترجعه بضغطة. إلا الأغاني اللي رفعتها من جهازك.</p>`
      + (l.length ? `<ul class="list bin">${l.map(x => { const left = KEEP - diff(iso(new Date(x.at)), today()); return `<li><span><strong>${esc(String(x.v.title || x.v.name || x.v.body || x.v.did || NAMES[x.col] || '').split('\n')[0].slice(0, 90))}</strong><small>${NAMES[x.col] || ''}، حذفته ${away(-diff(iso(new Date(x.at)), today()))}</small><small${left < 7 ? ' class="late"' : ''}>${left > 0 ? 'ينحذف نهائيًا بعد ' + days(left) : 'ينحذف نهائيًا اليوم'}</small></span><button type="button" class="sq" data-back2="${esc(x.id)}">رجّعه</button></li>`; }).join('')}</ul>` : `<div class="empty">${icon('trash')}<p>السلة فاضية.</p></div>`);
  }
  const ago = at => { const m = Math.round((Date.now() - Date.parse(at)) / 60000); if (m < 5) return 'الحين'; const d = new Date(at), n = diff(iso(d), today()); return n < 2 ? `${away(-n)} ${t12(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'))}` : dshort(iso(d)); };
  function devices(list, me) {
    const l = list.filter(d => !d.off).sort((a, b) => (b.id === me) - (a.id === me) || String(b.seen).localeCompare(String(a.seen)));
    return `<section class="box" id="devices"><h3>الأجهزة الداخلة على حسابك</h3>${l.length ? `<ul class="list bin">${l.map(d => `<li><em>${icon(/ويندوز|ماك|لينكس|كمبيوتر/.test(d.name) ? 'laptop' : 'phone')}</em><span><strong>${esc(d.name)}</strong><small>${d.id === me ? 'هذا الجهاز' : 'آخر فتح ' + ago(d.seen)}</small></span>${d.id === me ? '' : `<button type="button" class="sq" data-kick="${esc(d.id)}">طلّعه</button>`}</li>`).join('')}</ul>` : ''}<p class="calm">ما عرفت جهاز منهم؟ طلّعه وغيّر رمزك.${data.prefs.find(p => p.id === 'alerts')?.on ? ' وإذا دخل جهاز جديد يوصلك إشعار.' : ''}</p>${l.length > 2 ? '<button type="button" class="sq" data-kick="all">طلّع كل الأجهزة الثانية</button>' : ''}</section>`;
  }

  return { letter, todos, todayTodos, todoRow, dueOf, tasks, top3, best, hours, person, month, versus, habitMap, trash, devices, NAMES, KEEP };
}
