export interface IDeviceIdentifiers {
  id: string;
  name: string;
}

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
  // device of the sendee (must always be set)
  sendee: {
    id: string;
    name: string;
    socketId: string;
  };
  text: string;
  id: string;
};

export type IMessageReceived = {
  id: string;
  text: string;
  senderID: string;
  sendeeID: string;
  createdAt: string;
};
