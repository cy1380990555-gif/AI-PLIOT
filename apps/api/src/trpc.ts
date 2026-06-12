import { initTRPC, TRPCError } from '@trpc/server';
import { prisma } from './db';
import superjson from 'superjson';

export const createTRPCContext = async () => {
  return {
    prisma,
    // TODO: Replace with real auth
    userId: 'mock-user-id',
    tenantId: 'mock-tenant-id',
  };
};

const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
});

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({ ctx: { ...ctx, userId: ctx.userId, tenantId: ctx.tenantId } });
});
