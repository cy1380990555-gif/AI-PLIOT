import { create } from 'zustand';
import type { CopilotMessage, AiAlert, QuickCommand } from '@/components/ai-copilot/types';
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

// 本地 mock 意图解析
function parseLocalIntent(message: string) {
  if (/写文案|生成内容|推广|营销文案|种草|帮我写|文案|创作/.test(message)) {
    return { intent: 'generate_content', label: '生成营销文案' };
  }
  if (/跟进线索|跟进客户|联系/.test(message)) {
    return { intent: 'follow_up_leads', label: '跟进线索' };
  }
  if (/数据|报告|统计|查看/.test(message)) {
    return { intent: 'query_data', label: '查询数据' };
  }
  if (/车型|摩托|查车/.test(message)) {
    return { intent: 'search_model', label: '查询车型' };
  }
  return { intent: 'unknown', label: '通用回复' };
}

// 本地 mock AI 回复
function generateLocalReply(message: string): { reply: string; suggestions: string[] } {
  const { intent } = parseLocalIntent(message);

  switch (intent) {
    case 'generate_content':
      return {
        reply: '好的，我来帮您生成营销文案！请选择车型、风格和目标渠道，我将为您生成3个版本的内容。您可以直接在营销页面的内容生成器中操作。',
        suggestions: ['打开内容生成器', '选择运动激情风格', '发布到公众号'],
      };
    case 'follow_up_leads':
      return {
        reply: '正在为您筛选待跟进线索...目前有3条超时未跟进的线索，建议优先处理高意向客户。',
        suggestions: ['查看线索列表', '生成分配方案', '发送跟进提醒'],
      };
    case 'query_data':
      return {
        reply: '正在为您查询本周数据概览：新增线索28条，转化率15.2%，内容发布12篇，总曝光量5.6万。',
        suggestions: ['查看详细报告', '对比上周数据', '导出数据'],
      };
    case 'search_model':
      return {
        reply: '为您找到以下热门车型：春风450SR（仿赛/450cc）、贝纳利502C（巡航/500cc）、QJMOTOR赛600（仿赛/600cc）。需要查看哪款车型的详细信息？',
        suggestions: ['查看450SR详情', '对比车型', '生成车型文案'],
      };
    default:
      return {
        reply: `我理解您说的是「${message}」。目前我支持以下功能：\n\n1. 生成营销文案 — 说"帮我写文案"\n2. 跟进线索 — 说"跟进超时线索"\n3. 查询数据 — 说"查看本周数据"\n4. 查询车型 — 说"查车型信息"`,
        suggestions: ['写文案', '跟进线索', '查车型', '看数据'],
      };
  }
}

