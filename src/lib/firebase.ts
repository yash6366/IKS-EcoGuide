import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "iks-ecoguide",
  appId: "1:681483124668:web:87d3c8c89f4d890762b5b9",
  storageBucket: "iks-ecoguide.firebasestorage.app",
  apiKey: "AIzaSyDN8zHKRWrUpJ0dn311xJ5jDeV1x7LZ29Y",
  authDomain: "iks-ecoguide.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "681483124668"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);

export { db };
