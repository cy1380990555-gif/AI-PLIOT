import { createTRPCRouter, protectedProcedure } from '../trpc';
import { prisma } from '../db';
import { z } from 'zod';

export const customerRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        pageSize: z.number().min(1).max(100).default(20),
        search: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize, search } = input;
      const where = {
        tenantId: ctx.tenantId,
        deletedAt: null,
        ...(search && {
          OR: [
            { name: { contains: search } },
            { phone: { contains: search } },
            { email: { contains: search } },
          ],
        }),
      };
      const [items, total] = await Promise.all([
        prisma.customer.findMany({
          where,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.customer.count({ where }),
      ]);
      return { items, total, page, pageSize };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return prisma.customer.findFirst({
        where: { id: input.id, tenantId: ctx.tenantId, deletedAt: null },
        include: {
          leads: {
            where: { deletedAt: null },
            orderBy: { createdAt: 'desc' },
            include: {
              assignee: { select: { id: true, name: true } },
            },
          },
          vehicles: {
            include: { workOrders: true },
          },
          interactions: {
            orderBy: { createdAt: 'desc' },
            take: 20,
          },
        },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        phone: z.string().min(1),
        email: z.string().email().optional(),
        gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
        age: z.number().int().min(0).max(150).optional(),
        source: z.enum(['WECHAT', 'DOUYIN', 'XIAOHONGSHU', 'OFFLINE', 'REFERRAL', 'WEBSITE', 'OTHER']),
        tags: z.array(z.string()).default([]),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return prisma.customer.create({
        data: {
          ...input,
          tenantId: ctx.tenantId,
        },
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(1).optional(),
        phone: z.string().min(1).optional(),
        email: z.string().email().nullable().optional(),
        gender: z.enum(['MALE', 'FEMALE', 'OTHER']).nullable().optional(),
        age: z.number().int().min(0).max(150).nullable().optional(),
        tags: z.array(z.string()).optional(),
        notes: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return prisma.customer.update({
        where: { id, tenantId: ctx.tenantId },
        data,
      });
    }),

  getProfile: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const customer = await prisma.customer.findFirst({
        where: { id: input.id, tenantId: ctx.tenantId, deletedAt: null },
        include: {
          leads: { where: { deletedAt: null } },
          vehicles: true,
          interactions: { orderBy: { createdAt: 'desc' }, take: 10 },
        },
      });
      if (!customer) return null;

      // Mock AI-generated profile summary
      return {
        customerId: customer.id,
        summary: `${customer.name}是一位来自${customer.source}渠道的客户，共有${customer.leads.length}条线索记录和${customer.interactions.length}条互动记录。`,
        interests: customer.leads
          .filter((l: { modelId: string | null }) => l.modelId)
          .map((l: { modelId: string | null }) => l.modelId),
        engagementLevel: customer.interactions.length > 5 ? 'HIGH' : customer.interactions.length > 2 ? 'MEDIUM' : 'LOW',
        suggestedActions: [
          '基于互动频率建议增加回访频次',
          '推荐相关车型促销活动',
        ],
        generatedAt: new Date().toISOString(),
      };
    }),
});
