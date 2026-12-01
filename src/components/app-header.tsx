import { ChatBubbleEmpty } from "iconoir-react";
import useAppContext from "#/lib/contexts/socket/use";

export function AppHeader() {
  const appCtx = useAppContext();
  const isConnected = appCtx?.isConnected ?? false;
  const name = appCtx?.device?.name?.trim() || "Vous";

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <header className="flex h-14 items-center justify-between border-b border-[#e6e9e5] bg-white/95 px-4 sm:h-[4.75rem] sm:px-6 lg:px-[max(1.75rem,calc((100vw-70rem)/2))]">
      <a
        className="inline-flex items-center gap-2.5 text-[21px] font-bold text-[#1d392d] no-underline"
        href="/"
        aria-label="Accueil Tex"
      >
        <span className="grid size-[31px] place-items-center rounded-[9px] bg-[#214b39] text-white">
          <ChatBubbleEmpty className="size-[18px]" aria-hidden="true" />
        </span>
        <span>tex</span>
      </a>
      <div className="flex min-w-0 items-center gap-2 rounded-xl border border-[#e6e9e5] bg-white p-1.5 pr-2.5 sm:gap-2.5 sm:p-2 sm:pr-3">
        <span
          className={`grid size-8 shrink-0 place-items-center rounded-lg text-xs font-semibold text-white sm:size-9 ${isConnected ? "bg-[#3d8558]" : "bg-[#c64c4c]"}`}
          aria-hidden="true"
        >
          {initials}
        </span>
        <div className="min-w-0">
          <p className="max-w-28 truncate text-xs font-semibold leading-4 text-[#27332b] sm:max-w-44 sm:text-sm">
            {name}
          </p>
          <p className="flex items-center gap-1.5 text-[11px] leading-4 text-[#66736a] sm:text-xs">
            {isConnected ? "en ligne" : "hors ligne"}
          </p>
        </div>
      </div>
    </header>
  );
}
