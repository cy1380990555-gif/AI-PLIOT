import { createTRPCRouter } from '../trpc';
import { healthRouter } from './health';
import { contentRouter } from './content.router';
import { leadRouter } from './lead.router';
import { customerRouter } from './customer.router';
import { motorcycleRouter } from './motorcycle.router';
import { aiEventRouter } from './ai-event.router';
import { aiRouter } from './ai.router';

export const appRouter = createTRPCRouter({
  health: healthRouter,
  content: contentRouter,
  lead: leadRouter,
  customer: customerRouter,
  motorcycle: motorcycleRouter,
  aiEvent: aiEventRouter,
  ai: aiRouter,
});

export type AppRouter = typeof appRouter;
