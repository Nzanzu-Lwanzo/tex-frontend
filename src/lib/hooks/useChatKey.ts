import { useMutation, useQueryClient } from "@tanstack/react-query";
import useChatContext from "../contexts/chat/use";
import { getAesKey } from "../crypto";
import { rsaAlgoParams } from "../crypto/algorithms";
import { fromArrayBufferToString, fromRsaJwkToCrypto } from "../crypto/helpers";
import useChatProfiles from "./useChatProfiles";
import { MUTATION_KEYS, QUERY_KEYS } from "../enums";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import type { IChat } from "../@types";
import db from "../db";

const useChatKey = (chatID: string) => {
  const { getProfiles } = useChatProfiles();
  const chatCtx = useChatContext();
  const chat = chatCtx?.currentChat;
  const queryClient = useQueryClient();

  const { mutateAsync } = useMutation({
    mutationKey: [MUTATION_KEYS.SAVE_CHAT_KEY, chatID],
    mutationFn: async ({ key }: { key: string }) => {
      const response = await fetchWithCreds(
        `${VITE_SERVER_URI}/chat/${chatID}/key`,
        {
          method: "PATCH",
          body: JSON.stringify({ key }),
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) throw new Error("ERROR_SAVING_CHAT_KEY");

      return (await response.json()) as IChat;
    },
    onSuccess: async (data) => {
      queryClient.setQueryData<IChat[]>([QUERY_KEYS.CHATS], (chats) => {
        if (!chats) return chats;
        const idx = chats.findIndex((chat) => chat.id === data.id);
        if (idx === -1) return [data, ...chats];
        return chats.toSpliced(idx, 1, data);
      });

      queryClient.setQueryData<IChat>(
        [QUERY_KEYS.CHAT_WITH, data.id],
        (chat) => {
          if (!chat) return chat;
          return Object.assign(chat, data);
        },
      );

      // Save to indexedDB
      await db.chats.update(data.id, data);
    },
  });

  return {
    genAndSave: async () => {
      if (!chat) throw new Error("NO_CHAT");
      const { peer } = getProfiles(chat.profiles);
      if (!peer || !peer.pubKey) throw new Error("ENCRYPTION_FAILED");

      // Generate AES key and encrypt it using peer's RSA public key
      const peerPubKey = await fromRsaJwkToCrypto(peer.pubKey);
      const aesKey = (await getAesKey("raw")) as ArrayBuffer;

      const encryptedAes = await crypto.subtle.encrypt(
        rsaAlgoParams,
        peerPubKey,
        aesKey,
      );

      const aesAsString = fromArrayBufferToString(encryptedAes);

      // Save the key on the chat
      await mutateAsync({ key: aesAsString });

      // Return the encrypted AES key as a string
      return aesAsString;
    },
  };
};

export default useChatKey;
