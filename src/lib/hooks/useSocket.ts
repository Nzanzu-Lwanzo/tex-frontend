import { useEffect, useState } from "react";
import type { IConnectedUser, IDeviceIdentifiers } from "../@types";
import { getDeviceIdentity } from "../helpers";
import { io, type Socket } from "socket.io-client";
import { SERVER_URI } from "../constants";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "../enums";

const useSocket = () => {
  const [device, setDevice] = useState<IDeviceIdentifiers | undefined>(() =>
    getDeviceIdentity(),
  );

  const [socketClient, setSocketClient] = useState<Socket | undefined>(
    undefined,
  );

  const [isConnected, setIsConnected] = useState(false);

  const queryClient = useQueryClient();

  // Connect to the WebSocket server
  useEffect(() => {
    if (!device) return;

    const client = io(SERVER_URI, {
      autoConnect: false,
      retries: 3,
      auth: { id: device.id, name: device.name },
    });

    const onSocketConnect = () => setIsConnected(true);
    const onSocketDisconnect = () => setIsConnected(false);
    const onUserOnline = (data: IConnectedUser) => {
      queryClient.setQueryData<IConnectedUser[]>(
        [QUERY_KEYS.CONNECTED_USERS],
        (users) => {
          if (!users) return users;
          const exists = users.some((user) => user.id === data.id);
          if (exists) return users;
          return [data, ...users];
        },
      );
    };

    const onUserOffline = (data: IConnectedUser) => {
      queryClient.setQueryData<IConnectedUser[]>(
        [QUERY_KEYS.CONNECTED_USERS],
        (users) => {
          if (!users) return users;
          return users.filter((user) => user.id !== data.id);
        },
      );
    };

    client.on("connect", onSocketConnect);
    client.on("disconnect", onSocketDisconnect);
    client.on("useronline", onUserOnline);
    client.on("useroffline", onUserOffline);

    setSocketClient(client);
    client.connect();

    return () => {
      client.off("connect", onSocketConnect);
      client.off("disconnect", onSocketDisconnect);
      client.off("useronline", onUserOnline);
      client.off("useroffline", onUserOffline);
      client.disconnect();
    };
  }, [device, queryClient]);

  return { setDevice, device, isConnected, socketClient, setSocketClient };
};

export default useSocket;
