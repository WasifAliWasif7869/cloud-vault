"use client";
import {
  type GetPublicSettingsApiResponse,
  PUBLIC_SETTINGS_QUERY_KEY,
} from "@/hooks/use-public-settings";
import { isMaintenanceError } from "@/lib/errors";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import axios from "axios";
import React from "react";
import { toast } from "sonner";

export default function ReactQueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = React.useState(() => {
    const refreshOnMaintenance = async (error: Error) => {
      if (!isMaintenanceError(error)) return;
      const cached = client.getQueryData<GetPublicSettingsApiResponse>(
        PUBLIC_SETTINGS_QUERY_KEY,
      );
      if (cached?.settings.maintenance.enabled) return;
      await client.invalidateQueries(
        { queryKey: PUBLIC_SETTINGS_QUERY_KEY },
        { cancelRefetch: false },
      );
    };

    const client: QueryClient = new QueryClient({
      queryCache: new QueryCache({ onError: refreshOnMaintenance }),
      mutationCache: new MutationCache({ onError: refreshOnMaintenance }),
      defaultOptions: {
        mutations: {
          retry: 0,
          onError: (error) => {
            if (axios.isAxiosError<BaseApiResponse>(error)) {
              const errorMessage = error.response?.data.message;
              toast.error(errorMessage);
            } else {
              console.error("Something went wrong:", error);
            }
          },
        },
        queries: {
          retry: (failureCount, error) =>
            !isMaintenanceError(error) && failureCount < 2,
        },
      },
    });

    return client;
  });
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
