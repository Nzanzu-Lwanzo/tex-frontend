// Load the Firebase compat SDKs because this file is served directly from /public.
importScripts(
  "https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js",
);

// Firebase's web config is public; the page supplies it on the worker URL.
const firebaseConfig = Object.fromEntries(
  new URL(self.location.href).searchParams.entries(),
);

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

function fromStringToArrayBuffer(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function readChat(chatID) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("texdb", 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("chats")) {
        database.close();
        resolve(undefined);
        return;
      }

      const chatRequest = database
        .transaction("chats", "readonly")
        .objectStore("chats")
        .get(chatID);
      chatRequest.onsuccess = () => {
        database.close();
        resolve(chatRequest.result);
      };
      chatRequest.onerror = () => {
        database.close();
        reject(chatRequest.error);
      };
    };
  });
}

async function getRawChatKey(chat) {
  if (chat.localAesKey) return fromStringToArrayBuffer(chat.localAesKey);
  if (!chat.key || !chat.privKey) throw new Error("CHAT_KEY_UNAVAILABLE");

  const privateKey = await crypto.subtle.importKey(
    "jwk",
    chat.privKey,
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    ["decrypt"],
  );

  return crypto.subtle.decrypt(
    { name: "RSA-OAEP" },
    privateKey,
    fromStringToArrayBuffer(chat.key),
  );
}

async function decryptNotificationBody(encryptedBody, chatID) {
  const message = JSON.parse(encryptedBody);
  if (
    typeof message.iv !== "string" ||
    typeof message.ciphertext !== "string"
  ) {
    throw new Error("INVALID_ENCRYPTED_NOTIFICATION");
  }

  const chat = await readChat(chatID);
  if (!chat) throw new Error("LOCAL_CHAT_NOT_FOUND");

  const rawKey = await getRawChatKey(chat);
  const key = await crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "AES-GCM" },
    false,
    ["decrypt"],
  );

  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromStringToArrayBuffer(message.iv) },
    key,
    fromStringToArrayBuffer(message.ciphertext),
  );

  return new TextDecoder().decode(plaintext);
}

// Background messages need an explicit system notification when a handler is installed.
messaging.onBackgroundMessage(async (payload) => {
  const title =
    payload.notification?.title ??
    payload.data?.senderName ??
    "Nouveau message";

  const encryptedBody = payload.notification?.body ?? payload.data?.body;
  const chatID = payload.data?.chatID;
  const chatLink = chatID ? `/chat/${encodeURIComponent(chatID)}` : "/";
  const link = payload.fcmOptions?.link ?? payload.data?.link ?? chatLink;
  let body = "";

  if (encryptedBody) {
    try {
      if (!chatID) throw new Error("NOTIFICATION_CHAT_ID_MISSING");
      body = await decryptNotificationBody(encryptedBody, chatID);
    } catch (error) {
      console.error("Unable to decrypt background notification.", error);
      body = "Nouveau message chiffré";
    }
  }

  await self.registration.showNotification(title, {
    body,
    data: { link, chatID },
    icon: payload.notification?.icon ?? "/favicon.ico",
  });
});

// Open or focus the app when the user selects a notification.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const chatID = event.notification.data?.chatID;
  const fallbackLink = chatID
    ? `/chat/${encodeURIComponent(chatID)}`
    : "/";
  let url = new URL(fallbackLink, self.location.origin).href;

  try {
    const notificationUrl = new URL(
      event.notification.data?.link ?? fallbackLink,
      self.location.origin,
    );
    if (notificationUrl.origin === self.location.origin) {
      url = notificationUrl.href;
    }
  } catch (error) {
    console.error("Invalid notification link.", error);
  }

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(
      (windowClients) => {
        const matchingClient = windowClients.find((client) =>
          client.url.startsWith(self.location.origin),
        );

        if (matchingClient) {
          return matchingClient.navigate(url).then(() => matchingClient.focus());
        }

        return self.clients.openWindow(url);
      },
    ),
  );
});