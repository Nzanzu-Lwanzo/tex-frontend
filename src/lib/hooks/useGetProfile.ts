import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../enums";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import type { IChat, IChatProfile } from "../@types";
import db from "../db";
import useChatContext from "../contexts/chat/use";
import useChatProfiles from "./useChatProfiles";
import { useQueryClient } from "@tanstack/react-query";

const useGetProfile = (profileID: string, onPubKeyMissing?: () => void) => {
  const ctx = useChatContext();
  const queryClient = useQueryClient();
  const { replace } = useChatProfiles();

  const { data, error, isError, isLoading, isSuccess, refetch } = useQuery({
    queryKey: [QUERY_KEYS.PEER_PUB_KEY, profileID],
    queryFn: async () => {
      const response = await fetchWithCreds(
        `${VITE_SERVER_URI}/profile/${profileID}`,
      );

      if (response.status === 404) throw new Error("PROFILE_NOT_FOUND");
      if (!response.ok) throw new Error("ERROR_RETRIEVING_PEER_PUBKEY");

      const profile = (await response.json()) as IChatProfile;
      if (!profile.pubKey) {
        onPubKeyMissing?.();
        throw new Error("PROFILE_NOT_FOUND");
      }

      let profiles = ctx?.currentChat?.profiles;
      if (!profiles) {
        const localChat = await db.chats.get(profile.chatID);
        if (!localChat) throw new Error("PROFILE_NOT_FOUND");
        profiles = localChat.profiles;
      }
      const updatedProfiles = replace(profile.id, profiles, profile);
      await db.chats.update(profile.chatID, { profiles: updatedProfiles });

      queryClient.setQueryData<IChat>(
        [QUERY_KEYS.CHAT_WITH, profile.chatID],
        (chat) => (chat ? { ...chat, profiles: updatedProfiles } : chat),
      );

      return profile;
    },
    enabled: false,
    retry: 0,
  });

  return { data, error, isError, isLoading, isSuccess, getData: refetch };
};

export default useGetProfile;
