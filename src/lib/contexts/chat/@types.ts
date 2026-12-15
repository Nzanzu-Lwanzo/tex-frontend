import type { IChat, IMessageReceived } from "#/lib/@types";

export interface ChatContextType {
  chatWith: IChat | undefined;
  chatID: string;
  messages: IMessageReceived[];
}
