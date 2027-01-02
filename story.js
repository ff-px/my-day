// قصة شركة كل أسبوع: من weekly/stories.json، وكل قصة تطلع يومها (from). وجوابك ينحفظ في prefs/stories.
import { today, diff, dshort, plus } from './days.js?v=56';

let list = null, asked = 0;
const P = '#7a3352', D2 = '#5c2440', A = '#f2b277', O = '#d98c4c', G = '#8fa37a', R = '#c58aa4', C = '#fff9f2', K = '#2a1d24', L = '#8d4465';
const scene = art => `<svg class="scene4" viewBox="0 0 390 196" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="390" height="196" fill="${P}"/><path d="M0 150C90 120 150 180 240 150s110-20 150-6v52H0z" fill="${D2}"/><circle cx="322" cy="44" r="70" fill="${L}"/>${art}</svg>`;
const box = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`, ball = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const brick = (x, y, w, f, s) => Array.from({ length: w }, (_, i) => box(x + 9 + i * 30, y - 10, 16, 14, 3, s)).join('') + box(x, y, w * 30 + 4, 34, 5, f) + box(x, y + 26, w * 30 + 4, 8, 4, s);
export const ART = {
  camera: () => scene(`<g transform="translate(52 34) rotate(-6 100 70)">${box(6, 28, 196, 112, 16, K)}${box(0, 22, 196, 112, 16, C)}${box(0, 52, 196, 52, 0, R)}${box(26, 8, 52, 18, 6, A)}${box(140, 12, 30, 12, 5, G)}${ball(98, 78, 44, '#3a2430')}${ball(98, 78, 33, D2)}${ball(98, 78, 20, K)}${ball(88, 67, 8, C)}${box(154, 34, 28, 13, 4, '#3a2430')}</g><g transform="translate(270 78)">${box(0, 22, 52, 74, 8, A)}${box(0, 40, 52, 26, 0, O)}${box(14, 12, 24, 12, 4, C)}</g>`),
  lab: () => scene(`<g transform="translate(70 34)">${box(0, 30, 66, 104, 12, A)}${box(0, 62, 66, 38, 0, O)}${box(18, 14, 30, 20, 5, C)}</g><path d="M166 96h40m-12-12 14 12-14 12" fill="none" stroke="${C}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(232 28)"><path d="M32 6h30v40l34 74a14 14 0 0 1-13 20H11a14 14 0 0 1-13-20l34-74z" fill="${C}"/><path d="M18 88h58l16 34a10 10 0 0 1-9 14H11a10 10 0 0 1-9-14z" fill="${G}"/>${box(26, 0, 42, 12, 5, R)}${ball(40, 108, 7, C)}${ball(60, 120, 5, C)}</g>`),
  milk: () => scene(`<g transform="translate(60 30)">${box(0, 40, 72, 102, 8, C)}<path d="M0 42 14 12h44l14 30z" fill="${R}"/>${box(14, 0, 44, 14, 4, C)}${box(0, 78, 72, 30, 0, G)}</g><g transform="translate(166 86)"><ellipse cx="44" cy="36" rx="46" ry="26" fill="${O}"/><ellipse cx="44" cy="28" rx="46" ry="26" fill="${A}"/><path d="M22 18l10 18M40 12l10 20M60 14l8 18" stroke="${O}" stroke-width="5" stroke-linecap="round"/></g><g transform="translate(290 62)"><ellipse cx="34" cy="58" rx="32" ry="40" fill="${C}"/><ellipse cx="24" cy="44" rx="8" ry="12" fill="#fff"/></g>`),
  fall: () => scene(`<g transform="translate(60 28)">${box(0, 34, 62, 110, 5, R)}${box(70, 4, 78, 140, 5, C)}${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => box(82 + c * 20, 20 + r * 28, 12, 16, 2, (r + c) % 3 ? A : D2)).join('')).join('')}${[0, 1, 2].map(r => [0, 1].map(c => box(13 + c * 22, 50 + r * 28, 12, 16, 2, D2)).join('')).join('')}</g><path d="M226 54l34 26 24-14 52 72" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M342 112v32h-32" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`),
  bricks: () => scene(brick(70, 122, 4, A, O) + brick(196, 122, 4, C, R) + brick(104, 84, 3, G, '#72875e') + brick(200, 84, 2, A, O) + brick(150, 46, 3, C, R)),
  book: () => scene(`<g transform="translate(96 36)"><path d="M0 8C34-8 66-4 98 14v118C66 114 34 110 0 126z" fill="${C}"/><path d="M196 8C162-8 130-4 98 14v118c32-18 64-22 98-6z" fill="${R}"/><path d="M18 34c22-8 42-6 62 4M18 58c22-8 42-6 62 4M18 82c22-8 42-6 62 4" fill="none" stroke="${P}" stroke-width="6" stroke-linecap="round"/><path d="M147 34l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z" fill="${A}"/></g>`)
};
export const due = (l, t = today()) => l.filter(x => x.from <= t).sort((a, b) => a.from < b.from ? 1 : -1);

