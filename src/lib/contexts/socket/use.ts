import { useContext } from "react";
import { SocketContext } from "./context";

const useSocketContext = () => useContext(SocketContext);
export default useSocketContext;