// 本地 mock 内容生成
function generateLocalContent(input: GenerateContentInput): GeneratedContentResult {
  const modelMap: Record<string, { name: string; displacement: number; brand: string; features: string[] }> = {
    'model-1': { name: '450SR', displacement: 450, brand: '春风', features: ['270°曲轴引擎', 'Brembo制动', 'TFT仪表', '双通道ABS'] },
    'model-2': { name: '250SR', displacement: 250, brand: '春风', features: ['单缸水冷', '滑动离合', 'TFT彩屏', '轻量化车身'] },
    'model-3': { name: '502C', displacement: 500, brand: '贝纳利', features: ['双缸水冷', '贝尔塔造型', '大油箱', '低座高'] },
    'model-4': { name: '赛600', displacement: 600, brand: 'QJMOTOR', features: ['四缸引擎', '钢管编织车架', 'Marzocchi减震', 'Brembo卡钳'] },
    'model-5': { name: '300AC', displacement: 300, brand: '无极', features: ['单缸水冷', '复古造型', 'LED灯组', '轻巧灵活'] },
    'model-6': { name: 'UHR150', displacement: 150, brand: '豪爵', features: ['水冷两气门', 'CBS联动刹车', '大储物空间', '低油耗'] },
  };

  const model = modelMap[input.modelId] || { name: '未知车型', displacement: 250, brand: '未知', features: ['品质可靠', '动力充沛', '操控灵活'] };
  const f = model.features;
  const channelNames: Record<string, string> = { WECHAT_MP: '微信公众号', DOUYIN: '抖音', XIAOHONGSHU: '小红书', WECHAT_WORK: '企业微信' };
  const channelName = channelNames[input.channel] || input.channel;

  const styleTitleMap: Record<string, [string, string, string]> = {
    '运动激情': ['听见心跳，感受自由', '肾上腺素', '整条街都是你的赛道'],
    '科技质感': ['科技重塑驾驭', '智慧之选', '比你更懂你的骑行'],
    '生活态度': ['生活，本该如此自在', '日常小确幸', '通勤都变成享受了'],
  };
  const titles = styleTitleMap[input.style] || styleTitleMap['运动激情'];

  return {
    modelId: input.modelId,
    modelName: `${model.brand} ${model.name}`,
    style: input.style,
    channel: input.channel,
    versions: [
      {
        version: 'A',
        title: `${model.name} — ${titles[0]}`,
        body: `${model.displacement}cc的引擎在脚下苏醒，每一次拧动油门都是与风的对话。\n\n${model.name}，${f[0]}，${f[1]}，${f[2]}。\n\n这不是一台摩托车，这是一种态度——拒绝平庸，永远向前。\n\n${model.brand}，让每一次出发都值得期待。`,
        tags: [model.brand, model.name, input.style, channelName],
      },
      {
        version: 'B',
        title: `${model.name} | ${model.displacement}cc的${titles[1]}`,
        body: `你听，那是${model.displacement}cc引擎的低吼。\n\n${model.name}用${f[0]}告诉你什么叫真正的驾驶快感。${f[1]}让你在弯道中如鱼得水，${f[2]}则让每一次加速都心跳加速。\n\n生活不止眼前的苟且，还有${model.name}和远方。`,
        tags: [model.brand, model.name, '摩托车推荐', channelName],
      },
      {
        version: 'C',
        title: `骑上${model.name}，${titles[2]}`,
        body: `有人说，骑摩托车是为了自由。我说，骑${model.name}是为了证明自由是有速度的。\n\n${model.displacement}cc的澎湃动力，${f[0]}的精准操控，${f[1]}的极致安全，${f[2]}的视觉冲击——当你跨上它的那一刻，你就懂了。\n\n${model.brand}，为热爱而生。`,
        tags: [model.brand, model.name, '骑行', channelName],
      },
    ],
    generatedAt: new Date().toISOString(),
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

    addMessage({
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date(),
    });

    setTyping(true);

    try {
      // 使用本地 mock 回复
      const result = generateLocalReply(message);

      const aiMessage: CopilotMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: result.reply,
        timestamp: new Date(),
        actions: result.suggestions.map((suggestion, index) => ({
          id: `suggestion-${index}`,
          label: suggestion,
          type: index === 0 ? 'primary' as const : 'secondary' as const,
          action: 'suggestion',
          payload: { text: suggestion },
        })),
      };

      addMessage(aiMessage);
    } catch {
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
    // 模拟网络延迟
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return generateLocalContent(input);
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
    // 使用 mock 数据
    const state = get();
    if (state.alerts.length === 0) {
      const alerts = mockAlerts;
      const unreadCount = alerts.filter((a) => !a.isRead).length;
      set({ alerts, unreadCount, alertStats: mockAlertStats });
    }
  },

  refreshAlerts: async () => {
    set({ isRefreshing: true });
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const alerts = mockAlerts;
      const unreadCount = alerts.filter((a) => !a.isRead).length;
      set({ alerts, unreadCount, alertStats: mockAlertStats });
    } finally {
      set({ isRefreshing: false });
    }
  },

  snoozeAlert: async (id, _minutes) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    get().markAlertRead(id);
  },

  batchMarkRead: async (ids) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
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
    const { commands, sendMessage } = get();
    const command = commands.find((c) => c.id === commandId);
    if (!command) return;
    sendMessage(command.command);
  },
}));

// 自动初始化：获取预警并启动轮询
if (typeof window !== 'undefined') {
  useCopilotStore.getState().fetchAlerts();

  pollIntervalId = setInterval(() => {
    useCopilotStore.getState().fetchAlerts();
  }, 60000);

  if (typeof window.addEventListener === 'function') {
    window.addEventListener('beforeunload', () => {
      if (pollIntervalId) {
        clearInterval(pollIntervalId);
      }
    });
  }
}
