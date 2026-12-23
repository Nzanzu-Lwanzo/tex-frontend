import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { AppHeader } from "../components/app-header";
import { UserSearch } from "../components/user-search";
import { UserList } from "#/components/users-list";
import { PeoplePageHeading } from "../components/people-page-heading";
import { getDeviceIdentity } from "#/lib/helpers";
import { ChatsList } from "#/components/chats-list";
import NotificationContextProvider from "#/lib/contexts/notification/provider";

export const Route = createFileRoute("/")({
  component: Home,
  beforeLoad: async () => {
    const device = await getDeviceIdentity();
    if (!device?.id) {
      throw redirect({ to: "/id" });
    }
  },
});

function Home() {
  const [query, setQuery] = useState("");
  return (
    <NotificationContextProvider>
      <div className="min-h-dvh bg-[#f7f8f6] [background-image:linear-gradient(90deg,rgba(28,67,52,0.025)_1px,transparent_1px)] [background-size:80px_100%]">
        <AppHeader />

        <main className="mx-auto w-full max-w-[45rem] px-4 py-7 sm:px-6 sm:py-12 lg:px-0 lg:py-[4.3rem]">
          <PeoplePageHeading />
          <UserSearch query={query} onQueryChange={setQuery} />

          <ChatsList />
          <UserList query={query} />
        </main>
      </div>
    </NotificationContextProvider>
  );
}
