// تذكيرات موقع "يومي". يشتغل في Google Apps Script بحساب صاحب الموقع، وصلاحيته إرسال إشعارات الموقع، وتقويم "يومي" اللي يسويه هو بس.
// الموقع يعطيه قائمة تذكيرات جاهزة لكل حساب، و tick يشتغل كل 5 دقايق ويرسل اللي جا وقته. ما يقرأ بيانات الموقع ولا البريد.
// ومواعيد الإيميل يعطيه كلاود إشعارها على طول (ring)، وتبقى لين ينفتح الموقع ويرسل قائمته.
// ويحط مواعيد صاحب الموقع في تقويم "يومي" بحسابه في قوقل، عشان تطلع في شاشة السيارة (drive).
// ومعها مشاوير المواعيد اللي لها مكان: قبلها بساعتين يحسب الطريق من خرائط قوقل ويرسل كم ياخذ ومتى الأفضل تمشي، وبعدها "تحرك الحين" في وقتها.
const API_KEY = 'WEB_API_KEY'; // نفس apiKey في config.js
const PROJECT = 'my-day-88883';
const LOOKUP = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=';
const PASSES = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/passes/';
const SEND = 'https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send';
const MAX = 150, DEVICES = 5, CHUNK = 2500, TESTS = 20; // تذكيرات الحساب، وأجهزته، وحجم القطعة المحفوظة، والتجارب كل 6 ساعات
const RIDES = 40, SPARE = 10, AGAIN = 20, ROADS = 20, FINDS = 60; // مشاوير الحساب، ودقايق احتياط، وكل كم دقيقة نعيد حساب الطريق، وأكثر عدد في المرة، والروابط كل 6 ساعات

// بصمة مفتاح الإضافة، نفسها اللي في firestore.rules. المفتاح عند كلاود بس، وما يفتح هنا إلا إضافة إشعار لموعد
const RING = 'da204b0177463a1f7566b899ee2835bfbec6f3f54b7ca0e49d5d61dc40b5a1c2', BELLS = 40;

