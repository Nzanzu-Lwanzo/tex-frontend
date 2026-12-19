import type { IChat, IMessageReceived } from "#/lib/@types";

export interface ChatContextType {
  currentChat: IChat | undefined;
  chatID: string;
  messages: IMessageReceived[];
}
