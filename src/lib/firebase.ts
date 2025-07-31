
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "iks-ecoguide",
  appId: "1:681483124668:web:87d3c8c89f4d890762b5b9",
  storageBucket: "iks-ecoguide.appspot.com",
  apiKey: "AIzaSyDh7EA2vee9rUHoDnI5WCZ1mBknpOpoBa0",
  authDomain: "iks-ecoguide.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "681483124668"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
