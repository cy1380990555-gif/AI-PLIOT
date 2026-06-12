import type { CopilotMessage, AiAlert, QuickCommand } from '@/components/ai-copilot/types';

export const mockMessages: CopilotMessage[] = [
  {
    id: 'msg-1',
    role: 'user',
    content: '/写文案 为新款踏板摩托车写一篇小红书种草文案',
    timestamp: new Date(Date.now() - 300000),
  },
  {
    id: 'msg-2',
    role: 'assistant',
    content:
      '好的，我为您生成了一篇小红书种草文案，目标人群为城市通勤年轻女性，突出轻便、时尚、省油三大卖点：',
    timestamp: new Date(Date.now() - 280000),
    cards: [
      {
        id: 'card-1',
        type: 'content-preview',
        title: '小红书种草文案',
        data: {
          platform: '小红书',
          content:
            '🛵 姐妹们！终于找到通勤神器了！\n\n这辆踏板摩托真的绝了，车身超轻，我158的小个子也能轻松驾驭～\n\n✨ 颜值在线：莫兰迪色系，拍照超出片\n✨ 省油王者：百公里1.8L，月通勤不到100块\n✨ 储物满分：座桶放头盔+包包毫无压力\n\n上班不堵车，周末还能兜风，真的爱了！\n\n#踏板摩托 #通勤神器 #女生骑行',
          wordCount: 128,
          tone: '活泼种草',
        },
      },
    ],
    actions: [
      { id: 'publish', label: '发布', type: 'primary', action: 'publish' },
      { id: 'edit', label: '修改', type: 'secondary', action: 'edit' },
      { id: 'regenerate', label: '重新生成', type: 'secondary', action: 'regenerate' },
    ],
  },
  {
    id: 'msg-3',
    role: 'user',
    content: '再帮我加一条抖音短视频脚本',
    timestamp: new Date(Date.now() - 200000),
  },
  {
    id: 'msg-4',
    role: 'assistant',
    content: '已为您生成抖音短视频脚本，15秒快节奏风格：',
    timestamp: new Date(Date.now() - 180000),
    cards: [
      {
        id: 'card-2',
        type: 'content-preview',
        title: '抖音短视频脚本',
        data: {
          platform: '抖音',
          content:
            '[0-3秒] 第一人称骑行视角，穿过早高峰车流\n[3-6秒] 停车，摘头盔，露出精致妆容\n[6-10秒] 特写：仪表盘/储物空间/配色\n[10-15秒] 夕阳下骑行远景 + 品牌Slogan\n\nBGM：热门卡点音乐\n文案：上班路上最靓的仔，下班路上最自由的风',
          duration: '15秒',
          style: '快节奏卡点',
        },
      },
    ],
    actions: [
      { id: 'publish', label: '发布', type: 'primary', action: 'publish' },
      { id: 'edit', label: '修改', type: 'secondary', action: 'edit' },
    ],
  },
];

