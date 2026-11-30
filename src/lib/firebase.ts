import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { initializeFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// Use initializeFirestore with settings for better connectivity in restricted environments
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  // Some environments require specific hosts for long polling to work correctly
}, firebaseConfig.firestoreDatabaseId || '(default)');

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

// Perform a non-blocking connection check
(async () => {
  try {
    // Attempt to reach the server to verify connection
    await getDocFromServer(doc(db, '_connection_test_', 'check'));
    console.log("Firebase connected successfully to project:", firebaseConfig.projectId);
  } catch (error: any) {
    if (error.message?.includes('offline')) {
      console.error("Firestore is offline. Check your internet connection or Firebase configuration (API Key, Project ID).");
    } else {
      console.warn("Firebase initialization check:", error.message);
    }
  }
})();
