import { toast } from "react-fox-toast";
import { aesDecrypt } from "#/lib/crypto/aes-gcm";
import { getStoredChatKey } from "#/lib/crypto";
import type { MessagePayload } from "firebase/messaging";

export const showForegroundNotification = async (message: MessagePayload) => {
  const senderName =
    message.notification?.title ??
    message.data?.senderName ??
    "Nouveau message";

  const encryptedBody = message.notification?.body ?? message.data?.body;

  if (!encryptedBody) {
    toast.info(senderName, { duration: 20000 });
    return;
  }

  try {
    const chatID = message.data?.chatID;
    if (!chatID) throw new Error("NOTIFICATION_CHAT_ID_MISSING");

    const key = await getStoredChatKey(chatID);
    if (!key) throw new Error("CHAT_ENCRYPTION_KEY_UNAVAILABLE");

    const body = await aesDecrypt(encryptedBody, key);
    toast.info(`${senderName} : ${body}`, { duration: 20000 });
  } catch (error) {
    console.error("Unable to decrypt foreground notification.", error);
    toast.info("Nouveau message chiffré", { duration: 20000 });
  }
};
