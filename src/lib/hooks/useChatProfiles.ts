import type { IChat, IChatProfile } from "../@types";
import useDevice from "./useDevice";

const useChatProfiles = () => {
  const { device, exists } = useDevice();
  const fns = {
    getProfiles: (profiles: IChat["profiles"]) => {
      if (!exists) return { peer: undefined, me: undefined };
      const peer = profiles.find((profile) => profile.user.id !== device?.id);
      const me = profiles.find((profile) => profile.user.id === device?.id);
      return { peer, me };
    },
    replace: (id: string, profiles: IChat["profiles"], data: IChatProfile) => {
      const idx = profiles.findIndex((profile) => profile.id === id);
      if (idx === -1) return profiles;
      return profiles.toSpliced(idx, 1, data) as IChat["profiles"];
    },
  };

  return fns;
};

export default useChatProfiles;
