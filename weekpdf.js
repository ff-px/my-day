// أسبوعك في صفحة A4 وحدة: ترسم على لوحة، وتنحط في ملف PDF ينفتح في أي جهاز. كل شي على جهازك، وما يطلع منه شي إلا إذا أرسلته.
import { D, DAYS, MON, plus, today, weekStart, t12, dshort } from './days.js?v=53';

// صورة وحدة في صفحة A4 وحدة: أبسط ملف PDF
export function pdf(jpg, w, h) {
  const enc = new TextEncoder(), parts = [], at = [];
  let size = 0;
  const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); size += b.length; };
  const obj = (n, head, body) => { at[n] = size; put(`${n} 0 obj\n${head}\n`); if (body) { put('stream\n'); put(body); put('\nendstream\n'); } put('endobj\n'); };
  const draw = enc.encode('q 595.28 0 0 841.89 0 0 cm /I Do Q');
  put('%PDF-1.4\n');
  put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
  obj(4, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`, jpg);
  obj(5, `<</Length ${draw.length}>>`, draw);
  const from = size;
  put(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(n => String(at[n]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${from}\n%%EOF\n`);
  const out = new Uint8Array(size);
  let n = 0;
  for (const p of parts) { out.set(p, n); n += p.length; }
  return out;
}

const PICKS = [['ev', 'المواعيد', 1], ['task', 'المهام', 1], ['exam', 'الاختبارات', 1], ['habit', 'العادات', 0], ['note', 'الملاحظات المثبتة', 0]];
const TONE = { exam: ['#7a3352', '#fff9f2'], cls: ['#dfe6d0', '#333f20'], appt: ['#f9dfc7', '#5f2c0c'], other: ['#efdfe8', '#5c2440'], off: ['#d9e6ea', '#173b46'] };

