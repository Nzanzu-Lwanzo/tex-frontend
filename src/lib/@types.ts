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
  // id of the message (generated client side for optimistic update purpose)
  id: string;
  text: string;
  chatID: string;
  // socketID of the sendee
  socketID: string;
  // profileID of the sender
  profileID: string;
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
  key?: string;
  keyAuthorID?: string;
};

export type ICreateChat = {
  ids: string[];
  pubKey: JsonWebKey;
};
