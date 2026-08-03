import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBet7Y7q88blKtOMPb9GBjy5OLwx6yZK8o",
  authDomain: "ffkkr-events.firebaseapp.com",
  projectId: "ffkkr-events",
  storageBucket: "ffkkr-events.firebasestorage.app",
  messagingSenderId: "124342624001",
  appId: "1:124342624001:web:24b85bbd64b27e00378500"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
