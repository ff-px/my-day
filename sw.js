// يستقبل التذكيرات حتى لو الموقع مسكر. ما يحفظ نسخة من الموقع ولا يتدخل في فتحه.
addEventListener('install', () => skipWaiting());
addEventListener('push', e => {
  let d = {};
  try { d = e.data.json().data || {}; } catch {}
  e.waitUntil(registration.showNotification(d.t || 'يومي', { body: d.b || 'عندك موعد قريب.', tag: d.id || 'my-day', icon: 'icon-192.png', lang: 'ar', dir: 'rtl' }));
});
addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const open = l.find(c => c.url.startsWith(registration.scope));
    return open ? open.focus() : clients.openWindow('./');
  }));
});
