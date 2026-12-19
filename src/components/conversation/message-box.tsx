import type { IMessageReceived } from "#/lib/@types";
import { isEncryptedMessage } from "#/lib/crypto/helpers";
import { formatMessageDate } from "#/lib/dates";
import useDevice from "#/lib/hooks/useDevice";

interface Props {
  message: IMessageReceived;
  messageTexts: Record<string, string>;
}

const MessageBox = ({ message, messageTexts }: Props) => {
  const { device } = useDevice();
  const isSent = message.sender.user.id === device?.id;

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
};

export default MessageBox;
