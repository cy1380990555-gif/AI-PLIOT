'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type ContentStyle = '运动激情' | '科技质感' | '生活态度';
type ContentChannel = 'WECHAT_MP' | 'DOUYIN' | 'XIAOHONGSHU' | 'WECHAT_WORK';

const channelLabels: Record<ContentChannel, string> = {
  WECHAT_MP: '公众号',
  DOUYIN: '抖音',
  XIAOHONGSHU: '小红书',
  WECHAT_WORK: '企业微信',
};

const styleColors: Record<ContentStyle, string> = {
  '运动激情': 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400',
  '科技质感': 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
  '生活态度': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
};

interface ContentPreviewCardProps {
  title: string;
  body: string;
  style: ContentStyle;
  channel: ContentChannel;
  tags?: string[];
  onSelect?: () => void;
  onEdit?: () => void;
  onPublish?: () => void;
}

export function ContentPreviewCard({
  title,
  body,
  style,
  channel,
  tags = [],
  onSelect,
  onEdit,
  onPublish,
}: ContentPreviewCardProps) {
  const truncatedBody = body.length > 120 ? `${body.slice(0, 120)}...` : body;

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-3 transition-all hover:shadow-sm">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-sm font-medium text-foreground">{title}</span>
        <Badge variant="secondary" className="text-[10px]">
          {channelLabels[channel]}
        </Badge>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-[10px] font-medium',
            styleColors[style]
          )}
        >
          {style}
        </span>
      </div>

      <div className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
        {truncatedBody}
      </div>

      {tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex gap-2">
        {onSelect && (
          <Button variant="default" size="xs" onClick={onSelect}>
            选择此版本
          </Button>
        )}
        {onEdit && (
          <Button variant="outline" size="xs" onClick={onEdit}>
            编辑
          </Button>
        )}
        {onPublish && (
          <Button variant="outline" size="xs" onClick={onPublish}>
            发布
          </Button>
        )}
      </div>
    </div>
  );
}
