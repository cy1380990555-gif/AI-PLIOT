'use client';

import { useEffect, useRef, useCallback } from 'react';
import { Bell, AlertTriangle, Lightbulb, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCopilotStore } from '@/stores/copilot-store';
import type { AiAlert } from '@/components/ai-copilot/types';

const alertIcons: Record<AiAlert['type'], React.ComponentType<{ className?: string }>> = {
  urgent: AlertTriangle,
  warning: AlertTriangle,
  suggestion: Lightbulb,
  info: Info,
};

const alertColors: Record<AiAlert['type'], string> = {
  urgent: 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/30',
  warning: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/30',
  suggestion: 'text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-950/30',
  info: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/30',
};

export function AlertBar() {
  const {
    alerts,
    unreadCount,
    setActiveTab,
    setOpen,
    dismissAlert,
    fetchAlerts,
  } = useCopilotStore();

  const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 初始化获取预警数据
  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // 每30秒自动刷新
  useEffect(() => {
    refreshIntervalRef.current = setInterval(() => {
      fetchAlerts();
    }, 30000);

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [fetchAlerts]);

  const handleAlertClick = useCallback(() => {
    setActiveTab('alerts');
    setOpen(true);
  }, [setActiveTab, setOpen]);

  const handleDismiss = useCallback(
    (e: React.MouseEvent, alertId: string) => {
      e.stopPropagation();
      dismissAlert(alertId);
    },
    [dismissAlert]
  );

  // 只显示未读预警
  const unreadAlerts = alerts.filter((a) => !a.isRead);

  if (unreadAlerts.length === 0) return null;

  return (
    <div className="flex items-center gap-2 border-b border-border bg-muted/30 px-4 py-1.5">
      <div className="relative">
        <Bell className="size-3.5 shrink-0 text-muted-foreground" />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex size-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </div>
      <div className="flex flex-1 items-center gap-3 overflow-x-auto scrollbar-none">
        {unreadAlerts.slice(0, 4).map((alert) => {
          const Icon = alertIcons[alert.type];
          return (
            <button
              key={alert.id}
              onClick={handleAlertClick}
              className={cn(
                'group flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-opacity hover:opacity-80',
                alertColors[alert.type]
              )}
            >
              <Icon className="size-3" />
              <span className="max-w-[200px] truncate">{alert.title}</span>
              <span
                onClick={(e) => handleDismiss(e, alert.id)}
                className="ml-0.5 hidden size-3 items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/10"
              >
                <X className="size-2.5" />
              </span>
            </button>
          );
        })}
      </div>
      <button
        onClick={handleAlertClick}
        className="shrink-0 text-xs text-muted-foreground hover:text-foreground"
      >
        查看全部
      </button>
    </div>
  );
}
