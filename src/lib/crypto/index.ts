import db from "../db";
import { aesAlgoParams, keysAlgoRSA, rsaAlgoParams } from "./algorithms";
import {
  fromArrayBufferToString,
  fromCryptoToJWK,
  fromStringToArrayBuffer,
  importRsaPrivateKey,
  importRsaPublicKey,
} from "./helpers";

export const getRsaKeys = async () => {
  const keys = await crypto.subtle.generateKey(keysAlgoRSA, true, [
    "encrypt",
    "decrypt",
  ]);
  return fromCryptoToJWK(keys);
};

export const getAesKey = async () => {
  const key = await crypto.subtle.generateKey(aesAlgoParams, true, [
    "encrypt",
    "decrypt",
  ]);
  return crypto.subtle.exportKey("raw", key);
};

export const encryptAesKey = async (
  rawKey: ArrayBuffer,
  peerPublicKey: JsonWebKey,
) => {
  const key = await importRsaPublicKey(peerPublicKey);
  const encryptedKey = await crypto.subtle.encrypt(rsaAlgoParams, key, rawKey);
  return fromArrayBufferToString(encryptedKey);
};

export const decryptAesKey = async (
  encryptedKey: string,
  privateKey: JsonWebKey,
) => {
  const key = await importRsaPrivateKey(privateKey);
  const rawKey = await crypto.subtle.decrypt(
    rsaAlgoParams,
    key,
    fromStringToArrayBuffer(encryptedKey),
  );
  return rawKey;
};

export const getStoredChatKey = async (chatID: string) => {
  const localChat = await db.chats.get(chatID);

  if (localChat?.localAesKey) {
    return fromStringToArrayBuffer(localChat.localAesKey);
  }

  if (!localChat?.key) return undefined;
  if (!localChat.privKey) throw new Error("CHAT_PRIVATE_KEY_NOT_FOUND");

  const rawKey = await decryptAesKey(localChat.key, localChat.privKey);
  await db.chats.update(chatID, {
    localAesKey: fromArrayBufferToString(rawKey),
  });
  return rawKey;
};
