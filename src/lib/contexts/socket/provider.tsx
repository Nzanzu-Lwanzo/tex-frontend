import { useEffect, useState, type ReactNode } from "react";
import { SocketContext } from "./context";
import { io, type Socket } from "socket.io-client";
import { SERVER_URI } from "#/lib/constants";
import { saveOnDevice } from "#/lib/storage";
import { v4 as uuid } from "uuid";
import { APP_ENUM } from "#/lib/enums";
import type { IDeviceIdentifiers } from "#/lib/@types";

export default function SocketContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [socketClient, setSocketClient] = useState<Socket | undefined>(
    undefined,
  );

  useEffect(() => {
    const device = saveOnDevice<IDeviceIdentifiers>(
      APP_ENUM.DEVICE_IDENTIFIERS,
      {
        id: uuid(),
        name: "Nzanzu Lwanzo",
      },
    );

    const client = io(SERVER_URI, {
      retries: 3,
      auth: { id: device.id, name: device.name },
    });

    if (client.connected) {
      setSocketClient(client);
    }

    return () => void client.disconnect();
  }, []);

  return (
    <SocketContext.Provider value={{ socket: socketClient }}>
      {children}
    </SocketContext.Provider>
  );
}
