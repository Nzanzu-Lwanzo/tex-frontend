import { firebaseConfig } from ".";

export const registerFirebaseMessagingServiceWorker = () => {
  if (!("serviceWorker" in navigator)) {
    throw new Error("SERVICE_WORKERS_UNAVAILABLE");
  }

  // The public worker reads its Firebase config from its registration URL.
  const serviceWorkerUrl = new URL(
    "/firebase-messaging-sw.js",
    window.location.origin,
  );

  for (const [key, value] of Object.entries(firebaseConfig)) {
    if (value) serviceWorkerUrl.searchParams.set(key, value);
  }

  return navigator.serviceWorker.register(serviceWorkerUrl);
};
