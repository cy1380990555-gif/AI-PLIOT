import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import superjson from 'superjson';

const getBaseUrl = () => {
  if (typeof window !== 'undefined') return '';
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
};

// Type assertion needed due to version mismatch between API (@trpc/server v10) and client (@trpc/client v11)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const trpc = createTRPCProxyClient<any>({
  links: [
    httpBatchLink({
      url: `${getBaseUrl()}/trpc`,
      transformer: superjson,
    }),
  ],
});
