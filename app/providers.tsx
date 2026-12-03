"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider } from "next-themes";
import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { ApiRequestError } from "@/lib/errors";

// Client-side providers for the whole app. Server Components stay outside these
// and pass through as children, so they still render on the server.
export function Providers({ children }: { children: React.ReactNode }) {
  // One QueryClient per browser tab, created once (not on every render).
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            // Retrying a 4xx (bad input, no permission) can't succeed; only retry server/network errors.
            retry: (failureCount, error) =>
              !(error instanceof ApiRequestError && error.status < 500) &&
              failureCount < 2,
          },
        },
      }),
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster position="top-center" />
        {/* Renders only in development; removed from production builds. */}
        <ReactQueryDevtools buttonPosition="bottom-left" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
