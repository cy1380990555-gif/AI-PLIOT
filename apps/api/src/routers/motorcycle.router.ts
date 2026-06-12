import { createTRPCRouter, protectedProcedure } from '../trpc';
import { prisma } from '../db';
import { z } from 'zod';
import type { Prisma } from '../generated/prisma/client';

const specsSchema: z.ZodType<Prisma.InputJsonValue> = z.any();

export const motorcycleRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        pageSize: z.number().min(1).max(100).default(20),
        brandName: z.string().optional(),
        category: z.string().optional(),
        displacementMin: z.number().optional(),
        displacementMax: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      const { page, pageSize, brandName, category, displacementMin, displacementMax } = input;
      const where = {
        ...(brandName && { brandName: { contains: brandName } }),
        ...(category && { category }),
        ...((displacementMin !== undefined || displacementMax !== undefined) && {
          displacement: { gte: displacementMin ?? 0, lte: displacementMax ?? 99999 },
        }),
      };
      const [items, total] = await Promise.all([
        prisma.motorcycleModel.findMany({
          where,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.motorcycleModel.count({ where }),
      ]);
      return { items, total, page, pageSize };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return prisma.motorcycleModel.findUnique({
        where: { id: input.id },
      });
    }),

  search: protectedProcedure
    .input(
      z.object({
        keyword: z.string().min(1),
        limit: z.number().min(1).max(50).default(10),
      })
    )
    .query(async ({ input }) => {
      return prisma.motorcycleModel.findMany({
        where: {
          OR: [
            { modelName: { contains: input.keyword, mode: 'insensitive' } },
            { brandName: { contains: input.keyword, mode: 'insensitive' } },
            { features: { has: input.keyword } },
          ],
        },
        take: input.limit,
        orderBy: { createdAt: 'desc' },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        brandName: z.string().min(1),
        modelName: z.string().min(1),
        category: z.string().min(1),
        displacement: z.number().int().min(1),
        price: z.number().positive().optional(),
        features: z.array(z.string()).default([]),
        specs: specsSchema.default({}),
        imageUrl: z.string().url().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return prisma.motorcycleModel.create({
        data: {
          ...input,
          price: input.price,
        },
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        brandName: z.string().min(1).optional(),
        modelName: z.string().min(1).optional(),
        category: z.string().min(1).optional(),
        displacement: z.number().int().min(1).optional(),
        price: z.number().positive().nullable().optional(),
        features: z.array(z.string()).optional(),
        specs: specsSchema.optional(),
        imageUrl: z.string().url().nullable().optional(),
        status: z.enum(['ACTIVE', 'DISCONTINUED', 'UPCOMING']).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      return prisma.motorcycleModel.update({
        where: { id },
        data,
      });
    }),
});
