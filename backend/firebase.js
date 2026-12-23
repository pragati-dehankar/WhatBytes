import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim() || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID?.trim() || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID?.trim() || '',
};

export const hasFirebase = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

let auth = null;
let db = null;

if (hasFirebase) {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

  if (Platform.OS === 'web') {
    auth = firebaseAuth.getAuth(app);
  } else {
    try {
      // RN persistence helper isn't in the default web auth exports
      const persistence = firebaseAuth.getReactNativePersistence?.(AsyncStorage);
      auth = persistence
        ? firebaseAuth.initializeAuth(app, { persistence })
        : firebaseAuth.getAuth(app);
    } catch {
      auth = firebaseAuth.getAuth(app);
    }
  }

  db = getFirestore(app);
}

export { auth, db };
