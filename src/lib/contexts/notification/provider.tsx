import type { ReactNode } from "react";
import { NotificationContext } from "./context";
import useNotification from "#/lib/hooks/useNotification";

export default function NotificationContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { isSubing, unsubscribe } = useNotification();

  return (
    <NotificationContext.Provider value={{ isSubing, unsubscribe }}>
      {children}
    </NotificationContext.Provider>
  );
}
