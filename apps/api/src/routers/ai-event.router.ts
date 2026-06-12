import { createTRPCRouter, protectedProcedure } from '../trpc';
import { prisma } from '../db';
import { z } from 'zod';
import { alertEngine } from '../ai/alert-engine';
import { alertScheduler } from '../ai/alert-scheduler';

export const aiEventRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        pageSize: z.number().min(1).max(100).default(20),
        type: z.enum(['ALERT', 'SUGGESTION', 'EXECUTION', 'NOTIFICATION']).optional(),
        status: z.enum(['PENDING', 'READ', 'ACCEPTED', 'DISMISSED', 'EXECUTED', 'FAILED']).optional(),
        priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize, type, status, priority } = input;
      const where = {
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        ...(type && { type }),
        ...(status && { status }),
        ...(priority && { priority }),
      };
      const [items, total] = await Promise.all([
        prisma.aiEvent.findMany({
          where,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.aiEvent.count({ where }),
      ]);
      return { items, total, page, pageSize };
    }),

  getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
    return prisma.aiEvent.count({
      where: {
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        status: 'PENDING',
      },
    });
  }),

  markRead: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return alertEngine.markAlertRead(input.id, ctx.userId, ctx.tenantId);
    }),

  batchMarkRead: protectedProcedure
    .input(z.object({ ids: z.array(z.string()) }))
    .mutation(async ({ ctx, input }) => {
      return alertEngine.batchMarkRead(input.ids, ctx.userId, ctx.tenantId);
    }),

  act: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        action: z.enum(['ACCEPT', 'EXECUTE']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return alertEngine.actOnAlert(input.id, input.action, ctx.userId, ctx.tenantId);
    }),

  dismiss: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return prisma.aiEvent.update({
        where: { id: input.id, tenantId: ctx.tenantId, userId: ctx.userId },
        data: { status: 'DISMISSED', actedAt: new Date() },
      });
    }),

  snooze: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        minutes: z.number().min(5).max(1440).default(60),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return alertEngine.snoozeAlert(input.id, ctx.userId, ctx.tenantId, input.minutes);
    }),

  refresh: protectedProcedure.mutation(async ({ ctx }) => {
    const count = await alertScheduler.evaluateTenant(ctx.tenantId);
    return { generatedCount: count };
  }),

  getAlertStats: protectedProcedure.query(async ({ ctx }) => {
    return alertEngine.getAlertStats(ctx.tenantId, ctx.userId);
  }),
});
