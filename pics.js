// الصور داخل الملاحظات والشهادات. كل صورة وثيقة لحالها في pics (img رابط data، و of البند اللي هي فيه)، والبند نفسه فيه أرقامها ومقاساتها بس [{ id, w, h }].
// كذا الموقع يفتح سريع، والصورة ما تنزل إلا إذا قربت منها. والوثيقة في Firestore ما تقبل أكثر من ميقا، فنصغر الصورة قبل.
const SIDE = 1600, MOST = 430000; // أطول ضلع، وأطول نص للصورة (تقريبًا 320 كيلو)
export const LIMIT = 12; // في الملاحظة الوحدة
const OK = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

// يقرأ الصورة ويصغرها. يرجع { img, w, h }، أو يرمي خطأ إذا المتصفح ما عرف يقراها
export async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const x = new Image();
    x.src = url;
    await x.decode();
    for (let side = SIDE; ; side *= .75) {
      const z = Math.min(1, side / Math.max(x.naturalWidth, x.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(x.naturalWidth * z)); c.height = Math.max(1, Math.round(x.naturalHeight * z));
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); // الشفاف يصير أسود في JPEG
      g.drawImage(x, 0, 0, c.width, c.height);
      for (const q of [.82, .7, .58]) { const img = c.toDataURL('image/jpeg', q); if (img.length <= MOST) return { img, w: c.width, h: c.height }; }
      if (side < 300) throw new Error('big');
    }
  } finally { URL.revokeObjectURL(url); }
}
const bytes = img => { const [head, body] = img.split(','), s = atob(body), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: head.slice(5, head.indexOf(';')) }); };
export const fileOf = (img, name) => { const b = bytes(img); return new File([b], `${name || 'صورة'}.${b.type === 'image/png' ? 'png' : b.type === 'image/webp' ? 'webp' : 'jpg'}`, { type: b.type }); };
export const listOf = o => (Array.isArray(o?.pics) ? o.pics : []).filter(p => typeof p?.id === 'string' && /^[\w-]{1,80}$/.test(p.id));

// read(id) يرجع وثيقة الصورة أو null
export default function pics(k) {
  const { esc, icon } = k, urls = new Map(), raw = new Map(), busy = new Map();
  let eye = null;
  const put = (id, img) => { if (!OK.test(img || '')) return ''; if (!urls.has(id)) { raw.set(id, img); urls.set(id, URL.createObjectURL(bytes(img))); } return urls.get(id); };
  const load = id => urls.has(id) ? Promise.resolve(urls.get(id)) : busy.get(id) || busy.set(id, k.read(id).then(x => put(id, x?.img)).catch(() => '').finally(() => busy.delete(id))).get(id);
  async function show(img) {
    const url = await load(img.dataset.pic);
    for (const x of document.querySelectorAll(`[data-pic="${CSS.escape(img.dataset.pic)}"]`)) if (url) { if (x.src !== url) x.src = url; } else x.closest('.shot')?.classList.add('lost');
  }
  // الصور اللي ما وصلت للحين: تنزل لما تقرب منها وأنت تنزل في الصفحة
  function fill(box) {
    const l = [...box.querySelectorAll('img[data-pic]:not([src])')];
    if (!l.length) return;
    eye ??= new IntersectionObserver(all => { for (const x of all) if (x.isIntersecting) { eye.unobserve(x.target); show(x.target); } }, { rootMargin: '400px' });
    for (const x of l) eye.observe(x);
  }
  // مقاسها محجوز قبل ما توصل، عشان ما تقفز الصفحة
  const tag = (p, alt = '') => `<img data-pic="${esc(p.id)}"${urls.has(p.id) ? ` src="${urls.get(p.id)}"` : ''} alt="${esc(alt)}" width="${+p.w || 4}" height="${+p.h || 3}">`;
  // الصورة لحالها تطلع كبيرة، وأكثر من وحدة 3 في السطر، وإذا كثرت يطلع كم باقي
  const shot = (col, o, i, more) => `<button type="button" class="shot${more ? ' more' : ''}" data-shot="${i}" data-of="${esc(o.id)}" data-in="${col}" aria-label="${more ? `${more} صور ثانية` : `افتح الصورة ${i + 1}`}">${more ? `<bdi dir="ltr">+${more}</bdi>` : tag(listOf(o)[i])}</button>`;
  function strip(col, o, from, to) {
    const n = to - from;
    return n < 1 ? '' : `<div class="shots${n === 1 ? ' one' : n === 2 ? ' two' : ''}">${Array.from({ length: Math.min(n, 3) }, (_, i) => shot(col, o, from + i, i === 2 && n > 3 ? n - 2 : 0)).join('')}</div>`;
  }
  // سطر آخره نقطتين ":" تطلع الصورة تحته، وآخر واحد منها ياخذ كل الباقي
  function inside(col, o, text, rich) {
    const all = listOf(o), lines = String(text || '').split('\n'), marks = lines.map((x, i) => /[:：]\s*$/.test(x) ? i : -1).filter(i => i >= 0), p = l => l.join('\n').trim() ? `<p>${rich(l.join('\n').trim())}</p>` : '';
    if (!all.length) return p(lines);
    if (!marks.length) return all.length === 1 && text && text.length < 160 && all[0].h > all[0].w * 1.1 ? `<div class="beside">${shot(col, o, 0)}${p(lines)}</div>` : p(lines) + strip(col, o, 0, 1) + strip(col, o, 1, all.length);
    let html = '', at = 0, from = 0;
    marks.slice(0, all.length).forEach((m, i, l) => { const to = i === l.length - 1 ? all.length : at + 1; html += p(lines.slice(from, m + 1)) + strip(col, o, at, to); at = to; from = m + 1; });
    return html + p(lines.slice(from));
  }
  const forget = () => { for (const u of urls.values()) URL.revokeObjectURL(u); urls.clear(); raw.clear(); busy.clear(); };
  return { put, load, fill, tag, inside, forget, raw: id => raw.get(id) };
}
