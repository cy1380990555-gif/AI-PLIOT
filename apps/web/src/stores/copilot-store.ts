import { create } from 'zustand';
import type { CopilotMessage, AiAlert, QuickCommand } from '@/components/ai-copilot/types';
import { trpc } from '@/lib/trpc';
import { mockAlerts, mockAlertStats } from '@/lib/mock-data';

const defaultCommands: QuickCommand[] = [
  {
    id: 'cmd-write-copy',
    command: '/写文案',
    label: '写文案',
    description: '生成营销文案',
    icon: 'PenLine',
    category: 'marketing',
  },
  {
    id: 'cmd-follow-lead',
    command: '/跟进线索',
    label: '跟进线索',
    description: '跟进待处理线索',
    icon: 'UserCheck',
    category: 'sales',
  },
  {
    id: 'cmd-gen-report',
    command: '/生成报告',
    label: '生成报告',
    description: '生成本周数据报告',
    icon: 'BarChart3',
    category: 'operation',
  },
  {
    id: 'cmd-query-vehicle',
    command: '/查车型',
    label: '查车型',
    description: '查询车型信息',
    icon: 'Bike',
    category: 'sales',
  },
  {
    id: 'cmd-create-campaign',
    command: '/发活动',
    label: '发活动',
    description: '创建营销活动',
    icon: 'Megaphone',
    category: 'marketing',
  },
];

interface GenerateContentInput {
  modelId: string;
  style: string;
  channel: string;
  keywords: string[];
}

interface ContentVersion {
  version: 'A' | 'B' | 'C';
  title: string;
  body: string;
  tags: string[];
}

interface GeneratedContentResult {
  modelId: string;
  modelName: string;
  style: string;
  channel: string;
  versions: ContentVersion[];
  generatedAt: string;
}

export interface AlertStats {
  totalCount: number;
  unreadCount: number;
  urgentCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  byType: {
    alert: number;
    suggestion: number;
    notification: number;
  };
}

// 后端 AiEvent 到前端 AiAlert 的映射
function mapAiEventToAlert(event: {
  id: string;
  type: string;
  priority: string;
  title: string;
  body: string;
  status: string;
  relatedType?: string | null;
  relatedId?: string | null;
  actionType?: string | null;
  actionPayload?: unknown;
  createdAt: string | Date;
}): AiAlert {
  const typeMap: Record<string, AiAlert['type']> = {
    ALERT: 'urgent',
    SUGGESTION: 'suggestion',
    NOTIFICATION: 'info',
    EXECUTION: 'info',
  };

  const priorityMap: Record<string, AiAlert['priority']> = {
    URGENT: 'urgent',
    HIGH: 'high',
    MEDIUM: 'medium',
    LOW: 'low',
  };

  const alertType = typeMap[event.type] ?? 'info';
  const priority = priorityMap[event.priority] ?? 'medium';

  // 根据预警类型生成操作
  const actions: AiAlert['actions'] = [];
  if (event.actionType) {
    if (event.actionType.startsWith('rule:lead-overdue') || event.actionType.startsWith('rule:high-intent-lead')) {
      actions.push({ id: 'follow', label: '立即跟进', type: 'primary', action: 'follow_lead' });
      actions.push({ id: 'assign', label: '分配给他人', type: 'secondary', action: 'assign_lead' });
    } else if (event.actionType.startsWith('rule:content')) {
      actions.push({ id: 'generate', label: '生成内容', type: 'primary', action: 'generate_content' });
      actions.push({ id: 'dismiss', label: '忽略', type: 'secondary', action: 'dismiss' });
    } else if (event.actionType.startsWith('rule:customer')) {
      actions.push({ id: 'retain', label: '挽回客户', type: 'primary', action: 'retain_customer' });
      actions.push({ id: 'detail', label: '查看详情', type: 'secondary', action: 'view_detail' });
    }
  }

  return {
    id: event.id,
    type: alertType,
    priority,
    title: event.title,
    description: event.body,
    timestamp: new Date(event.createdAt),
    actions: actions.length > 0 ? actions : undefined,
    relatedType: event.relatedType ?? undefined,
    relatedId: event.relatedId ?? undefined,
    isRead: event.status !== 'PENDING',
  };
}

