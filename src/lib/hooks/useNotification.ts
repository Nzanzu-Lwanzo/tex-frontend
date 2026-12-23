import { onRegistered, register, type Messaging } from "@firebase/messaging";
import { useCallback, useEffect, useRef, useState } from "react";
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
  const [isLoading, setIsLoading] = useState(false);
  const registeredMessaging = useRef<Messaging | null>(null);
  const { device, exists } = useDevice();

  // Save subscription
  const { mutateAsync: saveSub, isPending: isSubing } = useMutation({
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

  // Get Firebase messaging instance
  useEffect(() => {
    if (!exists) return;
    if (device?.settings?.notifications === "granted") return;

    firebase()
      .then(({ messaging: firebaseMessaging }) =>
        setMessaging(firebaseMessaging),
      )
      .catch((error) => {
        toast.error("Cet appareil ne peut pas recevoir de notification.");
        console.error(error);
      });
  }, [exists, device]);

  // Function to handle for registration
  const listenForRegistration = useCallback(
    (activeMessaging: Messaging) => {
      if (registeredMessaging.current === activeMessaging) return;
      registeredMessaging.current = activeMessaging;

      // Fires after user has registered for messaging
      onRegistered(activeMessaging, async (id) => {
        try {
          await saveSub({ id });
        } catch (error) {
          toast.error("Échec d'abonnement aux notifications.");
          console.error(error);
        }
      });
    },
    [saveSub],
  );

  useEffect(() => {
    if (messaging) listenForRegistration(messaging);
  }, [listenForRegistration, messaging]);

  // Subcribe to messaging utility
  const subscribe = useCallback(async () => {
    if (!exists) {
      toast.error("Impossible d'activer les notifications sur cet appareil.");
      return;
    }

    setIsLoading(true);
    try {
      if (typeof Notification === "undefined") {
        toast.error("Les notifications ne sont pas prises en charge.");
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        await db.device.update("me", {
          "settings.notifications": permission,
        });
        toast.error("L'autorisation des notifications a été refusée.");
        return;
      }

      let activeMessaging = messaging;
      if (!activeMessaging) {
        const initialized = await firebase();
        activeMessaging = initialized.messaging;
        setMessaging(activeMessaging);
      }

      if (!activeMessaging) {
        throw new Error("FIREBASE_MESSAGING_UNAVAILABLE");
      }

      listenForRegistration(activeMessaging);
      await register(activeMessaging, {
        vapidKey: import.meta.env.VITE_FIREBASE_VAPID_PUBLIC_KEY,
      });
      await db.device.update("me", {
        "settings.notifications": permission,
      });
    } catch (error) {
      toast.error("Impossible d'activer les notifications.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [exists, listenForRegistration, messaging]);

  const unsubscribe = useCallback(async () => {
    toast.info("Fonctionnalité bientôt disponible.");
  }, []);

  return {
    isLoading: isLoading || isSubing,
    isSubscribed: device?.settings?.notifications === "granted",
    messaging,
    subscribe,
    unsubscribe,
  };
};

export default useNotification;
