// الأغاني: ملفاتك تنحفظ في هذا الجهاز بس (IndexedDB)، والروابط تنحفظ في حسابك مثل باقي بياناتك.
// الملفات والروابط المباشرة تشتغل من الموقع نفسه، وروابط التطبيقات (يوتيوب وغيره) تشتغل بمشغل التطبيق داخل الشاشة.

/* ---------- الروابط ---------- */
const APPS = { youtube: 'YouTube', spotify: 'Spotify', apple: 'Apple Music', soundcloud: 'SoundCloud' };
export function source(link) {
  let u;
  try { u = new URL(link); } catch { return { kind: 'out', name: '' }; }
  const host = u.hostname.replace(/^(www|m)\./, ''), parts = u.pathname.split('/').filter(Boolean);
  if (u.protocol !== 'https:') return { kind: 'out', name: host };
  if (/\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(u.pathname)) return { kind: 'audio', name: host };
  const app = (k, src, tall) => ({ kind: 'embed', app: k, name: APPS[k], src, tall });
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'music.youtube.com') {
    const id = host === 'youtu.be' ? parts[0] : u.searchParams.get('v') || (['shorts', 'live', 'embed'].includes(parts[0]) ? parts[1] : ''), list = u.searchParams.get('list');
    const more = 'autoplay=1&playsinline=1&rel=0' + (/^[\w-]+$/.test(list || '') ? '&list=' + list : '');
    if (/^[\w-]{11}$/.test(id || '')) return app('youtube', `https://www.youtube-nocookie.com/embed/${id}?${more}`);
    if (/^[\w-]+$/.test(list || '')) return app('youtube', `https://www.youtube-nocookie.com/embed/videoseries?${more}`);
  }
  if (host === 'open.spotify.com') {
    const p = parts.filter(x => !/^(intl-\w+|embed)$/.test(x));
    if (/^(track|album|playlist|artist|episode|show)$/.test(p[0]) && /^\w+$/.test(p[1] || '')) return app('spotify', `https://open.spotify.com/embed/${p[0]}/${p[1]}`, p[0] !== 'track');
  }
  if (host === 'music.apple.com' && parts.length > 2) return app('apple', 'https://embed.music.apple.com' + u.pathname + (/^\d+$/.test(u.searchParams.get('i') || '') ? '?i=' + u.searchParams.get('i') : ''), !u.searchParams.get('i') && parts[1] !== 'song');
  if (host === 'soundcloud.com' && parts.length > 1) return app('soundcloud', 'https://w.soundcloud.com/player/?auto_play=true&visual=true&url=' + encodeURIComponent('https://soundcloud.com' + u.pathname), true);
  return { kind: 'out', name: host };
}
// بلاي ليست كلها من YouTube: مشغلهم نفسه يمشي عليها ويعيدها، بخيارات موثقة عندهم (playlist و loop)
export const tubeId = link => source(link).src?.match(/embed\/(?!videoseries)([\w-]{11})\?/)?.[1] || '';
export const tubeMix = ids => `https://www.youtube-nocookie.com/embed/${ids[0]}?autoplay=1&playsinline=1&rel=0&loop=1&playlist=${(ids.length > 1 ? ids.slice(1) : ids).join(',')}`;
// YouTube ما يكمل والجوال مقفل، فنفتح نفس الأغنية بالاسم في تطبيق يشغلها بالخلفية. ما ينرسل شي إلا إذا ضغطت
const FIND = { Spotify: 'https://open.spotify.com/search/', 'Apple Music': 'https://music.apple.com/sa/search?term=', SoundCloud: 'https://soundcloud.com/search?q=' };
const EXTRA = /official|video|audio|lyrics?|visuali[sz]er|remaster(ed)?|\b(hd|hq|4k|8k|mv)\b|حصري|كليب|كلمات|جود[ةه] عالي[ةه]|^\s*(19|20)\d\d\s*$/i;
export function songName(title, artist = '') {
  const full = String(title || '').replace(/[([{【]([^)\]}】]*)[)\]}】]/g, (all, x) => EXTRA.test(x) ? ' ' : ` ${x} `)
    .split(/\s*[|｜•]\s*/).filter((x, i) => !i || !EXTRA.test(x)).join(' ')
    .replace(/\bofficial\s+(music\s+|lyrics?\s+)?(video|audio|visuali[sz]er)\b|\blyrics?\s+video\b|(فيديو\s+)?كليب|حصري[اً]*|(مع\s+|بـ?)ال?كلمات/gi, ' ')
    .replace(/\s+/g, ' ').replace(/^[\s\-–—:،,]+|[\s\-–—:،,]+$/g, '');
  const name = full || String(title || '').trim();
  return /\s[-–—]\s/.test(name) || !artist || name.includes(artist) ? name : `${name} ${artist}`; // "الفنان - الأغنية" ما يحتاج اسم القناة
}
export const findIn = t => Object.entries(FIND).map(([name, url]) => [name, url + encodeURIComponent(songName(t.title, t.artist))]);
// اسم الأغنية وصورتها من التطبيق نفسه. لو ما رد، نطلع الاسم من الرابط
const ASK = { youtube: 'https://www.youtube.com/oembed?format=json&url=', spotify: 'https://open.spotify.com/oembed?url=', soundcloud: 'https://soundcloud.com/oembed?format=json&url=' };
export async function about(link) {
  const s = source(link), out = { title: '', artist: '', art: '' };
  if (ASK[s.app]) try {
    const r = await fetch(ASK[s.app] + encodeURIComponent(link), { signal: AbortSignal.timeout(5000) }), j = r.ok ? await r.json() : {};
    out.title = String(j.title || '').slice(0, 200);
    out.artist = String(j.author_name || '').replace(/ - Topic$/, '').slice(0, 120);
    if (/^https:\/\//.test(j.thumbnail_url || '')) out.art = j.thumbnail_url;
  } catch { /* نكمل بدونها */ }
  if (!out.title && (s.kind === 'audio' || s.app === 'apple')) {
    const p = new URL(link).pathname.split('/').filter(Boolean);
    try { out.title = decodeURIComponent(s.app ? p[2] : p.at(-1)).replace(/\.\w+$/, '').replace(/[-_+]+/g, ' ').trim(); } catch {}
    if (/^(id)?\d+$/.test(out.title)) out.title = '';
  }
  out.title ||= s.name ? 'أغنية من ' + s.name : 'أغنية بدون اسم';
  return out;
}

/* ---------- اسم الأغنية والفنان والغلاف من داخل الملف ---------- */
const str = b => {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1256').decode(b); } // ملفات عربية قديمة
};
const tidy = s => s.replace(/\0+/g, ' ').trim().slice(0, 200);
async function id3(file) {
  const h = new Uint8Array(await file.slice(0, 10).arrayBuffer()), out = {};
  if (String.fromCharCode(h[0], h[1], h[2]) !== 'ID3' || h[3] < 3 || h[3] > 4) return out;
  const safe = (b, i) => b[i] << 21 | b[i + 1] << 14 | b[i + 2] << 7 | b[i + 3], big = (b, i) => (b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0;
  const b = new Uint8Array(await file.slice(10, 10 + safe(h, 6)).arrayBuffer());
  const text = d => tidy(d[0] === 1 ? new TextDecoder(d[1] === 0xfe ? 'utf-16be' : 'utf-16le').decode(d.subarray(3)) : d[0] === 2 ? new TextDecoder('utf-16be').decode(d.subarray(1)) : str(d.subarray(1)));
  let i = h[5] & 0x40 ? (h[3] === 4 ? safe(b, 0) : big(b, 0) + 4) : 0;
  while (i + 10 < b.length && b[i]) {
    const id = String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]), n = h[3] === 4 ? safe(b, i + 4) : big(b, i + 4), d = b.subarray(i + 10, i + 10 + n);
    if (!n) break;
    if (id === 'TIT2') out.title = text(d);
    else if (id === 'TPE1') out.artist = text(d);
    else if (id === 'APIC' && !out.cover) {
      let p = d.indexOf(0, 1) + 2; // بعد نوع الصورة ورقمها
      if (d[0] === 1 || d[0] === 2) { while (p + 1 < d.length && (d[p] || d[p + 1])) p += 2; p += 2; } else p = d.indexOf(0, p) + 1;
      out.cover = new Blob([d.subarray(p)]);
    }
    i += 10 + n;
  }
  return out;
}
async function mp4(file) {
  const out = {}, WRAP = ['moov', 'udta', 'meta', 'ilst'], NAME = { '\xa9nam': 'title', '\xa9ART': 'artist', covr: 'cover' };
  let at = 0, end = file.size, deep = 0;
  while (at + 8 <= end) {
    const v = new DataView(await file.slice(at, at + 16).arrayBuffer()), id = String.fromCharCode(v.getUint8(4), v.getUint8(5), v.getUint8(6), v.getUint8(7));
    let n = v.getUint32(0);
    if (n === 1 && v.byteLength === 16) n = Number(v.getBigUint64(8));
    if (n < 8) break;
    if (deep < 4 && id === WRAP[deep]) { end = at + n; at += id === 'meta' ? 12 : 8; deep++; continue; }
    if (deep === 4 && NAME[id]) {
      const d = file.slice(at + 24, at + n);
      out[NAME[id]] = id === 'covr' ? d : tidy(str(new Uint8Array(await d.arrayBuffer())));
    }
    at += n;
  }
  return out;
}
// الغلاف يتصغر عشان القائمة تفتح بسرعة
async function small(blob) {
  const img = new Image(), url = URL.createObjectURL(blob);
  try {
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas'), s = Math.min(img.naturalWidth, img.naturalHeight), n = Math.min(600, s);
    c.width = c.height = n;
    c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, n, n);
    return c.toDataURL('image/jpeg', .85);
  } catch { return ''; } finally { URL.revokeObjectURL(url); }
}
async function details(file) {
  let x = {};
  try { x = await (/\.(m4a|mp4|aac)$/i.test(file.name) || /mp4|m4a/.test(file.type) ? mp4 : id3)(file); } catch { /* ملف بدون بيانات */ }
  return { title: x.title || file.name.replace(/\.\w+$/, '').replace(/_/g, ' ').trim() || 'أغنية بدون اسم', artist: x.artist || '', art: x.cover ? await small(x.cover) : '' };
}

