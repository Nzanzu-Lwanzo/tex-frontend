import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MUTATION_KEYS, QUERY_KEYS } from "../enums";
import type { IChat, IConnectedUser, ICreateChat } from "../@types";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import useChatProfiles from "./useChatProfiles";

const useCreateChat = () => {
  const queryClient = useQueryClient();
  const { getProfiles } = useChatProfiles();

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
    onSuccess: async (chat) => {
      // Add to the array of chats (conversation with this user)
      queryClient.setQueryData<IChat[]>([QUERY_KEYS.CHATS], (chats) => {
        if (!chats) return [chat];
        return [chat, ...chats];
      });

      // Remove from the array of users (we have no conversation with)
      queryClient.setQueryData<IConnectedUser[]>(
        [QUERY_KEYS.USERS],
        (users) => {
          if (!users) return users;
          const { peer } = getProfiles(chat.profiles);
          return users.filter((user) => user.id !== peer?.user.id);
        },
      );
    },
  });

  return { mutateAsync };
};

export default useCreateChat;
