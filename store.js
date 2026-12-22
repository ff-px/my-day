import * as F from './firebase.js?v=4';
import config from './config.js?v=4';

const app = F.initializeApp(config), auth = F.getAuth(app), fs = F.getFirestore(app);
auth.languageCode = 'ar';
if (config.emulator && location.hostname === '127.0.0.1') {
  F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  F.connectFirestoreEmulator(fs, '127.0.0.1', 8080);
}

// لو انقطع النت، الحفظ ينتظر بلا نهاية. نوقف الانتظار بعد 10 ثواني ونبلغ المستخدم.
const timed = (p, ms = 10000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), ms))]);

// كم حفظ ما وصل للسيرفر للحين، حتى لو انتهى انتظارنا له
let writes = 0;
const kept = p => { const end = () => { writes--; }; writes++; p.then(end, end); return timed(p); };
export const saving = () => writes > 0;

// Firebase يرفض أي رمز أقصر من 6 خانات، فنكمل الرمز القصير ببادئة ثابتة. البادئة مو سر ولا تزيد قوة الرمز.
const full = p => p.length < 6 ? 'my-day:' + p : p;

export const onUser = f => F.onAuthStateChanged(auth, f);
export const reset = email => timed(F.sendPasswordResetEmail(auth, email));
export const leave = () => { forget(); return F.signOut(auth); };

/* رمز التحقق: كل دخول له وثيقة في passes. القواعد ما تفتح البيانات بدونها، وما تنكتب إلا بتوقيع من gate.gs بعد الرمز الصحيح. */
const PASS = 'my-day-pass';
const passId = async user => user.uid + '_' + (await user.getIdTokenResult()).claims.auth_time;
export const forget = () => localStorage.removeItem(PASS);
export async function passed(user) {
  const id = await passId(user);
  if (localStorage.getItem(PASS) === id) return true; // للسرعة بس. لو كانت غلط القواعد ترفض ونرجع نطلب الرمز
  let off;
  const ok = await timed(new Promise((yes, no) => { off = F.onSnapshot(F.doc(fs, 'passes/' + id), { includeMetadataChanges: true }, s => s.metadata.fromCache || yes(s.exists()), no); })).finally(() => off());
  if (ok) localStorage.setItem(PASS, id);
  return ok;
}
// بدون code يرسل رمز جديد، ومعه يتأكد منه. يرجع { sent, wait } أو { error, left } أو { done }
export async function verify(user, more) {
  const r = await timed(fetch(config.gate, { method: 'POST', body: JSON.stringify({ token: await user.getIdToken(), ...more }) }).then(r => r.json()), 30000);
  if (!r.sig) return r;
  const id = await passId(user);
  await timed(F.setDoc(F.doc(fs, 'passes/' + id), { sig: r.sig }));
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
  const doc = p => { const r = F.doc(fs, 'users/' + uid + '/' + p); return { set: d => kept(F.setDoc(r, d)), delete: () => kept(F.deleteDoc(r)) }; };
  return {
    doc,
    collection: c => {
      const r = F.collection(fs, 'users/' + uid + '/' + c);
      return { doc: () => doc(c + '/' + F.doc(r).id), onSnapshot: (ok, bad) => F.onSnapshot(r, { includeMetadataChanges: true }, ok, bad) };
    }
  };
}
