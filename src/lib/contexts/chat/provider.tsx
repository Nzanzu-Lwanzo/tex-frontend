import { useEffect, type ReactNode } from "react";
import { ChatContext } from "./context";
import type { IConnectedUser, IMessageReceived } from "#/lib/@types";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "#/lib/enums";
import { SERVER_URI } from "#/lib/constants";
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
            `${SERVER_URI}/api/device/${chatID}`,
          );
          return (await response.json()) as IConnectedUser;
        },
        placeholderData: ctx?.users.find((user) => user.id === chatID),
      },
      {
        queryKey: [QUERY_KEYS.CHAT_MESSAGES, chatID],
        queryFn: async () => {
          const response = await fetchWithCreds(
            `${SERVER_URI}/api/chat/${chatID}/messages`,
          );
          return (await response.json()) as IMessageReceived[];
        },
        staleTime: Infinity,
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

    socket?.on("message", receiveMessage);

    return () => {
      socket?.removeListener("message", receiveMessage);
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
