import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { AppHeader } from "#/components/app-header";
import { QuitAccountDialog } from "#/components/quit-account-dialog";
import useAppContext from "#/lib/contexts/app/use";
import { getDeviceIdentity, getInitials } from "#/lib/helpers";
import NotificationSettings from "#/components/notification-settings";
import NotificationContextProvider from "#/lib/contexts/notification/provider";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
  beforeLoad: async () => {
    const device = await getDeviceIdentity();
    if (!device?.id) {
      throw redirect({ to: "/id" });
    }
  },
});

function SettingsPage() {
  const [isQuitDialogOpen, setIsQuitDialogOpen] = useState(false);
  const appCtx = useAppContext();
  const deviceName = appCtx?.device?.name?.trim() || "Votre appareil";
  const isConnected = appCtx?.isConnected ?? false;

  return (
    <NotificationContextProvider>
      <div className="min-h-dvh bg-[#f7f8f6] [background-image:linear-gradient(90deg,rgba(28,67,52,0.025)_1px,transparent_1px)] [background-size:80px_100%]">
        <AppHeader />

        <main className="mx-auto w-full max-w-[52rem] px-4 py-8 sm:px-6 sm:py-12">
          <Link
            className="inline-flex items-center gap-2 text-sm font-medium text-[#66736a] no-underline transition hover:text-[#24523b]"
            to="/"
          >
            <span aria-hidden="true">←</span>
            Retour aux conversations
          </Link>

          <div className="mt-8 border-b border-[#e2e7e2] pb-7">
            <h1 className="m-0 text-3xl font-semibold tracking-[-0.04em] text-[#1e2c24] sm:text-4xl">
              Paramètres
            </h1>
            <p className="mt-3 mb-0 max-w-xl text-sm leading-6 text-[#748078]">
              Gérez votre identité sur cet appareil et les actions liées à votre
              compte Tex.
            </p>
          </div>

          <NotificationSettings />

          <section className="mt-8" aria-labelledby="account-section-title">
            <div className="mb-3 flex items-center justify-between">
              <h2
                className="m-0 text-sm font-semibold text-[#46534b]"
                id="account-section-title"
              >
                Compte
              </h2>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#e2e7e2] bg-white shadow-[0_8px_28px_rgba(27,51,36,0.035)]">
              <div className="flex items-start gap-3 p-4 sm:items-center sm:gap-4 sm:p-6">
                <span
                  className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#eaf2eb] text-lg font-semibold text-[#24523b] sm:size-12"
                  aria-hidden="true"
                >
                  {getInitials(deviceName)}
                </span>
                <div className="min-w-0 flex-1 pt-0.5 sm:pt-0">
                  <p className="m-0 truncate text-sm font-semibold text-[#27332b]">
                    {deviceName}
                  </p>
                  <p className="mt-1 mb-0 text-xs leading-5 text-[#748078]">
                    Nom affiché aux autres utilisateurs
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f2f6f2] px-2.5 py-1.5 text-[11px] font-medium text-[#477756] sm:gap-2 sm:px-3 sm:text-xs">
                  <span
                    className={`size-1.5 rounded-full ${isConnected ? "bg-[#3d8558]" : "bg-[#a0a9a2]"}`}
                    aria-hidden="true"
                  />
                  {isConnected ? "En ligne" : "Hors ligne"}
                </span>
              </div>

              <div className="border-t border-[#edf0ed] px-4 py-4 sm:px-6">
                <p className="m-0 text-xs leading-5 text-[#748078]">
                  Votre identité est conservée dans le stockage de ce
                  navigateur. Elle est propre à cet appareil.
                </p>
              </div>
            </div>
          </section>

          <section className="mt-9" aria-labelledby="actions-section-title">
            <h2
              className="mb-3 text-sm font-semibold text-[#46534b]"
              id="actions-section-title"
            >
              Actions du compte
            </h2>

            <div className="flex flex-col gap-4 rounded-2xl border border-[#f0d7d3] bg-white p-4 shadow-[0_8px_28px_rgba(27,51,36,0.035)] sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-6">
              <div className="max-w-lg">
                <h3 className="m-0 text-sm font-semibold text-[#713b36]">
                  Quitter Tex
                </h3>
                <p className="mt-1.5 mb-0 text-sm leading-6 text-[#7b6967]">
                  Supprimez votre compte et vos messages. Vous devrez créer un
                  nouveau compte pour revenir plus tard.
                </p>
              </div>
              <button
                className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[#e9c8c3] bg-[#fff9f8] px-4 text-sm font-semibold text-[#a33c36] transition hover:border-[#dca9a2] hover:bg-[#fff1ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a33c36] sm:w-auto"
                type="button"
                onClick={() => setIsQuitDialogOpen(true)}
              >
                Quitter mon compte
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </section>
        </main>

        <QuitAccountDialog
          isOpen={isQuitDialogOpen}
          onClose={() => setIsQuitDialogOpen(false)}
        />
      </div>
    </NotificationContextProvider>
  );
}
