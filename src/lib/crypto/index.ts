import { cryptAlgo, keysAlgoRSA } from "./algorithms";
import { validateDataToEncrypt } from "./helpers";

export const getKeysPair = async () =>
  await crypto.subtle.generateKey(keysAlgoRSA, true, ["decrypt", "decrypt"]);

export const fromCryptoToBuffer = async (keys: CryptoKeyPair) => {
  return {
    public: await crypto.subtle.exportKey("spki", keys.publicKey),
    private: await crypto.subtle.exportKey("pkcs8", keys.privateKey),
  };
};

export const fromCryptoToString = async (keys: CryptoKeyPair) => {
  return {
    public: await crypto.subtle.exportKey("jwk", keys.publicKey),
  };
};

export const encrypt = async (plainText: string, key: CryptoKey) => {
  const data = validateDataToEncrypt(plainText);
  return await crypto.subtle.encrypt(cryptAlgo, key, data);
};

export const decrypt = async (crypted: BufferSource, key: CryptoKey) => {
  const data = await crypto.subtle.decrypt(cryptAlgo, key, crypted);
  return new String(data);
};
