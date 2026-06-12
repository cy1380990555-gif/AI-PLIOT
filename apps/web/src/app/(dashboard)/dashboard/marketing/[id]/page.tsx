'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Save,
  Send,
  Sparkles,
  Wand2,
  Maximize2,
  Minimize2,
  PenTool,
  Image,
  Video,
  FileText,
  Layout,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import {
  mockContentItems,
  channelLabels,
  channelColors,
  statusLabels,
  statusColors,
  typeLabels,
  typeColors,
  type ContentStatus,
  type ContentType,
  type ContentChannel,
  type ContentListItem,
} from '@/lib/mock-data';
import { PublishDialog } from '@/components/marketing/publish-dialog';

const typeOptions: { value: ContentType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: 'COPYWRITING', label: '文案', icon: PenTool },
  { value: 'IMAGE', label: '图片', icon: Image },
  { value: 'VIDEO', label: '视频', icon: Video },
  { value: 'ARTICLE', label: '文章', icon: FileText },
  { value: 'POSTER', label: '海报', icon: Layout },
];

const styleOptions = ['运动激情', '科技质感', '生活态度'];

const channelOptions: { value: ContentChannel; label: string }[] = [
  { value: 'WECHAT_MP', label: '公众号' },
  { value: 'DOUYIN', label: '抖音' },
  { value: 'XIAOHONGSHU', label: '小红书' },
  { value: 'WECHAT_WORK', label: '企业微信' },
];

const motorcycleModels = [
  { id: 'model-1', name: '春风 450SR' },
  { id: 'model-2', name: '春风 250SR' },
  { id: 'model-3', name: '贝纳利 502C' },
  { id: 'model-4', name: 'QJMOTOR 赛600' },
  { id: 'model-5', name: '无极 300AC' },
  { id: 'model-6', name: '豪爵 UHR150' },
];

// 状态流转映射
const statusFlow: Record<ContentStatus, ContentStatus[]> = {
  DRAFT: ['REVIEWING'],
  REVIEWING: ['APPROVED', 'REJECTED'],
  APPROVED: ['PUBLISHED'],
  PUBLISHED: [],
  REJECTED: ['DRAFT'],
};

