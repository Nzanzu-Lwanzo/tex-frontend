import type { IConnectedUser, IDeviceIdentifiers } from "#/lib/@types";
import type { Dispatch, SetStateAction } from "react";
import type { Socket } from "socket.io-client";

export interface AppContextType {
  socket: Socket | undefined;
  device: IDeviceIdentifiers | undefined;
  isConnected: boolean;
  setDevice: Dispatch<SetStateAction<AppContextType["device"]>>;
  users: IConnectedUser[];
}
