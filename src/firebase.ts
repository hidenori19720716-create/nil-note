import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Simple error handler for Firestore ops
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  }
  
  if (errInfo.error.includes("Missing or insufficient permissions") && !auth.currentUser) {
    console.warn('Firestore Error (Logout Race Condition): ', JSON.stringify(errInfo, null, 2));
    return;
  }
  
  if (
    errInfo.error.includes("client is offline") || 
    errInfo.error.includes("Could not reach Cloud Firestore backend") || 
    errInfo.error.includes("unavailable")
  ) {
    console.warn('Firestore Offline/Network Error typically expected on startup or poor connection.');
    return;
  }
  
  console.error('Firestore Error: ', JSON.stringify(errInfo, null, 2));
  // DO NOT throw for snapshot listeners, it causes hard crashes in React and infinite reload loops.
  // throw new Error(JSON.stringify(errInfo));
}
