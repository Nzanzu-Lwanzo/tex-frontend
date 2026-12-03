import { Outlet, createRootRoute } from "@tanstack/react-router";

import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import AppContextProvider from "#/lib/contexts/socket/provider";
import { QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-fox-toast";

import "../styles.css";
import client from "#/lib/query";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <QueryClientProvider client={client}>
      <AppContextProvider>
        <Outlet />
        <ToastContainer
          position="top-right"
          duration={4000}
          spacing={12}
          isPausedOnHover
          aria={{ role: "status", label: "Notifications" }}
          toastTypeTheming={{
            success: {
              style: {
                backgroundColor: "#24523b",
                borderRadius: "12px",
                color: "#ffffff",
              },
              className: "",
            },
            error: {
              style: {
                backgroundColor: "#a33c36",
                borderRadius: "12px",
                color: "#ffffff",
              },
              className: "",
            },
            info: {
              style: {
                backgroundColor: "#2b352e",
                borderRadius: "12px",
                color: "#ffffff",
              },
              className: "",
            },
            custom: {
              style: {
                backgroundColor: "#2b352e",
                borderRadius: "12px",
                color: "#ffffff",
              },
              className: "",
            },
          }}
        />
        <TanStackDevtools
          config={{
            position: "bottom-right",
          }}
          plugins={[
            {
              name: "TanStack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
      </AppContextProvider>
    </QueryClientProvider>
  );
}
