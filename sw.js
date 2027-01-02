// يفتح الموقع من الملفات المحفوظة على الجهاز، فيفتح أسرع وبدون نت. وينبهك بالتذكيرات حتى لو الموقع مسكر.
// أي نسخة تنفتح؟ المثبتة في yawmi-on، ويغيرها update.js بعد ما تنجح في الفحص. وما فيه بياناتك هنا، ملفات الموقع بس.
const ON = 'yawmi-on', NEWS = /^(?:news|market|weekly)\/[\w-]+\.json$/;
// من الأخبار نحفظ آخر 60 ملخص فتحته، والأقدم ينقرأ من السيرفر
async function keep(url, r) {
  const box = await caches.open(ON);
  await box.put(url, r);
  for (const k of (await box.keys()).filter(k => /\/news\/\d/.test(k.url)).sort((a, b) => a.url < b.url ? 1 : -1).slice(60)) await box.delete(k);
}
// إشعار الأخبار ينرسل الساعة 8 الصباح و5:30 العصر، وهنا نتأكد إن الملخص جهز فعلًا ونكتب أهم عنوان فيه
async function latest(d) {
  const pm = d.t === 'أخبار المساء', p = 'news';
  try {
    const r = await fetch(new URL('news/list.json', registration.scope), { cache: 'no-store', signal: AbortSignal.timeout(8000) }), [x] = (await r.json())[pm ? 'pm' : 'days'];
    return x.d === new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10) ? { ...d, t: d.t + ' جاهزة', b: String(x.top).slice(0, 160), p } : { ...d, t: d.t + ' تأخرت', b: 'بتلقاها في صفحة الأخبار أول ما تجهز.', p };
  } catch { return { ...d, p }; }
}
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), root = new URL(registration.scope);
  if (q.method !== 'GET' || u.origin !== root.origin || !u.pathname.startsWith(root.pathname) || u.searchParams.has('fresh')) return;
  const name = u.pathname.slice(root.pathname.length);
  if (q.mode === 'navigate') {
    if (name && name !== 'index.html') return;
    e.respondWith((async () => {
      if (u.searchParams.has('check')) return await caches.match(q) || fetch(q);
      const kept = await (await caches.open(ON)).match(root.href);
      // النسخ 27 إلى 29 فيها غلط يوقف التحديث، فاللي عنده وحدة منها ياخذ الجديدة من السيرفر على طول
      if (kept && Number((await kept.clone().text()).match(/app\.js\?v=(\d+)/)?.[1]) < 30) try { const r = await fetch(root.href, { cache: 'no-cache' }); if (r.ok) return r; } catch { /* بدون نت: نفتح المحفوظة */ }
      return kept || fetch(q);
    })());
  } else if (name === 'nassr.json' || NEWS.test(name)) {
    // جدول المباريات والأخبار تتغير بدون نسخة جديدة، فالسيرفر أول والمحفوظ احتياط
    e.respondWith(fetch(q).then(async r => { if (r.ok) await keep(root.href + name, r.clone()); return r; }).catch(async () => await caches.match(root.href + name) || Response.error()));
  } else if (/^\?v=\d+$/.test(u.search) || /\.(woff2|png|webmanifest)$/.test(name)) e.respondWith(caches.match(q).then(r => r || fetch(q)));
});
addEventListener('push', e => {
  let d = {};
  try { d = e.data.json().data || {}; } catch {}
  e.waitUntil((['أخبار اليوم', 'أخبار المساء'].includes(d.t) ? latest(d) : Promise.resolve(d)).then(d => registration.showNotification(d.t || 'يومي', { body: d.b || 'عندك موعد قريب.', tag: d.id || 'my-day', icon: 'icon-192.png', lang: 'ar', dir: 'rtl', data: { u: /^https:\/\/l\.hudhud\.sa\//.test(d.u) ? d.u : '', p: d.p || '' } })));
});
addEventListener('notificationclick', e => {
  e.notification.close();
  const { u, p } = e.notification.data || {}; // "تحرك الحين" يفتح الطريق بهدهد على طول
  e.waitUntil(u ? clients.openWindow(u) : clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const open = l.find(c => c.url.startsWith(registration.scope));
    if (open && p) open.postMessage({ go: p });
    return open ? open.focus() : clients.openWindow(p ? './#' + p : './');
  }));
});
