import { useMutation } from "@tanstack/react-query";
import { APP_ENUM, MUTATION_KEYS } from "../enums";
import { VITE_SERVER_URI } from "../constants";
import type { IConnectedUser, IDeviceIdentifiers } from "../@types";
import { useNavigate } from "@tanstack/react-router";
import { saveOnDevice } from "../storage";
import useSocket from "./useSocket";
import { toast } from "react-fox-toast";

const useRegisterDevice = () => {
  const { setDevice } = useSocket();
  const navigate = useNavigate();

  const { data, mutate, isPending } = useMutation({
    mutationKey: [MUTATION_KEYS.REGISTER_DEVICE],
    mutationFn: async (data: { id: string; name: string }) => {
      const response = await fetch(`${VITE_SERVER_URI}/api/register`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("DEVICE_REGISTRATION_FAILED");

      return (await response.json()) as Pick<
        IConnectedUser,
        "id" | "name" | "isConnected"
      >;
    },
    onSuccess({ id, name }) {
      toast.success("Votre compte a été créé.");
      setDevice({ id, name });
      saveOnDevice<IDeviceIdentifiers>(APP_ENUM.DEVICE_IDENTIFIERS, {
        id,
        name,
      });
      navigate({ to: "/" });
    },
  });

  return { data, mutate, isPending };
};

export default useRegisterDevice;
