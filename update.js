// التحديث الآمن: ملفات كل نسخة تنحفظ لحالها على الجهاز (yawmi-رقمها)، والنسخة اللي تنفتح لك هي المثبتة في yawmi-on.
// sw.js يقرأ منها. ونسخة جديدة ما تتثبت إلا بعد ما تنجح في check.js
const BOX = 'yawmi-', ON = BOX + 'on', INDEX = './', TRY = v => './?demo&check=' + v; // رقم النسخة في الرابط، عشان ما تنفحص صفحة نسخة ثانية محفوظة
const page = text => new Response(text, { headers: { 'content-type': 'text/html; charset=utf-8' } });

// آخر نسخة على السيرفر: { v, text }
export async function current() {
  const r = await fetch('./?fresh=' + Date.now(), { cache: 'no-store' }), text = r.ok ? await r.text() : '', v = Number(text.match(/app\.js\?v=(\d+)/)?.[1]);
  if (!v) throw new Error('index');
  return { v, text };
}
// ينزّل كل ملفات النسخة. القائمة تنقرأ من الملفات نفسها، فما ينسى ملف جديد
export async function stock({ v, text }) {
  const box = await caches.open(BOX + v), done = new Set(), seen = src => [...src.matchAll(/(?:from\s*|import\s*\(?\s*|src=|href=|url\()["']?(?:\.\/)?((?:font\/)?[\w-]+\.(?:js|css|woff2|png|webmanifest)(?:\?v=\d+)?)/g)].map(m => m[1]).filter(x => !/^messaging\.js/.test(x));
  const pull = async name => {
    if (done.has(name)) return;
    done.add(name);
    let r = await box.match(name);
    // ملف له رقمه وما تغير، مثل مكتبة Firebase؟ ناخذه من النسخة اللي قبل بدل ما ينزل من جديد
    if (!r && /\?v=/.test(name) && (r = await caches.match(name))) await box.put(name, r.clone());
    if (!r) {
      r = await fetch(name, { cache: 'no-cache' });
      if (!r.ok) throw new Error(name);
      await box.put(name, r.clone());
    }
    if (/\.(js|css)(\?|$)/.test(name) && !/^firebase\.js/.test(name)) await Promise.all(seen(await r.text()).map(pull));
  };
  await Promise.all([...seen(text), `demo.js?v=${v}`, 'icon-512.png'].map(pull));
  await box.put(TRY(v), page(text));
}
// يفتح النسخة في صفحة مخفية ببيانات وهمية، ويرجع { ok, list: [[الفحص، نجح؟]] }
export function trial(v, ms = 60000) {
  return new Promise(end => {
    const f = document.createElement('iframe');
    f.id = 'trial'; f.title = 'فحص التحديث'; f.inert = true; f.tabIndex = -1;
    f.setAttribute('aria-hidden', true);
    const finish = r => { removeEventListener('message', hear); clearTimeout(timer); f.remove(); end(r); };
    const hear = e => { if (e.source === f.contentWindow && e.origin === location.origin && e.data?.yawmi) finish(e.data.yawmi === v ? { ok: e.data.list.every(x => x[1]), list: e.data.list } : { ok: false, list: [['النسخة اللي انفتحت هي الجديدة', false]] }); };
    const timer = setTimeout(() => finish({ ok: false, list: [['الموقع يفتح ويكمل الفحص', false]] }), ms);
    addEventListener('message', hear);
    f.src = TRY(v);
    document.body.append(f);
  });
}
// من الحين هذي هي النسخة اللي تنفتح
export async function pin(v) {
  const r = await (await caches.open(BOX + v)).match(TRY(v));
  if (!r) throw new Error('missing');
  await (await caches.open(ON)).put(INDEX, r);
}
// بعد ما تفتح النسخة: تنحفظ ملفاتها، وتنحذف ملفات اللي قبلها. الأحدث ما نلمسها، لأنها ممكن تكون تنزل وتنفحص في نفس اللحظة
export async function tidy(v) {
  if (!navigator.serviceWorker || !globalThis.caches) return;
  await navigator.serviceWorker.register('sw.js');
  const on = await (await caches.open(ON)).match(INDEX), mine = on && (await on.text()).includes(`app.js?v=${v}"`);
  if (!mine || !await caches.has(BOX + v)) {
    const x = await current();
    if (x.v !== v) return; // نزلت نسخة أحدث، و refresh يتكفل فيها
    await stock(x); await pin(v);
  }
  for (const k of await caches.keys()) if (k.startsWith(BOX) && Number(k.slice(BOX.length)) < v) await caches.delete(k);
}
