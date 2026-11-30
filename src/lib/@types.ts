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
  isConnected: string;
  lastConnected: string;
  socketId: string;
};
