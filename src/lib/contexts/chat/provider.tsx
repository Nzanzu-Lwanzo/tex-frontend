import { useEffect, type ReactNode } from "react";
import { ChatContext } from "./context";
import type { IConnectedUser, IMessageReceived } from "#/lib/@types";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "#/lib/enums";
import useAppContext from "../app/use";
import useGetChat from "#/lib/hooks/useGetChat";

export default function ChatContextProvider({
  children,
  chatID,
}: {
  children: ReactNode;
  chatID: string;
}) {
  const ctx = useAppContext();
  const queryClient = useQueryClient();
  const { chat, messages } = useGetChat(chatID);

  useEffect(() => {
    const socket = ctx?.socket;

    const receiveMessage = (message: IMessageReceived) => {
      queryClient.setQueryData<IMessageReceived[]>(
        [QUERY_KEYS.CHAT_MESSAGES, chatID],
        (messages) => {
          if (!messages) return [message];
          return [...messages, message];
        },
      );
    };

    const onUserLeft = ({ deviceID }: { deviceID: string }) => {
      // Remove from users list
      queryClient.setQueryData<IConnectedUser[]>(
        [QUERY_KEYS.USERS],
        (users) => {
          if (!users) return users;
          return users.filter((user) => user.id !== deviceID);
        },
      );

      if (chatID) {
        // Mark user as disconnected
        queryClient.setQueryData<IConnectedUser>(
          [QUERY_KEYS.CHAT_WITH, chatID],
          (chatWith) => {
            if (!chatWith) return chatWith;
            return { ...chatWith, isConnected: false };
          },
        );

        // Delete all the messages sent by that user
        queryClient.setQueryData<IMessageReceived[]>(
          [QUERY_KEYS.CHAT_MESSAGES, chatID],
          (messages) => {
            // TODO : Implement this
            return messages;
          },
        );
      }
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
      value={{ chatWith: chat, chatID, messages: messages || [] }}
    >
      {children}
    </ChatContext.Provider>
  );
}
