import { ToastContainer } from "react-fox-toast";

const theme = {
  success: {
    style: {
      color: "#24523b",
      borderRadius: "3px",
      backgroundColor: "#ffffff",
    },
    className: "",
  },
  error: {
    style: {
      color: "#a33c36",
      borderRadius: "3px",
      backgroundColor: "#ffffff",
    },
    className: "",
  },
  info: {
    style: {
      color: "#2b352e",
      borderRadius: "3px",
      backgroundColor: "#ffffff",
    },
    className: "",
  },
  custom: {
    style: {
      color: "#2b352e",
      borderRadius: "3px",
      backgroundColor: "#ffffff",
    },
    className: "",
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
