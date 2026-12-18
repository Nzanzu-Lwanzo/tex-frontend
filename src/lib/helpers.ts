import type { QueryClient } from "@tanstack/react-query";
import type {
  IChat,
  IConnectedUser,
  IDeviceIdentifiers,
  ISocketsEventUser,
} from "./@types";
import db from "./db";
import { QUERY_KEYS } from "./enums";

/**
 * Applies a socket presence event to every relevant in-memory query cache.
 *
 * Steps:
 * 1. Read user IDs from the event's profiles and update the users query.
 * 2. Group those profiles by chat, then update both the active-chat cache and
 *    the chats-list cache so the conversation UI stays in sync.
 *
 * This intentionally does not read from or write to IndexedDB.
 */
export const updateUserPresence = (
  queryClient: QueryClient,
  event: ISocketsEventUser,
  isConnected: boolean,
) => {
  // The event only includes profile records, so use their user IDs as peer IDs.
  const userIDs = new Set(event.profiles.map((profile) => profile.userID));
  queryClient.setQueryData<IConnectedUser[]>([QUERY_KEYS.USERS], (users) => {
    if (!users) return users;
    let changed = false;
    const updatedUsers = users.map((user) => {
      if (!userIDs.has(user.id) || user.isConnected === isConnected) {
        return user;
      }
      changed = true;
      return { ...user, isConnected };
    });
    return changed ? updatedUsers : users;
  });

  // Group profile IDs once so each affected chat cache is updated only once.
  const profilesByChat = new Map<string, Map<string, string>>();
  for (const profile of event.profiles) {
    const profiles = profilesByChat.get(profile.chatID) ?? new Map();
    profiles.set(profile.id, profile.userID);
    profilesByChat.set(profile.chatID, profiles);
  }

  const updateChat = (chat: IChat) => {
    const eventProfiles = profilesByChat.get(chat.id);
    if (!eventProfiles) return chat;

    let changed = false;
    const profiles = chat.profiles.map((profile) => {
      if (
        eventProfiles.get(profile.id) !== profile.user.id ||
        profile.user.isConnected === isConnected
      ) {
        return profile;
      }
      changed = true;
      return {
        ...profile,
        user: { ...profile.user, isConnected },
      };
    }) as IChat["profiles"];

    return changed ? { ...chat, profiles } : chat;
  };

  for (const chatID of profilesByChat.keys()) {
    queryClient.setQueryData<IChat>([QUERY_KEYS.CHAT_WITH, chatID], (chat) =>
      chat ? updateChat(chat) : chat,
    );
  }

  // ChatRow reads [CHATS], not the per-conversation [CHAT_WITH] cache.
  queryClient.setQueryData<IChat[]>([QUERY_KEYS.CHATS], (chats) => {
    if (!chats) return chats;
    let changed = false;
    const updatedChats = chats.map((chat) => {
      const updatedChat = updateChat(chat);
      if (updatedChat !== chat) changed = true;
      return updatedChat;
    });
    return changed ? updatedChats : chats;
  });
};

export const getDeviceIdentity = async (): Promise<
  IDeviceIdentifiers | undefined
> => {
  const device = await db.device.get("me");
  if (
    typeof device === "undefined" ||
    typeof device?.id !== "string" ||
    !device.id.trim() ||
    typeof device.name !== "string" ||
    !device.name.trim()
  ) {
    return undefined;
  }
  return device;
};

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}
