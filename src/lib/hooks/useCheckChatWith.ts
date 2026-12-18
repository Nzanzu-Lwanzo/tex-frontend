import type { IConnectedUserInSocketEvents } from "../@types";

const useCheckChatWith = () => {
  return {
    haveChatWith: (
      userID: string,
      profiles: IConnectedUserInSocketEvents["profiles"],
    ) => {
      return profiles.some((profile) => profile.chat.profiles.includes(userID));
    },
  };
};

export default useCheckChatWith;
