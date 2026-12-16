import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../enums";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import type { IMessageReceived } from "../@types";

const useChatMessages = (chatID: string) => {
  const { data } = useQuery({
    queryKey: [QUERY_KEYS.CHAT_MESSAGES, chatID],
    queryFn: async () => {
      const response = await fetchWithCreds(
        `${VITE_SERVER_URI}/chat/messages/${chatID}`,
      );
      if (!response.ok) throw new Error("CHAT_MESSAGES_FETCH_FAILED");
      return (await response.json()) as { messages: IMessageReceived[] };
    },
  });

  return { data: data?.messages };
};

export default useChatMessages;
