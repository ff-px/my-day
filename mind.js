// الخريطة الذهنية: الملاحظة تصير فروع تعدلها. تنبني على جهازك من كلامك نفسه، وتنحفظ داخل الملاحظة في mind: { t, kids: [{ t, kids: [نص] }] }.
// الترتيب الأحسن من كلاود: رسالة جاهزة، ورده يرجع بنفس الشكل اللي يقراه grow.
import { norm } from './search.js?v=54';

const LONG = 80, BRANCHES = 24, KIDS = 24;
const clip = s => s.length > LONG ? s.slice(0, LONG - 1).replace(/\s+\S*$/, '') + '…' : s;
const neat = s => clip(String(s || '').replace(/\*\*|__|`/g, '').replace(/^[\s#>]+|^[-–•*▪●]\s+/g, '').replace(/^\d{1,2}[.)-]\s+/, '').replace(/[\s.،,؛;:：]+$/, '').trim());
// كلمات واوها منها، مو واو العطف
const OWN = /^و(?:قت|زن|احد|ظيف|ضع|صف|سط|رق|عد|ارد|حد|جه|صل|ثائق|ثيق|كال|كيل|زار|دائع|ديع|لي|اجب|اقع|ضوح|عي|فر|سيل|سائل|رش)/;
const bare = x => /^و/.test(x) && !OWN.test(x) ? x.replace(/^و\s*/, '') : x;
function items(s) {
  const l = s.split(/\s*[،,؛;]\s*/).map(neat).filter(Boolean).map((x, i) => i ? bare(x) : x);
  return (l.length === 1 ? l[0].split(/\s+و(?=ال)/) : l).flatMap(x => x.split(/\s+و\s+/)).map(neat).filter(Boolean);
}
// "المضاعفات مثل مكرر الربح": اللي قبل الكلمة فرع، واللي بعدها تحته
const LINK = /^(.{2,34}?)\s+(?:مثل|زي|تشمل|يشمل|تحتاج|يحتاج|تضم|يضم|منها|هي|هو|تتكون من|يتكون من|تنقسم إلى|ينقسم إلى|تطلع من|يطلع من)\s+(.{2,})$/u;
function branch(s) {
  const c = s.match(/^([^:：]{2,48})[:：]\s*(.+)$/u);
  if (c && !/^https?$/i.test(c[1].trim())) return { t: neat(c[1]), kids: items(c[2]) };
  const m = s.match(LINK);
  if (m) return { t: neat(m[1]), kids: items(m[2]) };
  const l = items(s);
  if (l.length > 2 && l[0].length < 40) return { t: l[0], kids: l.slice(1) };
  return l.length === 2 && s.length > 40 ? l.map(t => ({ t, kids: [] })) : { t: neat(s), kids: [] }; // جملتين في سطر: فرعين
}
export function grow(title, text) {
  const lines = String(text || '').split('\n').filter(x => x.trim() && !/^\s*```/.test(x)), deep = lines.some(x => /^\s{1,}[-–•*▪●]\s/.test(x));
  const l = [];
  let open = null;
  const add = b => { b.t = b.t.replace(/^وال/, 'ال'); if (b.t) l.push(b); return b; };
  for (const line of lines) {
    const dot = /^\s*(?:[-–•*▪●]|\d{1,2}[.)-])\s+/.test(line), tab = /^\s/.test(line), body = line.trim();
    if (!dot && (/^#{1,6}\s/.test(body) || /[:：]$/.test(body))) open = add({ t: neat(body), kids: [] });
    else if (dot && (deep ? tab : open)) { if (open) open.kids.push(neat(body)); else open = add({ t: neat(body), kids: [] }); }
    else if (dot && deep) open = add({ t: neat(body), kids: [] });
    else { open = null; for (const s of body.replace(/^(?:[-–•*▪●]|\d{1,2}[.)-])\s+/, '').split(/(?<=[^\d\s][.؟!])\s+/)) if (neat(s)) [branch(s)].flat().forEach(add); }
  }
  // سطر يعدد الفروع نفسها ("الطرق ثلاث: كذا وكذا"): ما نكرره، ونكمل منه اللي ما انشرح
  const has = t => l.find(b => norm(b.t) === norm(t) || norm(b.t).startsWith(norm(t) + ' ') || norm(t).startsWith(norm(b.t) + ' '));
  const over = l.findIndex(b => b.kids.length > 1 && b.kids.filter(k => has(k) && has(k) !== b).length * 2 >= b.kids.length);
  if (over >= 0) { const [b] = l.splice(over, 1); for (const k of b.kids) if (!has(k)) l.push({ t: k, kids: [] }); }
  return fit({ t: title || (l.length ? l[0].t : 'ملاحظة'), kids: l });
}
// اللي محفوظ ممكن يكون ناقص، فما نرسم إلا الشكل الصحيح
export const fit = m => ({ t: clip(String(m?.t || 'ملاحظة')), kids: (Array.isArray(m?.kids) ? m.kids : []).filter(b => b?.t).slice(0, BRANCHES).map(b => ({ t: clip(String(b.t)), kids: [...new Set((Array.isArray(b.kids) ? b.kids : []).map(x => clip(String(x || '').trim())).filter(Boolean))].slice(0, KIDS) })) });
export const worth = n => String(n.body || '').trim().length > 50 || !!n.mind;
export const mindText = (title, body) => `رتب لي الملاحظة هذي كخريطة ذهنية. اكتبها بهذا الشكل بالضبط: كل فرع في سطر يبدأ بـ "- "، وتحته نقاطه، كل نقطة في سطر يبدأ بمسافتين ثم "- ". من 3 إلى 7 فروع، وكل نقطة 5 كلمات أو أقل. رتب الموجود في الملاحظة بس، ولا تضيف معلومة مو مكتوبة فيها. بدون مقدمة ولا خاتمة.\n\nالعنوان: ${title || 'بدون عنوان'}\n\n${body}`;