export default function story({ data, esc, icon, draw }) {
  function load() {
    if (Date.now() - asked < 18e5) return;
    asked = Date.now();
    fetch('weekly/stories.json', { cache: 'no-cache' }).then(r => r.json()).then(x => { list = x.list; draw(); }, () => { asked = Date.now() - 17e5; list ??= []; draw(); });
  }
  const mine = id => data.prefs.find(p => p.id === 'stories')?.a?.[id] || '';
  const web = u => /^https:\/\//.test(u) ? esc(u) : '#story';
  function page(id) {
    load();
    if (!list) return '<p class="calm">لحظة، نجيب القصة…</p>';
    const out = due(list), x = id ? out.find(s => s.id === id) : out[0], soon = list.filter(s => s.from > today()).sort((a, b) => a.from < b.from ? -1 : 1).slice(0, 3);
    if (id === 'old' || id === 'mine') {
      const l = id === 'old' ? out.slice(1) : out.filter(s => mine(s.id));
      return `<div class="head"><h2>${id === 'old' ? 'قصص سابقة' : 'إجاباتي'}</h2></div>` + (!l.length ? `<div class="empty">${icon('story')}<p>${id === 'old' ? 'هذي أول قصة. كل أحد تطلع قصة جديدة، واللي قبلها تلقاها هنا.' : 'جاوب على سؤال أي قصة، وتلقى جوابك هنا.'}</p></div>` : id === 'old' ? `<ul class="words">${l.map(s => `<li><a href="#story/${esc(s.id)}"><span><strong>${esc(s.title)}</strong><small>${dshort(s.from)}${mine(s.id) ? '، جاوبت عليها' : ''}</small></span>${icon('go')}</a></li>`).join('')}</ul>` : l.map(s => `<section class="card box4 said5"><a href="#story/${esc(s.id)}">${esc(s.title)}</a><small>${esc(s.ask)}</small><p>${esc(mine(s.id))}</p></section>`).join(''));
    }
    if (!x) return '<p class="calm">ما قدرنا نوصل للقصص. تأكد من الاتصال وجرّب مرة ثانية.</p>';
    const old = out.filter(s => s !== x);
    return (id && x !== out[0] ? '<a class="lnk up" href="#story">قصة الأسبوع</a>' : '') + `<article class="card tale">${(ART[x.art] || ART.book)()}<div><span class="tag c-purple">${x === out[0] ? 'قصة الأسبوع' : dshort(x.from)}</span><h2>${esc(x.title)}</h2><p class="soft">${esc(x.sub)}</p></div></article>
<section class="card box4"><ul class="tl4">${x.line.map(([y, t], i) => `<li class="${i < x.line.length - 1 ? 'on' : ''}"><b>${esc(y)}</b><span>${esc(t)}</span></li>`).join('')}</ul></section>
<section class="card lesson4">${icon('star')}<h3>الدرس: ${esc(x.lesson[0])}</h3><p>${esc(x.lesson[1])}</p></section>
<section class="card box4"><h3>من عين المالية</h3><p>${esc(x.money)}</p></section>
<section class="box4 why4"><label for="tanswer">${esc(x.ask)}</label><textarea id="tanswer" class="keep" rows="4" maxlength="1500" placeholder="جوابك يبقى محفوظ مع القصة">${esc(mine(x.id))}</textarea><div class="acts"><button type="button" class="go" data-tale="${esc(x.id)}">احفظ جوابي</button></div></section>
<p class="nb">${icon('links')}<span><b>المصادر:</b> ${x.src.map(([n, u]) => `<a href="${web(u)}" target="_blank" rel="noopener"><bdi>${esc(n)}</bdi></a>`).join('، ')}</span></p>${soon.length ? `<h3 class="group">القصص الجاية</h3><ul class="words">${soon.map(s => `<li><div><span><strong>${esc(s.soon)}</strong><small>${diff(today(), s.from) < 8 ? 'الأسبوع الجاي' : dshort(s.from)}</small></span></div></li>`).join('')}</ul>` : ''}${old.length ? `<h3 class="group">قصص سابقة</h3><ul class="words">${old.map(s => `<li><a href="#story/${esc(s.id)}"><span><strong>${esc(s.title)}</strong><small>${dshort(s.from)}${mine(s.id) ? '، جاوبت عليها' : ''}</small></span>${icon('go')}</a></li>`).join('')}</ul>` : ''}`;
  }
  return { page };
}
