import type { IDeviceStore } from "./db/stores/device.store";

export type IDeviceIdentifiers = Omit<IDeviceStore, "_id">;

export type AvatarTone =
  | "sage"
  | "blue"
  | "rose"
  | "gold"
  | "lavender"
  | "mint";

export type IConnectedUser = {
  id: string;
  name: string;
  isConnected: boolean;
  lastConnected: string;
  socketId: string;
};

export type IMessageToSend = {
  id: string; // ID of the message (client-side generated)
  // device of the sendee (must always be set)
  roomID: string; // ID of the room message is sent to
  text: string;
};

export type IMessageReceived = {
  id: string;
  roomID: string;
  text: string;
  sender: IConnectedUser;
  createdAt: Date;
};

export type IRoom = {
  id: string;
  name: string | null;
  createdAt: Date;
  users: {
    id: string;
    createdAt: string;
    user: IConnectedUser;
    roomID: string;
    public_key: string;
  }[];
};
