import { useContext } from "react";
import { NotificationContext } from "./context";

const useNotificationContext = () => useContext(NotificationContext);
export default useNotificationContext;
