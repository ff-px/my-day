// أرقام السوق اللي تشترك فيها أسهمي والمحفظة التجريبية والذهب والنفط: الملفات العامة من market/، وإقفال الأسهم من حسابك.
// إقفال الأسهم يوصل لصندوق حسابك بعد كل إقفال (notes باسم mkt-التاريخ)، وينحفظ في prefs/closes و prefs/px. ما ينكتب في الملفات العامة.
import { diff, today, MON, dshort, DAYS, D } from './days.js?v=56';
import { norm } from './search.js?v=56';

/* ---------- الملفات العامة ---------- */
const files = {}, asked = {};
const DAY = /^\d{4}-\d\d-\d\d$/;
// names أسماء الشركات، و dates المواعيد والنتائج، و prices الذهب وبرنت. ترجع اللي عندها الحين، وتنزّل الجديد وتعيد الرسم
export function feed(name, draw) {
  if (Date.now() - (asked[name] || 0) > 18e5) {
    asked[name] = Date.now();
    fetch(`market/${name}.json`, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(name); return r.json(); }).then(x => { files[name] = x; draw?.(); }, () => { asked[name] = Date.now() - 17e5; if (!files[name]) { files[name] = null; draw?.(); } });
  }
  return files[name];
}

/* ---------- الإقفال ---------- */
const parsed = new Map();
export function table(px) {
  if (!parsed.has(px)) { if (parsed.size > 4) parsed.clear(); parsed.set(px, new Map(String(px || '').split(';').map(x => x.split(':')).filter(x => /^\d{4}$/.test(x[0]) && +x[1] > 0).map(([c, v]) => [c, +v]))); }
  return parsed.get(px);
}
// البند اللي يوصل من الصندوق: { date, tasi, px: "2222:26.44;..." }
export const readClose = x => DAY.test(x?.date) && x.date <= today() && table(x.px).size ? { date: x.date, tasi: +x.tasi > 0 ? +x.tasi : 0, px: String(x.px).slice(0, 6000) } : null;
// اللي ينحفظ بعد إقفال جديد. codes: الشركات اللي تتابعها أو عندك منها
export function afterClose(x, was, hist, codes) {
  const newer = !was || x.date > was.date, h = { ...hist }, t = table(x.px);
  for (const c of codes) if (t.has(c)) h[c] = trim({ ...h[c], [x.date]: t.get(c) });
  return { closes: newer ? { ...x, was: was ? { date: was.date, tasi: was.tasi || 0, px: was.px } : null } : was.date === x.date ? { ...was, ...x } : was, h };
}
export const trim = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a < b ? -1 : 1).slice(-260));
// آخر سعر معروف لشركة، واللي قبله
export function quote(code, prefs) {
  const c = prefs.find(p => p.id === 'closes'), all = {};
  for (const x of [c?.was, c]) { const v = x?.px && table(x.px).get(code); if (v) all[x.date] = v; }
  const hist = Object.entries({ ...all, ...prefs.find(p => p.id === 'px')?.h?.[code] }).map(([d, v]) => [d, +v]).sort(([a], [b]) => a < b ? -1 : 1), last = hist.at(-1), old = hist.at(-2);
  // التغير من إقفال اليوم اللي قبله بس، مو من سعر قديم كتبته بيدك
  return last ? { v: last[1], d: last[0], was: old && (c?.was?.date === old[0] || diff(old[0], last[0]) < 5) ? old[1] : null, hist } : null;
}

/* ---------- المواعيد ---------- */
// مهلة هيئة السوق: 30 يوم بعد كل ربع، و3 أشهر بعد السنة
// بعد كل ربع: [اللي بعده، سنته، سنة المهلة، المهلة]
const NEXT = { 'الأول': ['الربع الثاني', 0, 0, '07-30'], 'الثاني': ['الربع الثالث', 0, 0, '10-30'], 'الثالث': ['الربع الرابع', 0, 1, '03-31'], 'الرابع': ['الربع الأول', 1, 1, '04-30'] };
export function nextResult(code, d, now = today()) {
  const sure = d?.ev?.find(x => x.k === 'res' && x.c === code && x.d >= now);
  if (sure) return { d: sure.d, sure: true, per: sure.per || '' };
  const r = d?.res?.find(x => x[0] === code), m = r && /^الربع (\S+) (\d{4})$/.exec(r[2]), n = m && NEXT[m[1]];
  if (!n) return null;
  const day = `${+m[2] + n[2]}-${n[3]}`;
  return day >= now ? { d: day, sure: false, per: `${n[0]} ${+m[2] + n[1]}` } : null;
}
export const lastResult = (code, d) => { const r = d?.res?.find(x => x[0] === code); return r ? { at: r[1], per: r[2], was: r[3], now: r[4] } : null; };

