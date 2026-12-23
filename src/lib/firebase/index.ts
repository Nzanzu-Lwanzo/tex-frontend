import { initializeApp, type FirebaseApp } from "firebase/app";
import { getMessaging, isSupported, type Messaging } from "@firebase/messaging";

const firebaseConfig = {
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
  const app: FirebaseApp | null = null;
  let messaging: Messaging | null = null;

  try {
    if (await isSupported()) {
      const initializedApp = initializeApp(firebaseConfig);
      messaging = getMessaging(initializedApp);
      return { app: initializedApp, messaging };
    } else {
      console.warn("Firebase is not supported in this browser.");
      return { app: null, messaging: null };
    }
  } catch (err) {
    console.error("Error initializing Firebase: ", err);
    return { app, messaging };
  }
};
