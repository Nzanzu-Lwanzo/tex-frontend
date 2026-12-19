import type { IChatProfile } from "#/lib/@types";
import useGetProfile from "#/lib/hooks/useGetProfile";
import { toast } from "react-fox-toast";

const NoPeerPubKeyPlaceholder = ({ peer }: { peer: IChatProfile }) => {
  const { id, user } = peer;

  const { isLoading, getData } = useGetProfile(id ?? "", () =>
    toast.info("Clé indisponible, réessayez plus tard!"),
  );

  return (
    <section
      className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl border border-[#e2e7e2] bg-white px-6 text-center shadow-[0_12px_40px_rgba(34,55,42,0.06)]"
      aria-label={`Public key for ${user.name}`}
    >
      <div className="w-full max-w-md p-6 sm:p-8">
        <h2 className="m-0 text-lg font-semibold text-[#26342a]">
          Clé manquante
        </h2>
        <p className="m-0 mt-2 text-sm leading-6 text-[#657269]">
          Vous n&apos;avez pas la clé de cryptage de{" "}
          <strong className="font-bold">{user.name}</strong> pour démarrer la
          conversation chiffrée.
        </p>

        <button
          className="mt-6 cursor-pointer inline-flex min-h-8 items-center justify-center rounded-lg bg-[#28583e] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#214b39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28583e] disabled:cursor-wait disabled:bg-[#9bac9f]"
          type="button"
          disabled={isLoading}
          onClick={() => {
            void getData();
          }}
        >
          {isLoading ? "Récupération..." : "Récupérer la clé"}
        </button>
      </div>
    </section>
  );
};

export default NoPeerPubKeyPlaceholder;
