import type { IConnectedUser, IDeviceIdentifiers } from "#/lib/@types";
import type { Socket } from "socket.io-client";

export interface AppContextType {
  socket: Socket | undefined;
  device: IDeviceIdentifiers | undefined;
  isConnected: boolean;
  users: IConnectedUser[];
  isNotificationSubscribing: boolean;
  unsubscribe: () => void;
}
