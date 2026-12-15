import { useMutation } from "@tanstack/react-query";
import { MUTATION_KEYS } from "../enums";
import type { IChat, ICreateChat } from "../@types";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";

const useCreateChat = () => {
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
  });

  return { mutateAsync };
};

export default useCreateChat;
