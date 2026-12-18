import { useEffect, type ReactNode } from "react";
import { ChatContext } from "./context";
import type { IMessageReceived, ISocketsEventUser } from "#/lib/@types";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "#/lib/enums";
import useAppContext from "../app/use";
import useChat from "#/lib/hooks/useChat";
import useChatMessages from "#/lib/hooks/useChatMessages";

export default function ChatContextProvider({
  children,
  chatID,
}: {
  children: ReactNode;
  chatID: string;
}) {
  const ctx = useAppContext();
  const queryClient = useQueryClient();
  const { data: chat } = useChat(chatID);
  const { data: messages } = useChatMessages(chatID);

  useEffect(() => {
    const socket = ctx?.socket;

    const receiveMessage = (message: IMessageReceived) => {
      queryClient.setQueryData<IMessageReceived[]>(
        [QUERY_KEYS.CHAT_MESSAGES, chatID],
        (messages) => {
          if (!messages) return [message];
          const existingIndex = messages.findIndex(
            (cachedMessage) => cachedMessage.id === message.id,
          );
          // The server echo replaces the optimistic message with the same ID.
          if (existingIndex !== -1)
            return messages.toSpliced(existingIndex, 1, message);
          return [...messages, message];
        },
      );
    };

    const onUserLeft = ({ profiles }: ISocketsEventUser) => {
      const peerIDs = new Set(profiles.map((profile) => profile.userID));
      queryClient.setQueryData<IMessageReceived[]>(
        [QUERY_KEYS.CHAT_MESSAGES, chatID],
        (messages) =>
          messages?.filter((message) => !peerIDs.has(message.sender.user.id)),
      );
    };

    socket?.on("message", receiveMessage);
    socket?.on("userleft", onUserLeft);

    return () => {
      socket?.removeListener("message", receiveMessage);
      socket?.off("userleft", onUserLeft);
    };
  }, [ctx?.socket, queryClient, chatID]);

  return (
    <ChatContext.Provider
      value={{ currentChat: chat, chatID, messages: messages || [] }}
    >
      {children}
    </ChatContext.Provider>
  );
}
