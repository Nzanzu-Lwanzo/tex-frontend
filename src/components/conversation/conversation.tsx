import { ConversationHeader } from "./conversation-header";
import { MessageList } from "./message-list";
import { MessageComposer } from "./message-composer";
import useChatContext from "#/lib/contexts/chat/use";

/* 

  Message data structure

  {
    id: "message-1",
    text: "Hey! Do you have a few minutes to catch up today?",
    sender: "them",
    time: "10:42 AM",
  },

*/

export function Conversation() {
  const ctx = useChatContext();
  const user = ctx?.chatWith;
  const messages = ctx?.messages;

  return (
    <section
      className="flex min-h-0 flex-1 flex-col bg-[#f4f6f2] sm:overflow-hidden sm:rounded-2xl sm:border sm:border-[#e2e7e2] sm:bg-white sm:shadow-[0_12px_40px_rgba(34,55,42,0.06)]"
      aria-label={`Chat with ${user?.name}`}
    >
      <ConversationHeader user={user} />
      <MessageList messages={messages || []} />
      <MessageComposer />
    </section>
  );
}
