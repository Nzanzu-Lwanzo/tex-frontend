import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AppHeader } from "../components/app-header";
import { ConnectedUserSearch } from "../components/connected-user-search";
import { ConnectedUserList } from "#/components/connected-users-list";
import { PeoplePageHeading } from "../components/people-page-heading";
import { getDeviceIdentity } from "#/lib/helpers";
import useAppContext from "#/lib/contexts/socket/use";

export const Route = createFileRoute("/")({
  component: Home,
  beforeLoad() {
    if (!getDeviceIdentity()) {
      throw redirect({ to: "/id" });
    }
  },
});

function Home() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const ctx = useAppContext();
  const connectedUsers = ctx?.users;

  const filteredUsers = connectedUsers?.filter((user) =>
    `${user.name}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="min-h-dvh bg-[#f7f8f6] [background-image:linear-gradient(90deg,rgba(28,67,52,0.025)_1px,transparent_1px)] [background-size:80px_100%]">
      <AppHeader />

      <main className="mx-auto w-full max-w-[45rem] px-4 py-7 sm:px-6 sm:py-12 lg:px-0 lg:py-[4.3rem]">
        <PeoplePageHeading connectedCount={connectedUsers?.length || 0} />
        <ConnectedUserSearch query={query} onQueryChange={setQuery} />

        <section className="mt-[37px]" aria-labelledby="connected-heading">
          <div className="flex items-center justify-between border-b border-[#e2e7e2] pb-3">
            <h2
              id="connected-heading"
              className="m-0 text-xs font-semibold text-[#46534b]"
            >
              Connected now
            </h2>
            <span className="text-[11px] text-[#939c96]">
              {filteredUsers?.length || 0} people
            </span>
          </div>
          <ConnectedUserList
            users={filteredUsers || []}
            onStartChat={(user) =>
              navigate({
                to: "/chat/$chatID",
                params: { chatID: user.id },
              })
            }
          />
        </section>
      </main>
    </div>
  );
}
