import { initializeApp, getApp, getApps } from 'firebase/app';
// Import initializeAuth and browserLocalPersistence for a more robust setup
import { initializeAuth, browserLocalPersistence } from 'firebase/auth';

// Your app's Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyDT7VbkU7oJN1Xls_I3WDg01doxT2_pzNs",
  authDomain: "trialbooth.firebaseapp.com",
  projectId: "trialbooth",
  storageBucket: "trialbooth.firebasestorage.app",
  messagingSenderId: "937477843699",
  appId: "1:937477843699:web:43a745370b6e996e65e586",
  measurementId: "G-H1NCYTW0E7"
};

// Initialize Firebase only if it hasn't been initialized yet
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Using initializeAuth with explicit persistence can solve issues in certain environments (like iframes)
// where default persistence detection might fail.
// getAuth(app) is a shorthand that usually works, but this is more explicit and reliable.
export const auth = initializeAuth(app, {
    persistence: browserLocalPersistence
});