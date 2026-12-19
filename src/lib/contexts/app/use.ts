import { useContext } from "react";
import { AppContext } from "./context";

const useAppContext = () => useContext(AppContext);
export default useAppContext;
