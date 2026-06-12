'use client';

import { useState, useMemo } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Clock,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
  mockCalendarEvents,
  channelLabels,
  channelColors,
  channelBorderColors,
  statusLabels,
  statusColors,
  typeLabels,
  type CalendarEvent,
  type ContentChannel,
} from '@/lib/mock-data';

type ViewMode = 'week' | 'month';

const WEEK_DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

const MONTH_NAMES = [
  '一月', '二月', '三月', '四月', '五月', '六月',
  '七月', '八月', '九月', '十月', '十一月', '十二月',
];

function getWeekDates(offset: number = 0): Date[] {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset + offset * 7);
  monday.setHours(0, 0, 0, 0);

  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function getMonthDates(year: number, month: number): Date[][] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;

  const weeks: Date[][] = [];
  let currentWeek: Date[] = [];

  // 填充月初空白
  for (let i = 0; i < startDay; i++) {
    const d = new Date(year, month, 1 - startDay + i);
    currentWeek.push(d);
  }

  for (let day = 1; day <= lastDay.getDate(); day++) {
    currentWeek.push(new Date(year, month, day));
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  // 填充月末空白
  if (currentWeek.length > 0) {
    const remaining = 7 - currentWeek.length;
    for (let i = 1; i <= remaining; i++) {
      currentWeek.push(new Date(year, month + 1, i));
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

function formatDate(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

const channelIconMap: Record<ContentChannel, string> = {
  WECHAT_MP: '微',
  DOUYIN: '抖',
  XIAOHONGSHU: '红',
  WECHAT_WORK: '企',
};

interface AISuggestion {
  day: Date;
  channel: ContentChannel;
  title: string;
}

export function ContentCalendar() {
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [weekOffset, setWeekOffset] = useState(0);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const [draggedEvent, setDraggedEvent] = useState<CalendarEvent | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>(mockCalendarEvents);

  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const monthWeeks = useMemo(
    () => getMonthDates(currentYear, currentMonth),
    [currentYear, currentMonth]
  );

  const getEventsForDay = (date: Date): CalendarEvent[] => {
    return events.filter((e) => isSameDay(new Date(e.scheduledAt), date));
  };

  const aiSuggestions: AISuggestion[] = useMemo(() => {
    const suggestions: AISuggestion[] = [];
    const channels: ContentChannel[] = ['WECHAT_MP', 'DOUYIN', 'XIAOHONGSHU', 'WECHAT_WORK'];
    const titles = [
      '新品上市预热',
      '用户故事分享',
      '骑行技巧教学',
      '限时优惠活动',
      '车型对比评测',
      '车主社区互动',
    ];

    if (viewMode === 'week') {
      weekDates.forEach((date) => {
        const dayEvents = getEventsForDay(date);
        if (dayEvents.length === 0) {
          suggestions.push({
            day: date,
            channel: channels[Math.floor(Math.random() * channels.length)],
            title: titles[Math.floor(Math.random() * titles.length)],
          });
        }
      });
    }
    return suggestions;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, weekOffset, events]);

  const handleDragStart = (event: CalendarEvent) => {
    setDraggedEvent(event);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetDate: Date) => {
    if (!draggedEvent) return;
    setEvents((prev) =>
      prev.map((e) =>
        e.id === draggedEvent.id
          ? { ...e, scheduledAt: targetDate.toISOString() }
          : e
      )
    );
    setDraggedEvent(null);
  };

  const handlePrev = () => {
    if (viewMode === 'week') {
      setWeekOffset((prev) => prev - 1);
    } else {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear((prev) => prev - 1);
      } else {
        setCurrentMonth((prev) => prev - 1);
      }
    }
  };

  const handleNext = () => {
    if (viewMode === 'week') {
      setWeekOffset((prev) => prev + 1);
    } else {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear((prev) => prev + 1);
      } else {
        setCurrentMonth((prev) => prev + 1);
      }
    }
  };

  const handleToday = () => {
    if (viewMode === 'week') {
      setWeekOffset(0);
    } else {
      setCurrentYear(new Date().getFullYear());
      setCurrentMonth(new Date().getMonth());
    }
  };

  const selectedDayEvents = selectedDay ? getEventsForDay(selectedDay) : [];

  const renderEventCard = (event: CalendarEvent, compact: boolean = false) => (
    <div
      key={event.id}
      draggable
      onDragStart={() => handleDragStart(event)}
      className={cn(
        'cursor-grab rounded-md border-l-2 px-2 py-1.5 transition-all hover:shadow-sm active:cursor-grabbing',
        channelBorderColors[event.channel],
        compact ? 'bg-muted/50' : 'bg-muted/30'
      )}
    >
      <div className="flex items-center gap-1.5">
        <span
          className={cn(
            'inline-flex size-4 shrink-0 items-center justify-center rounded text-[10px] font-bold',
            channelColors[event.channel]
          )}
        >
          {channelIconMap[event.channel]}
        </span>
        <span className={cn('truncate text-xs font-medium', compact && 'text-[11px]')}>
          {event.title}
        </span>
      </div>
      {!compact && (
        <div className="mt-1 flex items-center gap-1.5">
          <span
            className={cn(
              'inline-flex rounded-full px-1.5 py-0.5 text-[10px] font-medium',
              statusColors[event.status]
            )}
          >
            {statusLabels[event.status]}
          </span>
          <span className="text-[10px] text-muted-foreground">
            {typeLabels[event.type]}
          </span>
        </div>
      )}
    </div>
  );

  const renderAISuggestionCard = (suggestion: AISuggestion) => (
    <div
      key={`ai-${suggestion.day.toISOString()}`}
      className="rounded-md border border-dashed border-violet-300 bg-violet-50/50 px-2 py-1.5 dark:border-violet-700 dark:bg-violet-950/20"
    >
      <div className="flex items-center gap-1.5">
        <Sparkles className="size-3 shrink-0 text-violet-500" />
        <span className="truncate text-[11px] font-medium text-violet-700 dark:text-violet-400">
          {suggestion.title}
        </span>
      </div>
      <div className="mt-0.5 text-[10px] text-violet-500/70 dark:text-violet-400/70">
        {channelLabels[suggestion.channel]} · AI建议
      </div>
    </div>
  );

  const renderWeekView = () => (
    <div className="grid grid-cols-7 gap-2">
      {weekDates.map((date, index) => {
        const dayEvents = getEventsForDay(date);
        const suggestions = aiSuggestions.filter((s) => isSameDay(s.day, date));
        const isCurrentDay = isToday(date);

        return (
          <div
            key={index}
            className={cn(
              'rounded-lg border p-2 transition-colors min-h-[180px]',
              isCurrentDay
                ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                : 'border-border hover:border-primary/30',
              selectedDay && isSameDay(selectedDay, date) && 'ring-2 ring-primary/40'
            )}
            onClick={() => setSelectedDay(date)}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(date)}
          >
            <div
              className={cn(
                'mb-2 flex items-center justify-between',
                isCurrentDay && 'font-semibold'
              )}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">{WEEK_DAYS[index]}</span>
                <span
                  className={cn(
                    'text-sm',
                    isCurrentDay &&
                      'inline-flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground'
                  )}
                >
                  {date.getDate()}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              {dayEvents.map((event) => renderEventCard(event))}
              {showAISuggestions && suggestions.map((s) => renderAISuggestionCard(s))}
              {dayEvents.length === 0 && !showAISuggestions && (
                <div className="flex items-center justify-center py-6">
                  <Clock className="size-4 text-muted-foreground/30" />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderMonthView = () => (
    <div className="space-y-0">
      {/* 星期头 */}
      <div className="grid grid-cols-7 border-b">
        {WEEK_DAYS.map((day) => (
          <div key={day} className="py-2 text-center text-xs font-medium text-muted-foreground">
            {day}
          </div>
        ))}
      </div>
      {/* 日期格子 */}
      {monthWeeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7 border-b last:border-b-0">
          {week.map((date, di) => {
            const dayEvents = getEventsForDay(date);
            const isCurrentMonth = date.getMonth() === currentMonth;
            const isCurrentDay = isToday(date);

            return (
              <div
                key={di}
                className={cn(
                  'min-h-[100px] border-r p-1.5 last:border-r-0 transition-colors',
                  !isCurrentMonth && 'bg-muted/30',
                  isCurrentDay && 'bg-primary/5',
                  selectedDay && isSameDay(selectedDay, date) && 'bg-primary/10'
                )}
                onClick={() => setSelectedDay(date)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(date)}
              >
                <div
                  className={cn(
                    'mb-1 text-xs',
                    !isCurrentMonth && 'text-muted-foreground/50',
                    isCurrentDay &&
                      'inline-flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground'
                  )}
                >
                  {date.getDate()}
                </div>
                <div className="space-y-0.5">
                  {dayEvents.slice(0, 3).map((event) => renderEventCard(event, true))}
                  {dayEvents.length > 3 && (
                    <div className="px-1 text-[10px] text-muted-foreground">
                      +{dayEvents.length - 3} 更多
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );

  const headerTitle =
    viewMode === 'week'
      ? `${formatDate(weekDates[0])} - ${formatDate(weekDates[6])}`
      : `${currentYear}年 ${MONTH_NAMES[currentMonth]}`;

  return (
    <div className="space-y-4">
      {/* 日历头部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" onClick={handlePrev}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-[140px] text-center text-sm font-medium">
            {headerTitle}
          </span>
          <Button variant="outline" size="icon-sm" onClick={handleNext}>
            <ChevronRight className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleToday}>
            今天
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={showAISuggestions ? 'default' : 'outline'}
            size="sm"
            className="gap-1.5"
            onClick={() => setShowAISuggestions(!showAISuggestions)}
          >
            <Sparkles className="size-3.5" />
            AI建议
          </Button>
          <div className="flex rounded-lg border p-0.5">
            <button
              className={cn(
                'rounded-md px-3 py-1 text-xs font-medium transition-colors',
                viewMode === 'week'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              onClick={() => setViewMode('week')}
            >
              周视图
            </button>
            <button
              className={cn(
                'rounded-md px-3 py-1 text-xs font-medium transition-colors',
                viewMode === 'month'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              onClick={() => setViewMode('month')}
            >
              月视图
            </button>
          </div>
        </div>
      </div>

      {/* 渠道图例 */}
      <div className="flex items-center gap-3">
        {(Object.keys(channelLabels) as ContentChannel[]).map((ch) => (
          <div key={ch} className="flex items-center gap-1">
            <span
              className={cn(
                'inline-flex size-4 items-center justify-center rounded text-[10px] font-bold',
                channelColors[ch]
              )}
            >
              {channelIconMap[ch]}
            </span>
            <span className="text-xs text-muted-foreground">{channelLabels[ch]}</span>
          </div>
        ))}
      </div>

      {/* 日历主体 */}
      <Card>
        <CardContent className="p-4">
          {viewMode === 'week' ? renderWeekView() : renderMonthView()}
        </CardContent>
      </Card>

      {/* 选中日期的详情弹窗 */}
      <Dialog open={!!selectedDay} onOpenChange={(open) => !open && setSelectedDay(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="size-4" />
              {selectedDay
                ? `${selectedDay.getMonth() + 1}月${selectedDay.getDate()}日 内容排期`
                : ''}
            </DialogTitle>
            <DialogDescription>
              {selectedDayEvents.length > 0
                ? `共 ${selectedDayEvents.length} 条排期内容`
                : '暂无排期内容'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {selectedDayEvents.length > 0 ? (
              selectedDayEvents.map((event) => (
                <div
                  key={event.id}
                  className="rounded-lg border p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{event.title}</span>
                    <span
                      className={cn(
                        'inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                        statusColors[event.status]
                      )}
                    >
                      {statusLabels[event.status]}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px]">
                      {channelLabels[event.channel]}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {typeLabels[event.type]}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center gap-2 py-6 text-muted-foreground">
                <Clock className="size-8 text-muted-foreground/30" />
                <p className="text-sm">当日暂无排期内容</p>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Plus className="size-3.5" />
                  添加排期
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