function doPost(e) {
  let out;
  try { out = answer(JSON.parse(e.postData.contents)); } catch (x) { console.error(x); out = { error: 'server' }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// list: [وقت الإرسال، بداية الموعد، العنوان، النص]، والأوقات بالدقايق من 1970
// rides: [متى نبدأ نحسب، بداية الموعد، العنوان، وقت الموعد مكتوب، البيت (عرض، طول)، المكان (عرض، طول)، رابط هدهد، فرق التوقيت]. العنوان والوقت فاضيين إذا اختار يخفيهم
// find: رابط خرائط مختصر نتبعه، و ride: مشوار واحد نحسبه الحين ونرسله كتجربة
// car: { list مواعيد صاحب الموقع } تنزل في تقويمه بقوقل، أو false يحذف التقويم
// bells: مواعيد جديدة من الإيميل يرسلها send.py ومعها key و uid، عشان يوصل إشعارها ولو ما انفتح الموقع
function answer({ token, device, off, list, rides, test, find, ride, car, bells, key, uid: to }) {
  if (bells) return ring(String(key), String(to), bells);
  const uid = who(String(token));
  if (!uid) return { error: 'login' };
  if (find) return often('f:' + uid, FINDS) ? { error: 'limit' } : follow(String(find));
  if (car !== undefined) return drive(uid, car);
  if (ride) {
    const x = trip(ride);
    if (!x || !DEVICE.test(device)) return { error: 'nowhere' };
    if (often('t:' + uid, TESTS)) return { error: 'limit' };
    const m = road(x), r = push([[device].concat(tell(x, m, minute()), 'ride-test', 600, x[8])])[0];
    return { sent: r === 'ok', mins: m };
  }
  const count = locked(() => {
    const all = props().getProperties(), u = load(all, uid) || { devices: [], last: minute(), list: [], rides: [], roads: {}, bells: [] };
    if (off) u.devices = u.devices.filter(d => d !== off);
    if (device && DEVICE.test(device)) {
      // الجهاز يتبع آخر حساب فعّل التنبيهات عليه، عشان ما توصل تذكيرات حساب لجوال غيره
      for (const other of people(all)) if (other !== uid) {
        const o = load(all, other);
        if (o.devices.includes(device)) { o.devices = o.devices.filter(d => d !== device); save(all, other, o); }
      }
      u.devices = [device].concat(u.devices.filter(d => d !== device)).slice(0, DEVICES);
    }
    // الموقع انفتح ودخلت فيه مواعيد الإيميل، فقائمته تكفي عن bells
    if (Array.isArray(list)) { u.list = list.slice(0, MAX).map(clean).filter(Boolean).sort((a, b) => a[0] - b[0]); u.bells = []; }
    if (Array.isArray(rides)) u.rides = rides.slice(0, RIDES).map(trip).filter(Boolean).sort((a, b) => a[0] - b[0]);
    save(all, uid, u);
    return u.devices.length;
  });
  if (!test || !device) return { devices: count, rides: 2 };
  if (often('t:' + uid, TESTS)) return { devices: count, error: 'limit' };
  const r = push([[device, 'التنبيهات اشتغلت', 'بيوصلك تذكير قبل كل موعد بيوم، وقبله بساعة.', 'test', 600]])[0];
  return { devices: count, rides: 2, sent: r === 'ok' };
}
const DEVICE = /^[\w:-]{20,400}$/;
function often(key, max) {
  const cache = CacheService.getScriptCache(), n = Number(cache.get(key) || 0);
  if (n < max) cache.put(key, String(n + 1), 21600);
  return n >= max;
}

// يشتغل كل 5 دقايق
function tick() {
  locked(() => {
    const all = props().getProperties(), now = minute(), left = { n: ROADS };
    for (const uid of people(all)) {
      const u = load(all, uid);
      // عطل في خرائط قوقل ما يوقف باقي التذكيرات
      try { if (leave(u, now, left)) save(all, uid, u); } catch (e) { console.error(e); }
      const listed = u.list.filter(([at, start]) => at > u.last && at <= now && now < start);
      const due = listed.concat(u.bells.filter(b => b[0] <= now && now < b[1] && !listed.some(x => x[0] === b[0] && x[2] === b[2])));
      if (!due.length || !u.devices.length) continue;
      const jobs = [];
      due.forEach(([at, start, t, b]) => u.devices.forEach(d => jobs.push([d, t, b, at + '-' + start + '-' + t, (start - now) * 60])));
      const got = push(jobs);
      const dead = jobs.filter((j, i) => got[i] === 'dead').map(j => j[0]);
      // اللي ما راح بسبب عطل مؤقت نعيده المرة الجاية. الجهاز يبدل الإشعار بنفس الاسم، فما يتكرر عليك
      const late = due.filter((x, i) => u.devices.some((d, k) => got[i * u.devices.length + k] === 'retry'));
      const held = late.find(x => listed.includes(x));
      u.last = held ? held[0] - 1 : now;
      u.bells = u.bells.filter(b => b[1] > now && (b[0] > now || late.includes(b)));
      u.devices = u.devices.filter(d => !dead.includes(d));
      save(all, uid, u);
    }
  });
  try { fill(15000); } catch (e) { console.error(e); }
}

/* ---------- مواعيد الإيميل ---------- */
// bells: [{ id, title, date, time, place, kind }]، و off يشيل إشعار الموعد. قائمة فاضية ترجع عدد الأجهزة بس
function ring(key, uid, bells) {
  const mark = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key, Utilities.Charset.UTF_8).map(b => (b & 255).toString(16).padStart(2, '0')).join('');
  if (mark !== RING || !/^\w{10,64}$/.test(uid)) return { error: 'login' };
  if (!Array.isArray(bells) || often('b:' + uid, FINDS)) return { error: 'limit' };
  return locked(() => {
    const all = props().getProperties(), u = load(all, uid), now = minute();
    if (!u || !u.devices.length) return { devices: 0 };
    const names = u.list.map(x => x[2]).filter(t => !/^(أخبار (اليوم|المساء)|دخول جديد على حسابك)$/.test(t));
    const hide = !names.length || names.includes('يومي'); // مخفية أسماء مواعيده في الإشعار؟ نعرفها من قائمته، وإذا ما ندري نخفيها
    let set = 0;
    for (const b of bells.slice(0, 20)) {
      const id = String(b.id).slice(0, 80), l = b.off ? [] : chimes(b, now, hide);
      u.bells = u.bells.filter(x => x[4] !== id).concat(l.map(x => x.concat(id)));
      set += l.length;
    }
    u.bells = u.bells.filter(x => x[1] > now).sort((a, b) => a[0] - b[0]).slice(0, BELLS);
    save(all, uid, u);
    return { devices: u.devices.length, set };
  });
}
// نفس كلام plan في alerts.js: قبله بيوم وبساعة، وبدون وقت الساعة 6 المساء قبله. واللي وصل إيميله متأخر نعلمك فيه الحين
function chimes({ title, date, time, place, kind }, now, hide) {
  if (!title || !/^\d{4}-\d\d-\d\d$/.test(date) || time && !/^\d\d:\d\d$/.test(time)) return [];
  const start = Date.parse(date + 'T' + (time || '00:00') + ':00+03:00') / 60000, late = now - 6;
  if (!(start > now)) return [];
  const [h, m] = (time || '').split(':'), name = (kind === 'exam' && !/^اختبار/.test(title) ? 'اختبار ' : '') + title;
  const at = [time && 'الساعة ' + (h % 12 || 12) + ':' + m + (h < 12 ? '\u00a0ص' : '\u00a0م'), String(place || '').slice(0, 50)].filter(Boolean).join('، ');
  const say = (when, open, closed) => [when, start, hide ? 'يومي' : name.slice(0, 80), hide ? closed : open.slice(0, 160)];
  if (!time) return [say(Math.max(start - 360, now), at ? 'بكرة، ' + at : 'بكرة', 'عندك موعد بكرة')];
  if (start - 60 <= late) return [say(now, 'موعد قريب، ' + at, 'عندك موعد قريب')];
  return [say(start - 1440, 'بكرة ' + at, 'عندك موعد بكرة'), say(start - 60, 'بعد ساعة تقريبًا، ' + at, 'عندك موعد بعد ساعة تقريبًا')].filter(x => x[0] > late);
}

/* ---------- الطريق للمواعيد ---------- */
// كل مشوار له تنبيهين: كم ياخذ الطريق ومتى الأفضل تمشي، وبعده "تحرك الحين".
// roads: آخر حساب لكل مشوار [الدقايق، وقت الحساب، 1 إذا انرسل الأول]، أو صفر إذا انرسل الثاني
function leave(u, now, left) {
  const next = {}, name = x => [x[1], x[6], x[7]].join();
  let changed = false;
  for (const x of u.rides) {
    const key = name(x), start = x[1];
    if (x.length < 10 || now < x[0] || now >= start) continue; // الناقص من نسخة قديمة، ويتجدد أول ما ينفتح الموقع
    let r = u.roads[key];
    if (r !== undefined) next[key] = r;
    if (r === 0 || !u.devices.length) continue;
    if ((!r || now - r[1] >= AGAIN || soon(x, r[0], now) && r[1] < now) && left.n > 0) { left.n--; r = next[key] = [road(x), now, r ? r[2] : 0]; changed = true; }
    if (!r) continue;
    const go = soon(x, r[0], now);
    if (!go && (r[2] || start - r[0] - SPARE - now < 15)) continue; // الأول انرسل، أو باقي شوي على الثاني
    const got = push(u.devices.map(d => [d].concat(tell(x, r[0], now), (go ? 'ride-' : 'road-') + key, (start - now) * 60, x[8])));
    u.devices = u.devices.filter((d, i) => got[i] !== 'dead');
    if (got.some(g => g === 'ok') || !got.includes('retry')) next[key] = go ? 0 : [r[0], r[1], 1];
    changed = true;
  }
  if (Object.keys(u.roads).some(k => !(k in next))) changed = true;
  u.roads = next;
  return changed;
}
// وقت المشي جا؟ tick الجاي بعد 5 دقايق، فالأحسن نرسل قبل الوقت بشوي ولا نتأخر
const soon = (x, mins, now) => x[1] - mins - SPARE - now < 5;
// كم دقيقة بالسيارة؟ من خرائط قوقل، وإذا ما ردت نقدّرها من المسافة
function road([, , , , a, b, c, d]) {
  try {
    const r = Maps.newDirectionFinder().setOrigin(a, b).setDestination(c, d).setMode(Maps.DirectionFinder.Mode.DRIVING).setDepart(new Date(Date.now() + 60000)).getDirections(), leg = r.routes && r.routes[0] && r.routes[0].legs[0];
    if (leg) return Math.ceil((leg.duration_in_traffic || leg.duration).value / 60);
    console.warn('road', r.status);
  } catch (e) { console.warn(e); }
  const l = km(a, b, c, d) * 1.35;
  return Math.ceil(l < 40 ? l * 1.5 + 5 : 65 + (l - 40) * 0.65);
}
function km(a, b, c, d) {
  const q = Math.PI / 180, h = Math.pow(Math.sin((c - a) * q / 2), 2) + Math.cos(a * q) * Math.cos(c * q) * Math.pow(Math.sin((d - b) * q / 2), 2);
  return 12742 * Math.asin(Math.sqrt(h));
}
// العنوان والنص
function tell([, start, name, when, , , , , , zone], mins, now) {
  const m = Math.max(5, Math.ceil(mins / 5) * 5), h = Math.floor(m / 60), r = m % 60;
  const time = [h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h > 10 ? h + ' ساعة' : h ? h + ' ساعات' : '', r ? r + (r < 11 ? ' دقايق' : ' دقيقة') : ''].filter(Boolean).join(' و'), way = 'الطريق من البيت حوالي ' + time;
  if (!soon([0, start], mins, now)) return [name ? 'مشوارك: ' + name : 'يومي', way + '. الأفضل تمشي الساعة ' + clock(Math.floor((start - mins - SPARE) / 5) * 5 + zone) + (when ? '، وموعدك ' + when : '')];
  return [name ? 'تحرك الحين: ' + name : 'يومي', (now + mins > start ? 'ممكن تتأخر شوي. ' : '') + way + (when ? '، وموعدك ' + when : '. تحرك الحين عشان توصل على الوقت.')];
}
const clock = n => { const m = n % 1440, h = Math.floor(m / 60); return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? ' ص' : ' م'); };
const trip = x => Array.isArray(x) && x.length === 10 && Math.abs(x[9]) <= 840 && x[0] < x[1] && [x[0], x[1]].every(Number.isInteger) && [x[4], x[6]].every(v => Math.abs(v) <= 90) && [x[5], x[7]].every(v => Math.abs(v) <= 180) && /^https:\/\/l\.hudhud\.sa\/[\w/-]{1,60}$/.test(x[8])
  ? [x[0], x[1], String(x[2]).slice(0, 120), String(x[3]).slice(0, 120), +x[4], +x[5], +x[6], +x[7], x[8], Math.round(x[9])] : null;

