'use client';

import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type Auth,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

interface FirebaseClientConfig {
  projectId?: string;
  appId?: string;
  authDomain?: string;
  apiKey?: string;
}

const config = firebaseConfig as FirebaseClientConfig;
const hasValidClientKey = Boolean(
  config.apiKey && config.apiKey.trim().length > 0,
);

const app = hasValidClientKey
  ? getApps().length
    ? getApp()
    : initializeApp(config)
  : null;

export const auth: Auth | null = app ? getAuth(app) : null;
export const googleAuthProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => {
  if (!auth) {
    return Promise.reject(
      new Error(
        'Google Sign-In requires OAuth confirmation in the AI Studio setup banner.',
      ),
    );
  }
  return signInWithPopup(auth, googleAuthProvider);
};

export const logOut = () => {
  if (!auth) return Promise.resolve();
  return signOut(auth);
};

export async function authFetch(
  input: string,
  init: RequestInit = {},
): Promise<Response> {
  if (!auth) {
    throw new Error('Authentication client is not initialized.');
  }
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be signed in.');
  }
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
