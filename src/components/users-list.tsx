import { UserRow } from "./user-row";
import type { IConnectedUser } from "#/lib/@types";

type UserListProps = {
  users: IConnectedUser[];
  onStartChat: (user: IConnectedUser) => void;
};

export function UserList({ users, onStartChat }: UserListProps) {
  if (users.length === 0) {
    return (
      <p className="py-8 text-center text-[13px] text-[#828b85]">
        Nous attendons que quelqu'un se connecte pour vous le présenter.
      </p>
    );
  }

  return (
    <ul className="m-0 list-none p-0">
      {users.map((user) => (
        <UserRow key={user.id} user={user} onStartChat={onStartChat} />
      ))}
    </ul>
  );
}
