import {
  onRegistered,
  register,
  unregister,
  type Messaging,
} from "@firebase/messaging";
import { useEffect, useState } from "react";
import firebase from "../firebase";
import { useMutation } from "@tanstack/react-query";
import { MUTATION_KEYS } from "../enums";
import { fetchWithCreds } from "../fetcher";
import { VITE_SERVER_URI } from "../constants";
import { toast } from "react-fox-toast";
import useDevice from "./useDevice";
import db from "../db";

const useNotification = () => {
  const [messaging, setMessaging] = useState<Messaging | null>(null);
  const { device, exists } = useDevice();

  const { mutateAsync, isPending } = useMutation({
    mutationKey: [MUTATION_KEYS.SUBSCRIBE_TO_NOTIFICATIONS],
    mutationFn: async ({ id }: { id: string }) => {
      const response = await fetchWithCreds(`${VITE_SERVER_URI}/notification`, {
        method: "POST",
        body: JSON.stringify({ id }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("ERROR_SUBSCRIBING_TO_NOTIFIATIONS");

      return await response.json();
    },
    onSuccess() {
      toast.success("Vous recevrez désormais des notifications.");
    },
    onError() {
      toast.error("Échec d'abonnement aux notifications.");
    },
  });

  useEffect(() => {
    if (!exists) return;
    if (device?.settings?.notifications === "granted") return;

    firebase()
      .then(({ messaging }) => setMessaging(messaging))
      .catch((error) => {
        toast.error("Cet appareil ne peut pas recevoir de notification.");
        console.log(error);
      });

    if (!messaging) return;

    onRegistered(messaging, async (id) => await mutateAsync({ id }));

    Notification.requestPermission()
      .then(async (state) => {
        if (state === "granted") {
          return register(messaging, {
            vapidKey: import.meta.env.VITE_FIREBASE_VAPID_PUBLIC_KEY,
          }).then(
            async () =>
              await db.device.update("me", { "settings.notifications": state }),
          );
        }
      })
      .catch((error) => {
        toast.error("Cet appareil ne peut pas recevoir de notification.");
        console.log(error);
      });
  }, [messaging, mutateAsync, device, exists]);

  return {
    isSubing: isPending,
    messaging,
    unsubscribe: () => {
      if (!messaging) return;
      unregister(messaging);
      // TODO: Update settings store in the indexedDB
    },
  };
};

export default useNotification;
