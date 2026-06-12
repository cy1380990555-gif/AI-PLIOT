'use client';

import { AlertTriangle, Info, Lightbulb, Bell, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { AiAlert, CopilotAction } from './types';

const alertConfig = {
  urgent: {
    icon: AlertTriangle,
    bgClass: 'bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800',
    iconClass: 'text-red-500',
    badgeVariant: 'destructive' as const,
    badgeLabel: '紧急',
  },
  warning: {
    icon: Bell,
    bgClass: 'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800',
    iconClass: 'text-amber-500',
    badgeVariant: 'outline' as const,
    badgeLabel: '警告',
  },
  info: {
    icon: Info,
    bgClass: 'bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-800',
    iconClass: 'text-blue-500',
    badgeVariant: 'secondary' as const,
    badgeLabel: '通知',
  },
  suggestion: {
    icon: Lightbulb,
    bgClass: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800',
    iconClass: 'text-emerald-500',
    badgeVariant: 'outline' as const,
    badgeLabel: '建议',
  },
};

function AlertActions({
  actions,
  onAction,
}: {
  actions: CopilotAction[];
  onAction?: (actionId: string) => void;
}) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {actions.map((action) => (
        <Button
          key={action.id}
          variant={action.type === 'primary' ? 'default' : 'outline'}
          size="sm"
          className="h-7 text-xs"
          onClick={() => onAction?.(action.id)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}

interface AlertCardProps {
  alert: AiAlert;
  onAction?: (actionId: string) => void;
  onMarkRead?: (id: string) => void;
  onDismiss?: (id: string) => void;
}

export function AlertCard({ alert, onAction, onMarkRead, onDismiss }: AlertCardProps) {
  const config = alertConfig[alert.type];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        'animate-in slide-in-from-right-2 duration-300 rounded-xl border p-3.5 transition-all',
        config.bgClass,
        alert.isRead && 'opacity-60'
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-lg',
            alert.type === 'urgent' && 'bg-red-100 dark:bg-red-900/40',
            alert.type === 'warning' && 'bg-amber-100 dark:bg-amber-900/40',
            alert.type === 'info' && 'bg-blue-100 dark:bg-blue-900/40',
            alert.type === 'suggestion' && 'bg-emerald-100 dark:bg-emerald-900/40'
          )}
        >
          <Icon className={cn('size-4', config.iconClass)} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-medium text-foreground">
              {alert.title}
            </span>
            <Badge variant={config.badgeVariant} className="shrink-0 text-[10px]">
              {config.badgeLabel}
            </Badge>
          </div>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {alert.description}
          </p>

          <div className="mt-2 flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">
              {alert.timestamp.toLocaleTimeString('zh-CN', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
            <div className="flex items-center gap-1">
              {!alert.isRead && onMarkRead && (
                <Button
                  variant="ghost"
                  size="xs"
                  className="text-[10px] text-muted-foreground hover:text-foreground"
                  onClick={() => onMarkRead(alert.id)}
                >
                  标为已读
                </Button>
              )}
              {onDismiss && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={() => onDismiss(alert.id)}
                >
                  <X className="size-3" />
                </Button>
              )}
            </div>
          </div>

          {alert.actions && alert.actions.length > 0 && (
            <AlertActions actions={alert.actions} onAction={onAction} />
          )}
        </div>
      </div>
    </div>
  );
}
