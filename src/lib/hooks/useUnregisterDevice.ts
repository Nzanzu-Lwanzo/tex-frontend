import { useMutation } from "@tanstack/react-query";
import { MUTATION_KEYS } from "../enums";
import useAppContext from "../contexts/socket/use";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";

const useUnregisterDevice = () => {
  const appCtx = useAppContext();

  const { data, mutateAsync } = useMutation({
    mutationKey: [MUTATION_KEYS.UNREGISTER_DEVICE, appCtx?.device?.id],
    mutationFn: async () => {
      const response = await fetchWithCreds(
        `${VITE_SERVER_URI}/api/unregister`,
        { method: "DELETE" },
      );

      console.log(response);

      if (!response.ok) throw new Error("ERROR_UNREGISTERING_DEVICE");
      return { ok: true };
    },
  });

  return { data, mutateAsync };
};

export default useUnregisterDevice;
