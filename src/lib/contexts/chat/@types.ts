import type { IConnectedUser, IMessageReceived } from "#/lib/@types";

export interface ChatContextType {
  chatWith: IConnectedUser | undefined;
  chatID: string;
  messages: IMessageReceived[];
}