interface CopilotState {
  // Chat
  messages: CopilotMessage[];
  isTyping: boolean;
  addMessage: (message: CopilotMessage) => void;
  setTyping: (typing: boolean) => void;
  clearMessages: () => void;
  sendMessage: (message: string) => Promise<void>;
  generateContent: (input: GenerateContentInput) => Promise<GeneratedContentResult>;

  // Alerts
  alerts: AiAlert[];
  unreadCount: number;
  alertStats: AlertStats | null;
  isRefreshing: boolean;
  addAlert: (alert: AiAlert) => void;
  markAlertRead: (id: string) => void;
  dismissAlert: (id: string) => void;
  fetchAlerts: () => Promise<void>;
  refreshAlerts: () => Promise<void>;
  snoozeAlert: (id: string, minutes: number) => Promise<void>;
  batchMarkRead: (ids: string[]) => Promise<void>;

  // Panel
  isOpen: boolean;
  activeTab: 'chat' | 'alerts';
  togglePanel: () => void;
  setOpen: (open: boolean) => void;
  setActiveTab: (tab: 'chat' | 'alerts') => void;

  // Commands
  commands: QuickCommand[];
  executeCommand: (commandId: string) => void;
}

let pollIntervalId: ReturnType<typeof setInterval> | null = null;

