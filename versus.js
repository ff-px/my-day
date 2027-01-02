// قارن شركتين: نسب آخر سنة جنب بعض من بطاقات الشركات، وخلاصة وأسئلة تستاهل البحث. ما ينحفظ منها شي.
import { latest } from './ratios.js?v=55';
const TIP = { ca: 'قدرتها على سداد التزاماتها القصيرة', net: 'كم تربح من كل ريال مبيعات', roe: 'كم ترجع لملاكها', debt: 'كم تعتمد على الدين، والأقل أهدى' };

// [النسبة، من الأفضل (0 أو 1 أو فاضي إذا تساووا أو نقص رقم)]
export function duel(x, y) {
  const a = latest(x), b = latest(y);
  return a.map((r, i) => ({ ...r, a: r, b: b[i], best: r.v === null || b[i].v === null || r.show === b[i].show ? null : (r.low ? r.v < b[i].v : r.v > b[i].v) ? 0 : 1 }));
}

export default function versus(k) {
  const { esc, icon, stick, btn, head } = k, ltr = x => `<bdi dir="ltr">${x}</bdi>`;
  const cos = () => k.live('companies').filter(c => latest(c).some(r => r.v !== null));
  const pair = id => { const [a, b] = String(id || '').split('~').map(decodeURIComponent).map(i => cos().find(c => c.id === i)); return a && b && a !== b ? [a, b] : null; };
  const link = (a, b) => '#versus/' + [a, b].map(c => encodeURIComponent(c.id)).join('~');
  // في بطاقات الشركات: يطلع إذا فيه شركتين وأكثر فيها أرقام
  const button = l => { const ok = l.filter(c => cos().includes(c)); return k.isOn('versus') && ok.length > 1 ? `<p class="spread"><a class="sq" href="${ok.length === 2 ? link(...ok) : '#versus'}">قارنهم جنب بعض</a></p>` : ''; };
  function choose() {
    const l = cos(), opts = on => l.map((c, i) => `<option value="${esc(c.id)}"${i === on ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
    if (l.length < 2) return head('قارن شركتين') + `<div class="empty">${icon('review')}<p>${l.length ? 'عندك شركة وحدة فيها أرقام. أضف الثانية' : 'أضف بطاقتين لشركتين وفيها أرقام القوائم'}، والموقع يقارن نسبهم.</p><button type="button" class="go" data-new="company">أضف بطاقة شركة</button></div>`;
    return head('قارن شركتين') + `<form class="card vspick" data-form="versus"><label><span>الأولى</span><select id="vs-a">${opts(0)}</select></label><label><span>الثانية</span><select id="vs-b">${opts(1)}</select></label><button class="go">قارن</button></form>`;
  }
  function told(x, y, l) {
    const win = [0, 1].map(i => l.filter(r => r.best === i).length), n = l.filter(r => r.best !== null).length, [ca, net, roe, debt] = l, nm = [x.name, y.name].map(esc), q = [];
    const lead = !n ? 'ما فيه نسب نقدر نقارنها، كمّل أرقام البطاقتين.' : win[0] === win[1] ? `متعادلين، كل وحدة أفضل في ${win[0]} من ${n}.` : `${nm[+(win[1] > win[0])]} أفضل في ${Math.max(...win)} من ${n}.`;
    const risky = roe.best !== null && debt.best !== null && roe.best !== debt.best ? ` و${nm[roe.best]} ترجع لملاكها أكثر، بس بدين أعلى.` : '';
    if (risky) q.push(`العائد الأعلى عند ${nm[roe.best]} جا من شطارة أو من الدين؟`);
    if (net.best !== null) q.push(`ليش هامش ${nm[1 - net.best]} أقل؟`);
    if (debt.best !== null) q.push(`دين ${nm[1 - debt.best]} ثابت أو يزيد كل سنة؟`);
    [x, y].forEach((c, i) => { const r = ca[i ? 'b' : 'a']; if (r.v !== null && r.v < 1) q.push(`كيف ${nm[i]} بتسدد التزاماتها القصيرة؟`); });
    q.push('هم من نفس القطاع؟ المقارنة أصدق بين شركتين من قطاع واحد.');
    return { lead: lead + risky, q: q.slice(0, 5) };
  }
  function page(id) {
    const p = pair(id);
    if (!p) return choose();
    const [x, y] = p, l = duel(x, y), { lead, q } = told(x, y, l);
    const bar = (r, best, max) => `<div class="vbar"><div><i style="width:${r.v === null ? 0 : Math.max(Math.abs(r.v) / max * 100, 1.5)}%"${r.v < 0 ? ' class="neg"' : ''}></i></div><b>${ltr(r.show)}</b>${best ? `<span class="good" role="img" aria-label="الأفضل">${icon('check')}</span>` : '<span></span>'}</div>`;
    return `<a class="lnk up" href="#versus">غيّر الشركات</a><div class="pair vsname">${p.map(c => `<section class="card"><h2>${esc(c.name)}</h2><small>أرقام ${esc(c.y1)}</small></section>`).join('')}</div>${String(x.y1) !== String(y.y1) ? `<p class="nb o">${icon('warn')}<span>أرقامهم من سنتين مختلفة، فالمقارنة تقريبية.</span></p>` : ''}
<div class="vsl">${l.map(r => { const max = Math.max(Math.abs(r.a.v || 0), Math.abs(r.b.v || 0)) || 1; return `<section class="card"><div class="vst"><h3>${r.name}</h3><small>${TIP[r.key]}</small></div>${bar(r.a, r.best === 0, max)}${bar(r.b, r.best === 1, max)}</section>`; }).join('')}</div>
<section class="card cv">${stick('review')}<span><strong>الخلاصة</strong><p>${lead}</p></span></section>
<section class="card"><h3>أسئلة تستاهل تبحثها</h3><ul class="qs">${q.map(t => `<li><span>${t}</span>${k.canAdd('task') ? `<button type="button" class="edit" data-asktask="${t}">لمهامي</button>` : ''}</li>`).join('')}</ul></section>
<details class="card"><summary>طريقة الحساب</summary>${l.map(r => `<div class="calc"><strong>${r.name}</strong><small>${r.how}</small>${[[x, r.a], [y, r.b]].map(([c, v]) => `<p><span>${esc(c.name)}</span>${ltr(v.calc)}</p>`).join('')}</div>`).join('')}</details>
<div class="acts"><button type="button" class="go" data-copyvs="${esc(id)}">انسخها لتقريري</button>${p.map(c => btn('companies', c.id, 'sq', 'عدّل أرقام ' + esc(c.name))).join('')}</div>`;
  }
  function text(id) {
    const p = pair(id);
    if (!p) return '';
    const [x, y] = p, l = duel(x, y), { lead, q } = told(x, y, l), plain = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    return [`مقارنة ${x.name} (${x.y1}) و${y.name} (${y.y1})`, ...l.map(r => `- ${r.name}: ${x.name} ${r.a.show}، ${y.name} ${r.b.show}`), '', 'الخلاصة: ' + plain(lead), '', 'أسئلة للبحث:', ...q.map(t => '- ' + plain(t))].join('\n');
  }
  return { page, button, text, link, ready: () => cos().length > 1 };
}
