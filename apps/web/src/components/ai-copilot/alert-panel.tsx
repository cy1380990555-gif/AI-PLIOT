'use client';

import { useState, useMemo, useCallback } from 'react';
import { Bell, RefreshCw, CheckCheck, Filter, AlertTriangle, Lightbulb, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useCopilotStore } from '@/stores/copilot-store';
import { AlertCard } from './alert-card';
import type { AiAlert } from './types';

type TypeFilter = 'all' | 'urgent' | 'suggestion' | 'info';
type ReadFilter = 'all' | 'unread' | 'read';

const typeFilterOptions: { value: TypeFilter; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: 'all', label: '全部', icon: Bell },
  { value: 'urgent', label: '预警', icon: AlertTriangle },
  { value: 'suggestion', label: '建议', icon: Lightbulb },
  { value: 'info', label: '通知', icon: Info },
];

function getDateGroup(date: Date): string {
  const now = new Date();
  const alertDate = new Date(date);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 86400000);
  const alertDay = new Date(alertDate.getFullYear(), alertDate.getMonth(), alertDate.getDate());

  if (alertDay.getTime() === today.getTime()) return '今天';
  if (alertDay.getTime() === yesterday.getTime()) return '昨天';
  return '更早';
}

export function AlertPanel() {
  const {
    alerts,
    unreadCount,
    alertStats,
    markAlertRead,
    dismissAlert,
    batchMarkRead,
    refreshAlerts,
    isRefreshing,
  } = useCopilotStore();

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [readFilter, setReadFilter] = useState<ReadFilter>('unread');

  const filteredAlerts = useMemo(() => {
    let result = [...alerts];

    // 类型筛选
    if (typeFilter !== 'all') {
      result = result.filter((a) => a.type === typeFilter);
    }

    // 已读/未读筛选
    if (readFilter === 'unread') {
      result = result.filter((a) => !a.isRead);
    } else if (readFilter === 'read') {
      result = result.filter((a) => a.isRead);
    }

    return result;
  }, [alerts, typeFilter, readFilter]);

  // 按日期分组
  const groupedAlerts = useMemo(() => {
    const groups: Record<string, AiAlert[]> = {};
    for (const alert of filteredAlerts) {
      const group = getDateGroup(alert.timestamp);
      if (!groups[group]) groups[group] = [];
      groups[group].push(alert);
    }
    return groups;
  }, [filteredAlerts]);

  const groupOrder = ['今天', '昨天', '更早'];

  const handleMarkAllRead = useCallback(() => {
    const unreadIds = alerts.filter((a) => !a.isRead).map((a) => a.id);
    if (unreadIds.length > 0) {
      batchMarkRead(unreadIds);
    }
  }, [alerts, batchMarkRead]);

  const handleRefresh = useCallback(() => {
    refreshAlerts();
  }, [refreshAlerts]);

  const handleAlertAction = useCallback(
    (alertId: string, actionId: string) => {
      // eslint-disable-next-line no-console
      console.log('Alert action:', { alertId, actionId });
    },
    []
  );

  const urgentCount = alertStats?.urgentCount ?? alerts.filter((a) => a.type === 'urgent' && !a.isRead).length;

  return (
    <div className="flex h-full flex-col">
      {/* 统计摘要 */}
      <div className="border-b border-border px-3 py-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {urgentCount > 0 && (
              <div className="flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 dark:bg-red-950/30">
                <AlertTriangle className="size-3.5 text-red-500" />
                <span className="text-xs font-medium text-red-600 dark:text-red-400">
                  {urgentCount} 紧急
                </span>
              </div>
            )}
            <div className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
              <Bell className="size-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">
                {unreadCount} 未读
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="xs"
              className="gap-1 text-muted-foreground"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck className="size-3" />
              全部已读
            </Button>
            <Button
              variant="ghost"
              size="xs"
              className="gap-1 text-muted-foreground"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={cn('size-3', isRefreshing && 'animate-spin')} />
              刷新
            </Button>
          </div>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
        <Filter className="size-3.5 text-muted-foreground" />
        {typeFilterOptions.map((opt) => (
          <button
            key={opt.value}
            className={cn(
              'rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors',
              typeFilter === opt.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            )}
            onClick={() => setTypeFilter(opt.value)}
          >
            {opt.label}
          </button>
        ))}
        <div className="mx-1 h-4 w-px bg-border" />
        <button
          className={cn(
            'rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors',
            readFilter === 'unread'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:text-foreground'
          )}
          onClick={() => setReadFilter(readFilter === 'unread' ? 'all' : 'unread')}
        >
          未读
        </button>
      </div>

      {/* 预警列表 */}
      <ScrollArea className="flex-1">
        <div className="p-3">
          {filteredAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Bell className="mb-3 size-10 text-muted-foreground/30" />
              <p className="text-sm font-medium text-muted-foreground">
                {readFilter === 'unread' ? '没有未读预警' : '暂无预警通知'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground/60">
                AI会持续监控并主动推送重要提醒
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {groupOrder.map((group) => {
                const groupAlerts = groupedAlerts[group];
                if (!groupAlerts || groupAlerts.length === 0) return null;

                return (
                  <div key={group}>
                    <div className="mb-2 flex items-center gap-2">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {group}
                      </span>
                      <div className="h-px flex-1 bg-border" />
                      <Badge variant="outline" className="text-[10px]">
                        {groupAlerts.length}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      {groupAlerts.map((alert) => (
                        <AlertCard
                          key={alert.id}
                          alert={alert}
                          onAction={(actionId) =>
                            handleAlertAction(alert.id, actionId)
                          }
                          onMarkRead={markAlertRead}
                          onDismiss={dismissAlert}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
