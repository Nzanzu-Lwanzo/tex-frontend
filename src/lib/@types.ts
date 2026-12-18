import type { IDeviceStore } from "./db/stores/device.store";

export type IDeviceIdentifiers = Omit<IDeviceStore, "_id">;

export type AvatarTone =
  | "sage"
  | "blue"
  | "rose"
  | "gold"
  | "lavender"
  | "mint";

export interface IConnectedUser {
  id: string;
  name: string;
  isConnected: boolean;
  lastConnected: string;
  socketId: string;
}

export interface ISocketsEventUser {
  profiles: {
    id: string;
    userID: string;
    chatID: string;
  }[];
}

export type IMessageToSend = {
  id: string; // ID of the message (client-side generated)
  // device of the sendee (must always be set)
  roomID: string; // ID of the room message is sent to
  text: string;
};

export type IMessageReceived = {
  id: string;
  text: string;
  sender: {
    pubKey: JsonWebKey;
    user: IConnectedUser;
  };
  createdAt: Date;
};

export type IChatProfile = {
  id: string;
  user: IConnectedUser;
  pubKey: JsonWebKey;
  chatID: string;
  createdAt: string;
};

export type IChat = {
  id: string;
  profiles: [IChatProfile, IChatProfile];
  messages: IMessageReceived[];
  createdAt: string;
};

export type ICreateChat = {
  ids: string[];
  pubKey: JsonWebKey;
};
