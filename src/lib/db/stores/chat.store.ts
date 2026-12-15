import type { IChatProfile, IMessageReceived } from "#/lib/@types";

export interface IChatStore {
  id: string;
  privKey: JsonWebKey;
  pubKey: JsonWebKey;
  profiles: [IChatProfile, IChatProfile];
  messages: IMessageReceived[];
  createdAt: string;
}
