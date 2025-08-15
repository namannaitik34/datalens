
import { initializeApp, getApps, getApp } from 'firebase/app';

const firebaseConfig = {
  projectId: "datalens-mjsjq",
  appId: "1:824076473297:web:ad65e2c6e51e615761c6f0",
  storageBucket: "datalens-mjsjq.firebasestorage.app",
  apiKey: "AIzaSyAymiNDgI2AFYQ6juMlrWixjWUR1lgOohY",
  authDomain: "datalens-mjsjq.firebaseapp.com",
  messagingSenderId: "824076473297"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Note: We are not using auth, firestore, or storage in this simplified version.
// const auth = getAuth(app);
// const db = getFirestore(app);
// const storage = getStorage(app);

export { app };