export const useCopilotStore = create<CopilotState>((set, get) => ({
  // Chat
  messages: [],
  isTyping: false,
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setTyping: (typing) => set({ isTyping: typing }),
  clearMessages: () => set({ messages: [] }),

  sendMessage: async (message: string) => {
    const { addMessage, setTyping } = get();

    // 添加用户消息
    addMessage({
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date(),
    });

    setTyping(true);

    try {
      // 调用后端 AI chat API
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = (await (trpc as any).ai.chat.mutate({
        message,
        conversationHistory: get().messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      })) as {
        reply: string;
        suggestions: string[];
        actions: Array<{ type: string; target: string; label: string; payload?: Record<string, unknown> }>;
        intent: string;
        confidence: number;
      };

      // 构建AI响应消息
      const aiMessage: CopilotMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: result.reply,
        timestamp: new Date(),
      };

      // 添加建议作为操作按钮
      if (result.suggestions && result.suggestions.length > 0) {
        aiMessage.actions = result.suggestions.map((suggestion: string, index: number) => ({
          id: `suggestion-${index}`,
          label: suggestion,
          type: index === 0 ? 'primary' as const : 'secondary' as const,
          action: 'suggestion',
          payload: { text: suggestion },
        }));
      }

      // 如果有导航操作，添加为操作按钮
      if (result.actions && result.actions.length > 0) {
        if (!aiMessage.actions) aiMessage.actions = [];
        for (const action of result.actions) {
          aiMessage.actions.push({
            id: `action-${action.type}`,
            label: action.label,
            type: 'primary' as const,
            action: action.type,
            payload: { target: action.target },
          });
        }
      }

      addMessage(aiMessage);
    } catch {
      // 降级到本地模拟响应
      addMessage({
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: `收到您的消息「${message}」，正在处理中...`,
        timestamp: new Date(),
        actions: [
          { id: 'confirm', label: '确认', type: 'primary', action: 'confirm' },
          { id: 'modify', label: '修改', type: 'secondary', action: 'modify' },
        ],
      });
    } finally {
      setTyping(false);
    }
  },

  generateContent: async (input: GenerateContentInput) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = (await (trpc as any).ai.generateContent.mutate({
        modelId: input.modelId,
        style: input.style,
        channel: input.channel,
        keywords: input.keywords,
      })) as GeneratedContentResult;
      return result;
    } catch {
      // 降级到本地模板
      throw new Error('内容生成失败，请稍后重试');
    }
  },

  // Alerts
  alerts: [],
  unreadCount: 0,
  alertStats: null,
  isRefreshing: false,

  addAlert: (alert) =>
    set((state) => ({
      alerts: [alert, ...state.alerts],
      unreadCount: state.unreadCount + (alert.isRead ? 0 : 1),
    })),

  markAlertRead: (id) =>
    set((state) => {
      const alert = state.alerts.find((a) => a.id === id);
      const wasUnread = alert && !alert.isRead;
      return {
        alerts: state.alerts.map((a) =>
          a.id === id ? { ...a, isRead: true } : a
        ),
        unreadCount: wasUnread ? state.unreadCount - 1 : state.unreadCount,
      };
    }),

  dismissAlert: (id) =>
    set((state) => {
      const alert = state.alerts.find((a) => a.id === id);
      const wasUnread = alert && !alert.isRead;
      return {
        alerts: state.alerts.filter((a) => a.id !== id),
        unreadCount: wasUnread ? state.unreadCount - 1 : state.unreadCount,
      };
    }),

  fetchAlerts: async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = (await (trpc as any).aiEvent.list.query({
        page: 1,
        pageSize: 50,
      })) as {
        items: Array<{
          id: string;
          type: string;
          priority: string;
          title: string;
          body: string;
          status: string;
          relatedType?: string | null;
          relatedId?: string | null;
          actionType?: string | null;
          actionPayload?: unknown;
          createdAt: string | Date;
        }>;
        total: number;
      };

      const alerts = result.items.map(mapAiEventToAlert);
      const unreadCount = alerts.filter((a) => !a.isRead).length;

      set({ alerts, unreadCount });

      // 同时获取统计
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const stats = (await (trpc as any).aiEvent.getAlertStats.query()) as AlertStats;
        set({ alertStats: stats });
      } catch {
        // 统计获取失败不影响主流程
      }
    } catch {
      // 降级到 mock 数据
      const state = get();
      if (state.alerts.length === 0) {
        const alerts = mockAlerts;
        const unreadCount = alerts.filter((a) => !a.isRead).length;
        set({ alerts, unreadCount, alertStats: mockAlertStats });
      }
    }
  },

  refreshAlerts: async () => {
    set({ isRefreshing: true });
    try {
      // 先触发后端评估
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (trpc as any).aiEvent.refresh.mutate();
      } catch {
        // 刷新评估失败不影响获取已有预警
      }
      // 重新获取预警列表
      await get().fetchAlerts();
    } finally {
      set({ isRefreshing: false });
    }
  },

  snoozeAlert: async (id, minutes) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (trpc as any).aiEvent.snooze.mutate({ id, minutes });
      // 标记为已读
      get().markAlertRead(id);
    } catch {
      // 降级到本地标记
      get().markAlertRead(id);
    }
  },

  batchMarkRead: async (ids) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (trpc as any).aiEvent.batchMarkRead.mutate({ ids });
    } catch {
      // 降级到本地标记
    }
    // 本地更新状态
    set((state) => {
      const updatedAlerts = state.alerts.map((a) =>
        ids.includes(a.id) ? { ...a, isRead: true } : a
      );
      const unreadCount = updatedAlerts.filter((a) => !a.isRead).length;
      return { alerts: updatedAlerts, unreadCount };
    });
  },

  // Panel
  isOpen: false,
  activeTab: 'chat',
  togglePanel: () => set((state) => ({ isOpen: !state.isOpen })),
  setOpen: (open) => set({ isOpen: open }),
  setActiveTab: (tab) => set({ activeTab: tab }),

  // Commands
  commands: defaultCommands,
  executeCommand: (commandId) => {
    const { commands, addMessage, setTyping, sendMessage } = get();
    const command = commands.find((c) => c.id === commandId);
    if (!command) return;

    // 使用 sendMessage 发送到后端
    sendMessage(command.command);
  },
}));

// 自动初始化：获取预警并启动轮询
if (typeof window !== 'undefined') {
  // 初始化获取
  useCopilotStore.getState().fetchAlerts();

  // 每60秒轮询
  pollIntervalId = setInterval(() => {
    useCopilotStore.getState().fetchAlerts();
  }, 60000);

  // 清理（虽然单页应用通常不需要）
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('beforeunload', () => {
      if (pollIntervalId) {
        clearInterval(pollIntervalId);
      }
    });
  }
}
