'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

type ContentChannel = 'WECHAT_MP' | 'DOUYIN' | 'XIAOHONGSHU' | 'WECHAT_WORK';

const channelLabels: Record<ContentChannel, string> = {
  WECHAT_MP: '公众号',
  DOUYIN: '抖音',
  XIAOHONGSHU: '小红书',
  WECHAT_WORK: '企业微信',
};

const channelReach: Record<ContentChannel, number> = {
  WECHAT_MP: 8500,
  DOUYIN: 12000,
  XIAOHONGSHU: 6800,
  WECHAT_WORK: 2300,
};

interface ContentVersion {
  version: 'A' | 'B' | 'C';
  title: string;
  body: string;
  tags: string[];
}

interface PublishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contentTitle: string;
  contentBody: string;
  defaultChannel: ContentChannel;
  onPublish: (channels: ContentChannel[]) => void;
}

export function PublishDialog({
  open,
  onOpenChange,
  contentTitle,
  contentBody,
  defaultChannel,
  onPublish,
}: PublishDialogProps) {
  const [selectedChannels, setSelectedChannels] = useState<ContentChannel[]>([defaultChannel]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isPublished, setIsPublished] = useState(false);

  const totalReach = selectedChannels.reduce(
    (sum, ch) => sum + channelReach[ch],
    0
  );

  const toggleChannel = (channel: ContentChannel) => {
    setSelectedChannels((prev) =>
      prev.includes(channel)
        ? prev.filter((c) => c !== channel)
        : [...prev, channel]
    );
  };

  const handlePublish = async () => {
    if (selectedChannels.length === 0) return;
    setIsPublishing(true);
    // 模拟发布延迟
    await new Promise((resolve) => setTimeout(resolve, 1500));
    onPublish(selectedChannels);
    setIsPublishing(false);
    setIsPublished(true);
    setTimeout(() => {
      setIsPublished(false);
      onOpenChange(false);
    }, 2000);
  };

  const truncatedBody = contentBody.length > 150 ? `${contentBody.slice(0, 150)}...` : contentBody;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {isPublished ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <CheckCircle2 className="size-12 text-emerald-500" />
            <h3 className="text-base font-medium">发布成功！</h3>
            <p className="text-sm text-muted-foreground">
              内容已成功发布到 {selectedChannels.length} 个渠道
            </p>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>确认发布</DialogTitle>
              <DialogDescription>
                选择发布渠道并确认发布内容
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* 内容预览 */}
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <div className="text-sm font-medium">{contentTitle}</div>
                <div className="mt-1 whitespace-pre-wrap text-xs text-muted-foreground">
                  {truncatedBody}
                </div>
              </div>

              {/* 渠道选择 */}
              <div className="space-y-2">
                <div className="text-sm font-medium">发布渠道</div>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(channelLabels) as ContentChannel[]).map((channel) => (
                    <button
                      key={channel}
                      className={`rounded-lg border p-2.5 text-left text-sm transition-all ${
                        selectedChannels.includes(channel)
                          ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => toggleChannel(channel)}
                    >
                      <div className="font-medium">{channelLabels[channel]}</div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        预计触达 {channelReach[channel].toLocaleString()} 人
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 预计触达 */}
              <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                <span className="text-sm text-muted-foreground">预计总触达</span>
                <span className="text-sm font-medium">
                  {totalReach.toLocaleString()} 人
                </span>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                取消
              </Button>
              <Button
                onClick={handlePublish}
                disabled={selectedChannels.length === 0 || isPublishing}
              >
                {isPublishing ? (
                  <>
                    <Loader2 className="mr-1 size-4 animate-spin" />
                    发布中...
                  </>
                ) : (
                  '确认发布'
                )}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