/* ---------- الرسم ---------- */
// العنوان في النص، والفروع فوقه وتحته في عمودين، عشان تنقرا في الجوال بدون ما تتراكب
const W = 360, R = 48, COLS = ['#f3c9a5', '#c9d3b4', '#ddbfd0', '#b9cfd6', '#f0d58e'], INK = '#3a2430';
const FONT = (w, s) => `${w} ${s}px Rubik,Cairo,Tahoma,sans-serif`;
let pen = null;
function wrap(text, font, max, most) {
  pen ??= document.createElement('canvas').getContext('2d');
  pen.font = font;
  const out = [];
  let now = '';
  for (let w of text.split(/\s+/)) {
    while (pen.measureText(w).width > max && w.length > 4) { const n = Math.max(3, Math.floor(w.length * max / pen.measureText(w).width) - 1); if (now) out.push(now); now = ''; out.push(w.slice(0, n)); w = w.slice(n); }
    if (now && pen.measureText(now + ' ' + w).width > max) { out.push(now); now = w; } else now = now ? now + ' ' + w : w;
  }
  if (now) out.push(now);
  return out.length > most ? [...out.slice(0, most - 1), out[most - 1].replace(/\s*\S*$/, '') + '…'] : out;
}
export function layout(m) {
  const wide = 160, blocks = m.kids.map((b, i) => {
    const lines = wrap(b.t, FONT(700, 15.5), wide - 22, 4), h = lines.length * 20 + 16;
    const kids = b.kids.map(k => { const l = wrap(k, FONT(500, 13.5), wide - 34, 4); return { lines: l, h: l.length * 18 + 13 }; });
    return { i, lines, h, kids, tall: h + kids.reduce((n, k) => n + k.h + 7, 0) };
  });
  const quad = [0, 1, 2, 3].map(() => ({ l: [], h: 0 })); // فوق يمين، فوق يسار، تحت يمين، تحت يسار
  for (const b of blocks) { const q = quad.reduce((a, x) => x.h < a.h ? x : a); q.l.push(b); q.h += b.tall + 20; }
  const up = Math.max(quad[0].h, quad[1].h), down = Math.max(quad[2].h, quad[3].h), cy = 8 + up + R + 10, H = cy + R + 10 + down + 8, lines = [], pills = [];
  quad.forEach((q, n) => {
    const right = n % 2 === 0, x = right ? 192 : 8, edge = right ? 192 : 168, top = n < 2;
    let y = top ? cy - R - 10 - q.h : cy + R + 30;
    for (const b of q.l) {
      const c = COLS[b.i % COLS.length], mid = y + b.h / 2, at = right ? 183 : 177, s = right ? 1 : -1;
      lines.push({ d: `M${at} ${cy}L${at} ${mid + (top ? 14 : -14)}Q${at} ${mid} ${edge + 4 * s} ${mid}`, c, w: 4.5 });
      pills.push({ id: String(b.i), x, y, w: wide, h: b.h, c, ink: INK, lines: b.lines, size: 15.5, bold: 700, step: 20 });
      let ky = y + b.h + 7;
      b.kids.forEach((k, j) => {
        const kx = right ? x + 14 : x, line = edge + 7 * s, inner = right ? kx : kx + wide - 14;
        lines.push({ d: `M${line} ${y + b.h - 3}L${line} ${ky + k.h / 2 - 6}Q${line} ${ky + k.h / 2} ${inner} ${ky + k.h / 2}`, c, w: 2.2 });
        pills.push({ id: `${b.i}.${j}`, x: kx, y: ky, w: wide - 14, h: k.h, c: '', lines: k.lines, size: 13.5, bold: 500, step: 18 });
        ky += k.h + 7;
      });
      y += b.tall + 20;
    }
  });
  return { W, H, cy, lines, pills, root: wrap(m.t, FONT(700, 17), R * 1.62, 3) };
}
const baseline = (p, i) => p.y + p.h / 2 - (p.lines.length - 1) * p.step / 2 + i * p.step + p.size * .35;
const rootY = (L, i) => L.cy - (L.root.length - 1) * 10.5 + i * 21 + 6;

