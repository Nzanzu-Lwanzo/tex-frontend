import type { AesGcmMessage } from "./@types";
import { aesAlgoParams, rsaAlgoParams } from "./algorithms";

export const fromCryptoToJWK = async (keys: CryptoKeyPair) => ({
  public: await crypto.subtle.exportKey("jwk", keys.publicKey),
  private: await crypto.subtle.exportKey("jwk", keys.privateKey),
});

export const importRsaPublicKey = (key: JsonWebKey) =>
  crypto.subtle.importKey("jwk", key, rsaAlgoParams, false, ["encrypt"]);

export const importRsaPrivateKey = (key: JsonWebKey) =>
  crypto.subtle.importKey("jwk", key, rsaAlgoParams, false, ["decrypt"]);

export const fromAesRawToCrypto = (key: ArrayBuffer) =>
  crypto.subtle.importKey("raw", key, aesAlgoParams, false, [
    "encrypt",
    "decrypt",
  ]);

export const fromArrayBufferToString = (buffer: ArrayBuffer) => {
  let binary = "";
  for (const byte of new Uint8Array(buffer)) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
};

export const fromStringToArrayBuffer = (value: string): ArrayBuffer => {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0)).buffer;
};

export const isAesGcmMessage = (value: unknown): value is AesGcmMessage =>
  typeof value === "object" &&
  value !== null &&
  "iv" in value &&
  typeof value.iv === "string" &&
  "ciphertext" in value &&
  typeof value.ciphertext === "string";

export const isEncryptedMessage = (value: string) => {
  try {
    return isAesGcmMessage(JSON.parse(value));
  } catch {
    return false;
  }
};
