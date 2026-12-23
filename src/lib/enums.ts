export enum QUERY_KEYS {
  USERS = "all-users",
  CHATS = "chats",
  CHAT = "chat",
  CHAT_MESSAGES = "chat-messages",
  PEER_PUB_KEY = "peer-pub-key",
}

export enum MUTATION_KEYS {
  REGISTER_DEVICE = "register-device",
  UNREGISTER_DEVICE = "unregister-device",
  CREATE_CHAT = "create-chat",
  JOIN_CHAT = "join-chat",
  SAVE_CHAT_KEY = "save-chat-key",
  SUBSCRIBE_TO_NOTIFICATIONS = "subscribe-to-notifications",
  UNSUBSCRIBE_TO_NOTIFICATIONS = "unsubscribe-to-notifications",
}