/* ---------- الشركات ---------- */
export const company = (code, names) => { const x = names?.list?.find(r => r[0] === code); return x ? { code, name: x[1], sector: x[2], page: `https://www.argaam.com/ar/company/companyoverview/marketid/${x[4] ? 14 : 3}/companyid/${x[3]}`, nomu: !!x[4] } : null; };
export function lookup(q, names) {
  const t = norm(q).trim();
  if (!t || !names?.list) return [];
  const score = ([c, n]) => { const x = norm(n); return c === t ? 9 : x === t ? 8 : c.startsWith(t) ? 6 : x.startsWith(t) ? 5 : x.split(' ').some(w => w.startsWith(t) || w.replace(/^ال/, '').startsWith(t)) ? 4 : t.length > 2 && x.includes(t) ? 2 : 0; };
  return names.list.map(x => [score(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1][4] - b[1][4]).slice(0, 6).map(x => x[1]);
}
// أول حرفين من الاسم بدون "ال"، مكان الشعار
export const letters = n => String(n || '').replace(/^(?:مجموعة|شركة|بنك|مصرف)\s+/, '').replace(/^ال/, '').replace(/[^\p{L}\d]/gu, '').slice(0, 2);

/* ---------- الأرقام والرسم ---------- */
export const cash = (n, d = 2) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const ltr = x => `<bdi dir="ltr">${x}</bdi>`;
export const pct = (v, d = 2) => `<span class="mv ${v > 0 ? 'rise' : v < 0 ? 'fall' : ''}">${ltr(`${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(d)}%`)}</span>`;
export const closeDay = d => `إقفال ${DAYS[D(d).getDay()]}${diff(d, today()) > 5 ? ' ' + dshort(d) : ''}`;

const charts = new Map();
// series: [{ name, p: [[تاريخ، قيمة]] }]، أول وحدة بلون الموقع والثانية زرقاء. الوقت من اليسار لليمين مثل مواقع الأسهم
export function chart(id, series, { h = 180, show = v => cash(v), from = null } = {}) {
  const all = series.flatMap(s => s.p), xs = [...new Set(all.map(p => p[0]))].sort(), a = xs[0], span = Math.max(1, diff(a, xs.at(-1))), vs = all.map(p => +p[1]).concat(from ?? []);
  let lo = Math.min(...vs), hi = Math.max(...vs); const gap = (hi - lo || Math.abs(hi) * .02 || 1) * .12; lo -= gap; hi += gap;
  const W = 360, L = 4, R = 356, T = 10, B = h - 24, X = d => L + diff(a, d) / span * (R - L), Y = v => B - (v - lo) / (hi - lo) * (B - T);
  const step = (() => { const s = (hi - lo) / 3, p = 10 ** Math.floor(Math.log10(s)); return [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= s); })(), ticks = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
  charts.set(id, { series, xs, X, Y, show, B, T });
  const label = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`;
  return `<div class="lc" data-chart="${id}"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${series.map(s => `${s.name}: من ${show(s.p[0][1]).replace(/<[^>]*>/g, '')} إلى ${show(s.p.at(-1)[1]).replace(/<[^>]*>/g, '')}`).join('، ')}">${ticks.map(v => `<line x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}"${from !== null && Math.abs(v - from) < step / 100 ? ' class="base"' : ''}/><text x="${L}" y="${Y(v) - 4}">${show(v).replace(/<[^>]*>/g, '')}</text>`).join('')}${series.map((s, i) => `<path class="s${i + 1}" d="M${s.p.map(([d, v]) => `${X(d).toFixed(1)} ${Y(v).toFixed(1)}`).join('L')}"/><circle class="s${i + 1}" cx="${X(s.p.at(-1)[0])}" cy="${Y(s.p.at(-1)[1])}" r="4"/>`).join('')}<text x="${L}" y="${h - 5}">${label(a)}</text><text x="${R}" y="${h - 5}" class="end">${label(xs.at(-1))}</text><line class="at" x1="0" x2="0" y1="${T}" y2="${B}" hidden/></svg><output aria-live="off">${said(charts.get(id), xs.at(-1))}</output></div>`;
}
// اصبعك على الرسم يقول لك القيمة في هذاك اليوم
export function probe(e) {
  const box = e.target.closest?.('.lc'), c = box && charts.get(box.dataset.chart);
  if (!c) return;
  const svg = box.querySelector('svg'), r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 360, d = c.xs.reduce((a, b) => Math.abs(c.X(b) - x) < Math.abs(c.X(a) - x) ? b : a), at = svg.querySelector('.at');
  at.removeAttribute('hidden'); at.setAttribute('x1', c.X(d)); at.setAttribute('x2', c.X(d));
  box.querySelector('output').innerHTML = said(c, d);
}
const said = (c, d) => `<b>${dshort(d)}</b>${c.series.map(s => { const p = s.p.filter(q => q[0] <= d).at(-1); return p ? `<span>${c.series.length > 1 ? s.name + ' ' : ''}${c.show(p[1])}</span>` : ''; }).join('')}`;
export const spark = p => { const v = p.map(x => +x[1]), lo = Math.min(...v), hi = Math.max(...v), k = hi - lo || 1; return `<svg class="spark" viewBox="0 0 120 34" aria-hidden="true"><path d="M${v.map((y, i) => `${(2 + i / Math.max(1, v.length - 1) * 112).toFixed(1)} ${(30 - (y - lo) / k * 26).toFixed(1)}`).join('L')}"/><circle cx="114" cy="${30 - (v.at(-1) - lo) / k * 26}" r="3.5"/></svg>`; };
