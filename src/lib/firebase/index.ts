import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getMessaging, isSupported, type Messaging } from "firebase/messaging";

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MSG_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export default async (): Promise<{
  app: FirebaseApp | null;
  messaging: Messaging | null;
}> => {
  try {
    if (await isSupported()) {
      // Reuse the default app so concurrent initialization requests do not create duplicates.
      const app =
        getApps().find((registeredApp) => registeredApp.name === "[DEFAULT]") ??
        initializeApp(firebaseConfig);

      return { app, messaging: getMessaging(app) };
    } else {
      console.warn("Firebase is not supported in this browser.");
      return { app: null, messaging: null };
    }
  } catch (err) {
    console.error("Error initializing Firebase: ", err);
    return { app: null, messaging: null };
  }
};
