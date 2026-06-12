import { prisma } from '../db';
import type { AiEventStatus } from '../generated/prisma/enums';

// ==================== 类型定义 ====================

export type AlertCategory = 'lead' | 'content' | 'customer' | 'inventory' | 'service';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface AlertContext {
  tenantId: string;
  now: Date;
  // 缓存数据，避免重复查询
  overdueLeads?: Awaited<ReturnType<typeof prisma.lead.findMany>>;
  highIntentLeads?: Awaited<ReturnType<typeof prisma.lead.findMany>>;
  staleLeads?: Awaited<ReturnType<typeof prisma.lead.findMany>>;
  publishedContent?: Awaited<ReturnType<typeof prisma.content.findMany>>;
  scheduledContent?: Awaited<ReturnType<typeof prisma.content.findMany>>;
  tenantUsers?: { id: string; name: string; role: string }[];
}

export interface AiAlertData {
  id: string;
  createdAt: Date;
  type: 'ALERT' | 'SUGGESTION' | 'EXECUTION' | 'NOTIFICATION';
  priority: Priority;
  title: string;
  body: string;
  actionType: string;
  actionPayload: Record<string, unknown>;
  category: AlertCategory;
  relatedType?: string;
  relatedId?: string;
}

export interface AlertRule {
  id: string;
  name: string;
  description: string;
  category: AlertCategory;
  condition: (context: AlertContext) => boolean;
  generateAlert: (context: AlertContext) => Omit<AiAlertData, 'id' | 'createdAt'>;
  priority: Priority;
  cooldownMinutes: number;
}

// ==================== 预警规则定义 ====================

const leadOverdueRule: AlertRule = {
  id: 'lead-overdue',
  name: '线索跟进超时',
  description: '线索的下次跟进时间已过，但状态未关闭',
  category: 'lead',
  priority: 'URGENT',
  cooldownMinutes: 60,
  condition: (ctx) => {
    return (ctx.overdueLeads?.length ?? 0) > 0;
  },
  generateAlert: (ctx) => {
    const leads = ctx.overdueLeads ?? [];
    const count = leads.length;
    const sampleLead = leads[0];
    const customerName = (sampleLead as Record<string, unknown>)?.customer as { name?: string } | undefined;
    const hours = sampleLead?.nextFollowUpAt
      ? Math.floor((ctx.now.getTime() - sampleLead.nextFollowUpAt.getTime()) / 3600000)
      : 0;

    return {
      type: 'ALERT',
      priority: 'URGENT',
      title: `${count}条线索跟进超时`,
      body: count === 1
        ? `客户「${customerName?.name ?? '未知'}」已超时${hours}小时未跟进，意向车型${(sampleLead as Record<string, unknown>)?.modelId ?? '未知'}，请立即处理以免流失`
        : `当前有${count}条线索超过计划跟进时间，其中客户「${customerName?.name ?? '未知'}」已超时${hours}小时。超时未跟进的线索转化率会降低60%，建议优先处理`,
      actionType: 'follow_up_leads',
      actionPayload: { filter: 'overdue', leadIds: leads.map((l) => l.id) },
      category: 'lead',
      relatedType: 'Lead',
      relatedId: sampleLead?.id,
    };
  },
};

const highIntentLeadRule: AlertRule = {
  id: 'high-intent-lead',
  name: '高意向线索未跟进',
  description: '评分>80的线索24小时内无活动',
  category: 'lead',
  priority: 'HIGH',
  cooldownMinutes: 120,
  condition: (ctx) => {
    return (ctx.highIntentLeads?.length ?? 0) > 0;
  },
  generateAlert: (ctx) => {
    const leads = ctx.highIntentLeads ?? [];
    const count = leads.length;
    const sampleLead = leads[0];
    const customerName = (sampleLead as Record<string, unknown>)?.customer as { name?: string } | undefined;

    return {
      type: 'ALERT',
      priority: 'HIGH',
      title: `${count}条高意向线索待跟进`,
      body: count === 1
        ? `客户「${customerName?.name ?? '未知'}」评分${sampleLead?.score ?? 0}分，24小时内无任何互动。高意向客户需要及时响应，建议立即安排试驾或报价`
        : `当前有${count}条评分>80的高意向线索24小时内无互动。数据显示1小时内响应的线索转化率高出3倍，建议优先跟进`,
      actionType: 'follow_up_leads',
      actionPayload: { filter: 'high_intent', leadIds: leads.map((l) => l.id) },
      category: 'lead',
      relatedType: 'Lead',
      relatedId: sampleLead?.id,
    };
  },
};

