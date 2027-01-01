import * as F from './firebase.js?v=5';
import config from './config.js?v=4';

const app = F.initializeApp(config);
const auth = F.initializeAuth(app, { persistence: [F.browserLocalPersistence, F.indexedDBLocalPersistence, F.browserSessionPersistence] }); // الدخول الدايم في localStorage، ومنه نعرف في stays
auth.languageCode = 'ar';
const LOCAL = config.emulator && location.hostname === '127.0.0.1';
if (LOCAL) F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });

/* نسخة بياناتك على الجهاز: بس إذا اخترت "خلني داخل على هذا الجهاز". ومن غيرها ما يبقى شي بعد ما تسكر الصفحة. */
export const stays = () => { try { return Object.keys(localStorage).some(k => k.startsWith('firebase:authUser:')); } catch { return false; } };
let base = null, local = false;
function fs() {
  if (base) return base;
  local = stays() && !!globalThis.indexedDB;
  base = F.initializeFirestore(app, { localCache: local ? F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) : F.memoryLocalCache() });
  if (LOCAL) F.connectFirestoreEmulator(base, '127.0.0.1', 8080);
  return base;
}
// يمسح نسخة الجهاز. لو الموقع مفتوح في صفحة ثانية، المتصفح يكمل المسح أول ما تتسكر
const COPY = 'my-day-copy';
export async function wipe() {
  localStorage.removeItem(COPY); localStorage.removeItem('my-day-brain'); // والكلام اللي ما انحفظ من "فرّغ راسك"
  const old = base, had = old ? local : (await indexedDB.databases?.().catch(() => []) || []).some(d => d.name?.startsWith('firestore/'));
  base = null; writes = 0;
  if (!old && !had) return;
  try {
    const x = old || fs();
    if (old) await F.terminate(x);
    if (had) await F.clearIndexedDbPersistence(x);
    if (!old) await F.terminate(x);
  } catch {
    for (const d of await indexedDB.databases?.().catch(() => []) || []) if (d.name?.startsWith('firestore/')) indexedDB.deleteDatabase(d.name);
  }
  base = null;
}

// آخر شكل لبياناتك، يطلع أول ما تفتح الموقع لين توصل البيانات نفسها
export const lastCopy = () => { try { return stays() && JSON.parse(localStorage.getItem(COPY)) || null; } catch { return null; } };
export function keepCopy(uid, data) {
  if (!stays()) return;
  try { const t = JSON.stringify({ uid, at: Date.now(), data }); if (t.length < 2e6) localStorage.setItem(COPY, t); else localStorage.removeItem(COPY); } catch { localStorage.removeItem(COPY); }
}

// لو انقطع النت، الطلب ينتظر بلا نهاية. نوقف الانتظار بعد 10 ثواني ونبلغ المستخدم.
const timed = (p, ms = 10000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), ms))]);

// كم حفظ ما وصل للسيرفر للحين
let writes = 0, failed = () => {};
export const saving = () => writes > 0;
export const onFail = f => { failed = f; };
// الحفظ ينكتب على الجهاز أول ثم يرتفع. يرجع 'later' إذا ما وصل للحين، لأنه بيرتفع لحاله
const kept = p => {
  const mine = base, end = () => { if (mine === base) writes--; };
  let told = false;
  writes++;
  p.then(end, e => { end(); if (told) failed(e); });
  // انكتب على الجهاز، فما نوقفك تنتظر رد السيرفر. نعطيه لحظة بس عشان لو رفض يطلع لك السبب في مكانه
  return local ? Promise.race([p, new Promise(r => setTimeout(() => { told = true; r('later'); }, navigator.onLine === false ? 0 : 400))]) : timed(p);
};

// Firebase يرفض أي رمز أقصر من 6 خانات، فنكمل الرمز القصير ببادئة ثابتة. البادئة مو سر ولا تزيد قوة الرمز.
const full = p => p.length < 6 ? 'my-day:' + p : p;

export const onUser = f => F.onAuthStateChanged(auth, async u => { if (!u) await wipe().catch(() => {}); f(u); });
export const reset = email => timed(F.sendPasswordResetEmail(auth, email));
export const leave = () => { forget(); return F.signOut(auth); };

