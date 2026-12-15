import { ConversationHeader } from "./conversation-header";
import { MessageList } from "./message-list";
import { MessageComposer } from "./message-composer";
import useChatContext from "#/lib/contexts/chat/use";
import useChatProfiles from "#/lib/hooks/useChatProfiles";
import { Link } from "@tanstack/react-router";

export function Conversation() {
  const ctx = useChatContext();
  const currentChat = ctx?.currentChat;
  const { getProfiles } = useChatProfiles();

  if (!currentChat) {
    return (
      <section
        className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl border border-[#e2e7e2] bg-white px-6 text-center shadow-[0_12px_40px_rgba(34,55,42,0.06)]"
        aria-live="polite"
      >
        <div
          className="mb-5 size-9 animate-spin rounded-full border-2 border-[#dce7df] border-t-[#28583e]"
          aria-hidden="true"
        />
        <h1 className="m-0 text-base font-semibold text-[#26342a]">
          Rejoindre la conversation
        </h1>
        <p className="m-0 mt-2 max-w-sm text-sm text-[#7d8981]">
          La conversation est en préparation. Vous serez bientôt connecté.
        </p>
        <Link
          className="mt-5 rounded-lg border border-[#dfe6e0] px-4 py-2 text-sm font-medium text-[#365c45] transition hover:bg-[#f1f5f1]"
          to="/"
        >
          Retour aux personnes
        </Link>
      </section>
    );
  }

  const { peer } = getProfiles(currentChat.profiles);
  if (!peer) {
    return (
      <section
        className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl border border-[#e2e7e2] bg-white px-6 text-center shadow-[0_12px_40px_rgba(34,55,42,0.06)]"
        aria-live="polite"
      >
        <div
          className="mb-5 size-9 animate-spin rounded-full border-2 border-[#dce7df] border-t-[#28583e]"
          aria-hidden="true"
        />
        <p className="m-0 text-sm font-medium text-[#657269]">
          Chargement du profil...
        </p>
      </section>
    );
  }

  const { user } = peer;
  const messages = ctx?.messages;

  return (
    <section
      className="flex min-h-0 flex-1 flex-col bg-[#f4f6f2] sm:overflow-hidden sm:rounded-2xl sm:border sm:border-[#e2e7e2] sm:bg-white sm:shadow-[0_12px_40px_rgba(34,55,42,0.06)]"
      aria-label={`Chat with ${user.name}`}
    >
      <ConversationHeader user={user} />
      <MessageList messages={messages || []} />
      <MessageComposer />
    </section>
  );
}
