import { aesAlgoParams, keysAlgoRSA } from "./algorithms";
import { fromCryptoToBuffer, fromCryptoToJWK } from "./helpers";

export const getRsaKeys = async <T extends JsonWebKey | ArrayBuffer>(
  exportAs: "string" | "buffer",
) => {
  const keys = await crypto.subtle.generateKey(keysAlgoRSA, true, [
    "decrypt",
    "decrypt",
  ]);

  switch (exportAs) {
    case "string": {
      return fromCryptoToJWK(keys) as Promise<{ public: T; private: T }>;
    }

    case "buffer": {
      return fromCryptoToBuffer(keys) as Promise<{ public: T; private: T }>;
    }
  }
};

export const getAesKey = async (exportAs?: "raw") => {
  const key = await crypto.subtle.generateKey(aesAlgoParams, true, [
    "encrypt",
    "decrypt",
  ]);

  return exportAs && exportAs === "raw"
    ? await crypto.subtle.exportKey("raw", key)
    : key;
};
