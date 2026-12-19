import { useLiveQuery } from "dexie-react-hooks";
import db from "../db";

const useDevice = () => {
  const device = useLiveQuery(() => db.device.get("me"));
  return { device: device, exists: Boolean(device?.id) };
};

export default useDevice;
