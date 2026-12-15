import { cryptAlgo, keysAlgoRSA } from "./algorithms";
import {
  fromCryptoToBuffer,
  fromCryptoToString,
  validateDataToEncrypt,
} from "./helpers";

export const getKeysPair = async <T extends JsonWebKey | ArrayBuffer>(
  exportAs: "string" | "buffer",
) => {
  const keys = await crypto.subtle.generateKey(keysAlgoRSA, true, [
    "decrypt",
    "decrypt",
  ]);

  switch (exportAs) {
    case "string": {
      return fromCryptoToString(keys) as Promise<{ public: T; private: T }>;
    }

    case "buffer": {
      return fromCryptoToBuffer(keys) as Promise<{ public: T; private: T }>;
    }
  }
};

export const encrypt = async (plainText: string, key: CryptoKey) => {
  const data = validateDataToEncrypt(plainText);
  return await crypto.subtle.encrypt(cryptAlgo, key, data);
};

export const decrypt = async (crypted: BufferSource, key: CryptoKey) => {
  const data = await crypto.subtle.decrypt(cryptAlgo, key, crypted);
  return new String(data);
};
