export const keysAlgoRSA: RsaHashedKeyGenParams = {
  name: "RSA-OAEP",
  modulusLength: 4096,
  hash: "SHA-256",
  publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
};

export const rsaAlgoParams: RsaOaepParams = { name: keysAlgoRSA.name };
