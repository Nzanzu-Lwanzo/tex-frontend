export const rsaAlgoParams: RsaOaepParams = { name: "RSA-OAEP" };
export const aesAlgoParams: AesKeyGenParams = { name: "AES-GCM", length: 256 };

export const keysAlgoRSA: RsaHashedKeyGenParams = {
  name: rsaAlgoParams.name,
  modulusLength: 4096,
  hash: "SHA-256",
  publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
};

export const keyAlgoAes = (): AesGcmParams => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return {
    iv,
    name: aesAlgoParams.name,
  };
};
