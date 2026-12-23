import { useEffect, type ReactNode } from "react";
import { NotificationContext } from "./context";
import useNotification from "#/lib/hooks/useNotification";
import { onMessage } from "firebase/messaging";
import { toast } from "react-fox-toast";

export default function NotificationContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { isLoading, isSubscribed, subscribe, unsubscribe, messaging } =
    useNotification();

  useEffect(() => {
    if (!messaging) return;
    onMessage(messaging, (message) => {
      toast.info(`${message.notification?.title}`, { duration: 20000 });
    });
  }, [messaging]);

  return (
    <NotificationContext.Provider
      value={{ isLoading, isSubscribed, subscribe, unsubscribe }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
