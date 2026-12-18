import { SendDiagonal } from "iconoir-react";
import { useState } from "react";
import type { IMessageReceived, IMessageToSend } from "#/lib/@types";
import useAppContext from "#/lib/contexts/app/use";
import useChatContext from "#/lib/contexts/chat/use";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "#/lib/enums";
import { v4 } from "uuid";
import useChatProfiles from "#/lib/hooks/useChatProfiles";
import useDevice from "#/lib/hooks/useDevice";
import useChatKey from "#/lib/hooks/useChatKey";
import { useParams } from "@tanstack/react-router";
import { aesEncrypt } from "#/lib/crypto/aes-gcm";
import { fromStringToArrayBuffer } from "#/lib/crypto/helpers";

export function MessageComposer() {
  const { chatID } = useParams({ from: "/chat/$chatID" });
  const appCtx = useAppContext();
  const chatCtx = useChatContext();
  const { genAndSave } = useChatKey(chatID);

  const { exists, device: user } = useDevice();
  const socket = appCtx?.socket;
  const isSocketConnected = socket?.connected ?? false;
  const queryClient = useQueryClient();
  const [text, setText] = useState("");

  const { getProfiles } = useChatProfiles();

  const sendMessage = async () => {
    if (!exists || !socket || !socket?.connected || !user) return;
    if (!text) return;
    if (text.trim().length === 0) return;
    if (!chatCtx?.currentChat) return;
    const chat = chatCtx.currentChat;
    const { peer } = getProfiles(chat.profiles);
    if (!peer) return;

    /**
     * WHY IS THE MESSAGE ID GENERATED CLIENT SIDE ?
     *
     * Suppose we send a message. Later on, when receiving a response from the server,
     * we'll need to target it so we can remove it or replace it.
     *
     * Since we're doing an optimistic update, there's no way to target specific messages
     * but to give them ids that are guaranteed to remain the same.
     */
    const msgID = v4();

    // Optimistic update
    queryClient.setQueryData<IMessageReceived[]>(
      [QUERY_KEYS.CHAT_MESSAGES, chatCtx?.chatID],
      (messages) => {
        const optMsg: IMessageReceived = {
          id: msgID, // Send this same id to the server
          text,
          sender: {
            user: {
              id: user.id,
              name: user.name,
              isConnected: true,
              lastConnected: new Date().toString(),
              // biome-ignore lint/style/noNonNullAssertion: <>
              socketId: socket.id!,
            },
            pubKey: {},
          },
          createdAt: new Date(),
        };

        if (!messages) return [optMsg];

        return [...messages, optMsg];
      },
    );

    // ENCRYPT MESSAGE TEXT ===================
    let chatKey = chat.key;
    if (!chatKey) {
      chatKey = await genAndSave();
    }

    const toSend: IMessageToSend = {
      id: msgID,
      text: await aesEncrypt(text, fromStringToArrayBuffer(chatKey)),
      chatID: chat.id,
      socketID: peer?.user.socketId,
    };

    socket.emit("message", toSend);
    setText("");
  };

  return (
    <div className="flex shrink-0 items-center gap-2 border-t border-[#e2e7e2] bg-white px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:gap-3 sm:px-5 sm:py-4">
      <input
        className="h-11 min-w-0 flex-1 rounded-full border border-[#e1e6e1] bg-[#f7f8f6] px-4 text-[15px] text-[#27332b] outline-none placeholder:text-[#9aa39d] focus:border-[#6a9278] focus:ring-2 focus:ring-[#437756]/10 sm:h-12 sm:rounded-lg sm:bg-white sm:text-sm"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={`Message ${user?.name}`}
        aria-label={`Message ${user?.name}`}
      />

      <button
        className="grid size-11 shrink-0 place-items-center rounded-full bg-[#28583e] text-white transition hover:bg-[#214b39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28583e] disabled:cursor-default disabled:bg-[#c6d1c9] sm:size-12 sm:rounded-lg"
        type="button"
        disabled={!text.trim() || !isSocketConnected}
        aria-label="Send message"
        onClick={sendMessage}
      >
        <SendDiagonal className="size-[18px]" aria-hidden="true" />
      </button>
    </div>
  );
}
