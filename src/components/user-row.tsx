import { ChatBubbleEmpty } from "iconoir-react";
import type { IConnectedUser } from "#/lib/@types";
import { UserAvatar } from "./user-avatar";
import { getInitials } from "#/lib/helpers";
import useCreateChat from "#/lib/hooks/useCreateChat";
import { getKeysPair } from "#/lib/crypto";
import { saveChatToStore } from "#/lib/db/helpers";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

type UserRowProps = {
  user: IConnectedUser;
};

export function UserRow({ user }: UserRowProps) {
  const { mutateAsync } = useCreateChat();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  const createChat = async () => {
    setCreating(true);
    try {
      const keys = await getKeysPair<JsonWebKey>("string");
      const { private: privKey, public: pubKey } = keys;
      const chat = await mutateAsync({ ids: [user.id], pubKey });
      await saveChatToStore(chat, { privKey, pubKey });
      navigate({ to: "/chat/$chatID", params: { chatID: chat.id } });
    } finally {
      setCreating(false);
    }
  };

  return (
    <li className="flex min-h-[74px] items-center gap-3 border-b border-[#e8ebe8] sm:min-h-[82px] sm:gap-[14px]">
      <UserAvatar
        initials={getInitials(user.name)}
        tone={user.isConnected ? "mint" : "rose"}
        className="size-11 rounded-full sm:size-[43px] sm:rounded-[13px]"
      />
      <div className="min-w-0 flex-1">
        <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold text-[#2b352e]">
          {user.name}
        </div>
        <div className="mt-[5px] text-[11px] text-[#89928c]">
          {user.isConnected ? "en ligne" : "hors ligne"}
        </div>
      </div>
      <button
        className="inline-flex cursor-pointer h-[34px] min-w-[76px] items-center justify-center gap-[7px] rounded-md border border-[#dce4dd] bg-white px-[9px] text-[11px] font-semibold text-[#365c45] transition hover:border-[#28583e] hover:bg-[#28583e] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28583e] disabled:cursor-not-allowed disabled:opacity-70 sm:min-w-[88px] sm:px-[11px]"
        type="button"
        onClick={createChat}
        disabled={creating}
        aria-busy={creating}
      >
        {creating ? (
          <span
            className="size-[13px] animate-spin rounded-full border-2 border-[#dce7df] border-t-[#28583e]"
            aria-hidden="true"
          />
        ) : (
          <ChatBubbleEmpty className="size-[15px]" aria-hidden="true" />
        )}
        Initier
      </button>
    </li>
  );
}
