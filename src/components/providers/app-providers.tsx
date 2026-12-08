"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { useCallback, useState, type ReactNode } from "react";
import { MswInit } from "./msw-init";

const isMockingEnabled =
  process.env.NEXT_PUBLIC_API_MOCKING === "on" ||
  (!process.env.NEXT_PUBLIC_API_URL && process.env.NEXT_PUBLIC_API_MOCKING !== "off");

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      })
  );

  const [mswReady, setMswReady] = useState(!isMockingEnabled);
  const handleReady = useCallback(() => setMswReady(true), []);

  return (
    <NuqsAdapter>
      <QueryClientProvider client={queryClient}>
        {isMockingEnabled ? <MswInit onReady={handleReady} /> : null}
        {mswReady ? children : null}
      </QueryClientProvider>
    </NuqsAdapter>
  );
}
