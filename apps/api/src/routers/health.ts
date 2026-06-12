import { createTRPCRouter, publicProcedure } from '../trpc';
import { z } from 'zod';

export const healthRouter = createTRPCRouter({
  check: publicProcedure.query(() => {
    return {
      status: 'ok' as const,
      timestamp: new Date().toISOString(),
      service: 'ai-pliot-api',
      version: '0.1.0',
    };
  }),

  ping: publicProcedure
    .input(z.object({ message: z.string().optional() }))
    .query(({ input }) => {
      return {
        pong: input.message ?? 'pong',
        timestamp: new Date().toISOString(),
      };
    }),
});