/* رمز التحقق: كل دخول له وثيقة في passes. القواعد ما تفتح البيانات بدونها، وما تنكتب إلا بتوقيع من gate.gs بعد الرمز الصحيح. */
const PASS = 'my-day-pass';
const passId = async user => user.uid + '_' + (await user.getIdTokenResult()).claims.auth_time;
// رقم هذا الدخول، ووقته بالثواني
export const login = async user => { try { return (await user.getIdTokenResult()).claims.auth_time; } catch { return (localStorage.getItem(PASS) || '').split('_').pop(); } };
export const forget = () => localStorage.removeItem(PASS);
export async function passed(user) {
  const saved = localStorage.getItem(PASS) || '';
  let id;
  // بدون نت ما نقدر نجدد الجلسة، فنفتح نسخة الجهاز. والسيرفر يتأكد أول ما يرجع النت
  try { id = await passId(user); } catch (e) { if (stays() && saved.startsWith(user.uid + '_')) return true; throw e; }
  if (saved === id) return true; // للسرعة بس. لو كانت غلط القواعد ترفض ونرجع نطلب الرمز
  let off;
  const ok = await timed(new Promise((yes, no) => { off = F.onSnapshot(F.doc(fs(), 'passes/' + id), { includeMetadataChanges: true }, s => s.metadata.fromCache || yes(s.exists()), no); })).finally(() => off());
  if (ok) localStorage.setItem(PASS, id);
  return ok;
}
// بدون code يرسل رمز جديد، ومعه يتأكد منه. يرجع { sent, wait } أو { error, left } أو { done }
export async function verify(user, more) {
  const r = await timed(fetch(config.gate, { method: 'POST', body: JSON.stringify({ token: await user.getIdToken(), ...more }) }).then(r => r.json()), 30000);
  if (!r.sig) return r;
  const id = await passId(user);
  await timed(F.setDoc(F.doc(fs(), 'passes/' + id), { sig: r.sig }));
  localStorage.setItem(PASS, id);
  return { done: true };
}
// قائمة التذكيرات تروح للسكربت اللي يرسلها (remind.gs). keepalive عشان توصل حتى لو طلعت من الموقع بعد الإضافة على طول
export const remind = config.remind && (async (user, more) => timed(fetch(config.remind, { method: 'POST', keepalive: document.hidden, body: JSON.stringify({ token: await user.getIdToken(), ...more }) }).then(r => r.json()), 30000));
export async function enter(email, pass, stay) {
  await F.setPersistence(auth, stay ? F.browserLocalPersistence : F.browserSessionPersistence);
  return timed(F.signInWithEmailAndPassword(auth, email, full(pass)));
}
export const resetEmail = code => timed(F.verifyPasswordResetCode(auth, code));
export const setPass = (code, pass) => timed(F.confirmPasswordReset(auth, code, full(pass)));
export function dbFor(uid) {
  const doc = p => { const r = F.doc(fs(), 'users/' + uid + '/' + p); return { id: r.id, set: d => kept(F.setDoc(r, d)), delete: () => kept(F.deleteDoc(r)) }; };
  return {
    doc,
    // قراءة وحدة، للصور. من نسخة الجهاز إذا فيها، وإلا من السيرفر
    read: p => { let off; return timed(new Promise((yes, no) => { off = F.onSnapshot(F.doc(fs(), 'users/' + uid + '/' + p), { includeMetadataChanges: true }, s => (s.exists() || !s.metadata.fromCache) && yes(s.exists() ? s.data() : null), no); })).finally(() => off()); },
    collection: c => {
      const r = F.collection(fs(), 'users/' + uid + '/' + c);
      return { doc: () => doc(c + '/' + F.doc(r).id), onSnapshot: (ok, bad) => F.onSnapshot(r, { includeMetadataChanges: true }, ok, bad) };
    }
  };
}
// يلغي دخول جهاز ثاني: بدون وثيقة passes القواعد ما تفتح له البيانات، لين يكتب رمز جديد من الإيميل
export const revoke = (user, id) => timed(F.deleteDoc(F.doc(fs(), 'passes/' + user.uid + '_' + id)));
