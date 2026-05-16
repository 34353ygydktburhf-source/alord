import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Check if Firebase config is actually provided (not the placeholder)
export const isFirebaseConfigured = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== "your-api-key" && 
  firebaseConfig.apiKey.length > 10;

// Initialize Firebase only if config is present and app isn't already initialized
export const app = isFirebaseConfigured && getApps().length === 0 
  ? initializeApp(firebaseConfig) 
  : null;

// Export services (will be null if not configured)
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