export const mockAlerts: AiAlert[] = [
  {
    id: 'alert-1',
    type: 'urgent',
    priority: 'urgent',
    title: '3条线索跟进超时',
    description: '客户「张伟」已超时4小时未跟进，意向车型CB400X，来源：抖音留资。超时未跟进的线索转化率会降低60%，建议优先处理',
    timestamp: new Date(Date.now() - 600000),
    actions: [
      { id: 'follow', label: '立即跟进', type: 'primary', action: 'follow_lead' },
      { id: 'assign', label: '分配给他人', type: 'secondary', action: 'assign_lead' },
    ],
    relatedType: 'Lead',
    relatedId: 'lead-001',
    isRead: false,
  },
  {
    id: 'alert-2',
    type: 'urgent',
    priority: 'high',
    title: '2条高意向线索待跟进',
    description: '客户「李明」评分92分，24小时内无任何互动。高意向客户需要及时响应，建议立即安排试驾或报价',
    timestamp: new Date(Date.now() - 1200000),
    actions: [
      { id: 'follow', label: '立即跟进', type: 'primary', action: 'follow_lead' },
      { id: 'assign', label: '分配给他人', type: 'secondary', action: 'assign_lead' },
    ],
    relatedType: 'Lead',
    relatedId: 'lead-002',
    isRead: false,
  },
  {
    id: 'alert-3',
    type: 'warning',
    priority: 'high',
    title: '3位客户存在流失风险',
    description: '近30天数据显示，有3位活跃客户的互动频次下降超过50%，其中1位已连续15天无任何互动。建议通过关怀回访、专属优惠等方式挽回',
    timestamp: new Date(Date.now() - 1800000),
    actions: [
      { id: 'retain', label: '挽回客户', type: 'primary', action: 'retain_customer' },
      { id: 'detail', label: '查看详情', type: 'secondary', action: 'view_detail' },
    ],
    relatedType: 'Customer',
    isRead: false,
  },
  {
    id: 'alert-4',
    type: 'info',
    priority: 'high',
    title: '今日2篇内容待发布',
    description: '「618大促抖音短视频脚本」计划今日发布，当前状态为审核中。请尽快完成审核并发布，避免错过最佳发布时段',
    timestamp: new Date(Date.now() - 2400000),
    actions: [
      { id: 'generate', label: '生成内容', type: 'primary', action: 'generate_content' },
      { id: 'dismiss', label: '忽略', type: 'secondary', action: 'dismiss' },
    ],
    relatedType: 'Content',
    isRead: false,
  },
  {
    id: 'alert-5',
    type: 'suggestion',
    priority: 'medium',
    title: '5条线索7天以上未互动',
    description: '有5条线索超过7天没有任何互动记录，长期沉默的线索流失风险极高。建议通过发送车型资讯、邀约到店试驾等方式重新激活',
    timestamp: new Date(Date.now() - 3600000),
    actions: [
      { id: 'reactivate', label: '重新激活', type: 'primary', action: 'reactivate_leads' },
      { id: 'dismiss', label: '忽略', type: 'secondary', action: 'dismiss' },
    ],
    relatedType: 'Lead',
    isRead: false,
  },
  {
    id: 'alert-6',
    type: 'suggestion',
    priority: 'medium',
    title: '2篇内容互动率低于预期',
    description: '近期发布的内容中，有2篇互动率低于行业平均水平。建议优化标题吸引力、增加互动引导语，或尝试发布时段调整',
    timestamp: new Date(Date.now() - 5400000),
    actions: [
      { id: 'generate', label: '生成内容', type: 'primary', action: 'generate_content' },
      { id: 'dismiss', label: '忽略', type: 'secondary', action: 'dismiss' },
    ],
    relatedType: 'Content',
    isRead: false,
  },
  {
    id: 'alert-7',
    type: 'suggestion',
    priority: 'low',
    title: '周末骑行内容创作建议',
    description: '今天是周五，建议提前准备周末骑行相关内容。数据显示周末发布的骑行生活类内容互动率比工作日高出40%。推荐主题：周末骑行路线推荐、骑行装备清单',
    timestamp: new Date(Date.now() - 7200000),
    actions: [
      { id: 'generate', label: '生成内容', type: 'primary', action: 'generate_content' },
      { id: 'dismiss', label: '忽略', type: 'secondary', action: 'dismiss' },
    ],
    relatedType: 'Content',
    isRead: true,
  },
  {
    id: 'alert-8',
    type: 'info',
    priority: 'low',
    title: '新车型资料已更新',
    description: '2025款CF400GT参数已入库，可使用 /查车型 查询最新信息',
    timestamp: new Date(Date.now() - 10800000),
    isRead: true,
  },
  {
    id: 'alert-9',
    type: 'warning',
    priority: 'high',
    title: '本周线索转化率下降',
    description: '本周线索转化率为12.3%，较上周下降3.2%，建议关注线索跟进时效',
    timestamp: new Date(Date.now() - 14400000),
    actions: [
      { id: 'detail', label: '查看详情', type: 'primary', action: 'view_detail' },
      { id: 'optimize', label: '优化建议', type: 'secondary', action: 'optimize' },
    ],
    relatedType: 'Lead',
    isRead: true,
  },
  {
    id: 'alert-10',
    type: 'info',
    priority: 'medium',
    title: '内容发布建议',
    description: '今日是小满节气，建议发布节气相关营销内容，预计互动率提升30%',
    timestamp: new Date(Date.now() - 18000000),
    actions: [
      { id: 'generate', label: '生成内容', type: 'primary', action: 'generate_content' },
      { id: 'dismiss', label: '忽略', type: 'secondary', action: 'dismiss' },
    ],
    relatedType: 'Content',
    isRead: true,
  },
];

