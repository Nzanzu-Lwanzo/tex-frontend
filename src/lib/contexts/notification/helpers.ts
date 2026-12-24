import { createElement } from "react";
import { toast } from "react-fox-toast";
import { aesDecrypt } from "#/lib/crypto/aes-gcm";
import { getStoredChatKey } from "#/lib/crypto";
import type { MessagePayload } from "firebase/messaging";

const showChatToast = (text: string, chatID?: string) => {
  const message = chatID
    ? createElement(
        "a",
        {
          href: `/chat/${encodeURIComponent(chatID)}`,
          className: "toast-chat-link",
        },
        text,
      )
    : text;

  toast.info(message, { duration: 20000 });
};

export const showForegroundNotification = async (message: MessagePayload) => {
  const senderName =
    message.notification?.title ??
    message.data?.senderName ??
    "Nouveau message";

  const chatID = message.data?.chatID;
  const encryptedBody = message.notification?.body ?? message.data?.body;

  if (!encryptedBody) {
    showChatToast(senderName, chatID);
    return;
  }

  try {
    if (!chatID) throw new Error("NOTIFICATION_CHAT_ID_MISSING");

    const key = await getStoredChatKey(chatID);
    if (!key) throw new Error("CHAT_ENCRYPTION_KEY_UNAVAILABLE");

    const body = await aesDecrypt(encryptedBody, key);
    showChatToast(`${senderName} : ${body}`, chatID);
  } catch (error) {
    console.error("Unable to decrypt foreground notification.", error);
    showChatToast("Nouveau message chiffré", chatID);
  }
};
