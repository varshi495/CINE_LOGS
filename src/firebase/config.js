import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

let app = null;
let auth = null;
let db = null;

const appId =
  typeof __app_id !== 'undefined'
    ? __app_id
    : import.meta.env?.VITE_APP_ID || 'cinelog-default-app';

try {
  const rawConfig =
    typeof __firebase_config !== 'undefined'
      ? __firebase_config
      : import.meta.env?.VITE_FIREBASE_CONFIG || null;

  const firebaseConfig =
    typeof rawConfig === 'string' ? JSON.parse(rawConfig) : rawConfig;

  if (firebaseConfig && firebaseConfig.apiKey) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (err) {
  console.warn('Firebase offline/demo fallback mode:', err);
}

export { app, auth, db, appId };
