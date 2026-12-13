import { useMutation } from "@tanstack/react-query";
import { MUTATION_KEYS } from "../enums";
import useAppContext from "../contexts/app/use";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "react-fox-toast";
import db from "../db";

const useUnregisterDevice = () => {
  const appCtx = useAppContext();
  const navigate = useNavigate();

  const { data, mutate, isPending } = useMutation({
    mutationKey: [MUTATION_KEYS.UNREGISTER_DEVICE, appCtx?.device?.id],
    mutationFn: async () => {
      const response = await fetchWithCreds(
        `${VITE_SERVER_URI}/api/unregister`,
        { method: "DELETE" },
      );

      if (!response.ok) throw new Error("ERROR_UNREGISTERING_DEVICE");
      return { ok: true };
    },
    onSuccess: async () => {
      toast.success("Votre compte et vos messages ont été supprimés.");
      appCtx?.socket?.disconnect();
      await db.device.delete("me");
      navigate({ to: "/id" });
    },
  });

  return { data, mutate, isPending };
};

export default useUnregisterDevice;