// ==================== 预警统计 Mock 数据 ====================

export const mockAlertStats = {
  totalCount: 10,
  unreadCount: 6,
  urgentCount: 1,
  highCount: 3,
  mediumCount: 1,
  lowCount: 1,
  byType: {
    alert: 4,
    suggestion: 3,
    notification: 2,
  },
};

// ==================== 内容管理相关类型 ====================

export type ContentChannel = 'WECHAT_MP' | 'DOUYIN' | 'XIAOHONGSHU' | 'WECHAT_WORK';
export type ContentStatus = 'DRAFT' | 'REVIEWING' | 'APPROVED' | 'PUBLISHED' | 'REJECTED';
export type ContentType = 'COPYWRITING' | 'IMAGE' | 'VIDEO' | 'ARTICLE' | 'POSTER';

export interface ContentListItem {
  id: string;
  title: string;
  type: ContentType;
  status: ContentStatus;
  channels: ContentChannel[];
  style?: string;
  modelId?: string;
  modelName?: string;
  body: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  contentId: string;
  title: string;
  channel: ContentChannel;
  status: ContentStatus;
  type: ContentType;
  scheduledAt: string; // ISO date string
}

// ==================== 内容列表 Mock 数据 ====================

export const mockContentItems: ContentListItem[] = [
  {
    id: 'content-1',
    title: '春风450SR新品上市种草文案',
    type: 'COPYWRITING',
    status: 'PUBLISHED',
    channels: ['XIAOHONGSHU'],
    style: '运动激情',
    modelId: 'model-1',
    modelName: '春风 450SR',
    body: '🛵 450cc的引擎在脚下苏醒。270°曲轴引擎，Brembo制动，TFT仪表，双通道ABS。春风450SR，为热爱而生。',
    tags: ['春风', '450SR', '运动激情', '小红书'],
    createdAt: '2025-06-12 10:30',
    updatedAt: '2025-06-12 15:00',
  },
  {
    id: 'content-2',
    title: '618大促抖音短视频脚本',
    type: 'VIDEO',
    status: 'REVIEWING',
    channels: ['DOUYIN'],
    style: '运动激情',
    modelId: 'model-2',
    modelName: '春风 250SR',
    body: '[0-3秒] 第一人称骑行视角，穿过早高峰车流\n[3-6秒] 停车，摘头盔\n[6-10秒] 特写：仪表盘/储物空间\n[10-15秒] 夕阳下骑行远景 + 618优惠信息',
    tags: ['618', '抖音', '短视频', '促销'],
    createdAt: '2025-06-12 09:15',
    updatedAt: '2025-06-12 09:15',
  },
  {
    id: 'content-3',
    title: '踏板摩托车通勤攻略',
    type: 'ARTICLE',
    status: 'DRAFT',
    channels: ['WECHAT_MP'],
    style: '生活态度',
    modelId: 'model-6',
    modelName: '豪爵 UHR150',
    body: '城市通勤，踏板摩托车是最优解。省油、灵活、停车方便，每天通勤成本不到10元...',
    tags: ['踏板', '通勤', '攻略', '公众号'],
    createdAt: '2025-06-11 16:00',
    updatedAt: '2025-06-11 16:00',
  },
  {
    id: 'content-4',
    title: '周末骑行活动招募海报',
    type: 'POSTER',
    status: 'APPROVED',
    channels: ['WECHAT_WORK', 'WECHAT_MP'],
    style: '生活态度',
    modelId: 'model-3',
    modelName: '贝纳利 502C',
    body: '周末骑行活动招募 | 贝纳利502C车主专属\n时间：6月15日 8:00\n路线：城市→山间→湖畔\n报名方式：扫码入群',
    tags: ['骑行活动', '招募', '海报'],
    createdAt: '2025-06-11 14:20',
    updatedAt: '2025-06-12 10:00',
  },
  {
    id: 'content-5',
    title: '贝纳利502C长途摩旅分享',
    type: 'ARTICLE',
    status: 'PUBLISHED',
    channels: ['XIAOHONGSHU', 'WECHAT_MP'],
    style: '生活态度',
    modelId: 'model-3',
    modelName: '贝纳利 502C',
    body: '3000公里长途摩旅纪实，贝纳利502C用实力告诉你什么叫巡航之王...',
    tags: ['贝纳利', '502C', '摩旅', '长途'],
    createdAt: '2025-06-10 11:00',
    updatedAt: '2025-06-10 18:30',
  },
  {
    id: 'content-6',
    title: 'QJMOTOR赛600赛道体验视频',
    type: 'VIDEO',
    status: 'REJECTED',
    channels: ['DOUYIN', 'XIAOHONGSHU'],
    style: '运动激情',
    modelId: 'model-4',
    modelName: 'QJMOTOR 赛600',
    body: '四缸引擎的咆哮，赛道上的极致体验。QJMOTOR赛600，用速度说话。',
    tags: ['QJMOTOR', '赛600', '赛道', '四缸'],
    createdAt: '2025-06-09 15:30',
    updatedAt: '2025-06-10 09:00',
  },
  {
    id: 'content-7',
    title: '无极300AC复古街车评测',
    type: 'ARTICLE',
    status: 'DRAFT',
    channels: ['WECHAT_MP'],
    style: '科技质感',
    modelId: 'model-5',
    modelName: '无极 300AC',
    body: '复古造型下藏着现代科技，无极300AC深度评测。单缸水冷引擎，复古造型，LED灯组...',
    tags: ['无极', '300AC', '复古', '街车', '评测'],
    createdAt: '2025-06-09 10:00',
    updatedAt: '2025-06-09 10:00',
  },
  {
    id: 'content-8',
    title: '豪爵UHR150产品图片集',
    type: 'IMAGE',
    status: 'APPROVED',
    channels: ['XIAOHONGSHU'],
    style: '科技质感',
    modelId: 'model-6',
    modelName: '豪爵 UHR150',
    body: '豪爵UHR150高清产品图集，包含多角度实拍、细节特写、配色展示。',
    tags: ['豪爵', 'UHR150', '踏板', '产品图'],
    createdAt: '2025-06-08 14:00',
    updatedAt: '2025-06-09 11:00',
  },
  {
    id: 'content-9',
    title: '夏季骑行装备推荐文案',
    type: 'COPYWRITING',
    status: 'REVIEWING',
    channels: ['DOUYIN', 'XIAOHONGSHU', 'WECHAT_MP'],
    style: '生活态度',
    body: '夏日骑行，装备先行。从头盔到手套，从骑行服到骑行靴，这份清单帮你搞定所有装备。',
    tags: ['骑行装备', '夏季', '推荐', '安全'],
    createdAt: '2025-06-08 09:30',
    updatedAt: '2025-06-11 16:00',
  },
  {
    id: 'content-10',
    title: '父亲节特惠活动海报',
    type: 'POSTER',
    status: 'DRAFT',
    channels: ['WECHAT_MP', 'WECHAT_WORK'],
    style: '生活态度',
    body: '父亲节特惠 | 带老爸一起骑行\n活动时间：6月15日-6月18日\n精选车型限时优惠，最高立减3000元',
    tags: ['父亲节', '活动', '优惠', '海报'],
    createdAt: '2025-06-07 11:00',
    updatedAt: '2025-06-07 11:00',
  },
  {
    id: 'content-11',
    title: '春风450SR赛道日视频花絮',
    type: 'VIDEO',
    status: 'PUBLISHED',
    channels: ['DOUYIN'],
    style: '运动激情',
    modelId: 'model-1',
    modelName: '春风 450SR',
    body: '春风450SR赛道日精彩花絮，感受270°曲轴引擎的咆哮！',
    tags: ['春风', '450SR', '赛道日', '花絮'],
    createdAt: '2025-06-06 16:00',
    updatedAt: '2025-06-07 10:00',
  },
  {
    id: 'content-12',
    title: '新手选车指南：250cc入门推荐',
    type: 'ARTICLE',
    status: 'APPROVED',
    channels: ['WECHAT_MP', 'XIAOHONGSHU'],
    style: '科技质感',
    modelId: 'model-2',
    modelName: '春风 250SR',
    body: '新手入门不知道选什么车？250cc排量是最适合入门的黄金排量。今天为你推荐三款热门250cc车型...',
    tags: ['新手', '选车', '250cc', '入门', '指南'],
    createdAt: '2025-06-05 13:00',
    updatedAt: '2025-06-06 09:00',
  },
];

