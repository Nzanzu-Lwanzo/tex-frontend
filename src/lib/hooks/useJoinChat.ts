import { useMutation } from "@tanstack/react-query";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import type { IChat } from "../@types";
import { MUTATION_KEYS } from "../enums";

const useJoinChat = (chatID: string) => {
  const { mutateAsync } = useMutation({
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

  return { mutateAsync };
};

export default useJoinChat;
