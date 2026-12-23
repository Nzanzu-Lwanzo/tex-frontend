import type { ReactNode } from "react";
import { AppContext } from "./context";
import { VITE_SERVER_URI } from "#/lib/constants";
import type { IConnectedUser } from "#/lib/@types";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "#/lib/enums";
import useSocket from "#/lib/hooks/useSocket";
import useDevice from "#/lib/hooks/useDevice";
import useNotification from "#/lib/hooks/useNotification";

export default function AppContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { isConnected, socketClient } = useSocket();
  const { device, exists } = useDevice();
  const { isNotificationSubscribing, unsubscribe } = useNotification();

  // Fetch connected users
  const { data } = useQuery({
    queryKey: [QUERY_KEYS.USERS],
    queryFn: async () => {
      if (!device || !exists) return null;

      const response = await fetch(`${VITE_SERVER_URI}/api/users`, {
        headers: {
          "X-Device-ID": device?.id,
        },
      });

      if (!response.ok) throw new Error("USERS_FETCH_FAILED");

      return (await response.json()) as IConnectedUser[];
    },
    enabled: exists && isConnected,
  });

  return (
    <AppContext.Provider
      value={{
        socket: socketClient,
        device,
        isConnected,
        users: data || [],
        isNotificationSubscribing,
        unsubscribe,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
