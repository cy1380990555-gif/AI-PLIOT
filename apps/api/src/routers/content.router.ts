import { createTRPCRouter, protectedProcedure } from '../trpc';
import { prisma } from '../db';
import { z } from 'zod';
import {
  schedulePublish,
  executePublish,
  getPublishMetrics,
  cancelPublish,
} from '../services/publish-service';

export const contentRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        pageSize: z.number().min(1).max(100).default(20),
        type: z.enum(['COPYWRITING', 'IMAGE', 'VIDEO', 'ARTICLE', 'POSTER']).optional(),
        status: z.enum(['DRAFT', 'REVIEWING', 'APPROVED', 'PUBLISHED', 'REJECTED']).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize, type, status } = input;
      const where = {
        tenantId: ctx.tenantId,
        deletedAt: null,
        ...(type && { type }),
        ...(status && { status }),
      };
      const [items, total] = await Promise.all([
        prisma.content.findMany({
          where,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: { createdAt: 'desc' },
          include: { publishTasks: true },
        }),
        prisma.content.count({ where }),
      ]);
      return { items, total, page, pageSize };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return prisma.content.findFirst({
        where: { id: input.id, tenantId: ctx.tenantId, deletedAt: null },
        include: { publishTasks: true },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        type: z.enum(['COPYWRITING', 'IMAGE', 'VIDEO', 'ARTICLE', 'POSTER']),
        body: z.string().min(1),
        style: z.string().optional(),
        modelId: z.string().optional(),
        tags: z.array(z.string()).default([]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return prisma.content.create({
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
        title: z.string().min(1).optional(),
        body: z.string().min(1).optional(),
        style: z.string().optional(),
        modelId: z.string().nullable().optional(),
        tags: z.array(z.string()).optional(),
        status: z.enum(['DRAFT', 'REVIEWING', 'APPROVED', 'PUBLISHED', 'REJECTED']).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return prisma.content.update({
        where: { id, tenantId: ctx.tenantId },
        data,
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return prisma.content.update({
        where: { id: input.id, tenantId: ctx.tenantId },
        data: { deletedAt: new Date() },
      });
    }),

  publish: protectedProcedure
    .input(
      z.object({
        contentId: z.string(),
        channels: z.array(z.enum(['WECHAT_MP', 'DOUYIN', 'XIAOHONGSHU', 'WECHAT_WORK'])).min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const tasks = await Promise.all(
        input.channels.map((channel) =>
          prisma.publishTask.create({
            data: {
              contentId: input.contentId,
              channel,
            },
          })
        )
      );
      return tasks;
    }),

  schedulePublish: protectedProcedure
    .input(
      z.object({
        contentId: z.string(),
        channels: z.array(z.enum(['WECHAT_MP', 'DOUYIN', 'XIAOHONGSHU', 'WECHAT_WORK'])).min(1),
        scheduledAt: z.date(),
      })
    )
    .mutation(async ({ input }) => {
      return schedulePublish(input.contentId, input.channels, input.scheduledAt);
    }),

  getPublishMetrics: protectedProcedure
    .input(z.object({ publishTaskId: z.string() }))
    .query(async ({ input }) => {
      return getPublishMetrics(input.publishTaskId);
    }),

  updateStatus: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        status: z.enum(['DRAFT', 'REVIEWING', 'APPROVED', 'PUBLISHED', 'REJECTED']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return prisma.content.update({
        where: { id: input.id, tenantId: ctx.tenantId },
        data: { status: input.status },
      });
    }),
});
