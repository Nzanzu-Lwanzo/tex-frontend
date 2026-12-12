import { ToastContainer } from "react-fox-toast";
import "./toast.css";

const theme = {
  success: {
    style: {},
    className: "toast-message toast-message--success",
  },
  error: {
    style: {},
    className: "toast-message toast-message--error",
  },
  info: {
    style: {},
    className: "toast-message toast-message--info",
  },
  custom: {
    style: {},
    className: "toast-message toast-message--custom",
  },
};

const ToastWrapper = () => {
  return (
    <ToastContainer
      position="bottom-left"
      duration={4000}
      spacing={12}
      isPausedOnHover
      aria={{ role: "status", label: "Notifications" }}
      toastTypeTheming={theme}
    />
  );
};

export default ToastWrapper;
