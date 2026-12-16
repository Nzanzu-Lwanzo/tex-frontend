import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../enums";
import db from "../db";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import type { IChat } from "../@types";
import { getKeysPair } from "../crypto";
import { saveChatToStore } from "../db/helpers";
import useChatProfiles from "./useChatProfiles";
import useJoinChat from "./useJoinChat";

/**
 *
 * @param chatID - id of the chat
 * @param peerID - id of the peer
 */
const useChat = (chatID: string) => {
  const { getProfiles } = useChatProfiles();
  const { mutateAsync: joinChat } = useJoinChat(chatID);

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
  const { data } = useQuery({
    queryKey: [QUERY_KEYS.CHAT_WITH, chatID],
    queryFn: async (): Promise<IChat | undefined> => {
      const localChat = await db.chats.get(chatID);

      if (localChat)
        return {
          id: localChat.id,
          createdAt: localChat.createdAt,
          messages: localChat.messages || [],
          profiles: localChat.profiles,
        };

      const keys = await getKeysPair<JsonWebKey>("string");
      const { public: pubKey, private: privKey } = keys;
      console.log({ pubKey, privKey }, " are the keys");

      if (!pubKey || !privKey) throw new Error("FAILED_GENERATING_KEYS");

      const response = await fetchWithCreds(
        `${VITE_SERVER_URI}/chat/${chatID}`,
      );

      console.log("GET CHAT FROM THE SERVER");

      if (!response.ok) throw new Error("ERROR_RETRIEVING_CHAT");

      const data = (await response.json()) as IChat;
      const { me } = getProfiles(data.profiles);
      if (!me) throw new Error("NO_PROFILE_EXISTS");
      return await handleChatFoundToUpdate({
        data,
        privKey,
        profileID: me.id,
        pubKey,
      });
    },
  });

  return { data };
};

export default useChat;