// ==================== 日历 Mock 数据 ====================

function getWeekDates(): Date[] {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);
  monday.setHours(0, 0, 0, 0);

  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

const weekDates = getWeekDates();

export const mockCalendarEvents: CalendarEvent[] = [
  // 周一
  {
    id: 'cal-1',
    contentId: 'content-1',
    title: '450SR种草文案',
    channel: 'XIAOHONGSHU',
    status: 'PUBLISHED',
    type: 'COPYWRITING',
    scheduledAt: weekDates[0].toISOString(),
  },
  {
    id: 'cal-2',
    contentId: 'content-8',
    title: 'UHR150产品图集',
    channel: 'XIAOHONGSHU',
    status: 'APPROVED',
    type: 'IMAGE',
    scheduledAt: weekDates[0].toISOString(),
  },
  // 周二
  {
    id: 'cal-3',
    contentId: 'content-2',
    title: '618短视频脚本',
    channel: 'DOUYIN',
    status: 'REVIEWING',
    type: 'VIDEO',
    scheduledAt: weekDates[1].toISOString(),
  },
  // 周三
  {
    id: 'cal-4',
    contentId: 'content-3',
    title: '踏板通勤攻略',
    channel: 'WECHAT_MP',
    status: 'DRAFT',
    type: 'ARTICLE',
    scheduledAt: weekDates[2].toISOString(),
  },
  // 周四
  {
    id: 'cal-5',
    contentId: 'content-4',
    title: '周末骑行招募',
    channel: 'WECHAT_WORK',
    status: 'APPROVED',
    type: 'POSTER',
    scheduledAt: weekDates[3].toISOString(),
  },
  {
    id: 'cal-6',
    contentId: 'content-9',
    title: '骑行装备推荐',
    channel: 'DOUYIN',
    status: 'REVIEWING',
    type: 'COPYWRITING',
    scheduledAt: weekDates[3].toISOString(),
  },
  // 周五
  {
    id: 'cal-7',
    contentId: 'content-10',
    title: '父亲节活动海报',
    channel: 'WECHAT_MP',
    status: 'DRAFT',
    type: 'POSTER',
    scheduledAt: weekDates[4].toISOString(),
  },
  {
    id: 'cal-8',
    contentId: 'content-5',
    title: '502C摩旅分享',
    channel: 'XIAOHONGSHU',
    status: 'PUBLISHED',
    type: 'ARTICLE',
    scheduledAt: weekDates[4].toISOString(),
  },
  // 周六 - 空
  // 周日 - 空
];

