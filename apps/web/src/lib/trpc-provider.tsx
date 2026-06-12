'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createTRPCClient, httpBatchLink } from '@trpc/client';
import superjson from 'superjson';
import { useState, createContext, useContext } from 'react';

// Simplified TRPC provider due to version mismatch between API (@trpc/server v10) and client (@trpc/client v11)
// Using direct client approach to avoid type incompatibilities

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TRPCContext = createContext<any>(null);

export function useTRPC() {
  return useContext(TRPCContext);
}

export function TRPCProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [trpcClient] = useState(() =>
    createTRPCClient({
      links: [
        httpBatchLink({
          url: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/trpc`,
          transformer: superjson,
        }),
      ],
    })
  );

  return (
    <TRPCContext.Provider value={trpcClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </TRPCContext.Provider>
  );
}
