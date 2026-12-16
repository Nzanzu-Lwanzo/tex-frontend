import { Link } from "@tanstack/react-router";
import { formatChatListDate } from "#/lib/dates";
import { getInitials } from "#/lib/helpers";
import { UserAvatar } from "./user-avatar";
import useChats from "#/lib/hooks/useChats";
import useDevice from "#/lib/hooks/useDevice";

export function ChatsList() {
  const { chats, chatsPending } = useChats();
  const { device } = useDevice();

  const conversations = chats
    .map((chat) => ({
      chat,
      otherProfile: chat.profiles.find(
        (profile) => profile.user.id !== device?.id,
      ),
    }))
    .filter(
      (
        conversation,
      ): conversation is typeof conversation & {
        otherProfile: NonNullable<typeof conversation.otherProfile>;
      } => Boolean(conversation.otherProfile),
    )
    .sort((a, b) => {
      const aActivity = a.chat.messages.at(-1)?.createdAt ?? a.chat.createdAt;
      const bActivity = b.chat.messages.at(-1)?.createdAt ?? b.chat.createdAt;
      return new Date(bActivity).getTime() - new Date(aActivity).getTime();
    });

  if (conversations.length === 0) {
    return (
      <p className="py-8 text-center text-[13px] text-[#828b85]">
        Aucune conversation pour le moment.
      </p>
    );
  }

  return (
    <section className="mt-10" aria-labelledby="chats-heading">
      <div className="flex items-center justify-between border-b border-[#e2e7e2] pb-3">
        <h2
          id="chats-heading"
          className="m-0 text-xs font-semibold text-[#46534b]"
        >
          Conversations ({chats.length})
        </h2>
      </div>
      {chatsPending ? (
        <p className="py-8 text-center text-[13px] text-[#828b85]">
          Chargement des conversations...
        </p>
      ) : (
        <ul className="m-0 list-none p-0">
          {conversations.map(({ chat, otherProfile }) => {
            const latestMessage = (chat.messages || [])?.at(-1);
            const activityDate = latestMessage?.createdAt ?? chat.createdAt;

            return (
              <li key={chat.id} className="border-b border-[#e8ebe8]">
                <Link
                  className="flex min-h-[74px] items-center gap-3 py-3 transition hover:bg-[#f1f5f1] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#28583e] sm:min-h-[82px] sm:gap-[14px] sm:px-2"
                  to="/chat/$chatID"
                  params={{ chatID: otherProfile.user.id }}
                >
                  <UserAvatar
                    initials={getInitials(otherProfile.user.name)}
                    tone="mint"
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
          })}
        </ul>
      )}
    </section>
  );
}
