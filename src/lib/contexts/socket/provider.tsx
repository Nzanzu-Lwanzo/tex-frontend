import { useEffect, useState, type ReactNode } from "react";
import { SocketContext } from "./context";
import { io, type Socket } from "socket.io-client";
import { SERVER_URI } from "#/lib/constants";
import { getDeviceIdentity } from "#/lib/helpers";
import type { IDeviceIdentifiers } from "#/lib/@types";

export default function SocketContextProvider({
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

  return (
    <SocketContext.Provider value={{ socket: socketClient, device, setDevice }}>
      {children}
    </SocketContext.Provider>
  );
}
