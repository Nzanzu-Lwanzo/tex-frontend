import type { ISocketsEventUser } from "../@types";

const useCheckChatWith = () => {
  return {
    haveChatWith: (userID: string, profiles: ISocketsEventUser["profiles"]) => {
      return profiles.some((profile) => profile.userID === userID);
    },
  };
};

export default useCheckChatWith;
