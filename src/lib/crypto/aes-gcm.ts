import type { AesGcmMessage } from "./@types";
import { createAesGcmParams } from "./algorithms";
import {
  fromAesRawToCrypto,
  fromArrayBufferToString,
  fromStringToArrayBuffer,
  isAesGcmMessage,
} from "./helpers";

/**
 * @returns a JSON string containing the ciphertext and the iv
 */
export const aesEncrypt = async (plainText: string, rawKey: ArrayBuffer) => {
  const key = await fromAesRawToCrypto(rawKey);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    createAesGcmParams(iv),
    key,
    new TextEncoder().encode(plainText),
  );

  return JSON.stringify({
    iv: fromArrayBufferToString(iv.buffer),
    ciphertext: fromArrayBufferToString(ciphertext),
  } satisfies AesGcmMessage);
};

export const aesDecrypt = async (
  encryptedMessage: string,
  rawKey: ArrayBuffer,
) => {
  const payload: unknown = JSON.parse(encryptedMessage);
  if (!isAesGcmMessage(payload)) throw new Error("INVALID_ENCRYPTED_MESSAGE");

  const key = await fromAesRawToCrypto(rawKey);
  const plaintext = await crypto.subtle.decrypt(
    createAesGcmParams(new Uint8Array(fromStringToArrayBuffer(payload.iv))),
    key,
    fromStringToArrayBuffer(payload.ciphertext),
  );

  return new TextDecoder().decode(plaintext);
};
