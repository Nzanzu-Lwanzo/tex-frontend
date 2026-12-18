export const rsaAlgoParams: RsaOaepParams | RsaHashedImportParams = {
  name: "RSA-OAEP",
  hash: "SHA-256",
};
export const aesAlgoParams: AesKeyGenParams = { name: "AES-GCM", length: 256 };

export const keysAlgoRSA: RsaHashedKeyGenParams = {
  name: rsaAlgoParams.name,
  modulusLength: 4096,
  hash: rsaAlgoParams.hash,
  publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
};

export const createAesGcmParams = (iv: Uint8Array<ArrayBuffer>) => ({
  iv,
  name: aesAlgoParams.name,
});
