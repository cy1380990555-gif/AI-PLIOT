// AI Copilot 消息类型
export type CopilotMessageRole = 'user' | 'assistant' | 'system';

export interface CopilotMessage {
  id: string;
  role: CopilotMessageRole;
  content: string;
  timestamp: Date;
  // 交互式元素
  actions?: CopilotAction[];
  // 结构化内容卡片
  cards?: CopilotCard[];
  // 加载状态
  isLoading?: boolean;
}

export interface CopilotAction {
  id: string;
  label: string;
  type: 'primary' | 'secondary' | 'destructive';
  action: string; // action identifier
  payload?: Record<string, unknown>;
}

export type CopilotCardType = 'content-preview' | 'lead-profile' | 'alert' | 'confirm' | 'data-chart' | 'vehicle-spec';

export interface CopilotCard {
  id: string;
  type: CopilotCardType;
  title: string;
  data: Record<string, unknown>;
}

// AI 预警事件
export interface AiAlert {
  id: string;
  type: 'urgent' | 'warning' | 'info' | 'suggestion';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  timestamp: Date;
  actions?: CopilotAction[];
  relatedType?: string;
  relatedId?: string;
  isRead?: boolean;
}

// 快捷指令
export interface QuickCommand {
  id: string;
  command: string; // e.g. "/写文案"
  label: string;   // e.g. "写文案"
  description: string;
  icon?: string;
  category: 'marketing' | 'sales' | 'service' | 'operation';
}

// AI 执行确认
export interface ExecutionConfirm {
  id: string;
  title: string;
  description: string;
  riskLevel: 'low' | 'medium' | 'high';
  items: ExecutionItem[];
}

export interface ExecutionItem {
  label: string;
  value: string;
  editable?: boolean;
}
