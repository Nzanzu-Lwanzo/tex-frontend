import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppHeader } from "../components/app-header";
import { Conversation } from "../components/conversation/conversation";
import { getDeviceIdentity } from "#/lib/helpers";
import ChatContextProvider from "#/lib/contexts/chat/provider";

export const Route = createFileRoute("/chat/$chatID")({
  component: ChatPage,
  validateSearch: (
    records: Record<string, unknown>,
  ): { peerID?: string | undefined } => {
    return {
      peerID:
        "peerID" in records && typeof records.peerID === "string"
          ? (records.peerID as string)
          : undefined,
    };
  },
  beforeLoad: async () => {
    const device = await getDeviceIdentity();
    if (!device?.id) {
      throw redirect({ to: "/" });
    }
  },
});

function ChatPage() {
  const { chatID } = Route.useParams();

  return (
    <ChatContextProvider chatID={chatID}>
      <div className="min-h-dvh bg-[#f7f8f6] [background-image:linear-gradient(90deg,rgba(28,67,52,0.025)_1px,transparent_1px)] [background-size:80px_100%]">
        <div className="hidden sm:block">
          <AppHeader />
        </div>
        <main className="mx-auto flex h-[100dvh] w-full max-w-4xl flex-col sm:h-[calc(100dvh-4.75rem)] sm:px-6 sm:py-5">
          <Conversation />
        </main>
      </div>
    </ChatContextProvider>
  );
}
