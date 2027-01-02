// التذكيرات: يحسب متى ينرسل كل تذكير، ويربط هذا الجهاز بالإشعارات. الإرسال نفسه من remind.gs
import { way, far, hudhud } from './maps.js?v=57';
import { plus } from './days.js?v=57';
const LEAD = 3, MORNING = '09:00'; // السكربت يرسل كل 5 دقايق، فنقدم 3 عشان يوصل حول الوقت نفسه
const DAY = 1440, SPAN = 90, MAX = 150, GRACE = 6; // بالدقايق، والأيام اللي نجهزها قدام، وأكبر عدد، ومهلة عشان ما يضيع تذكير جا وقته الحين
const minutes = (date, time) => { const [y, m, d] = date.split('-').map(Number), [h, n] = (time || '00:00').split(':').map(Number); return Math.floor(new Date(y, m - 1, d, h, n) / 60000); };

// days: [{ title, date, time, when, place }]، و when هو الوقت مكتوب للقراءة. أو { ask, title, date, text } لمتابعة رد ما جاك، أو { wake, date, time, text } لأول ما تقوم، أو { news: 'am' أو 'pm', date } لملخص الأخبار، أو { chore, title, date, time, when } لمهمة لها وقت، أو { chore, date, names } لباقي مهام اليوم.
// early: قبل الموعد بيوم وبساعة، و sharp: في وقته نفسه. يرجع [وقت الإرسال، بداية الموعد، العنوان، النص]
export function plan(days, hide, now = Math.floor(Date.now() / 60000)) {
  const out = [];
  for (const x of days) {
    // أول ما تقوم: ينرسل وقت ما تقوم نفسه، ولو كان الجوال مقفل يوصل خلال ساعتين
    if (x.wake) { const at = minutes(x.date, x.time); out.push([at, at + 120, hide ? 'يومي' : 'صباح الخير', hide ? 'صباح الخير. خطة يومك جاهزة.' : x.text.slice(0, 160)]); continue; }
    // أخبار اليوم: sw.js يتأكد إن الملخص جهز قبل ما يعرض الإشعار. وهي عامة، فما تنخفي مع أسماء المواعيد
    if (x.news) { const pm = x.news === 'pm', at = Math.floor(Date.parse(x.date + (pm ? 'T17:30' : 'T08:00') + ':00+03:00') / 6e4); out.push([at, at + 240, pm ? 'أخبار المساء' : 'أخبار اليوم', `افتح يومي وشف إذا جهز ملخص ${pm ? 'المساء' : 'اليوم'}.`]); continue; }
    // تذكير عام الساعة 10 الصباح: إجازة بعد أسبوع، أو شهادة بتنتهي
    if (x.remark) { const at = minutes(x.date, '10:00'); out.push([at, at + 720, hide ? 'يومي' : x.title.slice(0, 80), hide ? 'عندك تذكير في يومي' : x.text.slice(0, 160)]); continue; }
    if (x.ask) { out.push([minutes(x.date, '10:00'), minutes(x.date, '22:00'), hide ? 'يومي' : x.title.slice(0, 80), hide ? 'تنتظر رد من أحد، وصار وقت تتابعه' : x.text.slice(0, 160)]); continue; }
    // المهمة في ساعتها، واللي بدون ساعة كلها في إشعار واحد الساعة 9 الصباح
    if (x.names) { const at = minutes(x.date, MORNING), n = x.names.length; out.push([at, at + 720, hide ? 'يومي' : n > 1 ? 'مهام اليوم' : x.names[0].slice(0, 80), hide ? 'عندك مهام اليوم' : n > 1 ? x.names.join('، ').slice(0, 160) : 'مهمة اليوم']); continue; }
    if (x.chore) { const at = minutes(x.date, x.time); out.push([at - LEAD, at + 180, hide ? 'يومي' : x.title.slice(0, 80), hide ? 'عندك مهمة الحين' : 'مهمتك ' + x.when]); continue; }
    const start = minutes(x.date, x.time), title = hide ? 'يومي' : x.title.slice(0, 80), place = (x.place || '').slice(0, 50), at = [x.time && x.when, place].filter(Boolean).join('، ');
    if (x.sharp) {
      const at9 = minutes(x.date, MORNING);
      out.push(x.time ? [start - LEAD, start + 30, title, hide ? 'موعدك الحين' : 'الحين، ' + at] : [at9, at9 + 720, title, hide ? 'عندك موعد اليوم' : place ? 'اليوم، ' + place : 'اليوم']);
    }
    if (x.early === false) continue;
    if (x.time) {
      out.push([start - DAY, start, title, hide ? 'عندك موعد بكرة' : 'بكرة ' + at], [start - 60, start, title, hide ? 'عندك موعد بعد ساعة تقريبًا' : 'بعد ساعة تقريبًا، ' + at]);
    } else out.push([start - 360, start, title, hide ? 'عندك موعد بكرة' : at ? 'بكرة، ' + at : 'بكرة']); // بدون وقت: الساعة 6 المساء قبله بيوم
  }
  return out.filter(x => x[0] > now - GRACE).sort((a, b) => a[0] - b[0]).slice(0, MAX);
}
// المشاوير: موعد له وقت ومكان، ونعرف موقع البيت. السكربت يحسب الطريق من look ويرسل كم ياخذ ومتى الأفضل تمشي، وبعدها "تحرك الحين" في وقتها.
// days نفسها، ومعها spot مكان الموعد و home موقع البيت. آخر رقم فرق التوقيت بالدقايق، عشان السكربت يكتب الساعة بوقتك. اللي جنبك أو يبي له طيارة ما ينحسب
export function rides(days, hide, now = Math.floor(Date.now() / 60000)) {
  const out = [];
  for (const x of days) {
    const url = way(x), start = x.time && minutes(x.date, x.time), km = x.time && x.spot && x.home ? far(x.home, x.spot) : 0;
    if (km < .3 || km > 500 || start <= now || !url?.hudhud) continue;
    const look = start - Math.max(120, Math.round(km * 1.2) + 60); // البعيد نبدأ نحسبه بدري
    out.push([look, start, hide ? '' : x.title.slice(0, 80), hide ? '' : x.when, ...x.home, ...x.spot, hudhud(x.spot), -new Date(start * 60000).getTimezoneOffset()]);
  }
  return out.sort((a, b) => a[0] - b[0]).slice(0, 40);
}
// تقويم السيارة: [الرقم، البداية، النهاية، العنوان، المكان، العرض، الطول، رابط المكان]. الوقت بالدقايق من 1970، واليوم الكامل تاريخ مثل 20261224 ونهايته اليوم اللي بعده
export function agenda(days, hide) {
  const flat = s => s.replaceAll('-', '');
  return days.slice(0, 100).map(x => {
    const whole = !x.time || !!x.until, start = whole ? flat(x.date) : minutes(x.date, x.time);
    let end = whole ? flat(plus(x.until || x.date, 1)) : x.end ? minutes(x.date, x.end) : start + 60;
    if (!whole && end <= start) end += DAY; // يخلص بعد نص الليل
    return [x.id, start, end, hide ? 'موعد' : x.title.slice(0, 100), (x.place || '').slice(0, 80), ...(x.spot || ['', '']), way(x)?.url || ''];
  });
}
export { SPAN };

export const works = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
// رقم هذا الجهاز عند خدمة الإشعارات. الملف كبير، فما ينزل إلا إذا فعّلت التنبيهات
export async function address() {
  const [sdk, { default: config }, reg] = await Promise.all([import('./messaging.js?v=1'), import('./config.js?v=4'), navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready)]);
  const { emulator, gate, remind, chat, ...app } = config;
  return sdk.getToken(sdk.getMessaging(sdk.initializeApp(app, 'alerts')), { serviceWorkerRegistration: reg });
}
// يوقف الإشعارات على هذا الجهاز حتى لو السكربت ما رد
export async function unplug() {
  const reg = await navigator.serviceWorker?.getRegistration();
  await (await reg?.pushManager.getSubscription())?.unsubscribe();
}
