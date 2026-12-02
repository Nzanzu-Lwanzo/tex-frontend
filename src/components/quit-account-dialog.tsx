import useAppContext from "#/lib/contexts/socket/use";
import { APP_ENUM } from "#/lib/enums";
import useUnregisterDevice from "#/lib/hooks/useUnregisterDevice";
import { deleteFromDevice } from "#/lib/storage";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

type QuitAccountDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function QuitAccountDialog({ isOpen, onClose }: QuitAccountDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const appCtx = useAppContext();
  const navigate = useNavigate();
  const { mutateAsync } = useUnregisterDevice();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleConfirmQuit = async () => {
    const deleted = await mutateAsync();
    if (!deleted.ok) return;

    deleteFromDevice(APP_ENUM.DEVICE_IDENTIFIERS);
    appCtx?.setDevice(undefined);
    appCtx?.socket?.disconnect();
    navigate({ to: "/id" });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="quit-dialog-title"
      aria-describedby="quit-dialog-description"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto border-0 bg-transparent p-0 text-left text-inherit shadow-none backdrop:bg-[#15231bb3]"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="rounded-2xl border border-[#e5e9e4] bg-white p-5 shadow-[0_24px_70px_rgba(0,0,0,0.25)] sm:p-7">
        <h2
          className="m-0 text-xl font-semibold tracking-tight text-[#1e2c24]"
          id="quit-dialog-title"
        >
          Quitter Tex ?
        </h2>
        <p
          className="mt-3 mb-0 text-sm leading-6 text-[#66736a]"
          id="quit-dialog-description"
        >
          Si vous quittez Tex, tous vos messages et votre compte seront
          supprimés. La prochaine fois, vous devrez créer un nouveau compte.
          Cette action est irréversible.
        </p>
        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            className="min-h-11 rounded-lg border border-[#dfe5df] px-4 text-sm font-semibold text-[#46534b] transition hover:bg-[#f7f8f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#477956]"
            type="button"
            onClick={onClose}
          >
            Annuler
          </button>
          <button
            className="min-h-11 rounded-lg bg-[#a33c36] px-4 text-sm font-semibold text-white transition hover:bg-[#87312c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a33c36]"
            type="button"
            onClick={handleConfirmQuit}
          >
            Confirmer
          </button>
        </div>
      </div>
    </dialog>
  );
}