export default function ContentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [content, setContent] = useState<ContentListItem | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState<ContentType>('COPYWRITING');
  const [style, setStyle] = useState('');
  const [modelId, setModelId] = useState('');
  const [selectedChannels, setSelectedChannels] = useState<ContentChannel[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [aiProcessing, setAiProcessing] = useState<string | null>(null);

  useEffect(() => {
    // 从 mock 数据中查找内容
    const found = mockContentItems.find((item) => item.id === id);
    if (found) {
      setContent(found);
      setTitle(found.title);
      setBody(found.body);
      setType(found.type);
      setStyle(found.style || '');
      setModelId(found.modelId || '');
      setSelectedChannels(found.channels);
      setTags(found.tags);
    } else {
      // 新建内容
      setContent({
        id: 'new',
        title: '',
        type: 'COPYWRITING',
        status: 'DRAFT',
        channels: [],
        body: '',
        tags: [],
        createdAt: new Date().toLocaleString('zh-CN'),
        updatedAt: new Date().toLocaleString('zh-CN'),
      });
    }
  }, [id]);

  if (!content) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  const handleSave = async () => {
    setIsSaving(true);
    // 模拟保存
    await new Promise((resolve) => setTimeout(resolve, 500));
    setContent((prev) => prev ? { ...prev, title, body, type, style, modelId, channels: selectedChannels, tags, updatedAt: new Date().toLocaleString('zh-CN') } : prev);
    setIsSaving(false);
  };

  const handleStatusChange = (newStatus: ContentStatus) => {
    setContent((prev) => prev ? { ...prev, status: newStatus } : prev);
  };

  const handleAIAction = async (action: string) => {
    setAiProcessing(action);
    // 模拟 AI 处理
    await new Promise((resolve) => setTimeout(resolve, 1500));
    switch (action) {
      case 'rewrite':
        setBody(`【AI改写】${body}`);
        break;
      case 'expand':
        setBody(`${body}\n\n【AI扩写内容】\n在这条内容的延伸中，我们进一步探讨了摩托车骑行的深层意义。每一次出发，都是对自由的重新定义；每一次到达，都是对自我的重新认识。`);
        break;
      case 'shorten':
        setBody(body.slice(0, Math.floor(body.length * 0.6)) + '...');
        break;
      case 'style':
        setBody(`【风格转换】${body}`);
        break;
    }
    setAiProcessing(null);
  };

  const handleAddTag = () => {
    const newTag = tagInput.trim();
    if (newTag && !tags.includes(newTag)) {
      setTags([...tags, newTag]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const toggleChannel = (channel: ContentChannel) => {
    setSelectedChannels((prev) =>
      prev.includes(channel)
        ? prev.filter((c) => c !== channel)
        : [...prev, channel]
    );
  };

  const nextStatuses = statusFlow[content.status] || [];

  return (
    <div className="space-y-6">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon-sm" onClick={() => router.push('/dashboard/marketing')}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold">
              {id === 'new' ? '新建内容' : '编辑内容'}
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className={cn(
                  'inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                  statusColors[content.status]
                )}
              >
                {statusLabels[content.status]}
              </span>
              <span className="text-xs text-muted-foreground">
                更新于 {content.updatedAt}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-1.5" onClick={handleSave} disabled={isSaving}>
            <Save className="size-3.5" />
            {isSaving ? '保存中...' : '保存'}
          </Button>
          {nextStatuses.map((nextStatus) => (
            <Button
              key={nextStatus}
              className="gap-1.5"
              onClick={() => handleStatusChange(nextStatus)}
            >
              <Send className="size-3.5" />
              {nextStatus === 'REVIEWING' && '提交审核'}
              {nextStatus === 'APPROVED' && '审核通过'}
              {nextStatus === 'PUBLISHED' && '发布'}
              {nextStatus === 'REJECTED' && '拒绝'}
              {nextStatus === 'DRAFT' && '退回草稿'}
            </Button>
          ))}
          {content.status === 'APPROVED' && (
            <Button
              className="gap-1.5"
              onClick={() => setShowPublishDialog(true)}
            >
              <Send className="size-3.5" />
              发布
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* 左侧：内容编辑区 */}
        <div className="col-span-2 space-y-4">
          {/* 标题 */}
          <Card>
            <CardContent className="p-4">
              <Input
                placeholder="输入内容标题..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-semibold border-0 px-0 shadow-none focus-visible:ring-0"
              />
            </CardContent>
          </Card>

          {/* 正文编辑区 */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">内容正文</CardTitle>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">
                    支持 Markdown 格式
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <textarea
                className="w-full min-h-[300px] resize-y rounded-lg border border-input bg-transparent p-3 text-sm leading-relaxed outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                placeholder="输入内容正文，支持 Markdown 格式..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
              <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>{body.length} 字</span>
                <span>{body.split(/\s+/).filter(Boolean).length} 词</span>
              </div>
            </CardContent>
          </Card>

          {/* AI 辅助工具栏 */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Sparkles className="size-4 text-violet-500" />
                AI 辅助
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => handleAIAction('rewrite')}
                  disabled={!!aiProcessing}
                >
                  <Wand2 className="size-3.5" />
                  {aiProcessing === 'rewrite' ? '处理中...' : 'AI改写'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => handleAIAction('expand')}
                  disabled={!!aiProcessing}
                >
                  <Maximize2 className="size-3.5" />
                  {aiProcessing === 'expand' ? '处理中...' : 'AI扩写'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => handleAIAction('shorten')}
                  disabled={!!aiProcessing}
                >
                  <Minimize2 className="size-3.5" />
                  {aiProcessing === 'shorten' ? '处理中...' : 'AI缩写'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => handleAIAction('style')}
                  disabled={!!aiProcessing}
                >
                  <Sparkles className="size-3.5" />
                  {aiProcessing === 'style' ? '处理中...' : '换风格'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 右侧：属性面板 */}
        <div className="space-y-4">
          {/* 内容类型 */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">内容类型</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-1.5">
                {typeOptions.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.value}
                      className={cn(
                        'flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs transition-all',
                        type === opt.value
                          ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                          : 'border-border hover:border-primary/50'
                      )}
                      onClick={() => setType(opt.value)}
                    >
                      <Icon className="size-3.5" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* 风格标签 */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">风格标签</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-1.5">
                {styleOptions.map((s) => (
                  <button
                    key={s}
                    className={cn(
                      'rounded-full border px-3 py-1 text-xs transition-all',
                      style === s
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-border text-muted-foreground hover:border-primary/50'
                    )}
                    onClick={() => setStyle(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 关联车型 */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">关联车型</CardTitle>
            </CardHeader>
            <CardContent>
              <select
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
                className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring"
              >
                <option value="">不关联车型</option>
                {motorcycleModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            </CardContent>
          </Card>

          {/* 目标渠道 */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">目标渠道</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {channelOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={cn(
                      'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-all cursor-pointer',
                      selectedChannels.includes(opt.value)
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={selectedChannels.includes(opt.value)}
                      onChange={() => toggleChannel(opt.value)}
                      className="rounded"
                    />
                    <span
                      className={cn(
                        'inline-flex size-4 items-center justify-center rounded text-[10px] font-bold',
                        channelColors[opt.value]
                      )}
                    >
                      {opt.label[0]}
                    </span>
                    {opt.label}
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 标签 */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">标签</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1 text-xs">
                    #{tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-0.5 text-muted-foreground hover:text-foreground"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-1.5">
                <Input
                  placeholder="添加标签"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  className="text-xs"
                />
                <Button variant="outline" size="sm" onClick={handleAddTag}>
                  添加
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 状态工作流 */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">发布流程</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {(['DRAFT', 'REVIEWING', 'APPROVED', 'PUBLISHED'] as ContentStatus[]).map(
                  (step, index) => {
                    const statusOrder = ['DRAFT', 'REVIEWING', 'APPROVED', 'PUBLISHED'];
                    const currentIndex = statusOrder.indexOf(content.status);
                    const stepIndex = statusOrder.indexOf(step);
                    const isCompleted = stepIndex <= currentIndex && currentIndex < 4;
                    const isCurrent = step === content.status;

                    return (
                      <div key={step} className="flex items-center gap-2">
                        <div
                          className={cn(
                            'flex size-6 items-center justify-center rounded-full text-xs font-medium',
                            isCompleted
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {isCompleted ? '✓' : index + 1}
                        </div>
                        <span
                          className={cn(
                            'text-sm',
                            isCurrent
                              ? 'font-medium text-foreground'
                              : isCompleted
                              ? 'text-foreground'
                              : 'text-muted-foreground'
                          )}
                        >
                          {statusLabels[step]}
                        </span>
                        {isCurrent && (
                          <span
                            className={cn(
                              'ml-auto inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium',
                              statusColors[content.status]
                            )}
                          >
                            当前
                          </span>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 发布确认对话框 */}
      <PublishDialog
        open={showPublishDialog}
        onOpenChange={setShowPublishDialog}
        contentTitle={title}
        contentBody={body}
        defaultChannel={selectedChannels[0] || 'WECHAT_MP'}
        onPublish={(channels) => {
          // eslint-disable-next-line no-console
          console.log('发布到渠道:', channels);
          handleStatusChange('PUBLISHED');
          setShowPublishDialog(false);
        }}
      />
    </div>
  );
}
