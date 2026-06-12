'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Megaphone,
  Plus,
  Sparkles,
  TrendingUp,
  Eye,
  Heart,
  Users,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useCopilotStore } from '@/stores/copilot-store';
import { ContentGenerator } from '@/components/marketing/content-generator';
import { ContentList } from '@/components/marketing/content-list';
import { ContentCalendar } from '@/components/marketing/content-calendar';
import { PublishDialog } from '@/components/marketing/publish-dialog';

type ContentChannel = 'WECHAT_MP' | 'DOUYIN' | 'XIAOHONGSHU' | 'WECHAT_WORK';

interface ContentVersion {
  version: 'A' | 'B' | 'C';
  title: string;
  body: string;
  tags: string[];
}

interface GeneratedContent {
  modelId: string;
  modelName: string;
  style: string;
  channel: string;
  versions: ContentVersion[];
  generatedAt: string;
}

// 数据概览 Mock 数据
const statsCards = [
  {
    title: '发布量',
    value: '128',
    change: '+12.5%',
    trend: 'up' as const,
    icon: Megaphone,
    description: '本月已发布内容数',
  },
  {
    title: '阅读量',
    value: '56.8万',
    change: '+8.3%',
    trend: 'up' as const,
    icon: Eye,
    description: '本月总阅读量',
  },
  {
    title: '互动率',
    value: '4.2%',
    change: '-0.3%',
    trend: 'down' as const,
    icon: Heart,
    description: '平均互动率',
  },
  {
    title: '粉丝增长',
    value: '+2,340',
    change: '+15.7%',
    trend: 'up' as const,
    icon: Users,
    description: '本月新增粉丝数',
  },
];

// 渠道数据
const channelStats = [
  { channel: '公众号', published: 32, views: 185000, engagement: 3.8 },
  { channel: '抖音', published: 45, views: 234000, engagement: 5.1 },
  { channel: '小红书', published: 38, views: 112000, engagement: 4.5 },
  { channel: '企业微信', published: 13, views: 37000, engagement: 2.9 },
];

