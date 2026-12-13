import { useMutation } from "@tanstack/react-query";
import { MUTATION_KEYS } from "../enums";
import { VITE_SERVER_URI } from "../constants";
import type { IConnectedUser } from "../@types";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "react-fox-toast";
import db from "../db";

const useRegisterDevice = () => {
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
    onSuccess: async ({ id, name }) => {
      toast.success("Votre compte a été créé.");
      const saved = await db.device.put({ _id: "me", id, name });
      if (!saved) return toast.error("Eched de sauvegarde sur cet appareil.");
      navigate({ to: "/" });
    },
  });

  return { data, mutate, isPending };
};

export default useRegisterDevice;
