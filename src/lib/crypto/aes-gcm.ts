import { keyAlgoAes } from "./algorithms";
import { fromAesRawToCrypto } from "./helpers";

export const aesEncrypt = async (plainText: string, key: ArrayBuffer) => {
  const k = await fromAesRawToCrypto(key);
  const data = new TextEncoder().encode(plainText);
  return crypto.subtle.encrypt(keyAlgoAes(), k, data);
};

export const aesDecrypt = async (crypted: BufferSource, key: ArrayBuffer) => {
  const k = await fromAesRawToCrypto(key);
  const buffer = crypto.subtle.decrypt(keyAlgoAes(), k, crypted);
  return new String(buffer);
};