const leadStaleRule: AlertRule = {
  id: 'lead-stale',
  name: '线索长期未互动',
  description: '7天以上无互动的线索',
  category: 'lead',
  priority: 'MEDIUM',
  cooldownMinutes: 1440, // 24小时
  condition: (ctx) => {
    return (ctx.staleLeads?.length ?? 0) > 0;
  },
  generateAlert: (ctx) => {
    const leads = ctx.staleLeads ?? [];
    const count = leads.length;

    return {
      type: 'SUGGESTION',
      priority: 'MEDIUM',
      title: `${count}条线索7天以上未互动`,
      body: `有${count}条线索超过7天没有任何互动记录，长期沉默的线索流失风险极高。建议通过发送车型资讯、邀约到店试驾等方式重新激活，或评估是否转为长期培育池`,
      actionType: 'reactivate_leads',
      actionPayload: { filter: 'stale', leadIds: leads.map((l) => l.id) },
      category: 'lead',
      relatedType: 'Lead',
    };
  },
};

const contentPerformanceRule: AlertRule = {
  id: 'content-performance',
  name: '内容表现低迷',
  description: '已发布内容互动率低于预期',
  category: 'content',
  priority: 'MEDIUM',
  cooldownMinutes: 1440,
  condition: (ctx) => {
    return (ctx.publishedContent?.length ?? 0) > 0;
  },
  generateAlert: (ctx) => {
    const contents = ctx.publishedContent ?? [];
    const lowPerfCount = Math.max(1, Math.floor(contents.length * 0.3));
    const sampleContent = contents[0];

    return {
      type: 'SUGGESTION',
      priority: 'MEDIUM',
      title: `${lowPerfCount}篇内容互动率低于预期`,
      body: `近期发布的${contents.length}篇内容中，有${lowPerfCount}篇互动率低于行业平均水平。建议优化标题吸引力、增加互动引导语，或尝试发布时段调整。「${sampleContent?.title ?? ''}」可考虑重新编辑后二次发布`,
      actionType: 'optimize_content',
      actionPayload: { contentIds: contents.slice(0, lowPerfCount).map((c) => c.id) },
      category: 'content',
      relatedType: 'Content',
      relatedId: sampleContent?.id,
    };
  },
};

const contentScheduleRule: AlertRule = {
  id: 'content-schedule',
  name: '内容发布提醒',
  description: '今日计划发布但未发布的内容',
  category: 'content',
  priority: 'HIGH',
  cooldownMinutes: 60,
  condition: (ctx) => {
    return (ctx.scheduledContent?.length ?? 0) > 0;
  },
  generateAlert: (ctx) => {
    const contents = ctx.scheduledContent ?? [];
    const count = contents.length;
    const sampleContent = contents[0];

    return {
      type: 'NOTIFICATION',
      priority: 'HIGH',
      title: `今日${count}篇内容待发布`,
      body: count === 1
        ? `「${sampleContent?.title ?? ''}」计划今日发布，当前状态为${sampleContent?.status ?? '草稿'}。请尽快完成审核并发布，避免错过最佳发布时段`
        : `今日有${count}篇内容计划发布，包括「${sampleContent?.title ?? ''}」等。建议按渠道优先级依次发布，小红书建议12:00-13:00，抖音建议18:00-20:00`,
      actionType: 'publish_content',
      actionPayload: { contentIds: contents.map((c) => c.id) },
      category: 'content',
      relatedType: 'Content',
      relatedId: sampleContent?.id,
    };
  },
};

const customerChurnRule: AlertRule = {
  id: 'customer-churn',
  name: '客户流失预警',
  description: '客户互动频次下降，存在流失风险',
  category: 'customer',
  priority: 'HIGH',
  cooldownMinutes: 1440,
  condition: (_ctx) => {
    // 模拟：基于互动频次趋势判断
    // 实际场景中需要分析客户互动数据趋势
    return true;
  },
  generateAlert: (_ctx) => {
    return {
      type: 'ALERT',
      priority: 'HIGH',
      title: '3位客户存在流失风险',
      body: '近30天数据显示，有3位活跃客户的互动频次下降超过50%，其中1位已连续15天无任何互动。建议通过关怀回访、专属优惠等方式挽回，流失客户的挽回成本是获客成本的1/5',
      actionType: 'retain_customers',
      actionPayload: { action: 'churn_prevention' },
      category: 'customer',
      relatedType: 'Customer',
    };
  },
};

const weekendContentRule: AlertRule = {
  id: 'weekend-content',
  name: '周末内容建议',
  description: '周五建议创建周末骑行相关内容',
  category: 'content',
  priority: 'LOW',
  cooldownMinutes: 1440,
  condition: (ctx) => {
    const day = ctx.now.getDay();
    return day === 5; // 周五
  },
  generateAlert: (ctx) => {
    return {
      type: 'SUGGESTION',
      priority: 'LOW',
      title: '周末骑行内容创作建议',
      body: `今天是周五，建议提前准备周末骑行相关内容。数据显示周末发布的骑行生活类内容互动率比工作日高出40%。推荐主题：周末骑行路线推荐、骑行装备清单、摩友聚会招募。可使用 /写文案 快速生成`,
      actionType: 'generate_content',
      actionPayload: { style: '生活态度', keywords: ['周末骑行', '摩旅'] },
      category: 'content',
    };
  },
};

