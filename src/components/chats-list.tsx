import useChats from "#/lib/hooks/useChats";
import useDevice from "#/lib/hooks/useDevice";
import ChatRow from "./chat-row";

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
          {conversations.map(({ chat, otherProfile }) => (
            <ChatRow key={chat.id} chat={chat} otherProfile={otherProfile} />
          ))}
        </ul>
      )}
    </section>
  );
}
