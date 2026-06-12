'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  PenLine,
  UserCheck,
  BarChart3,
  Bike,
  Megaphone,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useCopilotStore } from '@/stores/copilot-store';
import type { QuickCommand } from './types';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  PenLine,
  UserCheck,
  BarChart3,
  Bike,
  Megaphone,
};

const categoryLabels: Record<string, string> = {
  marketing: '营销',
  sales: '销售',
  service: '服务',
  operation: '运营',
};

const categoryColors: Record<string, string> = {
  marketing: 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400',
  sales: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
  service: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
  operation: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
};

interface CommandBarProps {
  onCommandSelect?: (commandId: string) => void;
}

export function CommandBar({ onCommandSelect }: CommandBarProps) {
  const { commands, executeCommand } = useCopilotStore();
  const [showPalette, setShowPalette] = useState(false);
  const [filter, setFilter] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = useCallback(
    (commandId: string) => {
      setShowPalette(false);
      setFilter('');
      if (onCommandSelect) {
        onCommandSelect(commandId);
      } else {
        executeCommand(commandId);
      }
    },
    [onCommandSelect, executeCommand]
  );

  // Global "/" shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.metaKey && !e.ctrlKey) {
        const target = e.target as HTMLElement;
        if (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        setShowPalette(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
      if (e.key === 'Escape') {
        setShowPalette(false);
        setFilter('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredCommands = filter
    ? commands.filter(
        (c) =>
          c.command.includes(filter) ||
          c.label.includes(filter) ||
          c.description.includes(filter)
      )
    : commands;

  // Group by category
  const grouped = filteredCommands.reduce(
    (acc, cmd) => {
      if (!acc[cmd.category]) acc[cmd.category] = [];
      acc[cmd.category].push(cmd);
      return acc;
    },
    {} as Record<string, QuickCommand[]>
  );

  return (
    <div className="relative">
      {/* Command Palette Overlay */}
      {showPalette && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
            onClick={() => {
              setShowPalette(false);
              setFilter('');
            }}
          />
          <div className="absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-xl border border-border bg-popover shadow-xl">
            <div className="flex items-center gap-2 border-b border-border px-3 py-2">
              <Search className="size-4 text-muted-foreground" />
              <input
                ref={inputRef}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="搜索快捷指令..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setShowPalette(false);
                    setFilter('');
                  }
                }}
              />
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                ESC
              </kbd>
            </div>
            <ScrollArea className="max-h-64">
              <div className="p-2">
                {Object.entries(grouped).map(([category, cmds]) => (
                  <div key={category}>
                    <div className="px-2 py-1.5 text-[10px] font-medium uppercase text-muted-foreground">
                      {categoryLabels[category] || category}
                    </div>
                    {cmds.map((cmd) => {
                      const Icon = (cmd.icon && iconMap[cmd.icon]) || PenLine;
                      return (
                        <button
                          key={cmd.id}
                          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted"
                          onClick={() => handleSelect(cmd.id)}
                        >
                          <div
                            className={cn(
                              'flex size-7 items-center justify-center rounded-md',
                              categoryColors[cmd.category]
                            )}
                          >
                            <Icon className="size-3.5" />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium">
                              {cmd.command}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {cmd.description}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))}
                {filteredCommands.length === 0 && (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    未找到匹配的指令
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </>
      )}

      {/* Quick Command Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto px-3 py-2 scrollbar-none">
        <Button
          variant="outline"
          size="xs"
          className="shrink-0 gap-1 font-mono"
          onClick={() => {
            setShowPalette(true);
            setTimeout(() => inputRef.current?.focus(), 50);
          }}
        >
          <Search className="size-3" />
          /
        </Button>
        {commands.map((cmd) => {
          const Icon = (cmd.icon && iconMap[cmd.icon]) || PenLine;
          return (
            <Button
              key={cmd.id}
              variant="outline"
              size="xs"
              className="shrink-0 gap-1"
              onClick={() => handleSelect(cmd.id)}
            >
              <Icon className="size-3" />
              {cmd.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
