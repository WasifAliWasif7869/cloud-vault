"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import React from "react";
import { toast } from "sonner";

export default function ReactQueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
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
            retry: 2,
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
