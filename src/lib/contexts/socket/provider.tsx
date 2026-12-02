import type { ReactNode } from "react";
import { AppContext } from "./context";
import { VITE_SERVER_URI } from "#/lib/constants";
import type { IConnectedUser } from "#/lib/@types";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "#/lib/enums";
import useSocket from "#/lib/hooks/useSocket";

export default function AppContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { isConnected, setDevice, socketClient, device } = useSocket();

  // Fetch connected users
  const { data } = useQuery({
    queryKey: [QUERY_KEYS.USERS],
    queryFn: async () => {
      if (!device) return null;

      const response = await fetch(`${VITE_SERVER_URI}/api/users`, {
        headers: {
          "X-Device-ID": device?.id,
        },
      });

      if (!response.ok) return null;

      return (await response.json()) as IConnectedUser[];
    },
    enabled: isConnected,
    staleTime: 15 * 60 * 60 * 1000,
  });

  return (
    <AppContext.Provider
      value={{
        socket: socketClient,
        device,
        isConnected,
        setDevice,
        users: data || [],
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
