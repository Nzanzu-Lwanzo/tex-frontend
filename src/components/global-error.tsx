interface GlobalErrorProps {
  error: unknown;
  reset: () => void;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Une erreur inattendue est survenue.";
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const message = getErrorMessage(error);

  return (
    <main className="grid min-h-dvh place-items-center bg-[#f7f8f6] px-4 py-12">
      <section
        className="w-full max-w-lg rounded-2xl border border-[#e2e7e2] bg-white px-6 py-8 text-center shadow-[0_12px_40px_rgba(34,55,42,0.08)] sm:px-10 sm:py-10"
        role="alert"
      >
        <div
          className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#edf3ee] text-[#28583e]"
          aria-hidden="true"
        >
          !
        </div>

        <h1 className="mt-5 text-xl font-semibold text-[#26342a]">
          Une erreur est survenue
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#657269]">
          Impossible d&apos;afficher cette page pour le moment.
        </p>

        {import.meta.env.DEV ? (
          <details className="mt-5 rounded-lg border border-[#e2e7e2] bg-[#f7f8f6] px-4 py-3 text-left">
            <summary className="cursor-pointer text-sm font-medium text-[#26342a]">
              Détails techniques
            </summary>
            <pre className="mt-3 max-h-52 overflow-auto whitespace-pre-wrap break-words text-xs leading-5 text-[#657269]">
              {message}
            </pre>
          </details>
        ) : null}

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            className="cursor-pointer rounded-lg bg-[#28583e] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#214b39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28583e]"
            onClick={reset}
          >
            Réessayer
          </button>
          <button
            type="button"
            className="cursor-pointer rounded-lg border border-[#d5ddd6] bg-white px-5 py-2.5 text-sm font-medium text-[#26342a] transition hover:bg-[#f7f8f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28583e]"
            onClick={() => window.location.reload()}
          >
            Recharger la page
          </button>
        </div>
      </section>
    </main>
  );
}