// الرابط المختصر ما فيه المكان، فنتبعه لين الرابط الكامل، والموقع يقرأه منه. ما نفتح إلا مواقع الخرائط
const MAPS = /^https:\/\/(maps\.app\.goo\.gl\/|goo\.gl\/maps\/|maps\.google\.(com?\.)?[a-z]{2,3}[\/?]|(www\.)?google\.(com?\.)?[a-z]{2,3}\/maps|(l|web)\.hudhud\.sa\/|maps\.apple(\.com)?\/)/;
const POINT = /!3d-?\d|[=\/@:]-?\d{1,2}\.\d+(,|%2C)(\+|%20)?-?\d{1,3}\.\d+|[?&]lat=-?\d/i;
function follow(url) {
  for (let i = 0; i < 6; i++) {
    if (!MAPS.test(url)) return { error: 'nowhere' };
    if (POINT.test(url)) return { url };
    const r = UrlFetchApp.fetch(url, { followRedirects: false, muteHttpExceptions: true }), h = r.getHeaders(), to = h.Location || h.location;
    if (!to) break;
    const next = to.startsWith('/') ? url.match(/^https:\/\/[^\/?]+/)[0] + to : to, wall = next.match(/^https:\/\/consent\.google\.[^?]+\?(?:.*&)?continue=([^&]+)/);
    url = wall ? decodeURIComponent(wall[1]) : next;
  }
  // مشاركة الآيفون فيها اسم المكان وعنوانه بس. نسأل خرائط قوقل عن العنوان، وما نقبل إلا نقطة محددة وفي نفس منطقة الرابط.
  // ما نقرأ مكان من صفحة الرابط نفسها، لأنها ترجع خريطة أمريكا إذا ما عرفته
  const q = /google\./.test(url) && (url.match(/[?&]q=([^&]+)/) || url.match(/\/maps\/place\/([^\/@?]+)/)), cell = url.match(/(?:ftid=|!1s)0x([0-9a-f]{1,16})(?::|%3A)/i), zone = cell && area(cell[1]);
  if (q) {
    const g = Maps.newGeocoder().setLanguage('ar').setRegion('sa').geocode(decodeURIComponent(q[1].replace(/\+/g, ' '))), l = g.status === 'OK' ? g.results : [];
    const x = l.find(r => (r.geometry.location_type === 'ROOFTOP' || (r.types || []).some(t => /^(establishment|point_of_interest|premise)$/.test(t))) && (zone ? km(zone[0], zone[1], r.geometry.location.lat, r.geometry.location.lng) < 8 : l.length === 1 && !r.partial_match));
    if (x) return { url, spot: [x.geometry.location.lat, x.geometry.location.lng] };
  }
  return { error: 'nowhere', url };
}
// رقم المكان عند قوقل يبدأ بخانته على الكرة الأرضية (S2)، يعني منطقته بفرق كم كيلو
function area(hex) {
  const bits = hex.padStart(16, '0').split('').map(c => parseInt(c, 16).toString(2).padStart(4, '0')).join(''), face = parseInt(bits.slice(0, 3), 2);
  if (face > 5) return null;
  let i = 0, j = 0, turn = face & 1;
  for (let k = 3; k < 63; k += 2) {
    const n = parseInt(bits.slice(k, k + 2), 2), ij = [[0, 1, 3, 2], [0, 2, 3, 1], [3, 2, 0, 1], [3, 1, 0, 2]][turn][n];
    i = i * 2 + (ij >> 1); j = j * 2 + (ij & 1); turn ^= [1, 0, 0, 3][n];
  }
  const side = n => { const s = (n + 0.5) / 1073741824; return s >= 0.5 ? (4 * s * s - 1) / 3 : (1 - 4 * (1 - s) * (1 - s)) / 3; }, u = side(i), v = side(j);
  const [x, y, z] = [[1, u, v], [-u, 1, v], [-u, -v, 1], [-1, -v, -u], [v, -1, -u], [v, u, -1]][face], deg = 180 / Math.PI;
  return [Math.atan2(z, Math.hypot(x, y)) * deg, Math.atan2(y, x) * deg];
}