export default function MarketingPage() {
  const router = useRouter();
  const { setOpen, setActiveTab, executeCommand } = useCopilotStore();
  const [activeTab, setActiveTabState] = useState('content');
  const [showGenerator, setShowGenerator] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [publishContent, setPublishContent] = useState<{
    title: string;
    body: string;
    channel: ContentChannel;
  } | null>(null);

  const handleQuickGenerate = () => {
    setOpen(true);
    setActiveTab('chat');
    executeCommand('cmd-write-copy');
  };

  const handlePublishVersion = (content: GeneratedContent, version: ContentVersion) => {
    setPublishContent({
      title: version.title,
      body: version.body,
      channel: content.channel as ContentChannel,
    });
    setShowPublishDialog(true);
  };

  const handlePublish = (channels: ContentChannel[]) => {
    // 实际发布逻辑会调用 content.publish API
    // eslint-disable-next-line no-console
    console.log('发布到渠道:', channels);
  };

  const handleEditContent = (id: string) => {
    router.push(`/dashboard/marketing/${id}`);
  };

  const handlePublishContent = (id: string) => {
    setPublishContent({
      title: '内容发布',
      body: '',
      channel: 'WECHAT_MP',
    });
    setShowPublishDialog(true);
  };

  return (
    <div className="space-y-6">
      {/* 页面头部 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Megaphone className="size-6 text-violet-500" />
            营销中心
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            AI驱动的内容创作、发布与营销活动管理
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={handleQuickGenerate}>
            <Sparkles className="size-4" />
            快速生成
          </Button>
        </div>
      </div>

      {/* 标签页 */}
      <Tabs value={activeTab} onValueChange={setActiveTabState}>
        <TabsList>
          <TabsTrigger value="content">内容管理</TabsTrigger>
          <TabsTrigger value="calendar">内容日历</TabsTrigger>
          <TabsTrigger value="overview">数据概览</TabsTrigger>
        </TabsList>

        {/* Tab 1: 内容管理 */}
        <TabsContent value="content" className="mt-4">
          <ContentList
            onNewContent={() => setShowGenerator(true)}
            onEditContent={handleEditContent}
            onPublishContent={handlePublishContent}
          />
        </TabsContent>

        {/* Tab 2: 内容日历 */}
        <TabsContent value="calendar" className="mt-4">
          <ContentCalendar />
        </TabsContent>

        {/* Tab 3: 数据概览 */}
        <TabsContent value="overview" className="mt-4">
          <div className="space-y-6">
            {/* 统计卡片 */}
            <div className="grid grid-cols-4 gap-4">
              {statsCards.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.title}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
                            <Icon className="size-4 text-primary" />
                          </div>
                          <span className="text-sm text-muted-foreground">{stat.title}</span>
                        </div>
                        <div
                          className={`flex items-center gap-0.5 text-xs font-medium ${
                            stat.trend === 'up' ? 'text-emerald-600' : 'text-red-500'
                          }`}
                        >
                          {stat.trend === 'up' ? (
                            <ArrowUpRight className="size-3" />
                          ) : (
                            <ArrowDownRight className="size-3" />
                          )}
                          {stat.change}
                        </div>
                      </div>
                      <div className="mt-2 text-2xl font-bold">{stat.value}</div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {stat.description}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* 渠道数据 */}
            <Card>
              <CardHeader>
                <CardTitle>渠道数据</CardTitle>
                <CardDescription>各渠道内容发布与互动数据</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {channelStats.map((ch) => (
                    <div key={ch.channel} className="flex items-center gap-4">
                      <div className="w-20 text-sm font-medium">{ch.channel}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-muted-foreground">
                            发布 <span className="font-medium text-foreground">{ch.published}</span> 篇
                          </span>
                          <span className="text-muted-foreground">
                            阅读 <span className="font-medium text-foreground">{(ch.views / 10000).toFixed(1)}万</span>
                          </span>
                          <span className="text-muted-foreground">
                            互动率 <span className="font-medium text-foreground">{ch.engagement}%</span>
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 rounded-full bg-muted">
                          <div
                            className="h-2 rounded-full bg-primary transition-all"
                            style={{
                              width: `${Math.min((ch.views / 250000) * 100, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 近期热门内容 */}
            <Card>
              <CardHeader>
                <CardTitle>近期热门内容</CardTitle>
                <CardDescription>阅读量最高的内容</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { title: '春风450SR赛道日视频花絮', channel: '抖音', views: '12.5万', engagement: '6.8%' },
                    { title: '贝纳利502C长途摩旅分享', channel: '小红书', views: '8.3万', engagement: '5.2%' },
                    { title: '新手选车指南：250cc入门推荐', channel: '公众号', views: '6.1万', engagement: '4.5%' },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-lg border p-3"
                    >
                      <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{item.title}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {item.channel}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{item.views}</div>
                        <div className="text-xs text-muted-foreground">
                          互动率 {item.engagement}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* 生成内容浮动按钮 */}
      <div className="fixed bottom-6 right-6">
        <Button
          size="lg"
          className="gap-2 shadow-lg"
          onClick={() => setShowGenerator(true)}
        >
          <Plus className="size-4" />
          生成内容
        </Button>
      </div>

      {/* 内容生成对话框 */}
      <Dialog open={showGenerator} onOpenChange={setShowGenerator}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="size-5 text-violet-500" />
              AI 内容生成
            </DialogTitle>
          </DialogHeader>
          <ContentGenerator
            onPublish={(content, version) => {
              setShowGenerator(false);
              handlePublishVersion(content, version);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* 发布确认对话框 */}
      <PublishDialog
        open={showPublishDialog}
        onOpenChange={setShowPublishDialog}
        contentTitle={publishContent?.title || ''}
        contentBody={publishContent?.body || ''}
        defaultChannel={publishContent?.channel || 'WECHAT_MP'}
        onPublish={handlePublish}
      />
    </div>
  );
}
