import Dexie, { type EntityTable } from "dexie";
import type { IDeviceStore } from "./stores/device.store";
import type { IChatStore } from "./stores/chat.store";

const dbVersion = 1;
const db = new Dexie("texdb") as Dexie & {
  device: EntityTable<IDeviceStore, "_id">;
  chats: EntityTable<IChatStore, "id">;
};

db.version(dbVersion).stores({
  device: "++_id",
  chats: "&id",
});

export default db;