/* ---------- تقويم السيارة ---------- */
// الآيفون يرفض روابط السكربت، لأنه يفحصها بطلب HEAD وقوقل ترده بـ403. فمواعيد صاحب الموقع تنزل في تقويم لحاله اسمه "يومي" في حسابه بقوقل، والآيفون يقراه من الحساب ويعرضه في CarPlay.
// الصلاحية calendar.app.created ما توصل إلا للتقويم اللي سواه السكربت، مو لباقي تقاويمه. وخدمة Calendar لازم تكون مضافة في السكربت.
// me: حساب صاحب الموقع في يومي (ينحط مرة وحدة من المحرر)، و cal: رقم التقويم، و n:رقم فيها المواعيد المطلوبة، و g:رقم فيها اللي نزل فعلًا، و todo: باقي شي ما نزل
const SPOTS = 10; // أكثر عدد عناوين نسأل عنها في المرة
const ZONE = 'Asia/Riyadh';
function drive(uid, car) {
  if (uid !== props().getProperty('me')) return { error: 'owner' };
  if (car && !Array.isArray(car.list)) return { car: null };
  if (car) {
    // عنوان المكان من خرائط قوقل، ونحفظه عشان ما نسأل عنه كل مرة
    const known = {}, at = x => x[5] + ',' + x[6], list = car.list.slice(0, 100).map(visit).filter(Boolean);
    let n = 0;
    for (const x of JSON.parse(pull('n:') || '[]')) if (x[8]) known[at(x)] = x[8];
    for (const x of list) if (x[5] !== '') x[8] = known[at(x)] = known[at(x)] || (n++ < SPOTS ? address(x[5], x[6]) : '');
    locked(() => { keep('n:', JSON.stringify(list)); props().setProperty('todo', '1'); });
    // اللي ما يلحق الحين يكمله tick
    try { fill(8000); } catch (e) { console.error(e); }
  } else locked(() => {
    const p = props(), cal = p.getProperty('cal');
    if (cal) try { Calendar.Calendars.remove(cal); } catch (e) { if (!gone(e)) throw e; }
    ['cal', 'todo'].forEach(k => p.deleteProperty(k));
    keep('n:', ''); keep('g:', '');
  });
  return { car: !!car };
}
// يخلي التقويم مثل القائمة: يضيف ويعدل ويحذف اللي تغير بس. الموعد اللي راح وقته يبقى في التقويم
function fill(ms) {
  return locked(() => {
    const p = props(), stop = Date.now() + ms, want = pull('n:');
    if (!p.getProperty('todo') || !want) return 0;
    let cal = p.getProperty('cal'), left = 0;
    const done = cal ? JSON.parse(pull('g:') || '{}') : {}, next = {};
    for (const x of JSON.parse(want)) next['e' + print(x[0]).slice(0, 30)] = x;
    if (!cal) { cal = Calendar.Calendars.insert({ summary: 'يومي', timeZone: ZONE }).id; p.setProperty('cal', cal); }
    try {
      for (const id of Object.keys(done)) if (!next[id]) {
        if (Date.now() > stop) { left++; continue; }
        if (done[id][1] > minute()) try { Calendar.Events.remove(cal, id); } catch (e) { if (!gone(e)) throw e; }
        delete done[id];
      }
      for (const id of Object.keys(next)) {
        const e = event(next[id]), mark = print(JSON.stringify(e)).slice(0, 12);
        if (done[id] && done[id][0] === mark) continue;
        if (Date.now() > stop) { left++; continue; }
        write(cal, id, e, !!done[id]);
        done[id] = [mark, ends(next[id][2])];
      }
    } catch (e) {
      // حذف التقويم بيده من قوقل؟ نسويه من جديد المرة الجاية
      if (e.message === 'nocal') { p.deleteProperty('cal'); Object.keys(done).forEach(k => delete done[k]); } else console.error(e);
      left++;
    }
    keep('g:', JSON.stringify(done));
    if (!left) p.deleteProperty('todo');
    return left;
  });
}
function write(cal, id, e, old) {
  if (old) try { return Calendar.Events.update(e, cal, id); } catch (x) { if (!gone(x)) throw x; }
  try { return Calendar.Events.insert(Object.assign({ id }, e), cal); } catch (x) {
    // الموعد انحذف قبل ورجع: قوقل تحفظ رقمه، فنرجعه بالتعديل
    if (code(x) === 409) return Calendar.Events.update(e, cal, id);
    throw gone(x) ? Error('nocal') : x;
  }
}
const code = e => e && e.details && e.details.code, gone = e => [404, 410].includes(code(e));
function event([, a, b, title, place, , , url, full]) {
  const day = s => s.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3'), when = v => typeof v === 'string' ? { date: day(v) } : { dateTime: new Date(v * 60000).toISOString(), timeZone: ZONE };
  return { status: 'confirmed', summary: title, location: [place, full].filter(Boolean).join('، ').replace(/\s+/g, ' '), description: url ? 'افتح المكان: ' + url : '', start: when(a), end: when(b), reminders: { useDefault: false } };
}
// نهاية الموعد بالدقايق
const ends = v => typeof v === 'string' ? Date.parse(v.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3') + 'T00:00:00+03:00') / 60000 : v;
const print = s => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8).map(b => (b & 255).toString(16).padStart(2, '0')).join('');
// كل قيمة حدها 9 كيلوبايت، فنقسم النص
function pull(kind) { const p = props(); let text = ''; for (let i = 0, x; (x = p.getProperty(kind + i)); i++) text += x; return text; }
function keep(kind, text) {
  const p = props(), fresh = {};
  for (let i = 0; i * CHUNK < text.length; i++) fresh[kind + i] = text.slice(i * CHUNK, (i + 1) * CHUNK);
  p.setProperties(fresh);
  p.getKeys().filter(k => k.startsWith(kind) && !(k in fresh)).forEach(k => p.deleteProperty(k));
}
function address(lat, lng) {
  try { const g = Maps.newGeocoder().setLanguage('ar').reverseGeocode(lat, lng); return g.status === 'OK' ? String(g.results[0].formatted_address).slice(0, 160) : ''; } catch (e) { console.warn(e); return ''; }
}
// [الرقم، البداية، النهاية، العنوان، المكان، العرض، الطول، رابط المكان، العنوان الكامل]. البداية والنهاية بالدقايق من 1970، أو تاريخ 20261224 لليوم الكامل
function visit(x) {
  if (!Array.isArray(x)) return null;
  const [id, a, b, title, place, lat, lng, url] = x, whole = /^\d{8}$/, spot = typeof lat === 'number' && typeof lng === 'number' && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  if (!(Number.isInteger(a) && Number.isInteger(b) || whole.test(a) && whole.test(b) && typeof a === 'string') || a >= b) return null;
  return [String(id).replace(/[^\w.-]/g, '').slice(0, 60), a, b, String(title).slice(0, 120), String(place).slice(0, 80), spot ? lat : '', spot ? lng : '', /^https:\/\/[^\s"<>]{4,300}$/.test(url) ? url : '', ''];
}

function push(jobs) {
  const headers = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROJECT };
  return UrlFetchApp.fetchAll(jobs.map(([token, t, b, id, ttl, u]) => ({
    url: SEND, method: 'post', contentType: 'application/json', headers, muteHttpExceptions: true,
    payload: JSON.stringify({ message: { token, data: Object.assign({ t, b, id }, u && { u }), webpush: { headers: { Urgency: 'high', TTL: String(Math.max(60, Math.min(86400, ttl))) } } } })
  }))).map(r => {
    const code = r.getResponseCode();
    if (code === 200) return 'ok';
    const text = r.getContentText();
    console.warn(code, text.slice(0, 500));
    return /UNREGISTERED|SENDER_ID_MISMATCH/.test(text) ? 'dead' : code === 400 ? 'bad' : 'retry';
  });
}

// تجربة من محرر السكربت: جهاز وهمي، فالرد 400 يعني إن صلاحية الإرسال شغالة، و403 يعني لا
function check() { push([['x', 'x', 'x', 'x', 60]]); }
// تجربة ثانية: لازم يطلع عدد دقايق في السجل، وبدون تحذير قبله
function checkRoad() { console.log(road([0, 0, '', '', 24.7136, 46.6753, 24.9576, 46.6988])); }

// Google يتأكد من الجلسة، ووثيقة passes تأكد إن هذا الدخول كتب رمز الإيميل
function who(token) {
  const r = UrlFetchApp.fetch(LOOKUP + API_KEY, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: token }), muteHttpExceptions: true });
  const user = r.getResponseCode() === 200 && (JSON.parse(r.getContentText()).users || [])[0];
  if (!user || user.disabled) return null;
  const p = token.split('.')[1], claims = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p + '='.repeat((4 - p.length % 4) % 4))).getDataAsString());
  const pass = UrlFetchApp.fetch(PASSES + user.localId + '_' + claims.auth_time, { headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true });
  return pass.getResponseCode() === 200 ? user.localId : null;
}

