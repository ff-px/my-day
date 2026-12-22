import * as F from './firebase.js';
import config from './config.js';

const app = F.initializeApp(config), auth = F.getAuth(app), fs = F.getFirestore(app);
auth.languageCode = 'ar';
if (config.emulator && location.hostname === '127.0.0.1') {
  F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  F.connectFirestoreEmulator(fs, '127.0.0.1', 8080);
}

// لو انقطع النت، الحفظ ينتظر بلا نهاية. نوقف الانتظار بعد 10 ثواني ونبلغ المستخدم.
const timed = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), 10000))]);

export const onUser = f => F.onAuthStateChanged(auth, f);
export const reset = email => timed(F.sendPasswordResetEmail(auth, email));
export const leave = () => F.signOut(auth);
export async function enter(email, pass, stay, create) {
  await F.setPersistence(auth, stay ? F.browserLocalPersistence : F.browserSessionPersistence);
  return timed((create ? F.createUserWithEmailAndPassword : F.signInWithEmailAndPassword)(auth, email, pass));
}
export function dbFor(uid) {
  const doc = p => { const r = F.doc(fs, 'users/' + uid + '/' + p); return { set: d => timed(F.setDoc(r, d)), delete: () => timed(F.deleteDoc(r)) }; };
  return {
    doc,
    collection: c => {
      const r = F.collection(fs, 'users/' + uid + '/' + c);
      return { doc: () => doc(c + '/' + F.doc(r).id), onSnapshot: (ok, bad) => F.onSnapshot(r, { includeMetadataChanges: true }, ok, bad) };
    }
  };
}
