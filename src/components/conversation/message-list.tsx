import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { IMessageReceived } from "#/lib/@types";
import useAppContext from "#/lib/contexts/app/use";
import { formatMessageDate } from "#/lib/dates";
import { aesDecrypt } from "#/lib/crypto/aes-gcm";
import { isEncryptedMessage } from "#/lib/crypto/helpers";
import useChatKey from "#/lib/hooks/useChatKey";

export type MessageListProps = {
  messages: IMessageReceived[];
  chatID: string;
};

export function MessageList({ messages, chatID }: MessageListProps) {
  const appCtx = useAppContext();
  const { getStoredKey } = useChatKey(chatID);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  const latestMessageId = messages?.at(-1)?.id;
  const [messageTexts, setMessageTexts] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;

    const decryptMessages = async () => {
      const encryptedMessages = messages.filter((message) =>
        isEncryptedMessage(message.text),
      );
      if (encryptedMessages.length === 0) return;

      try {
        const key = await getStoredKey();
        const decrypted = await Promise.all(
          encryptedMessages.map(
            async (message) =>
              [
                message.id,
                key
                  ? await aesDecrypt(message.text, key)
                  : "Message crypté (clé de décryptage indisponible).",
              ] as const,
          ),
        );

        if (!cancelled) {
          setMessageTexts((current) => ({
            ...current,
            ...Object.fromEntries(decrypted),
          }));
        }
      } catch {
        if (!cancelled) {
          setMessageTexts((current) => ({
            ...current,
            ...Object.fromEntries(
              encryptedMessages.map((message) => [
                message.id,
                "Unable to decrypt message",
              ]),
            ),
          }));
        }
      }
    };

    void decryptMessages();
    return () => {
      cancelled = true;
    };
  }, [getStoredKey, messages]);

  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !latestMessageId) return;

    if (isFirstRender.current) {
      container.scrollTop = container.scrollHeight;
      isFirstRender.current = false;
    } else {
      container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    }
  }, [latestMessageId]);

  return (
    <div
      ref={scrollContainerRef}
      className="conversation-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 py-5 [background-image:radial-gradient(rgba(42,82,58,0.055)_0.7px,transparent_0.7px)] [background-size:18px_18px] sm:gap-5 sm:px-6 sm:py-6"
      aria-live="polite"
    >
      {messages?.map((message) => {
        const isSent = message.sender.user.id === appCtx?.device?.id;

        return (
          <div
            className={`flex w-full ${isSent ? "justify-end" : "justify-start"}`}
            key={message.id}
          >
            <div
              className={`flex max-w-[88%] flex-col gap-1 sm:max-w-[70%] ${isSent ? "items-end" : "items-start"}`}
            >
              <div
                className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[14px] leading-[1.45] shadow-[0_1px_1px_rgba(0,0,0,0.04)] sm:px-4 sm:py-3 sm:text-sm ${isSent ? "rounded-br-sm bg-[#d9f5c8] text-[#24372a]" : "rounded-bl-sm border border-[#e5e9e5] bg-white text-[#2b352e]"}`}
              >
                {messageTexts[message.id] ??
                  (isEncryptedMessage(message.text)
                    ? "En train de décrypter ..."
                    : message.text)}
              </div>
              <time className="px-1 text-[11px] text-[#929b95]">
                {formatMessageDate(message.createdAt)}
              </time>
            </div>
          </div>
        );
      })}
    </div>
  );
}
