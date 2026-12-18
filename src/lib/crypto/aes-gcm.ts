import { keyAlgoAes } from "./algorithms";
import { fromAesRawToCrypto, fromArrayBufferToString } from "./helpers";

export const aesEncrypt = async (plainText: string, key: ArrayBuffer) => {
  const k = await fromAesRawToCrypto(key);
  const data = new TextEncoder().encode(plainText);
  const encrypted = await crypto.subtle.encrypt(keyAlgoAes(), k, data);
  return fromArrayBufferToString(encrypted);
};

export const aesDecrypt = async (crypted: BufferSource, key: ArrayBuffer) => {
  const k = await fromAesRawToCrypto(key);
  const buffer = crypto.subtle.decrypt(keyAlgoAes(), k, crypted);
  return new String(buffer);
};
