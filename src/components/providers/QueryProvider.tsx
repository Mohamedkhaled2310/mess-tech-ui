'use client';

import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes fresh cache (avoids repeated API calls on navigation)
            gcTime: 15 * 60 * 1000, // 15 minutes garbage collection (keeps cache in memory)
            refetchOnWindowFocus: false, // Don't refetch on tab switch to eliminate unnecessary calls
            refetchOnReconnect: false, // Don't refetch on network reconnect
            retry: 1, // Only retry once on failure
          },
        },
      })
  );

  useEffect(() => {
    useAuthStore.getState().initAuth();
  }, []);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
