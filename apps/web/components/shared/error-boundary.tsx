"use client";

import { QueryErrorResetBoundary } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { ErrorBoundary as ReactErrorBoundary } from "react-error-boundary";
import ErrorFallback from "./error-fallback";

interface ErrorBoundaryProps {
  children: ReactNode;
  action?: ReactNode;
  retryable?: boolean;
  resetKeys?: unknown[];
}

export default function ErrorBoundary({
  children,
  action,
  retryable = true,
  resetKeys,
}: ErrorBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ReactErrorBoundary
          onReset={reset}
          resetKeys={resetKeys}
          onError={(error) => console.error(error)}
          fallbackRender={({ error, resetErrorBoundary }) => (
            <ErrorFallback
              error={error}
              action={action}
              onRetry={retryable ? resetErrorBoundary : undefined}
            />
          )}
        >
          {children}
        </ReactErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