export default function weekpdf(k) {
  const { live, isOn, esc, icon, eventsOn, classesOn, todos, kindOf } = k;
  const on = Object.fromEntries(PICKS.map(x => [x[0], !!x[2]]));
  let back = 0, hide = false, out = null, busy = false;
  const shown = id => id === 'task' ? isOn('tasks') || isOn('projects') : id === 'exam' ? isOn('exams') : id === 'habit' ? isOn('habits') : id === 'note' ? isOn('notes') : true;
  const range = a => `${+a.slice(8)} ${MON[+a.slice(5, 7) - 1]} إلى ${dshort(plus(a, 6))}`;
  const clear = () => { if (out) URL.revokeObjectURL(out.url); out = null; };

  function collect() {
    const a = plus(weekStart(today()), 7 * back), t = today(), all = { ev: 0, task: 0, exam: 0 };
    const list = Array.from({ length: 7 }, (_, i) => {
      const s = plus(a, i);
      const ev = [...eventsOn(s).filter(e => !e.fixed || e.kind === 'off').map(e => ({ at: e.until && !e.fixed ? '' : e.time || '', title: e.title, place: e.place || '', tone: e.fixed ? 'off' : kindOf(e) })), ...classesOn(D(s).getDay()).map(c => ({ at: c.start || '', title: c.title, place: c.place || '', tone: 'cls' }))].sort((x, y) => x.at < y.at ? -1 : x.at > y.at ? 1 : 0);
      const task = [...todos().filter(x => x.due === s || s === t && x.due && x.due < a).map(x => ({ t: x.title })), ...live('tasks').filter(x => x.done && x.doneAt === s).map(x => ({ t: x.title, done: true }))];
      for (const e of ev) if (e.tone !== 'off') all[e.tone === 'exam' ? 'exam' : 'ev']++;
      all.task += task.length;
      return { s, ev, task };
    });
    return { a, list, all, habits: live('habits').map(h => ({ t: h.title, days: list.map(x => (h.done || []).includes(x.s)) })), notes: live('notes').filter(n => n.pinned).map(n => ({ t: n.title || '', b: String(n.body || '').replace(/\s+/g, ' ') })) };
  }

  async function build() {
    await Promise.all(['700 40px Rubik', '500 24px Rubik', '400 24px Cairo', '700 24px Cairo'].map(f => document.fonts.load(f, 'أسبوعي 12'))).catch(() => {});
    const x = collect(), W = 1240, H = 1754, Z = 1.5, c = document.createElement('canvas'), g = c.getContext('2d'), R = W - 70, L = 70;
    c.width = W * Z; c.height = H * Z; g.scale(Z, Z);
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.direction = 'rtl';
    const put = (t, px, y, font, ink, align = 'right', max = 1e4) => {
      g.font = font; g.fillStyle = ink; g.textAlign = align;
      let s = String(t);
      if (g.measureText(s).width > max) { while (s.length > 1 && g.measureText(s + '…').width > max) s = s.slice(0, -1); s = s.trimEnd() + '…'; }
      g.fillText(s, px, y);
      return g.measureText(s).width;
    };
    const box = (px, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(px, y, w, h, r); g.fill(); };
    const rule = (y, ink, w) => { g.fillStyle = ink; g.fillRect(L, y, R - L, w); };
    put('أسبوعي', R, 118, '700 58px Rubik', '#3a2430');
    put(`من ${DAYS[D(x.a).getDay()]} ${+x.a.slice(8)} ${MON[+x.a.slice(5, 7) - 1]} إلى ${DAYS[D(plus(x.a, 6)).getDay()]} ${dshort(plus(x.a, 6))}`, R, 162, '400 27px Cairo', '#674955');
    PICKS.slice(0, 3).filter(p => on[p[0]] && shown(p[0])).reverse().forEach(([id, name], i) => { box(L + i * 142, 62, 128, 104, 16, { ev: '#f9dfc7', task: '#efdfe8', exam: '#dfe6d0' }[id]); put(x.all[id], L + i * 142 + 64, 114, '700 38px Rubik', '#3a2430', 'center'); put(name, L + i * 142 + 64, 148, '500 22px Cairo', '#3a2430', 'center'); });
    rule(196, '#7a3352', 4);

    const task = on.task && shown('task'), ev = d => d.ev.filter(e => e.tone === 'exam' ? on.exam : on.ev || e.tone === 'off' && on.ev);
    const habits = on.habit && shown('habit') ? x.habits.slice(0, 10) : [], notes = on.note && shown('note') ? x.notes.slice(0, 6) : [];
    const foot = (habits.length ? 62 + habits.length * 38 : 0) + (notes.length ? 62 + notes.length * 40 : 0), y0 = 200, y1 = H - 84 - foot, room = y1 - y0 - 7 * 22;
    const size = x.list.map(d => Math.max(ev(d).length, task ? d.task.length : 0, 1));
    let u = 58, cap = 99;
    const need = () => size.reduce((n, v) => n + Math.max(88, Math.min(v, cap) * u), 0);
    while (need() > room && u > 34) u -= 2;
    while (need() > room && cap > 2) cap = Math.min(cap, Math.max(...size)) - 1;
    const spare = Math.max(0, (room - need()) / 7), font = Math.min(26, u * .47);
    let y = y0;
    x.list.forEach((d, i) => {
      const h = Math.max(88, Math.min(size[i], cap) * u) + 22 + spare, mid = y + h / 2, l = ev(d), ex = R - 148, ew = task ? 590 : ex - L, tx = ex - ew - 26;
      put(+d.s.slice(8), R - 46, mid + 4, '700 48px Rubik', '#7a3352', 'center'); put(DAYS[D(d.s).getDay()], R - 46, mid + 36, '500 24px Cairo', '#674955', 'center');
      const few = (all, f) => { const n = all.length > cap ? cap - 1 : all.length, rows = all.length > cap ? cap : n, top = mid - rows * u / 2; all.slice(0, n).forEach((o, j) => f(o, top + j * u)); return all.length > n ? [all.length - n, top + n * u] : null; };
      if (!l.length) put('ما عندك مواعيد', ex - 16, mid + 9, '400 24px Cairo', '#8d7680');
      const more = few(l, (e, yy) => {
        const secret = hide && e.tone === 'other', [bg, ink] = TONE[e.tone], base = yy + (u - 8) / 2 + font * .36;
        box(ex - ew, yy, ew, u - 8, 13, bg);
        put(e.at ? t12(e.at) : e.tone === 'off' ? 'إجازة' : 'اليوم', ex - 18, base, `500 ${font}px Rubik`, ink);
        const place = e.place && !secret ? put(e.place, ex - ew + 18, base, `400 ${font * .88}px Cairo`, ink, 'left', 190) : 0;
        put(secret ? 'مشغول' : e.title, ex - 148, base, `700 ${font}px Cairo`, ink, 'right', ew - 176 - (place ? place + 20 : 0));
      });
      if (more) put(`و${more[0]} غيرها`, ex - 18, more[1] + u / 2 + 4, '500 22px Cairo', '#674955');
      if (task) {
        const rest = few(d.task, (o, yy) => {
          const s = 24, by = yy + (u - 8) / 2 - s / 2;
          g.strokeStyle = '#7a3352'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(tx - s, by, s, s, 6); g.stroke();
          if (o.done) { g.beginPath(); g.moveTo(tx - s + 5, by + 12); g.lineTo(tx - s + 10, by + 18); g.lineTo(tx - 4, by + 6); g.stroke(); }
          put(o.t, tx - s - 12, by + s / 2 + font * .34, `400 ${font * .95}px Cairo`, '#3a2430', 'right', tx - s - 12 - L);
        });
        if (rest) put(`و${rest[0]} غيرها`, tx, rest[1] + u / 2 + 4, '500 22px Cairo', '#674955');
      }
      y += h;
      if (i < 6) rule(y - 1, '#ecd9cc', 2);
    });
    if (habits.length) {
      rule(y + 6, '#7a3352', 2); put('العادات', R, y + 48, '700 27px Rubik', '#3a2430'); x.list.forEach((d, i) => put(DAYS[D(d.s).getDay()].replace('ال', ''), L + 40 + (6 - i) * 88, y + 46, '400 20px Cairo', '#674955', 'center'));
      habits.forEach((h, j) => { const yy = y + 80 + j * 38; put(h.t, R, yy + 8, '400 24px Cairo', '#3a2430', 'right', 440); h.days.forEach((v, i) => { g.beginPath(); g.arc(L + 40 + (6 - i) * 88, yy, 11, 0, 7); if (v) { g.fillStyle = '#6f8a58'; g.fill(); } else { g.strokeStyle = '#cbb3a8'; g.lineWidth = 2; g.stroke(); } }); });
      y += 62 + habits.length * 38;
    }
    if (notes.length) {
      rule(y + 6, '#7a3352', 2); put('ملاحظات', R, y + 48, '700 27px Rubik', '#3a2430');
      notes.forEach((n, j) => { const yy = y + 88 + j * 40, w = n.t ? put(n.t, R, yy, '700 24px Cairo', '#3a2430', 'right', 420) + 18 : 0; put(n.b, R - w, yy, '400 24px Cairo', '#674955', 'right', R - w - L); });
    }
    put('من يومي', R, H - 36, '500 21px Cairo', '#8d7680');
    put(`تجهز ${dshort(today())}`, L, H - 36, '400 21px Cairo', '#8d7680', 'left');
    return { c, a: x.a };
  }
  // يرجع الملف بعد ما يتجهز
  async function make() {
    if (busy) return null;
    busy = true;
    try {
      const { c, a } = await build(), url = c.toDataURL('image/jpeg', .9), s = atob(url.slice(url.indexOf(',') + 1)), jpg = Uint8Array.from(s, x => x.charCodeAt(0));
      clear();
      out = { file: new File([pdf(jpg, c.width, c.height)], `أسبوعي ${a}.pdf`, { type: 'application/pdf' }), img: url, url: URL.createObjectURL(new Blob([jpg], { type: 'image/jpeg' })) };
      return out;
    } finally { busy = false; }
  }
  function page() {
    const x = collect(), weeks = [-1, 0, 1, 2, 3], n = { ...x.all, habit: x.habits.length, note: x.notes.length };
    return `<section class="box pdfbox"><h2>ملف أسبوعك</h2><label for="pdfweek">أي أسبوع؟</label><select id="pdfweek">${weeks.map(w => `<option value="${w}"${w === back ? ' selected' : ''}>${w === 0 ? 'هالأسبوع، ' : w === 1 ? 'الجاي، ' : w === -1 ? 'الماضي، ' : ''}${range(plus(weekStart(today()), 7 * w))}</option>`).join('')}</select>
<fieldset class="opts"><legend>وش يطلع فيه</legend>${PICKS.filter(p => shown(p[0])).map(([id, name]) => `<label><input type="checkbox" data-pdf="${id}"${on[id] ? ' checked' : ''}><span>${name}</span><b>${n[id]}</b></label>`).join('')}</fieldset>
<div class="opts"><label><input type="checkbox" data-pdf="hide"${hide ? ' checked' : ''}><span>أخفي الخاص<small>المناسبات الشخصية تطلع "مشغول" بس</small></span></label></div>
<div class="acts"><button type="button" class="${out ? 'sq' : 'go'}" id="pdfmake">${icon('pdf')}${out ? 'جهّزه من جديد' : 'جهّز الملف'}</button></div>${out ? `<div class="acts two"><button type="button" class="go" id="pdfgive">${icon('share')}${k.apple() ? 'شاركه أو احفظه' : 'نزّل الملف'}</button><button type="button" class="sq" id="pdfprint">${icon('print')}اطبعه</button></div><img class="sheet4" src="${out.url}" alt="صفحة أسبوعك">` : ''}</section>`;
  }
  const set = (key, v) => { clear(); if (key === 'week') back = +v; else if (key === 'hide') hide = v; else on[key] = v; };
  return { page, set, make, collect, clear, file: () => out?.file, img: () => out?.img };
}
