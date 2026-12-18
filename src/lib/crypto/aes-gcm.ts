import { keyAlgoAes } from "./algorithms";
import { fromAesJwkToCrypto } from "./helpers";

export const aesEncrypt = async (plainText: string, key: JsonWebKey) => {
  const k = await fromAesJwkToCrypto(key);
  const data = new TextEncoder().encode(plainText);
  return crypto.subtle.encrypt(keyAlgoAes(), k, data);
};

export const aesDecrypt = async (crypted: BufferSource, key: JsonWebKey) => {
  const k = await fromAesJwkToCrypto(key);
  const buffer = crypto.subtle.decrypt(keyAlgoAes(), k, crypted);
  return new String(buffer);
};
