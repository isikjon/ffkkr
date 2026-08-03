import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { auth } from '../firebase';

let readyPromise: Promise<string> | null = null;

export function ensureAnonAuth(): Promise<string> {
  if (readyPromise) return readyPromise;
  readyPromise = new Promise<string>((resolve, reject) => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        unsub();
        resolve(user.uid);
        return;
      }
      try {
        const cred = await signInAnonymously(auth);
        unsub();
        resolve(cred.user.uid);
      } catch (e) {
        unsub();
        readyPromise = null;
        reject(e);
      }
    });
  });
  return readyPromise;
}
