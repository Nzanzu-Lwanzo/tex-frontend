import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../enums";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import type { IChat } from "../@types";
import useAppContext from "../contexts/app/use";

const useChats = () => {
  const ctx = useAppContext();
  const { data: chats = [], isPending: chatsPending } = useQuery({
    queryKey: [QUERY_KEYS.CHATS],
    queryFn: async () => {
      const response = await fetchWithCreds(`${VITE_SERVER_URI}/api/chat`);
      if (!response.ok) throw new Error("CHATS_FETCH_FAILED");
      return (await response.json()) as IChat[];
    },
    enabled: Boolean(ctx?.isConnected && ctx.device?.id),
  });

  return { chats, chatsPending };
};

export default useChats;
