import type { IDeviceIdentifiers } from "./@types";
import { APP_ENUM } from "./enums";
import { getFromDevice } from "./storage";

export const getDeviceIdentity = (): IDeviceIdentifiers | undefined => {
  const device = getFromDevice<IDeviceIdentifiers>(APP_ENUM.DEVICE_IDENTIFIERS);
  if (
    typeof device?.id !== "string" ||
    !device.id.trim() ||
    typeof device.name !== "string" ||
    !device.name.trim()
  ) {
    return undefined;
  }
  return device;
};

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}
