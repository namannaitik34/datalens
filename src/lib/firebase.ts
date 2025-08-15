
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: "datalens-mjsjq",
  appId: "1:824076473297:web:ad65e2c6e51e615761c6f0",
  storageBucket: "datalens-mjsjq.firebasestorage.app",
  apiKey: "AIzaSyAymiNDgI2AFYQ6juMlrWixjWUR1lgOohY",
  authDomain: "datalens-mjsjq.firebaseapp.com",
  messagingSenderId: "824076473297"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
