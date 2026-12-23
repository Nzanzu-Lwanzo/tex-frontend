import useNotificationContext from "#/lib/contexts/notification/use";

const NotificationSettings = () => {
  const ctx = useNotificationContext();
  if (!ctx) {
    throw new Error("NOTIFICATION_CONTEXT_UNAVAILABLE");
  }

  const permission =
    typeof Notification === "undefined"
      ? "unsupported"
      : Notification.permission;

  const status = ctx.isSubscribed
    ? "Activées"
    : permission === "denied"
      ? "Bloquées dans le navigateur"
      : permission === "unsupported"
        ? "Non prises en charge"
        : "Désactivées";
  const canEnableNotifications =
    permission !== "denied" && permission !== "unsupported";

  return (
    <section className="mt-8" aria-labelledby="notifications-section-title">
      <h2
        className="mb-3 text-sm font-semibold text-[#46534b]"
        id="notifications-section-title"
      >
        Notifications
      </h2>

      <div className="flex flex-col gap-5 rounded-2xl border border-[#e2e7e2] bg-white p-4 shadow-[0_8px_28px_rgba(27,51,36,0.035)] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6">
        <div className="max-w-lg">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="m-0 text-sm font-semibold text-[#27332b]">
              Notifications de nouveaux messages
            </h3>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                ctx.isSubscribed
                  ? "bg-[#edf5ee] text-[#3d7550]"
                  : "bg-[#f3f4f2] text-[#6b756e]"
              }`}
              aria-live="polite"
            >
              <span
                className={`size-1.5 rounded-full ${
                  ctx.isSubscribed ? "bg-[#3d8558]" : "bg-[#9aa39c]"
                }`}
                aria-hidden="true"
              />
              {status}
            </span>
          </div>
          <p className="mt-1.5 mb-0 text-sm leading-6 text-[#748078]">
            Recevez une alerte sur cet appareil lorsque vous avez un nouveau
            message. Ce réglage est propre à ce navigateur.
          </p>
          {!canEnableNotifications && !ctx.isSubscribed ? (
            <p className="mt-2 mb-0 text-xs leading-5 text-[#9a5c35]">
              Autorisez les notifications dans les paramètres de votre
              navigateur pour pouvoir les activer ici.
            </p>
          ) : null}
        </div>

        <button
          className={`inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-auto ${
            ctx.isSubscribed
              ? "border border-[#d5ddd6] bg-white text-[#46534b] hover:bg-[#f7f8f6] focus-visible:outline-[#477956]"
              : "bg-[#28583e] text-white hover:bg-[#214b39] focus-visible:outline-[#28583e]"
          } disabled:cursor-wait disabled:opacity-60`}
          type="button"
          disabled={
            ctx.isLoading || (!ctx.isSubscribed && !canEnableNotifications)
          }
          onClick={() => {
            if (ctx.isSubscribed) {
              void ctx.unsubscribe();
            } else {
              void ctx.subscribe();
            }
          }}
        >
          {ctx.isLoading
            ? "Mise à jour..."
            : ctx.isSubscribed
              ? "Désactiver"
              : "Activer les notifications"}
        </button>
      </div>
    </section>
  );
};

export default NotificationSettings;
