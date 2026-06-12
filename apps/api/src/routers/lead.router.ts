import { createTRPCRouter, protectedProcedure } from '../trpc';
import { prisma } from '../db';
import { z } from 'zod';

export const leadRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        pageSize: z.number().min(1).max(100).default(20),
        status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST']).optional(),
        assigneeId: z.string().optional(),
        scoreMin: z.number().min(0).max(100).optional(),
        scoreMax: z.number().min(0).max(100).optional(),
        sortBy: z.enum(['createdAt', 'score', 'nextFollowUpAt']).default('createdAt'),
        sortOrder: z.enum(['asc', 'desc']).default('desc'),
      })
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize, status, assigneeId, scoreMin, scoreMax, sortBy, sortOrder } = input;
      const where = {
        tenantId: ctx.tenantId,
        deletedAt: null,
        ...(status && { status }),
        ...(assigneeId && { assigneeId }),
        ...((scoreMin !== undefined || scoreMax !== undefined) && {
          score: { gte: scoreMin ?? 0, lte: scoreMax ?? 100 },
        }),
      };
      const [items, total] = await Promise.all([
        prisma.lead.findMany({
          where,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: { [sortBy]: sortOrder },
          include: {
            customer: { select: { id: true, name: true, phone: true } },
            assignee: { select: { id: true, name: true } },
          },
        }),
        prisma.lead.count({ where }),
      ]);
      return { items, total, page, pageSize };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return prisma.lead.findFirst({
        where: { id: input.id, tenantId: ctx.tenantId, deletedAt: null },
        include: {
          customer: true,
          assignee: { select: { id: true, name: true, phone: true } },
          interactions: {
            orderBy: { createdAt: 'desc' },
            take: 20,
          },
        },
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST']).optional(),
        score: z.number().min(0).max(100).optional(),
        assigneeId: z.string().nullable().optional(),
        intentionLevel: z.number().min(1).max(5).optional(),
        nextFollowUpAt: z.date().nullable().optional(),
        lastContactedAt: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return prisma.lead.update({
        where: { id, tenantId: ctx.tenantId },
        data,
      });
    }),

  assign: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        assigneeId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return prisma.lead.update({
        where: { id: input.id, tenantId: ctx.tenantId },
        data: { assigneeId: input.assigneeId },
      });
    }),

  getOverdue: protectedProcedure.query(async ({ ctx }) => {
    return prisma.lead.findMany({
      where: {
        tenantId: ctx.tenantId,
        deletedAt: null,
        nextFollowUpAt: { lt: new Date() },
        status: { notIn: ['CLOSED_WON', 'CLOSED_LOST'] },
      },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        assignee: { select: { id: true, name: true } },
      },
      orderBy: { nextFollowUpAt: 'asc' },
    });
  }),
});
