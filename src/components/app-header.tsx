import { ChatBubbleEmpty, Settings } from "iconoir-react";
import useAppContext from "#/lib/contexts/socket/use";
import { Link } from "@tanstack/react-router";
import { getInitials } from "#/lib/helpers";

export function AppHeader() {
  const appCtx = useAppContext();
  const isConnected = appCtx?.isConnected ?? false;
  const name = appCtx?.device?.name?.trim() || "Vous";
  const initials = getInitials(name);

  return (
    <header className="flex h-14 items-center justify-between border-b border-[#e6e9e5] bg-white/95 px-4 sm:h-[4.75rem] sm:px-6 lg:px-[max(1.75rem,calc((100vw-70rem)/2))]">
      <a
        className="inline-flex shrink-0 items-center gap-2.5 text-[21px] font-bold text-[#1d392d] no-underline"
        href="/"
        aria-label="Accueil Tex"
      >
        <span className="grid size-[31px] place-items-center rounded-[9px] bg-[#214b39] text-white">
          <ChatBubbleEmpty className="size-[18px]" aria-hidden="true" />
        </span>
        <span>tex</span>
      </a>
      {appCtx?.device && (
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <Link
            className="inline-flex size-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#e6e9e5] bg-white text-sm font-medium text-[#46534b] no-underline transition hover:border-[#cbd8cc] hover:bg-[#f7f8f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#477956] sm:w-auto sm:px-3"
            to="/settings"
            aria-label="Paramètres"
            title="Paramètres"
          >
            <Settings className="size-[18px]" aria-hidden="true" />
            <span className="hidden sm:inline">Paramètres</span>
          </Link>
          <div className="flex min-w-0 items-center gap-2 rounded-xl border border-[#e6e9e5] bg-white p-1.5 pr-2 sm:gap-2.5 sm:p-2 sm:pr-3">
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-lg text-xs font-semibold text-white sm:size-9 ${isConnected ? "bg-[#3d8558]" : "bg-[#c64c4c]"}`}
              aria-hidden="true"
            >
              {initials}
            </span>
            <div className="min-w-0">
              <p className="max-w-20 truncate text-xs font-semibold leading-4 text-[#27332b] sm:max-w-44 sm:text-sm">
                {name}
              </p>
              <p className="flex items-center gap-1.5 text-[11px] leading-4 text-[#66736a] sm:text-xs">
                {isConnected ? "en ligne" : "hors ligne"}
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