const minute = () => Math.floor(Date.now() / 60000);
const clean = x => Array.isArray(x) && Number.isInteger(x[0]) && Number.isInteger(x[1]) && x[0] < x[1] ? [x[0], x[1], String(x[2]).slice(0, 120), String(x[3]).slice(0, 160)] : null;
function locked(f) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return f(); } finally { lock.releaseLock(); }
}

/* الحفظ: u:الحساب فيه الأجهزة وآخر إرسال، و l:الحساب:رقم فيه القائمة مقسمة، و r:الحساب:رقم فيه المشاوير، و b:الحساب:رقم فيه مواعيد الإيميل، لأن كل قيمة حدها 9 كيلوبايت */
const props = () => PropertiesService.getScriptProperties();
const people = all => Object.keys(all).filter(k => k.startsWith('u:')).map(k => k.slice(2));
const parts = (all, uid) => Object.keys(all).filter(k => ['l:', 'r:', 'b:'].some(p => k.startsWith(p + uid + ':')));
function load(all, uid) {
  if (!all['u:' + uid]) return null;
  const read = kind => { let text = ''; for (let i = 0; all[kind + uid + ':' + i]; i++) text += all[kind + uid + ':' + i]; return JSON.parse(text || '[]'); };
  return Object.assign({ roads: {} }, JSON.parse(all['u:' + uid]), { list: read('l:'), rides: read('r:'), bells: read('b:') });
}
function save(all, uid, { devices, last, list, rides, roads, bells }) {
  const p = props(), old = parts(all, uid), fresh = {};
  if (devices.length) {
    fresh['u:' + uid] = JSON.stringify({ devices, last, roads });
    for (const [kind, l] of [['l:', list], ['r:', rides], ['b:', bells]]) {
      const text = JSON.stringify(l);
      for (let i = 0; i * CHUNK < text.length; i++) fresh[kind + uid + ':' + i] = text.slice(i * CHUNK, (i + 1) * CHUNK);
    }
    p.setProperties(fresh);
  } else old.push('u:' + uid); // ما بقى جهاز؟ نحذف كل شي عن الحساب
  old.filter(k => !(k in fresh)).forEach(k => { p.deleteProperty(k); delete all[k]; });
  Object.assign(all, fresh);
}