// ==================== 渠道和状态映射 ====================

export const channelLabels: Record<ContentChannel, string> = {
  WECHAT_MP: '公众号',
  DOUYIN: '抖音',
  XIAOHONGSHU: '小红书',
  WECHAT_WORK: '企业微信',
};

export const channelColors: Record<ContentChannel, string> = {
  WECHAT_MP: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
  DOUYIN: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400',
  XIAOHONGSHU: 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400',
  WECHAT_WORK: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
};

export const channelBorderColors: Record<ContentChannel, string> = {
  WECHAT_MP: 'border-l-emerald-500',
  DOUYIN: 'border-l-purple-500',
  XIAOHONGSHU: 'border-l-rose-500',
  WECHAT_WORK: 'border-l-blue-500',
};

export const statusLabels: Record<ContentStatus, string> = {
  DRAFT: '草稿',
  REVIEWING: '审核中',
  APPROVED: '已通过',
  PUBLISHED: '已发布',
  REJECTED: '已拒绝',
};

export const statusColors: Record<ContentStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  REVIEWING: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
  APPROVED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
  PUBLISHED: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
  REJECTED: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400',
};

export const typeLabels: Record<ContentType, string> = {
  COPYWRITING: '文案',
  IMAGE: '图片',
  VIDEO: '视频',
  ARTICLE: '文章',
  POSTER: '海报',
};

export const typeColors: Record<ContentType, string> = {
  COPYWRITING: 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400',
  IMAGE: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30 dark:text-sky-400',
  VIDEO: 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400',
  ARTICLE: 'bg-teal-100 text-teal-700 dark:bg-teal-950/30 dark:text-teal-400',
  POSTER: 'bg-pink-100 text-pink-700 dark:bg-pink-950/30 dark:text-pink-400',
};

export const mockCommands: QuickCommand[] = [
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