/* ---------- الملفات المحفوظة في الجهاز ---------- */
export let tunes = [];
export let safe = null; // هل وعدنا المتصفح إنه ما يمسح الملفات لحاله؟ Safari يمسحها بعد 7 أيام بدون استعمال، إلا إذا الموقع مثبت كتطبيق
let base = null, sounds = null, changed = () => {}; // sounds: نسخة التجربة تحفظ في الذاكرة بس
const wait = r => new Promise((yes, no) => { r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error); });
const both = fn => new Promise((yes, no) => { const t = base.transaction(['info', 'sound'], 'readwrite'); t.oncomplete = yes; t.onerror = t.onabort = () => no(t.error); fn(t.objectStore('info'), t.objectStore('sound')); });
const order = () => tunes.sort((a, b) => a.added - b.added);
export async function openTunes(uid, onChange, memory) {
  changed = onChange;
  if (memory) { sounds = new Map(); return; }
  const r = indexedDB.open('my-day-music-' + uid, 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('info', { keyPath: 'id' }); r.result.createObjectStore('sound'); };
  const d = await wait(r), l = await wait(d.transaction('info').objectStore('info').getAll());
  return () => { base = d; tunes = l; order(); changed(); if (l.length) guard(); }; // اللي فتحه يتأكد إن الحساب ما تغير
}
export function closeTunes() { stop(); base?.close(); base = sounds = null; tunes = []; }
async function guard() {
  const s = navigator.storage;
  try { safe = await s.persisted() || await s.persist(); } catch { safe = null; }
  changed();
}
// الملف يشتغل فعلًا؟ نعرف وقت الرفع، مو وأنت تسوق. يرجع null إذا المتصفح ما جاوب
const probe = blob => new Promise(end => {
  const a = new Audio(), url = URL.createObjectURL(blob), done = x => { clearTimeout(late); a.removeAttribute('src'); a.load(); URL.revokeObjectURL(url); end(x); }, late = setTimeout(done, 4000, null);
  a.onloadedmetadata = () => done(true); // المدة ما نشيكها، لأن AAC و Opus يعطون صفر في البداية
  a.onerror = () => done(false);
  a.preload = 'metadata'; a.src = url;
});
// يرجع كم ملف انضاف، وكم ملف ما ينفع، وكم ملف موجود من قبل، وهل امتلت المساحة
export async function addFiles(files) {
  const out = { ok: 0, bad: 0, same: 0, full: false }, db = base, mem = sounds;
  let ask = true;
  if (!db && !mem) return { ...out, bad: files.length };
  for (const f of files) {
    if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(f.name)) { out.bad++; continue; }
    if (tunes.some(t => t.file === f.name && t.size === f.size)) { out.same++; continue; }
    try {
      const works = !f.size ? false : ask ? await probe(f) : null;
      if (works === null) ask = false; // ما جاوب مرة؟ ما نأخر الباقي
      if (works === false) { out.bad++; continue; }
      const x = { id: 'f-' + crypto.randomUUID(), local: true, added: Date.now() + out.ok / 1000, file: f.name, size: f.size, ...await details(f) }, s = { buf: await f.arrayBuffer(), type: f.type || 'audio/mpeg' };
      if (db !== base || mem !== sounds) return out; // طلع من الحساب
      if (mem) mem.set(x.id, s); else await both((i, o) => { i.put(x); o.put(s, x.id); });
      tunes.push(x); out.ok++;
    } catch (e) { console.warn(e); if (e?.name === 'QuotaExceededError') { out.full = true; break; } out.bad++; }
  }
  order(); changed();
  if (out.ok && db) guard();
  return out;
}
export async function editTune(id, v) {
  const x = tunes.find(t => t.id === id), n = { ...x, ...v };
  if (!x) return;
  if (base) await both(i => i.put(n));
  tunes[tunes.indexOf(x)] = n;
  if (now?.id === id) { now = n; card(); }
  changed();
}
export async function dropTune(id) {
  if (base) await both((i, o) => { i.delete(id); o.delete(id); }); else sounds?.delete(id);
  tunes = tunes.filter(t => t.id !== id);
  gone(id); changed();
}
// الأغنية انحذفت: نوقفها إذا شغالة ونشيلها من الدور
export function gone(id) { queue = queue.filter(t => t.id !== id); if (now?.id === id) stop(); }

