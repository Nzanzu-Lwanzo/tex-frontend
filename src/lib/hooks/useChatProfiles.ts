import type { IChat } from "../@types";
import useDevice from "./useDevice";

const useChatProfiles = () => {
  const { device, exists } = useDevice();
  return {
    getProfiles: (profiles: IChat["profiles"]) => {
      if (!exists) return { peer: undefined, me: undefined };
      const peer = profiles.find((profile) => profile.user.id !== device?.id);
      const me = profiles.find((profile) => profile.user.id === device?.id);
      return { peer, me };
    },
  };
};

export default useChatProfiles;
