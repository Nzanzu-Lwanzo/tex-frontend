import type { IChatProfile, IMessageReceived } from "#/lib/@types";

export interface IChatStore {
  id: string;
  privKey: string;
  pubKey: string;
  profiles: [IChatProfile, IChatProfile];
  messages: IMessageReceived[];
  createdAt: string;
}
