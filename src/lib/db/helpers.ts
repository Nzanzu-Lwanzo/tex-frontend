import db from ".";
import type { IChat } from "../@types";

export const saveChatToStore = async (
  chat: IChat,
  keys: { privKey: string; pubKey: string },
) => {
  const { privKey, pubKey } = keys;
  return await db.chats.put({
    id: chat.id,
    pubKey,
    privKey,
    messages: chat.messages,
    profiles: chat.profiles,
    createdAt: chat.createdAt,
  });
};