export function paint(m, zoom = 2.5) {
  const L = layout(m), z = Math.min(zoom, Math.sqrt(15e6 / (L.W * L.H))), c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = Math.round(L.W * z); c.height = Math.round(L.H * z);
  g.scale(z, z); g.fillStyle = '#f6e9df'; g.fillRect(0, 0, L.W, L.H);
  g.textAlign = 'center'; g.direction = 'rtl'; g.lineCap = 'round';
  for (const l of L.lines) { g.strokeStyle = l.c === '#f3c9a5' ? '#e2a873' : l.c; g.lineWidth = l.w; g.stroke(new Path2D(l.d)); }
  for (const p of L.pills) {
    g.fillStyle = p.c || '#fffdfa'; g.beginPath(); g.roundRect(p.x, p.y, p.w, p.h, 13); g.fill();
    g.fillStyle = INK; g.font = FONT(p.bold, p.size);
    p.lines.forEach((t, i) => g.fillText(t, p.x + p.w / 2, baseline(p, i)));
  }
  g.fillStyle = '#7a3352'; g.beginPath(); g.arc(W / 2, L.cy, R, 0, 7); g.fill();
  g.strokeStyle = '#f2b277'; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, L.cy, R - 5, 0, 7); g.stroke();
  g.fillStyle = '#fff9f2'; g.font = FONT(700, 17);
  L.root.forEach((t, i) => g.fillText(t, W / 2, rootY(L, i)));
  return c;
}

