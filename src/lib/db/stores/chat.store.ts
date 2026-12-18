import type { IChat } from "#/lib/@types";

export interface IChatStore extends IChat {
  privKey: JsonWebKey;
  pubKey: JsonWebKey;
  createdAt: string;
}
