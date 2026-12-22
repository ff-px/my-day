// تذكيرات موقع "يومي". يشتغل في Google Apps Script بحساب صاحب الموقع، وصلاحيته إرسال إشعارات الموقع فقط.
// الموقع يعطيه قائمة تذكيرات جاهزة لكل حساب، و tick يشتغل كل 5 دقايق ويرسل اللي جا وقته. ما يقرأ بيانات الموقع ولا البريد.
const API_KEY = 'WEB_API_KEY'; // نفس apiKey في config.js
const PROJECT = 'my-day-88883';
const LOOKUP = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=';
const PASSES = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/passes/';
const SEND = 'https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send';
const MAX = 150, DEVICES = 5, CHUNK = 2500, TESTS = 20; // تذكيرات الحساب، وأجهزته، وحجم القطعة المحفوظة، والتجارب كل 6 ساعات

function doPost(e) {
  let out;
  try { out = answer(JSON.parse(e.postData.contents)); } catch (x) { console.error(x); out = { error: 'server' }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// list: [وقت الإرسال، بداية الموعد، العنوان، النص]، والأوقات بالدقايق من 1970
function answer({ token, device, off, list, test }) {
  const uid = who(String(token));
  if (!uid) return { error: 'login' };
  const count = locked(() => {
    const all = props().getProperties(), u = load(all, uid) || { devices: [], last: minute(), list: [] };
    if (off) u.devices = u.devices.filter(d => d !== off);
    if (device && /^[\w:-]{20,400}$/.test(device)) {
      // الجهاز يتبع آخر حساب فعّل التنبيهات عليه، عشان ما توصل تذكيرات حساب لجوال غيره
      for (const other of people(all)) if (other !== uid) {
        const o = load(all, other);
        if (o.devices.includes(device)) { o.devices = o.devices.filter(d => d !== device); save(all, other, o); }
      }
      u.devices = [device].concat(u.devices.filter(d => d !== device)).slice(0, DEVICES);
    }
    if (Array.isArray(list)) u.list = list.slice(0, MAX).map(clean).filter(Boolean).sort((a, b) => a[0] - b[0]);
    save(all, uid, u);
    return u.devices.length;
  });
  if (!test || !device) return { devices: count };
  const cache = CacheService.getScriptCache(), key = 't:' + uid, n = Number(cache.get(key) || 0);
  if (n >= TESTS) return { devices: count, error: 'limit' };
  cache.put(key, String(n + 1), 21600);
  const r = push([[device, 'التنبيهات اشتغلت', 'بيوصلك تذكير قبل كل موعد بيوم، وقبله بساعة.', 'test', 600]])[0];
  return { devices: count, sent: r === 'ok' };
}

// يشتغل كل 5 دقايق
function tick() {
  locked(() => {
    const all = props().getProperties(), now = minute();
    for (const uid of people(all)) {
      const u = load(all, uid), due = u.list.filter(([at, start]) => at > u.last && at <= now && now < start);
      if (!due.length || !u.devices.length) continue;
      const jobs = [];
      due.forEach(([at, start, t, b]) => u.devices.forEach(d => jobs.push([d, t, b, at + '-' + start + '-' + t, (start - now) * 60])));
      const got = push(jobs);
      const dead = jobs.filter((j, i) => got[i] === 'dead').map(j => j[0]);
      // اللي ما راح بسبب عطل مؤقت نعيده المرة الجاية. الجهاز يبدل الإشعار بنفس الاسم، فما يتكرر عليك
      const late = due.filter((x, i) => u.devices.some((d, k) => got[i * u.devices.length + k] === 'retry'));
      u.last = late.length ? late[0][0] - 1 : now;
      u.devices = u.devices.filter(d => !dead.includes(d));
      save(all, uid, u);
    }
  });
}

function push(jobs) {
  const headers = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROJECT };
  return UrlFetchApp.fetchAll(jobs.map(([token, t, b, id, ttl]) => ({
    url: SEND, method: 'post', contentType: 'application/json', headers, muteHttpExceptions: true,
    payload: JSON.stringify({ message: { token, data: { t, b, id }, webpush: { headers: { Urgency: 'high', TTL: String(Math.max(60, Math.min(86400, ttl))) } } } })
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

/* الحفظ: u:الحساب فيه الأجهزة وآخر إرسال، و l:الحساب:رقم فيه القائمة مقسمة، لأن كل قيمة حدها 9 كيلوبايت */
const props = () => PropertiesService.getScriptProperties();
const people = all => Object.keys(all).filter(k => k.startsWith('u:')).map(k => k.slice(2));
const parts = (all, uid) => Object.keys(all).filter(k => k.startsWith('l:' + uid + ':'));
function load(all, uid) {
  if (!all['u:' + uid]) return null;
  let text = '';
  for (let i = 0; all['l:' + uid + ':' + i]; i++) text += all['l:' + uid + ':' + i];
  return Object.assign(JSON.parse(all['u:' + uid]), { list: JSON.parse(text || '[]') });
}
function save(all, uid, { devices, last, list }) {
  const p = props(), old = parts(all, uid), fresh = {};
  if (devices.length) {
    fresh['u:' + uid] = JSON.stringify({ devices, last });
    const text = JSON.stringify(list);
    for (let i = 0; i * CHUNK < text.length; i++) fresh['l:' + uid + ':' + i] = text.slice(i * CHUNK, (i + 1) * CHUNK);
    p.setProperties(fresh);
  } else old.push('u:' + uid); // ما بقى جهاز؟ نحذف كل شي عن الحساب
  old.filter(k => !(k in fresh)).forEach(k => { p.deleteProperty(k); delete all[k]; });
  Object.assign(all, fresh);
}
