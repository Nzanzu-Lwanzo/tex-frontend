import { useEffect, useState } from "react";
import type { IConnectedUser, IDeviceIdentifiers } from "../@types";
import { getDeviceIdentity } from "../helpers";
import { io, type Socket } from "socket.io-client";
import { SERVER_URI } from "../constants";

const useSocket = () => {
  const [device, setDevice] = useState<IDeviceIdentifiers | undefined>(() =>
    getDeviceIdentity(),
  );

  const [socketClient, setSocketClient] = useState<Socket | undefined>(
    undefined,
  );

  const [isConnected, setIsConnected] = useState(false);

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
    const onUserOnline = (data: IConnectedUser) =>
      console.log(data.name, " came online");
    const onUserOffline = (data: IConnectedUser) =>
      console.log(data.name, " went offline");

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
  }, [device]);

  return { setDevice, device, isConnected, socketClient };
};

export default useSocket;