/* ---------- التشغيل ---------- */
const box = new Audio();
// الآيفون يسكّر الصوت إذا وصلت أغنية لنهايتها والموقع مو قدامك، وما يفتحه للي بعدها. فنخليها تعيد نفسها، وأول ما ترجع لأولها ننتقل للي بعدها
box.loop = true;
let began = 0, later = 0; // متى بدت آخر أغنية، ومؤقت اللي تنتظر دورها
let last = 0; // آخر مكان وصلته الأغنية. لو رجعت قبله بدون ما نرجعها إحنا، يعني خلصت
// نقول للآيفون إن هذا مشغل أغاني، عشان ما يوقفه إذا طلعت من التطبيق أو قفلت الجوال
const role = x => { try { if (navigator.audioSession) navigator.audioSession.type = x; } catch {} };
let queue = [], now = null, repeat = 'all', mixed = false, onPaint = () => {}, onFail = () => {}, ask = 0, lost = 0;
const ready = new Map(); // id ← رابط جاهز للتشغيل. اللي بعدها يتجهز قبل ما تخلص الحالية، عشان تشتغل على طول والجوال مقفل
export const listen = (paint, fail) => { onPaint = paint; onFail = fail; };
export const state = () => ({ now, queue, repeat, mixed, playing: !!now && !box.paused, at: later ? 0 : box.currentTime || 0, long: Number.isFinite(box.duration) ? box.duration : 0 });
const canPlay = t => t.local || source(t.url).kind === 'audio';
const step = n => { const i = queue.findIndex(t => t.id === now?.id); return queue.length ? queue[(i + n + queue.length) % queue.length] : null; };
async function load(t) {
  if (!t || ready.has(t.id)) return;
  if (!t.local) { ready.set(t.id, t.url); return; }
  const s = sounds ? sounds.get(t.id) : base && await wait(base.transaction('sound').objectStore('sound').get(t.id));
  if (s && !ready.has(t.id)) ready.set(t.id, URL.createObjectURL(new Blob([s.buf], { type: s.type })));
}
// الملف الكبير ما يتجهز إلا إذا هو الجاي، عشان ذاكرة الجوال ما تمتلي ويسكّر الموقع
const near = () => [step(1), ...[step(2), step(-1)].filter(t => !(t?.size > 3e7))];
const soon = () => Promise.all(near().map(load)).then(tidyUp, () => {});
function tidyUp() {
  const keep = new Set([now, ...near()].map(t => t?.id));
  for (const [id, u] of ready) if (!keep.has(id)) { if (u.startsWith('blob:')) URL.revokeObjectURL(u); ready.delete(id); }
}
function card() {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = now && new MediaMetadata({ title: now.title, artist: now.artist || '', artwork: [{ src: now.art || new URL('icon-512.png', location.href).href, sizes: now.art ? '600x600' : '512x512' }] });
}
const start = () => { role('playback'); return box.play().catch(e => { if (e.name !== 'AbortError') onPaint(); }); };
function begin() {
  clearTimeout(later); later = 0; last = 0; began = Date.now();
  box.src = ready.get(now.id);
  start(); card(); onPaint();
  soon();
}
function to(t) {
  if (!t) return;
  now = t;
  const mine = ++ask;
  // تضغط "التالي" ورا بعض؟ نشغّل اللي وقفت عليها بس، لأن تبديل الصوت بسرعة يعلّق المتصفح
  clearTimeout(later); later = 0;
  const early = began + 250 - Date.now();
  if (ready.has(t.id) && early > 0) { later = setTimeout(begin, early); card(); return onPaint(); }
  if (ready.has(t.id)) return begin(); // بدون انتظار، وإلا الجوال المقفل يوقف التشغيل
  box.pause(); onPaint();
  load(t).then(() => { if (mine !== ask) return; if (ready.has(t.id)) begin(); else fail(); }, () => { if (mine === ask) fail(); });
}
function fail() { const t = now; stop(); if (t) onFail(t); }
const shuffle = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
let plain = [];
export function play(list, id) {
  if (!box.src) box.load(); // الآيفون يسمح بالصوت إذا بدأ من ضغطتك، والقراءة من الجهاز تاخذ لحظة
  plain = list.filter(canPlay);
  const t = plain.find(x => x.id === id) || plain[0];
  if (!t) return;
  queue = mixed ? [t, ...shuffle(plain.filter(x => x !== t))] : [...plain];
  lost = 0;
  to(t);
}
export const jump = id => to(queue.find(t => t.id === id));
export const next = () => to(step(1));
export const prev = () => { if (box.currentTime > 4) seek(0); else to(step(-1)); };
export const toggle = () => { if (!now) return; if (later) return begin(); if (box.paused) start(); else box.pause(); };
export const seek = s => { box.currentTime = last = Math.max(0, Math.min(s, box.duration || 0)); place(); };
export function mix() {
  mixed = !mixed;
  queue = mixed ? [now, ...shuffle(plain.filter(t => t.id !== now?.id && queue.some(q => q.id === t.id)))].filter(Boolean) : plain.filter(t => queue.some(q => q.id === t.id));
  soon();
  onPaint();
}
export const loop = () => { repeat = 'all'; };
export const again = () => { repeat = repeat === 'all' ? 'one' : repeat === 'one' ? 'off' : 'all'; onPaint(); };
export function stop() {
  ask++; now = null; queue = []; last = 0; clearTimeout(later); later = 0;
  box.pause(); box.removeAttribute('src'); box.load();
  for (const u of ready.values()) if (u.startsWith('blob:')) URL.revokeObjectURL(u);
  ready.clear(); role('auto'); card(); onPaint();
}
const place = () => { try { if (box.duration > 0 && Number.isFinite(box.duration)) navigator.mediaSession?.setPositionState?.({ duration: box.duration, position: Math.min(box.currentTime, box.duration), playbackRate: 1 }); } catch {} };
for (const e of ['play', 'pause', 'timeupdate', 'durationchange']) box.addEventListener(e, () => onPaint(e));
box.addEventListener('playing', () => { lost = 0; place(); keys(); });
function over() {
  if (later) return; // اللي نسمعها الحين مو اللي اخترتها
  const at = box.currentTime, back = now && at < 3 && last > at + 1 && last > box.duration / 2;
  last = at;
  if (!back) return;
  if (repeat === 'one' || queue.length === 1 && repeat === 'all') place();
  else if (repeat === 'all' || queue.at(-1)?.id !== now.id) next();
  else { box.pause(); onPaint(); }
}
for (const e of ['seeking', 'timeupdate']) box.addEventListener(e, over);
// أغنية خربانة: نقول لك ونكمل على اللي بعدها، ونوقف إذا كلها ما اشتغلت
box.addEventListener('error', () => {
  if (!now || !box.getAttribute('src')) return;
  onFail(now);
  if (++lost < queue.length) next(); else stop();
});
// أزرار شاشة القفل. نعيدها مع كل أغنية، لأن الآيفون يبدّل السابق والتالي بأزرار 10 ثواني إذا انحطت قبل ما يبدأ الصوت
function keys() {
  if ('mediaSession' in navigator) for (const [k, f] of [['play', start], ['pause', () => box.pause()], ['nexttrack', next], ['previoustrack', prev], ['seekto', d => seek(d.seekTime)], ['seekbackward', null], ['seekforward', null]]) try { navigator.mediaSession.setActionHandler(k, f); } catch {}
}
keys();
