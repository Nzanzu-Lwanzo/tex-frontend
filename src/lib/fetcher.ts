import { getDeviceIdentity } from "./helpers";

export function fetchWithCreds(url: string, withCreds: boolean = true) {
  const device = getDeviceIdentity();
  if (!device && withCreds) throw new Error("FETCH_FAILED_NO_DEVICE_IDENTITY");
  return fetch(url, {
    headers: {
      "X-Device-ID": device?.id || "no-valid-id",
    },
  });
}
