// Firebase SDK — bundled locally (MV3 compatible)
import {
  initializeApp,
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  signOut,
  getDatabase,
  ref, set, get, push, remove, onValue,
  query, limitToLast
} from '../lib/firebase-bundle.js';

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDj47n9ctIg9OPMK6DhQG2_OgBi8HXCcfo",
  authDomain: "suomsiangcryptochatapp.firebaseapp.com",
  databaseURL: "https://suomsiangcryptochatapp-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "suomsiangcryptochatapp",
  storageBucket: "suomsiangcryptochatapp.firebasestorage.app",
  messagingSenderId: "607683251143",
  appId: "1:607683251143:web:f1b0809671d9484ceee7e2"
};

const app  = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db   = getDatabase(app);

async function getToken() {
  const user = auth.currentUser;
  if (!user) return null;
  return await user.getIdToken();
}

function off() {} // stub

export {
  auth, db, getToken, off,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  signOut,
  ref, set, get, push, remove, onValue,
  query, limitToLast
};
