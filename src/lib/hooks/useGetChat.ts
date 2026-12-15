import { useMutation, useQueries } from "@tanstack/react-query";
import { APP_ENUM, MUTATION_KEYS, QUERY_KEYS } from "../enums";
import db from "../db";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import type { IChat, ICreateChat, IMessageReceived } from "../@types";
import { getKeysPair } from "../crypto";
import { saveChatToStore } from "../db/helpers";
import useChatProfiles from "./useChatProfiles";
import { useNavigate } from "@tanstack/react-router";

/**
 *
 * @param chatID - id of the chat
 * @param peerID - id of the peer
 */
const useGetChat = (chatID: string, peerID?: string) => {
  const { getProfiles } = useChatProfiles();
  const navigate = useNavigate();

  // Mutation to join a chat
  const { mutateAsync: joinChat } = useMutation({
    mutationKey: [MUTATION_KEYS.JOIN_CHAT],
    mutationFn: async ({
      profileID,
      pubKey,
    }: {
      pubKey: JsonWebKey;
      profileID: string;
    }) => {
      const response = await fetchWithCreds(
        `${VITE_SERVER_URI}/chat/${chatID}/profile/${profileID}/join`,
        {
          method: "PATCH",
          body: JSON.stringify({ pubKey }),
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) throw new Error("ERROR_JOINING_CHAT");
      return (await response.json()) as IChat;
    },
  });

  // Mutation to create a chat
  const { mutateAsync: createChat } = useMutation({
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

  // Helpers
  const handleChatNotFound = async ({
    peerID,
    privKey,
    pubKey,
  }: {
    peerID: string;
    pubKey: JsonWebKey;
    privKey: JsonWebKey;
  }) => {
    const chat = await createChat({ ids: [peerID], pubKey });
    await saveChatToStore(chat, { privKey, pubKey });
    return chat;
  };

  const handleChatFoundToUpdate = async ({
    data,
    privKey,
    profileID,
    pubKey,
  }: {
    data: IChat;
    privKey: JsonWebKey;
    pubKey: JsonWebKey;
    profileID: string;
  }) => {
    await joinChat({ pubKey, profileID });
    await saveChatToStore(data, { privKey, pubKey });
    return data;
  };

  // Queries : get chat / get messages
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
                const { public: pubKey, private: privKey } =
                  await getKeysPair<JsonWebKey>("string");

                if (!pubKey || !privKey)
                  throw new Error("FAILED_GENERATING_KEYS");

                // In case no chat exists (client side tweak)
                if (chatID === APP_ENUM.NO_CHAT_DEFAULT_SEGMENT) {
                  if (!peerID) return;
                  return await handleChatNotFound({ peerID, privKey, pubKey });
                }

                // First check if there's a Chat on the server
                const response = await fetchWithCreds(
                  `${VITE_SERVER_URI}/chat/${chatID}`,
                );

                if (!response.ok) throw new Error("ERROR_RETRIEVING_CHAT");

                // If none was found, create and save
                if (response.status === 404) {
                  if (!peerID) return;
                  const chat = await handleChatNotFound({
                    peerID,
                    privKey,
                    pubKey,
                  });
                  navigate({
                    to: "/chat/$chatID",
                    params: { chatID: chat.id },
                  });
                  return chat;
                }

                // If one is found, update
                const data = (await response.json()) as IChat;
                const { me } = getProfiles(data.profiles);
                if (!me) throw new Error("NO_PROFILE_EXISTS");
                return await handleChatFoundToUpdate({
                  data,
                  privKey,
                  profileID: me.id,
                  pubKey,
                });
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
