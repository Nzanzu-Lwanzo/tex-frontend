import type { IDeviceIdentifiers } from "./@types";
import db from "./db";

export const getDeviceIdentity = async (): Promise<
  IDeviceIdentifiers | undefined
> => {
  const device = await db.device.get("me");
  if (
    typeof device === "undefined" ||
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
