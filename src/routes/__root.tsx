import { Outlet, createRootRoute } from "@tanstack/react-router";

import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import AppContextProvider from "#/lib/contexts/app/provider";
import { QueryClientProvider } from "@tanstack/react-query";
import ToastWrapper from "#/components/toast-wrapper";
import GlobalError from "#/components/global-error";
import "../styles.css";
import client from "#/lib/query";

export const Route = createRootRoute({
  component: RootComponent,
  errorComponent: GlobalError,
});

function RootComponent() {
  return (
    <QueryClientProvider client={client}>
      <AppContextProvider>
        <Outlet />
        <ToastWrapper />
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
