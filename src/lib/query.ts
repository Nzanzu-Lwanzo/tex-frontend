import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "react-fox-toast";

const requestErrorMessage = "Une erreur est survenue. Veuillez réessayer.";

const client = new QueryClient({
  queryCache: new QueryCache({
    onError: (_error, query) => {
      if (!query.state.data) toast.error(requestErrorMessage);
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      console.log(error);
      toast.error(requestErrorMessage);
    },
  }),
  defaultOptions: {
    queries: {
      refetchOnMount: true,
      refetchOnReconnect: true,
      refetchOnWindowFocus: true,
    },
  },
});

export default client;
