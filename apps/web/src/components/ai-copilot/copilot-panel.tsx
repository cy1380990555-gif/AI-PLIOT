'use client';

import { useCallback } from 'react';
import { MessageSquare, Bell, PanelRightClose, PanelRight, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useCopilotStore } from '@/stores/copilot-store';
import { ChatPanel } from './chat-panel';
import { AlertPanel } from './alert-panel';
import { CommandBar } from './command-bar';

export function CopilotPanel() {
  const {
    isOpen,
    activeTab,
    unreadCount,
    togglePanel,
    setActiveTab,
    refreshAlerts,
    isRefreshing,
  } = useCopilotStore();

  const handleRefreshAlerts = useCallback(() => {
    refreshAlerts();
  }, [refreshAlerts]);

  return (
    <>
      {/* Toggle Button - visible when panel is closed */}
      {!isOpen && (
        <Button
          variant="outline"
          size="icon"
          className="fixed right-4 top-4 z-40 rounded-full shadow-md"
          onClick={togglePanel}
        >
          <PanelRight className="size-4" />
        </Button>
      )}

      {/* Panel */}
      <div
        className={cn(
          'fixed right-0 top-0 z-30 flex h-full flex-col border-l border-border bg-background shadow-xl transition-all duration-300 ease-in-out',
          isOpen ? 'w-[400px] translate-x-0' : 'w-[400px] translate-x-full'
        )}
        style={{
          minWidth: '320px',
          maxWidth: '600px',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-1">
            <button
              className={cn(
                'relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                activeTab === 'chat'
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              onClick={() => setActiveTab('chat')}
            >
              <span className="flex items-center gap-1.5">
                <MessageSquare className="size-3.5" />
                对话
              </span>
            </button>
            <button
              className={cn(
                'relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                activeTab === 'alerts'
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              onClick={() => setActiveTab('alerts')}
            >
              <span className="flex items-center gap-1.5">
                <Bell className="size-3.5" />
                预警
              </span>
              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full p-0 text-[9px]"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
            </button>
          </div>

          <div className="flex items-center gap-1">
            {activeTab === 'alerts' && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleRefreshAlerts}
                disabled={isRefreshing}
                title="刷新预警"
              >
                <RefreshCw className={cn('size-4', isRefreshing && 'animate-spin')} />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={togglePanel}
            >
              <PanelRightClose className="size-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'chat' ? (
            <ChatPanel />
          ) : (
            <AlertPanel />
          )}
        </div>

        {/* Command Bar */}
        {activeTab === 'chat' && <CommandBar />}
      </div>
    </>
  );
}
