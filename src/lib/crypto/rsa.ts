import { rsaAlgoParams } from "./algorithms";
import { fromRsaJwkToCrypto, validateRsaDataToEncrypt } from "./helpers";

export const rsaEncrypt = async (plainText: string, key: JsonWebKey) => {
  const data = validateRsaDataToEncrypt(plainText);
  const k = await fromRsaJwkToCrypto(key);
  return await crypto.subtle.encrypt(rsaAlgoParams, k, data);
};

export const rsaDecrypt = async (crypted: BufferSource, key: JsonWebKey) => {
  const k = await fromRsaJwkToCrypto(key);
  const data = await crypto.subtle.decrypt(rsaAlgoParams, k, crypted);
  return new String(data);
};
