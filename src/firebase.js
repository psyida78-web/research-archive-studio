import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyD5TKNnh8SlO_oR-rUwPmV_J1PYqtGyIg0',
  authDomain: 'psyida.firebaseapp.com',
  projectId: 'psyida',
  storageBucket: 'psyida.firebasestorage.app',
  messagingSenderId: '1076290136889',
  appId: '1:1076290136889:web:9ee06b5332dbe76ce216e8',
  measurementId: 'G-DTYTTXG8Y8',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export { app, auth, db, googleProvider };
