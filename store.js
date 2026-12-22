import * as F from './firebase.js?v=4';
import config from './config.js';

const app = F.initializeApp(config), auth = F.getAuth(app), fs = F.getFirestore(app);
auth.languageCode = 'ar';
if (config.emulator && location.hostname === '127.0.0.1') {
  F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  F.connectFirestoreEmulator(fs, '127.0.0.1', 8080);
}

// لو انقطع النت، الحفظ ينتظر بلا نهاية. نوقف الانتظار بعد 10 ثواني ونبلغ المستخدم.
const timed = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), 10000))]);

// كم حفظ ما وصل للسيرفر للحين، حتى لو انتهى انتظارنا له
let writes = 0;
const kept = p => { const end = () => { writes--; }; writes++; p.then(end, end); return timed(p); };
export const saving = () => writes > 0;

// Firebase يرفض أي رمز أقصر من 6 خانات، فنكمل الرمز القصير ببادئة ثابتة. البادئة مو سر ولا تزيد قوة الرمز.
const full = p => p.length < 6 ? 'my-day:' + p : p;

export const onUser = f => F.onAuthStateChanged(auth, f);
export const reset = email => timed(F.sendPasswordResetEmail(auth, email));
export const leave = () => F.signOut(auth);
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