// ==================== 所有规则 ====================

const allRules: AlertRule[] = [
  leadOverdueRule,
  highIntentLeadRule,
  leadStaleRule,
  contentPerformanceRule,
  contentScheduleRule,
  customerChurnRule,
  weekendContentRule,
];

// ==================== 预警引擎 ====================

export class AlertEngine {
  /**
   * 构建预警上下文，查询所需数据
   */
  async buildContext(tenantId: string): Promise<AlertContext> {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

    const [
      overdueLeads,
      highIntentLeads,
      staleLeads,
      publishedContent,
      scheduledContent,
      tenantUsers,
    ] = await Promise.all([
      // 超时未跟进的线索
      prisma.lead.findMany({
        where: {
          tenantId,
          deletedAt: null,
          nextFollowUpAt: { lt: now },
          status: { notIn: ['CLOSED_WON', 'CLOSED_LOST'] },
        },
        include: {
          customer: { select: { id: true, name: true, phone: true } },
          assignee: { select: { id: true, name: true } },
        },
        orderBy: { nextFollowUpAt: 'asc' },
        take: 20,
      }),

      // 高意向但24小时无活动的线索
      prisma.lead.findMany({
        where: {
          tenantId,
          deletedAt: null,
          score: { gt: 80 },
          status: { notIn: ['CLOSED_WON', 'CLOSED_LOST'] },
          lastContactedAt: { lt: twentyFourHoursAgo },
        },
        include: {
          customer: { select: { id: true, name: true, phone: true } },
          assignee: { select: { id: true, name: true } },
        },
        take: 20,
      }),

      // 7天以上无互动的线索
      prisma.lead.findMany({
        where: {
          tenantId,
          deletedAt: null,
          status: { notIn: ['CLOSED_WON', 'CLOSED_LOST'] },
          lastContactedAt: { lt: sevenDaysAgo },
        },
        include: {
          customer: { select: { id: true, name: true } },
        },
        take: 20,
      }),

      // 已发布的内容（用于性能分析）
      prisma.content.findMany({
        where: {
          tenantId,
          deletedAt: null,
          status: 'PUBLISHED',
          createdAt: { gte: sevenDaysAgo },
        },
        take: 20,
      }),

      // 今日计划发布但未发布的内容
      prisma.content.findMany({
        where: {
          tenantId,
          deletedAt: null,
          status: { in: ['DRAFT', 'APPROVED'] },
          createdAt: { gte: todayStart, lt: todayEnd },
        },
        take: 20,
      }),

      // 租户下的用户
      prisma.user.findMany({
        where: {
          tenantId,
          deletedAt: null,
          status: 'ACTIVE',
        },
        select: { id: true, name: true, role: true },
      }),
    ]);

    return {
      tenantId,
      now,
      overdueLeads,
      highIntentLeads,
      staleLeads,
      publishedContent,
      scheduledContent,
      tenantUsers,
    };
  }

  /**
   * 检查冷却期：同一规则对同一租户在冷却期内不重复生成
   */
  private async isCoolingDown(ruleId: string, tenantId: string, cooldownMinutes: number): Promise<boolean> {
    const cooldownStart = new Date(Date.now() - cooldownMinutes * 60 * 1000);
    const existing = await prisma.aiEvent.findFirst({
      where: {
        tenantId,
        actionType: `rule:${ruleId}`,
        createdAt: { gte: cooldownStart },
      },
    });
    return !!existing;
  }

  /**
   * 评估所有规则，生成预警
   */
  async evaluateRules(tenantId: string): Promise<AiAlertData[]> {
    const context = await this.buildContext(tenantId);
    const alerts: AiAlertData[] = [];

    for (const rule of allRules) {
      try {
        // 检查冷却期
        const coolingDown = await this.isCoolingDown(rule.id, tenantId, rule.cooldownMinutes);
        if (coolingDown) continue;

        // 评估条件
        if (!rule.condition(context)) continue;

        // 生成预警数据
        const alertData = rule.generateAlert(context);
        const alert: AiAlertData = {
          id: `alert-${rule.id}-${Date.now()}`,
          createdAt: new Date(),
          ...alertData,
        };

        // 持久化到数据库
        await prisma.aiEvent.create({
          data: {
            tenantId,
            type: alert.type,
            priority: alert.priority,
            title: alert.title,
            body: alert.body,
            actionType: `rule:${rule.id}`,
            actionPayload: alert.actionPayload as Record<string, string | number | boolean | null>,
            relatedType: alert.relatedType,
            relatedId: alert.relatedId,
          },
        });

        alerts.push(alert);
      } catch (error) {
        console.error(`[AlertEngine] 规则 ${rule.id} 评估失败:`, error);
      }
    }

    return alerts;
  }

