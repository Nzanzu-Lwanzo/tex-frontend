import { useMutation } from "@tanstack/react-query";
import { APP_ENUM, MUTATION_KEYS } from "../enums";
import useAppContext from "../contexts/socket/use";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import { deleteFromDevice } from "../storage";
import { useNavigate } from "@tanstack/react-router";

const useUnregisterDevice = () => {
  const appCtx = useAppContext();
  const navigate = useNavigate();

  const { data, mutateAsync } = useMutation({
    mutationKey: [MUTATION_KEYS.UNREGISTER_DEVICE, appCtx?.device?.id],
    mutationFn: async () => {
      const response = await fetchWithCreds(
        `${VITE_SERVER_URI}/api/unregister`,
        { method: "DELETE" },
      );

      if (!response.ok) throw new Error("ERROR_UNREGISTERING_DEVICE");
      return { ok: true };
    },
    onSuccess: () => {
      appCtx?.socket?.disconnect();
      deleteFromDevice(APP_ENUM.DEVICE_IDENTIFIERS);
      appCtx?.setDevice(undefined);
      appCtx?.socket?.disconnect();
      navigate({ to: "/id" });
    },
  });

  return { data, mutateAsync };
};

export default useUnregisterDevice;
