import { useEffect, useState } from "react";
import type { IConnectedUser, IDeviceIdentifiers } from "../@types";
import { getDeviceIdentity } from "../helpers";
import { io, type Socket } from "socket.io-client";
import { VITE_SERVER_URI } from "../constants";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "../enums";
import { toast } from "react-fox-toast";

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

    const client = io(VITE_SERVER_URI, {
      autoConnect: false,
      auth: { id: device.id, name: device.name },
    });

    let hasConnected = false;
    let connectionIssueNotified = false;

    const onSocketConnect = () => {
      setIsConnected(true);
      hasConnected = true;

      if (connectionIssueNotified) {
        toast.success("Connexion rétablie.");
        connectionIssueNotified = false;
      }
    };
    const onSocketDisconnect = (reason: string) => {
      setIsConnected(false);

      if (hasConnected && reason !== "io client disconnect") {
        connectionIssueNotified = true;
        toast.error("Connexion interrompue. Tentative de reconnexion...");
      }
    };
    const onSocketConnectError = () => {
      if (connectionIssueNotified) return;
      connectionIssueNotified = true;
      toast.error(
        "Impossible de joindre le serveur.",
      );
    };
    const onUserOnline = (data: IConnectedUser) => {
      // List of users
      queryClient.setQueryData<IConnectedUser[]>(
        [QUERY_KEYS.USERS],
        (users) => {
          if (!users) return users;
          const idx = users.findIndex((user) => user.id === data.id);
          if (idx === -1) return [data, ...users];
          return users.toSpliced(idx, 1, { ...data, isConnected: true });
        },
      );

      // Single user to chat with
      queryClient.setQueryData<IConnectedUser>(
        [QUERY_KEYS.CHAT_WITH, data.id],
        (user) => {
          if (!user) return data;
          return { ...user, isConnected: true };
        },
      );
    };

    const onUserOffline = (data: IConnectedUser) => {
      // List of users
      queryClient.setQueryData<IConnectedUser[]>(
        [QUERY_KEYS.USERS],
        (users) => {
          if (!users) return users;
          const idx = users.findIndex((user) => user.id === data.id);
          if (idx === -1) return users;
          return users.toSpliced(idx, 1, { ...data, isConnected: false });
        },
      );

      // Single user to chat with
      queryClient.setQueryData<IConnectedUser>(
        [QUERY_KEYS.CHAT_WITH, data.id],
        (user) => {
          if (!user) return data;
          return { ...user, isConnected: false };
        },
      );
    };

    const onUserLeft = ({ deviceID }: { deviceID: string }) => {
      // Remove from users list
      queryClient.setQueryData<IConnectedUser[]>(
        [QUERY_KEYS.USERS],
        (users) => {
          if (!users) return users;
          return users.filter((user) => user.id !== deviceID);
        },
      );
    };

    client.on("connect", onSocketConnect);
    client.on("disconnect", onSocketDisconnect);
    client.on("connect_error", onSocketConnectError);
    client.on("useronline", onUserOnline);
    client.on("useroffline", onUserOffline);
    client.on("userleft", onUserLeft);

    setSocketClient(client);
    client.connect();

    return () => {
      client.off("connect", onSocketConnect);
      client.off("disconnect", onSocketDisconnect);
      client.off("connect_error", onSocketConnectError);
      client.off("useronline", onUserOnline);
      client.off("useroffline", onUserOffline);
      client.off("userleft", onUserLeft);
      client.disconnect();
    };
  }, [device, queryClient]);

  return { setDevice, device, isConnected, socketClient, setSocketClient };
};

export default useSocket;
