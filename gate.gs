// رمز التحقق لموقع "يومي". يشتغل في Google Apps Script بحساب صاحب الموقع، وصلاحيته إرسال إيميل فقط.
// يرسل رمز من 6 أرقام لإيميل الحساب اللي يدخل. إذا انكتب صح يعطي الموقع توقيع تقبله قواعد Firestore لهذا الدخول بس.
const SECRET = 'PASS_SECRET'; // نفس القيمة اللي في القواعد المنشورة. لا تنحط في المستودع.
const API_KEY = 'WEB_API_KEY'; // نفس apiKey في config.js
const LOOKUP = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=';
const LIFE = 600, GAP = 60, TRIES = 5, LIMIT = 20; // مدة الرمز، والفاصل بين رمزين بالثواني، والمحاولات، وعدد الرموز كل 6 ساعات

function doPost(e) {
  let out;
  try { out = answer(JSON.parse(e.postData.contents)); } catch (x) { console.error(x); out = { error: 'server' }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function answer({ token, code, again }) {
  // Google يتأكد من الجلسة، فما أحد يقدر يطلب رمز بدون ما يدخل بالرمز الأساسي أول
  const r = UrlFetchApp.fetch(LOOKUP + API_KEY, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: String(token) }), muteHttpExceptions: true });
  const user = r.getResponseCode() === 200 && (JSON.parse(r.getContentText()).users || [])[0];
  if (!user || user.disabled || !user.email) return { error: 'login' };
  const id = user.localId + '_' + claims(token).auth_time;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const cache = CacheService.getScriptCache(), now = Date.now(), saved = JSON.parse(cache.get(id) || 'null');
    if (code) {
      if (!saved) return { error: 'old' };
      if (saved.left < 1) return { error: 'spent' };
      if (String(code) === saved.code) return { sig: sign(id) };
      saved.left--;
      cache.put(id, JSON.stringify(saved), Math.max(1, Math.ceil(LIFE - (now - saved.at) / 1000)));
      return saved.left ? { error: 'wrong', left: saved.left } : { error: 'spent' };
    }
    const age = saved ? (now - saved.at) / 1000 : Infinity;
    if (saved && saved.left > 0 && (!again || age < GAP)) return { sent: true, wait: Math.max(0, Math.ceil(GAP - age)) };
    const box = 'n_' + user.localId, count = Number(cache.get(box) || 0);
    if (count >= LIMIT) return { error: 'limit' };
    cache.put(box, String(count + 1), 21600);
    const fresh = ('00000' + parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 12), 16) % 1000000).slice(-6);
    MailApp.sendEmail({ to: user.email, subject: 'رمز الدخول لموقع يومي', name: 'يومي', body: 'رمزك: ' + fresh + '\nصالح 10 دقايق.\n\nإذا مو أنت اللي تدخل، غيّر رمزك.', htmlBody: page(fresh) });
    cache.put(id, JSON.stringify({ code: fresh, left: TRIES, at: now }), LIFE);
    return { sent: true, wait: GAP };
  } finally { lock.releaseLock(); }
}

function claims(token) {
  const p = token.split('.')[1];
  return JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p + '='.repeat((4 - p.length % 4) % 4))).getDataAsString());
}
function sign(id) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, SECRET + ':' + id + ':' + SECRET, Utilities.Charset.UTF_8).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}
function page(code) {
  return '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;font-size:16px;line-height:1.8;text-align:right"><p style="margin:0">رمز الدخول لموقع يومي:</p><p dir="ltr" style="margin:8px 0;font-size:32px;font-weight:bold;letter-spacing:6px;text-align:right">' + code + '</p><p style="margin:0">صالح 10 دقايق.</p><p style="margin:16px 0 0;color:#666;font-size:14px">إذا مو أنت اللي تدخل، غيّر رمزك.</p></div>';
}
