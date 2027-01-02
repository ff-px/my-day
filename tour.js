// الجولة: تأشر على كل زر في مكانه وتشرحه. تطلع لحالها مرة وحدة لحساب جديد فاضي، وتنعاد من الإعدادات.
// [الأماكن الممكنة، أول واحد ظاهر ناخذه]، العنوان، الشرح. اللي مو ظاهر عندك نتخطاه
const STOPS = [
  [['#tabs .plus', '#add'], 'من هنا تضيف أي شي', 'اكتب جملة مثل "اجتماع الخميس 5 العصر"، ويومي يعبي الخانات عنك.'],
  [['#view .wk'], 'أيامك الجاية', 'النقطة تعني إن فيه شي في هذا اليوم. اضغط عليه وتشوفه.'],
  [['#view .near'], 'أقرب شي عندك دايم هنا', 'متى يبدأ ووين. ولو له مكان، زر واحد يفتح لك الطريق بهدهد.'],
  [['#tabs a[href="#replies"]', '#nav a[href="#replies"]'], 'الردود', 'اللي تنتظر ردك، واللي أنت تنتظر ردهم، مع موعد المتابعة.'],
  [['#tabs a[href="#news"]', '#nav a[href="#news"]'], 'أخبار السوق', 'ملخص الصباح، وملخص المساء بعد الإغلاق. والنقطة تعني إن فيه جديد.'],
  [['#moreb', '#nav a[href="#tasks"]'], 'والباقي في الأدراج', 'المهام والملاحظات والدراسة وغيرها. وفيها الإعدادات، منها تخفي اللي ما تحتاجه.']
];
export const stopsOn = (root = document) => STOPS.map(([at, t, s]) => ({ el: at.map(x => root.querySelector(x)).find(x => x?.getClientRects().length), t, s })).filter(x => x.el);

export default function tour({ box, esc, calm, done }) {
  let l = [], i = 0;
  const near = e => { const r = e.getBoundingClientRect(); return { x: r.left - 8, y: r.top - 8, w: r.width + 16, h: r.height + 16 }; };
  function place() {
    if (!box.open || !l[i]) return;
    const r = near(l[i].el), hole = box.querySelector('.hole'), tip = box.querySelector('.say4'), W = innerWidth, H = innerHeight, mid = r.x + r.w / 2, below = r.y + r.h / 2 < H / 2, w = tip.offsetWidth, h = tip.offsetHeight;
    Object.assign(hole.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    const x = Math.max(14, Math.min(W - w - 14, mid - w / 2)), y = Math.max(10, Math.min(H - h - 10, below ? r.y + r.h + 20 : r.y - h - 20));
    Object.assign(tip.style, { left: x + 'px', top: y + 'px' });
    tip.classList.toggle('low', below);
    tip.style.setProperty('--at', Math.max(22, Math.min(w - 22, mid - x)) + 'px');
  }
  function show(n) {
    i = n;
    const s = l[i], last = i === l.length - 1;
    s.el.scrollIntoView({ block: 'center', behavior: 'instant' });
    box.querySelector('.say4').innerHTML = `<div class="steps4" role="img" aria-label="${i + 1} من ${l.length}">${l.map((_, j) => `<i${j <= i ? ' class="on"' : ''}></i>`).join('')}</div><h3 tabindex="-1">${esc(s.t)}</h3><p>${esc(s.s)}</p><div><button type="button" class="next" data-tour="${last ? 'end' : 'next'}">${last ? 'ابدأ يومك' : 'التالي'}</button><button type="button" class="lnk" data-tour="${last ? 'again' : 'end'}">${last ? 'أعد الجولة' : 'تخطى الجولة'}</button></div>`;
    place();
    box.querySelector('.say4 h3').focus({ preventScroll: true });
  }
  function start() {
    l = stopsOn();
    if (!l.length || box.open) return false;
    box.innerHTML = '<div class="hole"></div><div class="say4"></div>';
    box.classList.toggle('quick', calm());
    box.showModal();
    show(0);
    return true;
  }
  box.addEventListener('click', e => { const k = e.target.closest('[data-tour]')?.dataset.tour; if (k === 'next') show(i + 1); else if (k === 'again') show(0); else if (k === 'end') box.close(); });
  box.addEventListener('close', () => { scrollTo({ top: 0, behavior: 'instant' }); done(); });
  addEventListener('resize', place);
  return { start };
}
