import { getDeviceIdentity } from "./helpers";

export async function fetchWithCreds(
  url: string,
  init: RequestInit = {},
  withCreds: boolean = true,
) {
  const device = await getDeviceIdentity();
  if (!device?.id && withCreds)
    throw new Error("FETCH_FAILED_NO_DEVICE_IDENTITY");
  return fetch(url, {
    ...init,
    headers: {
      "X-Device-ID": device?.id || "no-valid-id",
      ...init.headers,
    },
  });
}
