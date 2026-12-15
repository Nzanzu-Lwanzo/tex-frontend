import type { IChatProfile, IMessageReceived } from "#/lib/@types";

export interface IChatStore {
  id: string;
  privKey: string;
  pubKey: string;
  cProfile: IChatProfile;
  messages: IMessageReceived[];
}
