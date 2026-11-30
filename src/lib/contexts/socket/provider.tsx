import { useEffect, useState, type ReactNode } from "react";
import { AppContext } from "./context";
import { io, type Socket } from "socket.io-client";
import { SERVER_URI } from "#/lib/constants";
import { getDeviceIdentity } from "#/lib/helpers";
import type { IConnectedUser, IDeviceIdentifiers } from "#/lib/@types";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "#/lib/enums";

export default function AppContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [device, setDevice] = useState<IDeviceIdentifiers | undefined>(() =>
    getDeviceIdentity(),
  );

  const [socketClient, setSocketClient] = useState<Socket | undefined>(
    undefined,
  );

  useEffect(() => {
    if (!device) return;

    const client = io(SERVER_URI, {
      retries: 3,
      auth: { id: device.id, name: device.name },
    });

    if (client.connected) {
      setSocketClient(client);
    }

    return () => void client.disconnect();
  }, [device]);

  const { data } = useQuery({
    queryKey: [QUERY_KEYS.CONNECTED_USERS],
    queryFn: async () => {
      if (!device) return null;

      const response = await fetch(`${SERVER_URI}/api/connected`, {
        headers: {
          "X-Device-ID": device?.id,
        },
      });

      if (!response.ok) return null;

      return (await response.json()) as IConnectedUser[];
    },
    enabled: socketClient?.connected,
    staleTime: 15 * 60 * 60 * 1000,
  });

  return (
    <AppContext.Provider
      value={{ socket: socketClient, device, setDevice, users: data || [] }}
    >
      {children}
    </AppContext.Provider>
  );
}
