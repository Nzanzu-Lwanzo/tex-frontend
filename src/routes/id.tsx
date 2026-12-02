import { AppHeader } from "#/components/app-header";
import type { IDeviceIdentifiers } from "#/lib/@types";
import useAppContext from "#/lib/contexts/socket/use";
import { APP_ENUM } from "#/lib/enums";
import { getDeviceIdentity } from "#/lib/helpers";
import useRegisterDevice from "#/lib/hooks/useRegisterDevice";
import { saveOnDevice } from "#/lib/storage";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { v4 } from "uuid";

export const Route = createFileRoute("/id")({
  component: RouteComponent,
  beforeLoad() {
    if (getDeviceIdentity()) {
      throw redirect({ to: "/" });
    }
  },
});

function RouteComponent() {
  const [deviceName, setDeviceName] = useState<string | undefined>();
  const [deviceID, setDeviceID] = useState<string | undefined>();
  const navigate = useNavigate();
  const ctx = useAppContext();
  const { mutateAsync } = useRegisterDevice();

  const saveDeviceInfo = async () => {
    if (!deviceName || !deviceID) return;

    const device = {
      id: deviceID,
      name: deviceName,
    };

    const saved = await mutateAsync(device);
    if (!saved) return;

    saveOnDevice<IDeviceIdentifiers>(APP_ENUM.DEVICE_IDENTIFIERS, device);
    ctx?.setDevice(device);

    return await navigate({ to: "/" });
  };

  return (
    <div className="min-h-dvh bg-[#f7f8f6] [background-image:linear-gradient(90deg,rgba(28,67,52,0.025)_1px,transparent_1px)] [background-size:80px_100%]">
      <AppHeader />

      <main className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-[42rem] items-center justify-center px-4 py-12 sm:min-h-[calc(100dvh-4.75rem)] sm:px-6">
        <section className="w-full max-w-[27rem] rounded-2xl border border-[#e5e9e4] bg-white p-6 shadow-[0_18px_60px_rgba(27,51,36,0.07)] sm:p-9">
          <form onSubmit={(event) => event.preventDefault()}>
            <h1 className="m-0 text-[27px] leading-tight font-semibold tracking-[-0.03em] text-[#1e2c24] sm:text-[30px]">
              Comment souhaitez-vous que l’on vous appelle ?
            </h1>
            <p className="mt-3 mb-0 text-sm leading-6 text-[#748078]">
              Ajoutez un nom. Il permettra aux autres utilisateurs de vous
              reconnaître sur Tex.
            </p>

            <div className="mt-8">
              <label
                className="mb-2 block text-xs font-semibold text-[#46534b]"
                htmlFor="display-name"
              >
                Votre nom
              </label>
              <input
                className="h-12 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#27332b] outline-none transition placeholder:text-[#a0a9a2] focus:border-[#6a9278] focus:ring-[3px] focus:ring-[#437756]/10"
                id="display-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Ex. : Basquiat Picasso"
                value={deviceName}
                onChange={(event) => setDeviceName(event.target.value)}
              />
            </div>

            {!deviceID && (
              <button
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#24523b] px-4 text-sm font-semibold text-white transition hover:bg-[#1d4431] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#477956]"
                type="button"
                onClick={() => setDeviceID(v4())}
                disabled={Boolean(deviceID)}
              >
                Générer un identifiant
                <span aria-hidden="true">→</span>
              </button>
            )}

            {/* Button to submit (save) */}
            {deviceID && deviceName && (
              <button
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#24523b] px-4 text-sm font-semibold text-white transition hover:bg-[#1d4431] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#477956]"
                type="submit"
                onClick={saveDeviceInfo}
              >
                Continuer
                <span aria-hidden="true">→</span>
              </button>
            )}

            <p className="mt-5 mb-0 text-center text-xs leading-5 text-[#929b94]">
              Un identifiant unique permet de conserver votre identité sur cet
              appareil.
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}
