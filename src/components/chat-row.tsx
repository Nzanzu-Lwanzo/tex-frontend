import type { IChat, IChatProfile } from "#/lib/@types";
import { Link } from "@tanstack/react-router";
import { UserAvatar } from "./user-avatar";
import { getInitials } from "#/lib/helpers";
import { formatChatListDate } from "#/lib/dates";

const ChatRow = ({
  chat,
  otherProfile,
}: {
  chat: IChat;
  otherProfile: IChatProfile;
}) => {
  const latestMessage = (chat.messages || [])?.at(-1);
  const activityDate = latestMessage?.createdAt ?? chat.createdAt;

  return (
    <li key={chat.id} className="border-b border-[#e8ebe8]">
      <Link
        className="flex min-h-[74px] items-center gap-3 py-3 transition hover:bg-[#f1f5f1] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#28583e] sm:min-h-[82px] sm:gap-[14px] sm:px-2"
        to="/chat/$chatID"
        params={{ chatID: chat.id }}
      >
        <UserAvatar
          initials={getInitials(otherProfile.user.name)}
          tone={otherProfile.user.isConnected ? "mint" : "rose"}
          className="size-11 rounded-full sm:size-[43px] sm:rounded-[13px]"
        />
        <div className="min-w-0 flex-1">
          <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold text-[#2b352e]">
            {otherProfile.user.name}
          </div>
          <div className="mt-[5px] overflow-hidden text-ellipsis whitespace-nowrap text-[11px] text-[#89928c]">
            {latestMessage?.text ?? "Aucun message"}
          </div>
        </div>
        <time className="shrink-0 text-[11px] text-[#89928c]">
          {formatChatListDate(activityDate)}
        </time>
      </Link>
    </li>
  );
};

export default ChatRow;
