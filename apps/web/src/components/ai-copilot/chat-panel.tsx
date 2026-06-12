'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useCopilotStore } from '@/stores/copilot-store';
import type { CopilotMessage, CopilotAction, CopilotCard } from './types';

function ContentCard({ card }: { card: CopilotCard }) {
  const content = card.data.content as string | undefined;
  const platform = card.data.platform as string | undefined;
  const wordCount = card.data.wordCount as number | undefined;
  const duration = card.data.duration as string | undefined;
  const style = card.data.style as string | undefined;

  return (
    <div className="mt-2 rounded-lg border border-border bg-muted/30 p-3 text-sm">
      <div className="mb-2 flex items-center gap-2">
        <span className="font-medium text-foreground">{card.title}</span>
        {platform && (
          <Badge variant="secondary" className="text-[10px]">
            {platform}
          </Badge>
        )}
        {wordCount && (
          <span className="text-[10px] text-muted-foreground">
            {wordCount}字
          </span>
        )}
        {duration && (
          <span className="text-[10px] text-muted-foreground">
            {duration}
          </span>
        )}
        {style && (
          <span className="text-[10px] text-muted-foreground">
            {style}
          </span>
        )}
      </div>
      {content && (
        <div className="whitespace-pre-wrap text-muted-foreground leading-relaxed text-xs">
          {content}
        </div>
      )}
    </div>
  );
}

function ActionButtons({ actions }: { actions: CopilotAction[] }) {
  const { sendMessage } = useCopilotStore();

  const handleAction = (action: CopilotAction) => {
    if (action.action === 'suggestion' && action.payload?.text) {
      sendMessage(action.payload.text as string);
    }
  };

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {actions.map((action) => (
        <Button
          key={action.id}
          variant={action.type === 'primary' ? 'default' : action.type === 'destructive' ? 'destructive' : 'outline'}
          size="sm"
          className="h-7 text-xs"
          onClick={() => handleAction(action)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}

function MessageBubble({ message }: { message: CopilotMessage }) {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  if (isSystem) {
    return (
      <div className="flex justify-center py-2">
        <span className="rounded-full bg-muted px-3 py-1 text-[11px] text-muted-foreground">
          {message.content}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex gap-2.5 py-1',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      <Avatar size="sm" className="mt-0.5 shrink-0">
        <AvatarFallback
          className={cn(
            'text-[10px]',
            isUser
              ? 'bg-blue-500 text-white'
              : 'bg-gradient-to-br from-violet-500 to-purple-600 text-white'
          )}
        >
          {isUser ? <User className="size-3" /> : <Sparkles className="size-3" />}
        </AvatarFallback>
      </Avatar>

      <div
        className={cn(
          'max-w-[80%] space-y-1',
          isUser ? 'items-end' : 'items-start'
        )}
      >
        <div
          className={cn(
            'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
            isUser
              ? 'bg-blue-500 text-white rounded-tr-sm'
              : 'bg-muted text-foreground rounded-tl-sm'
          )}
        >
          {message.isLoading ? (
            <div className="flex items-center gap-2 py-1">
              <Loader2 className="size-3.5 animate-spin" />
              <span className="text-muted-foreground">思考中...</span>
            </div>
          ) : (
            message.content
          )}
        </div>

        {message.cards && message.cards.length > 0 && (
          <div className="space-y-2">
            {message.cards.map((card) => (
              <ContentCard key={card.id} card={card} />
            ))}
          </div>
        )}

        {message.actions && message.actions.length > 0 && (
          <ActionButtons actions={message.actions} />
        )}

        <div
          className={cn(
            'px-1 text-[10px] text-muted-foreground',
            isUser ? 'text-right' : 'text-left'
          )}
        >
          {message.timestamp.toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-2.5 py-1">
      <Avatar size="sm" className="mt-0.5 shrink-0">
        <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-600 text-white">
          <Sparkles className="size-3" />
        </AvatarFallback>
      </Avatar>
      <div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:0ms]" />
          <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
          <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}

function CommandPalette({
  commands,
  filter,
  onSelect,
}: {
  commands: { id: string; command: string; label: string; description: string }[];
  filter: string;
  onSelect: (id: string) => void;
}) {
  const filtered = commands.filter(
    (c) =>
      c.command.includes(filter) ||
      c.label.includes(filter) ||
      c.description.includes(filter)
  );

  if (filtered.length === 0) return null;

  return (
    <div className="absolute bottom-full left-0 right-0 mb-1 overflow-hidden rounded-lg border border-border bg-popover shadow-lg">
      <div className="px-3 py-2 text-[11px] font-medium text-muted-foreground">
        快捷指令
      </div>
      <Separator />
      <div className="max-h-48 overflow-y-auto p-1">
        {filtered.map((cmd) => (
          <button
            key={cmd.id}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-muted transition-colors"
            onClick={() => onSelect(cmd.id)}
          >
            <Badge variant="outline" className="shrink-0 font-mono text-[11px]">
              {cmd.command}
            </Badge>
            <span className="text-muted-foreground">{cmd.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ChatPanel() {
  const [input, setInput] = useState('');
  const [showCommands, setShowCommands] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { messages, isTyping, sendMessage, commands, executeCommand } =
    useCopilotStore();

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      const viewport = scrollRef.current.querySelector(
        '[data-slot="scroll-area-viewport"]'
      );
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    setInput('');
    setShowCommands(false);
    await sendMessage(trimmed);
  }, [input, sendMessage]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
      if (e.key === 'Escape') {
        setShowCommands(false);
      }
    },
    [handleSend]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setInput(value);
      setShowCommands(value.startsWith('/'));
    },
    []
  );

  const handleCommandSelect = useCallback(
    (commandId: string) => {
      setShowCommands(false);
      setInput('');
      executeCommand(commandId);
    },
    [executeCommand]
  );

  return (
    <div className="flex h-full flex-col">
      {/* Messages */}
      <ScrollArea ref={scrollRef} className="flex-1 px-4">
        <div className="py-4 space-y-3">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600">
                <Bot className="size-6 text-white" />
              </div>
              <h3 className="mb-1 text-sm font-medium text-foreground">
                AI 智能助手
              </h3>
              <p className="max-w-[240px] text-xs text-muted-foreground leading-relaxed">
                输入 / 使用快捷指令，或直接描述您的需求
              </p>
            </div>
          )}
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isTyping && <TypingIndicator />}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-border p-3">
        <div className="relative">
          {showCommands && (
            <CommandPalette
              commands={commands}
              filter={input}
              onSelect={handleCommandSelect}
            />
          )}
          <div className="flex items-center gap-2">
            <Input
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="输入消息，/ 触发快捷指令..."
              className="flex-1"
            />
            <Button
              size="icon"
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="shrink-0"
            >
              <Send className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
