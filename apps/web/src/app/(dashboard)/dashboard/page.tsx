'use client';

import { useMemo } from 'react';
import {
  TrendingUp,
  Users,
  FileText,
  AlertTriangle,
  PenLine,
  UserCheck,
  Bike,
  BarChart3,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCopilotStore } from '@/stores/copilot-store';

const quickActions = [
  { label: '写文案', icon: PenLine, commandId: 'cmd-write-copy' },
  { label: '跟进线索', icon: UserCheck, commandId: 'cmd-follow-lead' },
  { label: '查车型', icon: Bike, commandId: 'cmd-query-vehicle' },
  { label: '生成报告', icon: BarChart3, commandId: 'cmd-gen-report' },
];

const alertTypeColors: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400',
  suggestion: 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
};

const alertTypeLabels: Record<string, string> = {
  urgent: '紧急',
  warning: '警告',
  suggestion: '建议',
  info: '通知',
};

const recentActivities = [
  {
    id: '1',
    action: '发布了小红书种草文案',
    user: '王小红',
    time: '15分钟前',
    type: 'marketing',
  },
  {
    id: '2',
    action: '跟进客户「李明」- 安排试驾',
    user: '张销售',
    time: '32分钟前',
    type: 'sales',
  },
  {
    id: '3',
    action: '更新了春风450SR车型资料',
    user: '系统',
    time: '1小时前',
    type: 'system',
  },
  {
    id: '4',
    action: '创建了「618大促」营销活动',
    user: '王小红',
    time: '2小时前',
    type: 'marketing',
  },
  {
    id: '5',
    action: '完成客户「赵强」签约 - QJ赛600',
    user: '张销售',
    time: '3小时前',
    type: 'sales',
  },
];

const activityTypeColors: Record<string, string> = {
  marketing: 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400',
  sales: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
  system: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
};

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return '刚刚';
  if (diffMin < 60) return `${diffMin}分钟前`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}小时前`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}天前`;
}

export default function DashboardPage() {
  const {
    alerts,
    unreadCount,
    alertStats,
    executeCommand,
    setOpen,
    setActiveTab,
  } = useCopilotStore();

  const today = new Date();
  const dateStr = today.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  // 从 store 获取真实数据
  const urgentCount = alertStats?.urgentCount ?? alerts.filter((a) => a.type === 'urgent' && !a.isRead).length;
  const recentAlertsFromStore = useMemo(
    () => alerts.filter((a) => !a.isRead).slice(0, 5),
    [alerts]
  );

  const insightCards = [
    {
      title: '今日新增线索',
      value: '23',
      trend: '+12%',
      trendUp: true,
      subtitle: '较昨日',
      icon: TrendingUp,
      color: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/30',
    },
    {
      title: '待跟进线索',
      value: '47',
      trend: 'AI建议',
      trendUp: true,
      subtitle: '5条高优先级',
      icon: Users,
      color: 'text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-950/30',
    },
    {
      title: '内容发布',
      value: '8',
      trend: '本周',
      trendUp: true,
      subtitle: '3篇待审核',
      icon: FileText,
      color: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30',
    },
    {
      title: 'AI预警',
      value: String(unreadCount),
      trend: '查看',
      trendUp: false,
      subtitle: urgentCount > 0 ? `${urgentCount}条紧急` : '暂无紧急',
      icon: AlertTriangle,
      color: urgentCount > 0
        ? 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/30'
        : 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/30',
    },
  ];

  const handleQuickAction = (commandId: string) => {
    setOpen(true);
    setActiveTab('chat');
    executeCommand(commandId);
  };

  const handleViewAlerts = () => {
    setOpen(true);
    setActiveTab('alerts');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            早上好，李明远 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{dateStr}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="size-3" />
            AI助手在线
          </Badge>
        </div>
      </div>

      {/* AI Insight Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {insightCards.map((card) => (
          <Card
            key={card.title}
            className="relative overflow-hidden cursor-pointer"
            onClick={card.title === 'AI预警' ? handleViewAlerts : undefined}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`rounded-lg p-1.5 ${card.color}`}>
                <card.icon className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold">{card.value}</span>
                <span
                  className={`flex items-center text-xs font-medium ${
                    card.trendUp
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {card.trendUp ? (
                    <ArrowUpRight className="size-3" />
                  ) : (
                    <ArrowDownRight className="size-3" />
                  )}
                  {card.trend}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {card.subtitle}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">
          快捷操作
        </h2>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action) => (
            <Button
              key={action.commandId}
              variant="outline"
              size="lg"
              className="gap-2"
              onClick={() => handleQuickAction(action.commandId)}
            >
              <action.icon className="size-4" />
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent AI Alerts */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-amber-500" />
                AI预警通知
              </CardTitle>
              <Button
                variant="ghost"
                size="xs"
                onClick={handleViewAlerts}
                className="text-muted-foreground"
              >
                查看全部
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentAlertsFromStore.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <AlertTriangle className="mb-2 size-8 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">暂无未读预警</p>
              </div>
            ) : (
              recentAlertsFromStore.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50 cursor-pointer"
                  onClick={handleViewAlerts}
                >
                  <span
                    className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      alertTypeColors[alert.type]
                    }`}
                  >
                    {alertTypeLabels[alert.type] ?? alert.type}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                      {alert.description}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatTimeAgo(alert.timestamp)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="size-4 text-blue-500" />
              最近动态
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={activity.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                        activityTypeColors[activity.type]
                      }`}
                    >
                      {activity.type === 'marketing'
                        ? '营销'
                        : activity.type === 'sales'
                          ? '销售'
                          : '系统'}
                    </span>
                    {index < recentActivities.length - 1 && (
                      <div className="mt-1.5 h-full w-px bg-border" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 pb-4">
                    <p className="text-sm">
                      <span className="font-medium">{activity.user}</span>{' '}
                      {activity.action}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
