import { useEffect, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { VITE_SERVER_URI } from "../constants";
import { toast } from "react-fox-toast";
import useDevice from "./useDevice";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "../enums";
import type { IConnectedUser, ISocketsEventUser } from "../@types";
import { updateUserPresence } from "../helpers";

const useSocket = () => {
  const { device, exists } = useDevice();
  const queryClient = useQueryClient();
  const [socketClient, setSocketClient] = useState<Socket | undefined>(
    undefined,
  );

  const [isConnected, setIsConnected] = useState(false);

  // Connect to the WebSocket server
  useEffect(() => {
    if (!device || !exists) return;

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
      toast.error("Impossible de joindre le serveur.");
    };

    const onUserOnline = (data: ISocketsEventUser) =>
      updateUserPresence(queryClient, data, true);

    const onUserOffline = (data: ISocketsEventUser) =>
      updateUserPresence(queryClient, data, false);

    const onUserLeft = (data: ISocketsEventUser) => {
      updateUserPresence(queryClient, data, false);
      const userIDs = new Set(data.profiles.map((profile) => profile.userID));
      queryClient.setQueryData<IConnectedUser[]>([QUERY_KEYS.USERS], (users) =>
        users?.filter((user) => !userIDs.has(user.id)),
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
  }, [device, exists, queryClient]);

  return { device, isConnected, socketClient, setSocketClient };
};

export default useSocket;
