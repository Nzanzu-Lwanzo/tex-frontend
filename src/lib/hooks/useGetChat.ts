import { useMutation, useQueries } from "@tanstack/react-query";
import { MUTATION_KEYS, QUERY_KEYS } from "../enums";
import db from "../db";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import type { IChat, ICreateChat, IMessageReceived } from "../@types";
import { getKeysPair } from "../crypto";
import { saveChatToStore } from "../db/helpers";

const useGetChat = (chatID: string) => {
  const { mutateAsync } = useMutation({
    mutationKey: [MUTATION_KEYS.CREATE_CHAT],
    mutationFn: async (data: ICreateChat) => {
      const response = await fetchWithCreds(`${VITE_SERVER_URI}/chat`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("ERROR_CREATING_CHAT");
      return (await response.json()) as IChat;
    },
  });

  const [{ data: chat }, { data: messages }] = useQueries({
    queries: [
      {
        queryKey: [QUERY_KEYS.CHAT_WITH, chatID],
        queryFn: async (): Promise<IChat | undefined> => {
          const localChat = await db.chats.get(chatID);

          return localChat
            ? {
                id: localChat.id,
                createdAt: localChat.createdAt,
                messages: localChat.messages || [],
                profiles: localChat.profiles,
              }
            : (async () => {
                // Generate the keys
                const {
                  public: { k: pubKey },
                  private: { k: privKey },
                } = await getKeysPair<JsonWebKey>("string");

                if (!pubKey || !privKey)
                  throw new Error("FAILED_GENERATING_KEYS");

                // First check if there's a Chat on the server
                const response = await fetchWithCreds(
                  `${VITE_SERVER_URI}/chat/${chatID}`,
                );

                // If one is found, save
                if (response.ok) {
                  const data = (await response.json()) as IChat;
                  await saveChatToStore(data, { privKey, pubKey });
                  return data;
                }

                // If none was found, create and save
                const chat = await mutateAsync({ ids: [chatID], pubKey });
                await saveChatToStore(chat, { privKey, pubKey });
                return chat;
              })();
        },
      },
      {
        queryKey: [QUERY_KEYS.CHAT_MESSAGES, chatID],
        queryFn: async () => {
          const response = await fetchWithCreds(
            `${VITE_SERVER_URI}/chat/messages/${chatID}`,
          );
          if (!response.ok) throw new Error("CHAT_MESSAGES_FETCH_FAILED");
          return (await response.json()) as IMessageReceived[];
        },
      },
    ],
  });

  return { chat, messages };
};

export default useGetChat;