export default function mind({ esc, icon }) {
  let big = 1;
  const SIZES = [1, 1.5, 2.2];
  const zoom = n => { big = SIZES[Math.max(0, Math.min(SIZES.length - 1, SIZES.indexOf(big) + n))]; };
  const mapOf = n => n.mind?.t ? fit(n.mind) : grow(n.title, n.body);
  const text = (t, x, y, size, bold) => `<text x="${x}" y="${y}" text-anchor="middle" style="font:${FONT(bold, size)}">${esc(t)}</text>`;
  function svg(m) {
    const L = layout(m);
    return `<svg viewBox="0 0 ${L.W} ${L.H}" role="group" aria-label="خريطة ${esc(m.t)}">${L.lines.map(l => `<path d="${l.d}" stroke="${l.c}" stroke-width="${l.w}"/>`).join('')}<g data-node="t" tabindex="0" role="button" aria-label="عدّل العنوان"><circle cx="${W / 2}" cy="${L.cy}" r="${R}" fill="#7a3352"/><circle cx="${W / 2}" cy="${L.cy}" r="${R - 5}" fill="none" stroke="#f2b277" stroke-width="2"/><g fill="#fff9f2">${L.root.map((t, i) => text(t, W / 2, rootY(L, i), 17, 700)).join('')}</g></g>${L.pills.map(p => `<g data-node="${p.id}"${p.c ? ` tabindex="0" role="button" aria-label="عدّل ${esc(p.lines.join(' '))}"` : ' class="kid"'}><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="13"${p.c ? ` fill="${p.c}"` : ''}/><g${p.c ? ` fill="${INK}"` : ''}>${p.lines.map((t, i) => text(t, p.x + p.w / 2, baseline(p, i), p.size, p.bold)).join('')}</g></g>`).join('')}</svg>`;
  }
  const page = n => {
    const m = mapOf(n), at = SIZES.indexOf(big);
    return `<a class="lnk up" href="#notes">كل الملاحظات</a><div class="mind"><div class="zoom"><p class="calm">اضغط على أي فرع وتعدله أو تضيف تحته.</p><button type="button" class="sq" data-zoom="1" aria-label="كبّر"${at === SIZES.length - 1 ? ' disabled' : ''}>${icon('add')}</button><button type="button" class="sq" data-zoom="-1" aria-label="صغّر"${at ? '' : ' disabled'}>${icon('less')}</button></div><div class="mapbox" style="--big:${big}" tabindex="0" role="region" aria-label="الخريطة">${svg(m)}</div></div>
<div class="acts two"><button type="button" class="sq" data-node="new">${icon('add')}فرع جديد</button><button type="button" class="sq" data-mindpic="${esc(n.id)}">${icon('image')}احفظها صورة</button></div>
<details class="kit ai"><summary>خل كلاود يرتبها لك</summary><p class="calm">كلاود يقرا ملاحظتك ويوزعها على فروع أوضح، وما يضيف شي مو مكتوب فيها.</p><ol class="guide"><li>جهّز الرسالة وأرسلها لكلاود.</li><li>انسخ رده كامل والصقه هنا.</li></ol><div class="acts"><button type="button" class="sq" data-mindask="${esc(n.id)}">جهّز الرسالة</button></div><label for="mindin">رد كلاود</label><textarea id="mindin" rows="4" dir="auto"></textarea><div class="acts"><button type="button" class="go" data-mindin="${esc(n.id)}">ارسمها</button></div></details>${n.mind ? `<p><button type="button" class="lnk" data-mindnew="${esc(n.id)}">ابنها من الملاحظة من جديد</button></p>` : ''}`;
  };
  // نافذة التعديل: اسم الفرع، واللي تحته كل شي في سطر
  function edit(n, node) {
    const m = mapOf(n), [i, j] = node.split('.'), b = m.kids[i], root = i === 't';
    return `<h3 id="pt" tabindex="-1" autofocus>${root ? 'عنوان الخريطة' : b ? 'عدّل الفرع' : 'فرع جديد'}</h3><label for="mindt">${root ? 'العنوان' : 'اسم الفرع'}</label><input id="mindt" type="text" maxlength="${LONG}" autocomplete="off" value="${esc(root ? m.t : b?.t)}">${root ? '' : `<label for="mindk">اللي تحته، كل شي في سطر</label><textarea id="mindk" rows="6" dir="auto"${j ? ' data-at="' + j + '"' : ''}>${esc((b?.kids || []).join('\n'))}</textarea>`}<p class="err" id="minde" role="alert" hidden></p><div class="acts"><button type="button" class="go" data-paper="mind">حفظ</button><button type="button" class="sq" data-paper="close">إلغاء</button>${b ? '<button type="button" class="del" data-paper="unmind">احذف الفرع</button>' : ''}</div>`;
  }
  function change(n, node, t, kids) {
    const m = mapOf(n), i = node.split('.')[0];
    if (i === 't') m.t = t;
    else if (t === null) m.kids.splice(+i, 1);
    else { const b = { t, kids: kids.split('\n').map(neat).filter(Boolean) }; if (m.kids[i]) m.kids[i] = b; else m.kids.push(b); }
    return fit(m);
  }
  return { page, edit, change, mapOf, zoom };
}
