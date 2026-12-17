import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../enums";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import type { IChat } from "../@types";
import { getKeysPair } from "../crypto";
import useChatProfiles from "./useChatProfiles";
import useJoinChat from "./useJoinChat";
import db from "../db";

/**
 *
 * @param chatID - id of the chat
 * @param peerID - id of the peer
 */
const useChat = (chatID: string) => {
  const { getProfiles } = useChatProfiles();
  const { mutateAsync: joinChat } = useJoinChat(chatID);

  // Queries : get chat / get messages
  const { data } = useQuery({
    queryKey: [QUERY_KEYS.CHAT_WITH, chatID],
    queryFn: async (): Promise<IChat | undefined> => {
      // Get the chat
      const response = await fetchWithCreds(
        `${VITE_SERVER_URI}/chat/${chatID}`,
      );

      if (!response.ok) throw new Error("ERROR_RETRIEVING_CHAT");
      if (response.status === 404) throw new Error("CHAT_NOT_FOUND");
      const foundChat = (await response.json()) as IChat;

      const { me } = getProfiles(foundChat.profiles);
      if (!me) throw new Error("NO_PROFILE_EXISTS");

      // If I have no pubKey on the server, generate and save one
      if (!me.pubKey) {
        // Generate the cryptographic keys
        const keys = await getKeysPair<JsonWebKey>("string");
        const { public: pubKey, private: privKey } = keys;

        if (!pubKey || !privKey) throw new Error("FAILED_GENERATING_KEYS");
        const updatedChat = await joinChat({ pubKey, profileID: me.id });
        await db.chats.put({ ...foundChat, privKey, pubKey }, foundChat.id);
        return updatedChat;
      }

      await db.chats.update(foundChat.id, foundChat);
      return foundChat;
    },
  });

  return { data };
};

export default useChat;