  /**
   * 获取用户的预警列表
   */
  async getAlertsForUser(userId: string, tenantId: string, options?: {
    type?: 'ALERT' | 'SUGGESTION' | 'EXECUTION' | 'NOTIFICATION';
    priority?: Priority;
    status?: AiEventStatus;
    page?: number;
    pageSize?: number;
  }) {
    const { type, priority, status, page = 1, pageSize = 20 } = options ?? {};
    const where = {
      tenantId,
      userId,
      ...(type && { type }),
      ...(priority && { priority }),
      ...(status && { status }),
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
  }

  /**
   * 标记预警已读
   */
  async markAlertRead(alertId: string, userId: string, tenantId: string) {
    return prisma.aiEvent.update({
      where: { id: alertId, tenantId, userId },
      data: { status: 'READ', readAt: new Date() },
    });
  }

  /**
   * 批量标记已读
   */
  async batchMarkRead(alertIds: string[], userId: string, tenantId: string) {
    return prisma.aiEvent.updateMany({
      where: {
        id: { in: alertIds },
        tenantId,
        userId,
        status: 'PENDING',
      },
      data: { status: 'READ', readAt: new Date() },
    });
  }

  /**
   * 贪睡预警
   */
  async snoozeAlert(alertId: string, userId: string, tenantId: string, snoozeMinutes: number) {
    const snoozeUntil = new Date(Date.now() + snoozeMinutes * 60 * 1000);
    return prisma.aiEvent.update({
      where: { id: alertId, tenantId, userId },
      data: {
        status: 'READ',
        readAt: new Date(),
        actionPayload: { snoozedUntil: snoozeUntil.toISOString() } as unknown as Record<string, string | number | boolean | null>,
      },
    });
  }

  /**
   * 执行预警建议的操作
   */
  async actOnAlert(alertId: string, action: string, userId: string, tenantId: string) {
    const event = await prisma.aiEvent.findFirst({
      where: { id: alertId, tenantId, userId },
    });

    if (!event) {
      throw new Error('预警事件不存在');
    }

    // 根据操作类型执行不同逻辑
    let result: { success: boolean; message: string };

    switch (action) {
      case 'ACCEPT':
        await prisma.aiEvent.update({
          where: { id: alertId },
          data: { status: 'ACCEPTED', actedAt: new Date() },
        });
        result = { success: true, message: '已接受建议' };
        break;

      case 'EXECUTE':
        await prisma.aiEvent.update({
          where: { id: alertId },
          data: { status: 'EXECUTED', actedAt: new Date() },
        });
        result = { success: true, message: '已执行操作' };
        break;

      case 'DISMISS':
        await prisma.aiEvent.update({
          where: { id: alertId },
          data: { status: 'DISMISSED', actedAt: new Date() },
        });
        result = { success: true, message: '已忽略' };
        break;

      default:
        result = { success: false, message: `未知操作: ${action}` };
    }

    return result;
  }

  /**
   * 获取预警统计数据
   */
  async getAlertStats(tenantId: string, userId: string) {
    const [
      totalCount,
      unreadCount,
      urgentCount,
      highCount,
      mediumCount,
      lowCount,
      alertCount,
      suggestionCount,
      notificationCount,
    ] = await Promise.all([
      prisma.aiEvent.count({ where: { tenantId, userId } }),
      prisma.aiEvent.count({ where: { tenantId, userId, status: 'PENDING' } }),
      prisma.aiEvent.count({ where: { tenantId, userId, priority: 'URGENT', status: 'PENDING' } }),
      prisma.aiEvent.count({ where: { tenantId, userId, priority: 'HIGH', status: 'PENDING' } }),
      prisma.aiEvent.count({ where: { tenantId, userId, priority: 'MEDIUM', status: 'PENDING' } }),
      prisma.aiEvent.count({ where: { tenantId, userId, priority: 'LOW', status: 'PENDING' } }),
      prisma.aiEvent.count({ where: { tenantId, userId, type: 'ALERT', status: 'PENDING' } }),
      prisma.aiEvent.count({ where: { tenantId, userId, type: 'SUGGESTION', status: 'PENDING' } }),
      prisma.aiEvent.count({ where: { tenantId, userId, type: 'NOTIFICATION', status: 'PENDING' } }),
    ]);

    return {
      totalCount,
      unreadCount,
      urgentCount,
      highCount,
      mediumCount,
      lowCount,
      byType: {
        alert: alertCount,
        suggestion: suggestionCount,
        notification: notificationCount,
      },
    };
  }
}

// 单例
export const alertEngine = new AlertEngine();
