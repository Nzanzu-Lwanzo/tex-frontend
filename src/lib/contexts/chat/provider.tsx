import { useEffect, type ReactNode } from "react";
import { ChatContext } from "./context";
import type { IConnectedUser, IMessageReceived } from "#/lib/@types";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "#/lib/enums";
import { VITE_SERVER_URI } from "#/lib/constants";
import useAppContext from "../socket/use";
import { fetchWithCreds } from "#/lib/fetcher";

export default function ChatContextProvider({
  children,
  chatID,
}: {
  children: ReactNode;
  chatID: string;
}) {
  const ctx = useAppContext();
  const queryClient = useQueryClient();

  const [{ data: chatWith }, { data: messages }] = useQueries({
    queries: [
      {
        queryKey: [QUERY_KEYS.CHAT_WITH, chatID],
        queryFn: async () => {
          const response = await fetchWithCreds(
            `${VITE_SERVER_URI}/api/device/${chatID}`,
          );
          if (!response.ok) throw new Error("CHAT_USER_FETCH_FAILED");
          return (await response.json()) as IConnectedUser;
        },
        placeholderData: ctx?.users.find((user) => user.id === chatID),
      },
      {
        queryKey: [QUERY_KEYS.CHAT_MESSAGES, chatID],
        queryFn: async () => {
          const response = await fetchWithCreds(
            `${VITE_SERVER_URI}/api/chat/${chatID}/messages`,
          );
          if (!response.ok) throw new Error("CHAT_MESSAGES_FETCH_FAILED");
          return (await response.json()) as IMessageReceived[];
        },
      },
    ],
  });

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
            if (!messages) return messages;
            return messages.filter((message) => message.senderID !== chatID);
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
      value={{ chatWith, chatID, messages: messages || [] }}
    >
      {children}
    </ChatContext.Provider>
  );
}
