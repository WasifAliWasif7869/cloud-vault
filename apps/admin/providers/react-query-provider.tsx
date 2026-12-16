"use client";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import axios from "axios";
import React from "react";
import { toast } from "sonner";
import { isClientError, isVerificationRequired } from "@/lib/errors";
import { ADMIN_SESSION_QUERY_KEY } from "@/lib/query-keys";
import type { AdminSession } from "@/hooks/use-admin-session";

function requireVerification(queryClient: QueryClient, error: unknown) {
  if (!isVerificationRequired(error)) return;
  queryClient.setQueryData<AdminSession>(ADMIN_SESSION_QUERY_KEY, (session) =>
    session ? { ...session, verified: false } : session,
  );
}

export default function ReactQueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = React.useState(() => {
    const client: QueryClient = new QueryClient({
      queryCache: new QueryCache({
        onError: (error) => requireVerification(client, error),
      }),
      mutationCache: new MutationCache({
        onError: (error) => requireVerification(client, error),
      }),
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
            !isClientError(error) && failureCount < 2,
        },
      },
    });
    return client;
  });
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
