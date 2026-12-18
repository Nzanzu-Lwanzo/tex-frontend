/**
 * @param {string} plainText - plainText to encrypt
 *
 * Given that our RSA modulus length is 4096 and
 * hLen of our SHA-256 hash is 32 bytes (see keysAlgoRSA).
 *
 * k = 4096 / 8 = 512 bytes
 * maxBytes = 512 - 2(32) - 2 = 446 bytes
 *
 */

import { aesAlgoParams, rsaAlgoParams } from "./algorithms";

export const validateRsaDataToEncrypt = (
  plainText: string,
): Uint8Array<ArrayBuffer> => {
  const buffer = new TextEncoder().encode(plainText);
  if (buffer.byteLength > 446) throw new Error("DATA_TOO_LONG_TO_ENCRYPT");
  return buffer;
};

/**
 *
 * @param modulusLength - modulusLength used for the algorithm
 * @param hashOutputBytes - output length in bytes of the chosen hash algorithm
 *
 * Read : https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt#rsa-oaep
 * The plaintext bytes length must be no longer than k - 2 * hLen - 2,
 * where k is the RSA modulus length in bytes and
 * hLen is the output length in bytes of the hash function associated with the key.
 */

export const getMaxPlainTextByteLength = (
  modulusLength: number,
  hashOutputBytes: number,
) => {
  const k = modulusLength / 8;
  return k - 2 * hashOutputBytes - 2;
};

export const fromCryptoToBuffer = async (keys: CryptoKeyPair) => {
  return {
    public: await crypto.subtle.exportKey("spki", keys.publicKey),
    private: await crypto.subtle.exportKey("pkcs8", keys.privateKey),
  };
};

export const fromCryptoToJWK = async (keys: CryptoKeyPair) => {
  return {
    public: await crypto.subtle.exportKey("jwk", keys.publicKey),
    private: await crypto.subtle.exportKey("jwk", keys.privateKey),
  };
};

export const fromRsaJwkToCrypto = async (key: JsonWebKey) => {
  return await crypto.subtle.importKey("jwk", key, rsaAlgoParams, true, [
    "encrypt",
    "decrypt",
  ]);
};

export const fromAesRawToCrypto = async (key: ArrayBuffer) => {
  return await crypto.subtle.importKey("raw", key, aesAlgoParams, true, [
    "encrypt",
    "decrypt",
  ]);
};

// This converts an array buffer to string
export const fromArrayBufferToString = (buffer: ArrayBuffer) => {
  const bytes = new Uint8Array(buffer);
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
};

export const fromStringToArrayBuffer = (str: string) => {
  const binary = atob(str);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0)).buffer;
};
