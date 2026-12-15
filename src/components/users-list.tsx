import { UserRow } from "./user-row";
import { useNavigate } from "@tanstack/react-router";
import useAppContext from "#/lib/contexts/app/use";
import { APP_ENUM } from "#/lib/enums";

type UserListProps = {
  query: string;
};

export function UserList({ query }: UserListProps) {
  const navigate = useNavigate();
  const ctx = useAppContext();
  const users = ctx?.users ?? [];

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  if (users.length === 0) {
    return (
      <p className="py-8 text-center text-[13px] text-[#828b85]">
        {query.trim()
          ? "Aucun utilisateur ne correspond à votre recherche."
          : "Aucun utilisateur n'est en ligne pour le moment."}
      </p>
    );
  }

  return (
    <section className="mt-[37px]" aria-labelledby="users-heading">
      <div className="flex items-center justify-between border-b border-[#e2e7e2] pb-3">
        <h2
          id="users-heading"
          className="m-0 text-xs font-semibold text-[#46534b]"
        >
          Tous les utilisateurs ({filteredUsers.length})
        </h2>
      </div>
      <ul className="m-0 list-none p-0">
        {users.map((user) => (
          <UserRow
            key={user.id}
            user={user}
            onStartChat={() =>
              navigate({
                to: "/chat/$chatID",
                // Since this component represents the users we have no chat with
                params: { chatID: APP_ENUM.NO_CHAT_DEFAULT_SEGMENT },
                search: {
                  peerID: user.id,
                },
              })
            }
          />
        ))}
      </ul>
    </section>
  );
}
