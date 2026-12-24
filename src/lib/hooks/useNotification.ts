import {
  onRegistered,
  register,
  type Messaging,
  type Unsubscribe,
} from "firebase/messaging";
import { useCallback, useEffect, useRef, useState } from "react";
import firebase from "../firebase";
import { registerFirebaseMessagingServiceWorker } from "../firebase/worker";
import { useMutation } from "@tanstack/react-query";
import { MUTATION_KEYS } from "../enums";
import { fetchWithCreds } from "../fetcher";
import { VITE_FIREBASE_VAPID_PUBLIC_KEY, VITE_SERVER_URI } from "../constants";
import { toast } from "react-fox-toast";
import useDevice from "./useDevice";
import db from "../db";

const useNotification = () => {
  const [messaging, setMessaging] = useState<Messaging | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const registeredMessaging = useRef<Messaging | null>(null);
  const registrationListener = useRef<Unsubscribe | null>(null);
  const showRegistrationSuccess = useRef(false);
  const { device, exists } = useDevice();
  const notificationsEnabled = device?.settings?.notifications === "granted";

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
  });

  const listenForRegistration = useCallback(
    (activeMessaging: Messaging) => {
      if (registeredMessaging.current === activeMessaging) return;

      registrationListener.current?.();
      registeredMessaging.current = activeMessaging;
      registrationListener.current = onRegistered(
        activeMessaging,
        async (fid) => {
          try {
            await saveSub({ id: fid });
            if (showRegistrationSuccess.current) {
              showRegistrationSuccess.current = false;
              toast.success("Vous recevrez désormais des notifications.");
            }
          } catch (error) {
            showRegistrationSuccess.current = false;
            toast.error("Échec d'abonnement aux notifications.");
            console.error(error);
          }
        },
      );
    },
    [saveSub],
  );

  const syncRegistration = useCallback(
    async (activeMessaging: Messaging) => {
      listenForRegistration(activeMessaging);

      // FCM uses the FID-based registration and the root worker for background delivery.
      const serviceWorkerRegistration =
        await registerFirebaseMessagingServiceWorker();
      await register(activeMessaging, {
        vapidKey: VITE_FIREBASE_VAPID_PUBLIC_KEY,
        serviceWorkerRegistration,
      });
    },
    [listenForRegistration],
  );

  useEffect(
    () => () => {
      registrationListener.current?.();
      registrationListener.current = null;
      registeredMessaging.current = null;
    },
    [],
  );

  // Restore the FID registration so the backend stays in sync across page loads.
  useEffect(() => {
    if (
      !exists ||
      !notificationsEnabled ||
      typeof Notification === "undefined" ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    let cancelled = false;

    const initializeMessaging = async () => {
      try {
        const { messaging: activeMessaging } = await firebase();
        if (!activeMessaging) {
          throw new Error("FIREBASE_MESSAGING_UNAVAILABLE");
        }

        if (cancelled) return;
        setMessaging(activeMessaging);
        await syncRegistration(activeMessaging);
      } catch (error) {
        toast.error("Cet appareil ne peut pas recevoir de notification.");
        console.error(error);
      }
    };

    void initializeMessaging();
    return () => {
      cancelled = true;
    };
  }, [exists, notificationsEnabled, syncRegistration]);

  // Ask permission from the user's gesture, then register this device's FID with FCM.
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

      setMessaging(activeMessaging);
      showRegistrationSuccess.current = true;
      await syncRegistration(activeMessaging);
      await db.device.update("me", {
        "settings.notifications": permission,
      });
    } catch (error) {
      showRegistrationSuccess.current = false;
      toast.error("Impossible d'activer les notifications.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [exists, messaging, syncRegistration]);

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
