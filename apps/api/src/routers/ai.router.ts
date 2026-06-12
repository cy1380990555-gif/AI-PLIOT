import { createTRPCRouter, protectedProcedure } from '../trpc';
import { z } from 'zod';
import { generateContent, type ContentStyle, type ContentChannel } from '../ai/content-generator';
import { parseIntent, getIntentSuggestions, type IntentType } from '../ai/intent-parser';
import { prisma } from '../db';

const styleSchema = z.enum(['运动激情', '科技质感', '生活态度']);
const channelSchema = z.enum(['WECHAT_MP', 'DOUYIN', 'XIAOHONGSHU', 'WECHAT_WORK']);

export const aiRouter = createTRPCRouter({
  chat: protectedProcedure
    .input(
      z.object({
        message: z.string().min(1),
        conversationHistory: z.array(z.object({
          role: z.enum(['user', 'assistant', 'system']),
          content: z.string(),
        })).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const intentResult = parseIntent(input.message);

      let reply = '';
      let suggestions: string[] = [];
      const actions: Array<{ type: string; target: string; label: string; payload?: Record<string, unknown> }> = [];

      switch (intentResult.intent) {
        case 'generate_content': {
          const modelName = intentResult.parameters.modelName;
          const style = intentResult.parameters.style as ContentStyle | undefined;
          const channel = intentResult.parameters.channel;

          let modelInfo = '';
          if (modelName) {
            const models = await prisma.motorcycleModel.findMany({
              where: {
                OR: [
                  { modelName: { contains: modelName, mode: 'insensitive' } },
                  { brandName: { contains: modelName, mode: 'insensitive' } },
                ],
              },
              take: 3,
            });
            if (models.length > 0) {
              modelInfo = `\n\n我找到了以下车型：${models.map(m => `${m.brandName} ${m.modelName}(${m.displacement}cc)`).join('、')}`;
            }
          }

          reply = `好的，我来帮您生成营销文案！${modelInfo}\n\n请选择：车型、风格（运动激情/科技质感/生活态度）和目标渠道，我将为您生成3个版本的内容。`;
          suggestions = getIntentSuggestions('generate_content');
          actions.push({
            type: 'OPEN_CONTENT_GENERATOR',
            target: '/marketing',
            label: '打开内容生成器',
            payload: {
              modelName: modelName || '',
              style: style || '',
              channel: channel === '公众号' ? 'WECHAT_MP' : channel === '抖音' ? 'DOUYIN' : channel === '小红书' ? 'XIAOHONGSHU' : '',
            },
          });
          break;
        }

        case 'follow_up_leads': {
          const filter = intentResult.parameters.filter || '全部';
          reply = `好的，正在为您筛选${filter}待跟进线索...\n\n您可以在线索管理页面查看详情，我也可以帮您生成跟进话术。`;
          suggestions = getIntentSuggestions('follow_up_leads');
          actions.push({
            type: 'NAVIGATE',
            target: '/sales',
            label: '前往线索列表',
          });
          break;
        }

        case 'query_data': {
          const dataType = intentResult.parameters.dataType || '概览';
          const timeRange = intentResult.parameters.timeRange || '本周';
          reply = `正在为您查询${timeRange}${dataType}数据...\n\n数据报告生成中，请稍候。`;
          suggestions = getIntentSuggestions('query_data');
          actions.push({
            type: 'NAVIGATE',
            target: '/dashboard',
            label: '查看数据看板',
          });
          break;
        }

        case 'search_model': {
          const modelName = intentResult.parameters.modelName;
          const displacement = intentResult.parameters.displacement;
          const category = intentResult.parameters.category;

          const where: Record<string, unknown> = {};
          if (modelName) {
            where.OR = [
              { modelName: { contains: modelName, mode: 'insensitive' } },
              { brandName: { contains: modelName, mode: 'insensitive' } },
            ];
          }
          if (displacement) {
            where.displacement = parseInt(displacement, 10);
          }
          if (category) {
            where.category = category;
          }

          const models = await prisma.motorcycleModel.findMany({
            where: Object.keys(where).length > 0 ? where : undefined,
            take: 5,
          });

          if (models.length > 0) {
            reply = `为您找到以下车型：\n\n${models.map(m => `• ${m.brandName} ${m.modelName} | ${m.displacement}cc | ${m.category} | ${m.price ? `¥${(Number(m.price) / 10000).toFixed(2)}万` : '价格详询'}`).join('\n')}`;
          } else {
            reply = '未找到匹配的车型，请尝试其他关键词。';
          }
          suggestions = getIntentSuggestions('search_model');
          actions.push({
            type: 'NAVIGATE',
            target: '/motorcycles',
            label: '查看全部车型',
          });
          break;
        }

        default: {
          reply = `我理解您说的是「${input.message}」。目前我支持以下功能：\n\n1. 生成营销文案 — 说"帮我写文案"\n2. 跟进线索 — 说"跟进超时线索"\n3. 查询数据 — 说"查看本周数据"\n4. 查询车型 — 说"查车型信息"`;
          suggestions = getIntentSuggestions('unknown');
        }
      }

      return {
        reply,
        suggestions,
        actions,
        intent: intentResult.intent,
        confidence: intentResult.confidence,
        timestamp: new Date().toISOString(),
      };
    }),

  generateContent: protectedProcedure
    .input(
      z.object({
        modelId: z.string().min(1),
        style: styleSchema,
        channel: channelSchema,
        keywords: z.array(z.string()).default([]),
      })
    )
    .mutation(async ({ input }) => {
      return generateContent({
        modelId: input.modelId,
        style: input.style,
        channel: input.channel,
        keywords: input.keywords,
      });
    }),

  analyzeLead: protectedProcedure
    .input(
      z.object({
        leadId: z.string(),
      })
    )
    .query(async ({ input }) => {
      // Mock implementation - returns score and suggestions
      return {
        leadId: input.leadId,
        score: 78,
        scoreBreakdown: {
          engagementLevel: 25,
          intentionSignal: 20,
          budgetFit: 18,
          timing: 15,
        },
        suggestions: [
          '客户互动频率较高，建议48小时内主动联系',
          '根据浏览记录，客户对运动车型兴趣较大',
          '建议安排试驾体验以提升转化率',
        ],
        riskFactors: [
          '已超过7天未跟进',
          '竞品对比迹象明显',
        ],
        nextBestAction: {
          type: 'SCHEDULE_FOLLOW_UP',
          description: '安排试驾体验并推送促销信息',
          priority: 'HIGH',
        },
        analyzedAt: new Date().toISOString(),
      };
    }),

  executeCommand: protectedProcedure
    .input(
      z.object({
        command: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      const intentResult = parseIntent(input.command);

      const intentToActionType: Record<IntentType, string> = {
        generate_content: 'GENERATE_CONTENT',
        follow_up_leads: 'FOLLOW_UP_LEADS',
        query_data: 'QUERY_DATA',
        search_model: 'SEARCH_MODEL',
        unknown: 'UNKNOWN',
      };

      return {
        originalCommand: input.command,
        intent: intentToActionType[intentResult.intent],
        params: intentResult.parameters,
        confidence: intentResult.confidence,
        riskLevel: intentResult.riskLevel,
        needsConfirmation: intentResult.riskLevel === 'high' || intentResult.intent === 'unknown',
        timestamp: new Date().toISOString(),
      };
    }),
});
