import { useEffect, type ReactNode } from "react";
import { NotificationContext } from "./context";
import useNotification from "#/lib/hooks/useNotification";
import { onMessage } from "firebase/messaging";
import { showForegroundNotification } from "./helpers";

export default function NotificationContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { isLoading, isSubscribed, subscribe, unsubscribe, messaging } =
    useNotification();

  useEffect(() => {
    if (!messaging) return;
    // Foreground messages are rendered in-app because the browser won't show them automatically.
    return onMessage(messaging, (message) => {
      void showForegroundNotification(message);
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
