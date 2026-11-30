import type { IDeviceIdentifiers } from "#/lib/@types";
import type { Dispatch, SetStateAction } from "react";
import type { Socket } from "socket.io-client";

export interface SocketContextType {
  socket: Socket | undefined;
  device: IDeviceIdentifiers | undefined;
  setDevice: Dispatch<SetStateAction<SocketContextType["device"]>>;
}
