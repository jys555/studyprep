import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import { getAnalytics, logEvent } from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-analytics.js';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut, updateProfile,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, sendPasswordResetEmail
} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {
  getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, getDoc, setDoc, deleteDoc, collection, getDocs, writeBatch, query, orderBy, limit, serverTimestamp, onSnapshot
} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';

export {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, updateProfile, signInWithPopup, signInWithRedirect, getRedirectResult, sendPasswordResetEmail,
  doc, getDoc, setDoc, deleteDoc, collection, getDocs, writeBatch, query, orderBy, limit, serverTimestamp, onSnapshot
};

export const ADMIN_EMAIL = "jumanovyashnarbek55@gmail.com";
export const SEC_PER_QUESTION = 90;

const firebaseConfig = {
  apiKey: "AIzaSyApfhXLHTw2XRm_kBHRxoOO2ppuVcZ_KwI",
  authDomain: "study-prep-b9f71.web.app",
  projectId: "study-prep-b9f71",
  storageBucket: "study-prep-b9f71.firebasestorage.app",
  messagingSenderId: "978878439355",
  appId: "1:978878439355:web:34cece534be031017c2e9e",
  measurementId: "G-ZFQPV8PNRQ"
};

export const app = initializeApp(firebaseConfig);
let analytics = null;
try { analytics = getAnalytics(app); } catch (e) {}

export const COFFEE_CONFIG = {
  url: 'https://taps.so/studyprep/d',
  title: 'Share a cup of COFFEE!',
  desc: 'StudyPrep barcha talabalar uchun bepul. Agar platforma dars va imtihonlaringizda foyda berayotgan bo‘lsa, platformani saqlab qolishda o‘z hissangizni qo‘shing. Kofe uchun rahmat ❤️'
};

export const ENTRY_SOURCE = (typeof window !== 'undefined' && window.Telegram?.WebApp?.initData) ? 'tg_miniapp' : 'web';

export function trackEvent(name, params = {}) {
  try {
    if (analytics) logEvent(analytics, name, { entry_source: ENTRY_SOURCE, ...params });
  } catch (e) {}
}
try { trackEvent('app_entry', { theme: localStorage.getItem('studyprep_theme') || 'system' }); } catch (e) {}

export const auth = getAuth(app);
let db;
try {
  db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
} catch (e) {
  db = getFirestore(app);
}
export { db };

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
