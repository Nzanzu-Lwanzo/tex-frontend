import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useChatContext from "../contexts/chat/use";
import { encryptAesKey, getAesKey, getStoredChatKey } from "../crypto";
import { fromArrayBufferToString } from "../crypto/helpers";
import useChatProfiles from "./useChatProfiles";
import { MUTATION_KEYS, QUERY_KEYS } from "../enums";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import type { IChat } from "../@types";
import db from "../db";

const useChatKey = (chatID: string) => {
  const { getProfiles } = useChatProfiles();
  const chat = useChatContext()?.currentChat;
  const queryClient = useQueryClient();

  const { mutateAsync } = useMutation({
    mutationKey: [MUTATION_KEYS.SAVE_CHAT_KEY, chatID],
    mutationFn: async ({
      key,
      profileID,
    }: {
      key: string;
      profileID: string;
      localAesKey: string;
    }) => {
      const response = await fetchWithCreds(
        `${VITE_SERVER_URI}/chat/${chatID}/key`,
        {
          method: "PATCH",
          body: JSON.stringify({ key, profileID }),
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) throw new Error("ERROR_SAVING_CHAT_KEY");
      return (await response.json()) as IChat;
    },
    onSuccess: async (data, variables) => {
      queryClient.setQueryData<IChat[]>([QUERY_KEYS.CHATS], (chats) => {
        if (!chats) return chats;
        const idx = chats.findIndex((item) => item.id === data.id);
        if (idx === -1) return [data, ...chats];
        return chats.toSpliced(idx, 1, data);
      });

      queryClient.setQueryData<IChat>(
        [QUERY_KEYS.CHAT, data.id],
        (cachedChat) => (cachedChat ? { ...cachedChat, ...data } : cachedChat),
      );

      const localChat = await db.chats.get(data.id);
      if (!localChat) throw new Error("LOCAL_CHAT_NOT_FOUND");
      await db.chats.put(
        {
          ...localChat,
          ...data,
          // Store the AES-GCM key we generated, non-encrypted
          localAesKey: variables.localAesKey,
        },
        data.id,
      );
    },
  });

  const getStoredKey = useCallback(() => getStoredChatKey(chatID), [chatID]);

  const genAndSave = async () => {
    if (!chat) throw new Error("NO_CHAT");
    const { peer, me } = getProfiles(chat.profiles);
    if (!peer?.pubKey) throw new Error("ENCRYPTION_FAILED");
    if (!me) throw new Error("NO_PROFILE_EXISTS_TO_OWN_KEY");

    const rawKey = await getAesKey();
    const wrappedKey = await encryptAesKey(rawKey, peer.pubKey);
    await mutateAsync({
      key: wrappedKey,
      // The server needs to record who generated the key
      profileID: me.id,
      // Not sent to the server but needed in onSuccess.variables
      localAesKey: fromArrayBufferToString(rawKey),
    });
    return rawKey;
  };

  return {
    getStoredKey,
    getOrCreate: async () => (await getStoredKey()) ?? genAndSave(),
  };
};

export default useChatKey;
