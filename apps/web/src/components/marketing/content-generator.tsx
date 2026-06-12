'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Zap,
  Cpu,
  Heart,
  Search,
  Loader2,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Wand2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useCopilotStore } from '@/stores/copilot-store';

type ContentStyle = '运动激情' | '科技质感' | '生活态度';
type ContentChannel = 'WECHAT_MP' | 'DOUYIN' | 'XIAOHONGSHU' | 'WECHAT_WORK';

interface MotorcycleModel {
  id: string;
  brandName: string;
  modelName: string;
  displacement: number;
  category: string;
  price: number | null;
  features: string[];
}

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

const styleOptions: { value: ContentStyle; icon: React.ComponentType<{ className?: string }>; label: string; description: string; color: string }[] = [
  {
    value: '运动激情',
    icon: Zap,
    label: '运动激情',
    description: '突出速度、动力与驾驶快感',
    color: 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/30 dark:border-red-800 dark:text-red-400',
  },
  {
    value: '科技质感',
    icon: Cpu,
    label: '科技质感',
    description: '强调智能配置与工程美学',
    color: 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950/30 dark:border-blue-800 dark:text-blue-400',
  },
  {
    value: '生活态度',
    icon: Heart,
    label: '生活态度',
    description: '展现骑行生活方式与情感共鸣',
    color: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-400',
  },
];

const channelOptions: { value: ContentChannel; label: string }[] = [
  { value: 'WECHAT_MP', label: '公众号' },
  { value: 'DOUYIN', label: '抖音' },
  { value: 'XIAOHONGSHU', label: '小红书' },
  { value: 'WECHAT_WORK', label: '企业微信' },
];

const channelLabels: Record<ContentChannel, string> = {
  WECHAT_MP: '微信公众号',
  DOUYIN: '抖音',
  XIAOHONGSHU: '小红书',
  WECHAT_WORK: '企业微信',
};

interface ContentGeneratorProps {
  onComplete?: (content: GeneratedContent) => void;
  onPublish?: (content: GeneratedContent, version: ContentVersion) => void;
}

// 打字机效果 Hook
function useTypewriter(text: string, speed = 30, enabled = true) {
  const [displayed, setDisplayed] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const indexRef = useRef(0);

  useEffect(() => {
    if (!enabled || !text) {
      setDisplayed(text);
      setIsTyping(false);
      return;
    }

    setDisplayed('');
    setIsTyping(true);
    indexRef.current = 0;

    const timer = setInterval(() => {
      indexRef.current += 1;
      if (indexRef.current >= text.length) {
        setDisplayed(text);
        setIsTyping(false);
        clearInterval(timer);
      } else {
        setDisplayed(text.slice(0, indexRef.current));
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed, enabled]);

  return { displayed, isTyping };
}

// 生成进度动画组件
function GeneratingAnimation({ stage }: { stage: number }) {
  const stageLabels = ['分析车型特征...', '构思创意方向...', '生成营销文案...', '优化内容细节...'];
  const stageIcons = [Wand2, Sparkles, Zap, Cpu];

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      {/* 中心动画 */}
      <div className="relative flex size-24 items-center justify-center">
        {/* 外圈脉冲 */}
        <div className="absolute inset-0 rounded-full animate-pulse-glow" />
        <div className="absolute inset-2 rounded-full bg-primary/10 animate-ping opacity-20" />

        {/* 中心图标 */}
        <div className="relative z-10 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
          {stage < 4 ? (
            <Loader2 className="size-6 animate-spin" />
          ) : (
            <Sparkles className="size-6 animate-sparkle" />
          )}
        </div>

        {/* 环绕粒子 */}
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="absolute size-2 rounded-full bg-primary/60"
            style={{
              animation: `sparkle-float ${1.2 + i * 0.3}s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
              top: `${12 + Math.sin((i * Math.PI) / 2) * 20}%`,
              left: `${12 + Math.cos((i * Math.PI) / 2) * 20}%`,
            }}
          />
        ))}
      </div>

      {/* 进度条 */}
      <div className="w-64">
        <div className="progress-indeterminate h-1.5" />
      </div>

      {/* 阶段文字 */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-2">
          {stageIcons[stage] && (() => {
            const Icon = stageIcons[stage];
            return <Icon className="size-4 text-primary" />;
          })()}
          <span className="text-sm font-medium text-foreground">
            {stageLabels[stage] || stageLabels[3]}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          AI 正在为您精心创作内容
        </p>
      </div>

      {/* 骨架屏预览 */}
      <div className="w-full max-w-sm space-y-3">
        <div className="shimmer-line h-4 w-3/4" />
        <div className="shimmer-line h-3 w-full" />
        <div className="shimmer-line h-3 w-5/6" />
        <div className="shimmer-line h-3 w-4/6" />
        <div className="flex gap-2 pt-1">
          <div className="shimmer-line h-5 w-12 rounded-full" />
          <div className="shimmer-line h-5 w-14 rounded-full" />
          <div className="shimmer-line h-5 w-10 rounded-full" />
        </div>
      </div>
    </div>
  );
}

// 版本内容卡片（带打字机效果）
function VersionContent({ version, animate }: { version: ContentVersion; animate: boolean }) {
  const { displayed: titleDisplayed, isTyping: titleTyping } = useTypewriter(
    version.title,
    40,
    animate
  );
  const { displayed: bodyDisplayed, isTyping: bodyTyping } = useTypewriter(
    version.body,
    15,
    animate
  );

  const isTyping = titleTyping || bodyTyping;

  return (
    <Card className={cn('transition-all', animate && 'animate-fade-in-up')}>
      <CardContent className="space-y-3 pt-4">
        <div className={cn('text-base font-medium', titleTyping && 'typing-cursor')}>
          {titleDisplayed}
        </div>
        <div className={cn('whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground', bodyTyping && 'typing-cursor')}>
          {bodyDisplayed}
        </div>
        {!isTyping && (
          <div className="flex flex-wrap gap-1.5 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            {version.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px]">
                #{tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ContentGenerator({ onComplete, onPublish }: ContentGeneratorProps) {
  const { generateContent: storeGenerateContent } = useCopilotStore();

  const [step, setStep] = useState(1);
  const [models, setModels] = useState<MotorcycleModel[]>([]);
  const [selectedModelId, setSelectedModelId] = useState('');
  const [modelSearch, setModelSearch] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<ContentStyle | ''>('');
  const [selectedChannels, setSelectedChannels] = useState<ContentChannel[]>([]);
  const [keywords, setKeywords] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [activeVersion, setActiveVersion] = useState<'A' | 'B' | 'C'>('A');
  const [generateStage, setGenerateStage] = useState(0);
  const [animateResult, setAnimateResult] = useState(true);

  // 加载摩托车车型列表
  useEffect(() => {
    const mockModels: MotorcycleModel[] = [
      {
        id: 'model-1',
        brandName: '春风',
        modelName: '450SR',
        displacement: 450,
        category: '仿赛',
        price: 33580,
        features: ['270°曲轴引擎', 'Brembo制动', 'TFT仪表', '双通道ABS'],
      },
      {
        id: 'model-2',
        brandName: '春风',
        modelName: '250SR',
        displacement: 250,
        category: '仿赛',
        price: 19980,
        features: ['单缸水冷', '滑动离合', 'TFT彩屏', '轻量化车身'],
      },
      {
        id: 'model-3',
        brandName: '贝纳利',
        modelName: '502C',
        displacement: 500,
        category: '巡航',
        price: 34800,
        features: ['双缸水冷', '贝尔塔造型', '大油箱', '低座高'],
      },
      {
        id: 'model-4',
        brandName: 'QJMOTOR',
        modelName: '赛600',
        displacement: 600,
        category: '仿赛',
        price: 43999,
        features: ['四缸引擎', '钢管编织车架', 'Marzocchi减震', 'Brembo卡钳'],
      },
      {
        id: 'model-5',
        brandName: '无极',
        modelName: '300AC',
        displacement: 300,
        category: '街车',
        price: 18980,
        features: ['单缸水冷', '复古造型', 'LED灯组', '轻巧灵活'],
      },
      {
        id: 'model-6',
        brandName: '豪爵',
        modelName: 'UHR150',
        displacement: 150,
        category: '踏板',
        price: 15980,
        features: ['水冷两气门', 'CBS联动刹车', '大储物空间', '低油耗'],
      },
    ];
    setModels(mockModels);
  }, []);

  const filteredModels = models.filter(
    (m) =>
      m.modelName.toLowerCase().includes(modelSearch.toLowerCase()) ||
      m.brandName.toLowerCase().includes(modelSearch.toLowerCase()) ||
      m.category.includes(modelSearch)
  );

  const selectedModel = models.find((m) => m.id === selectedModelId);

  const canProceed = useCallback(() => {
    switch (step) {
      case 1: return !!selectedModelId;
      case 2: return !!selectedStyle;
      case 3: return selectedChannels.length > 0;
      default: return true;
    }
  }, [step, selectedModelId, selectedStyle, selectedChannels]);

  const handleNext = () => {
    if (step < 4 && canProceed()) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleGenerate = async () => {
    if (!selectedModelId || !selectedStyle || selectedChannels.length === 0) return;

    setIsGenerating(true);
    setStep(4.5 as number); // 中间态：显示生成动画

    // 模拟生成阶段推进
    const stageTimers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < 4; i++) {
      stageTimers.push(
        setTimeout(() => setGenerateStage(i), i * 800)
      );
    }

    try {
      // 使用第一个选择的渠道生成内容
      const primaryChannel = selectedChannels[0];
      const result = await storeGenerateContent({
        modelId: selectedModelId,
        style: selectedStyle,
        channel: primaryChannel,
        keywords: keywords.split(/[,，\s]+/).filter(Boolean),
      });
      setGeneratedContent(result);
      setActiveVersion('A');
      setAnimateResult(true);
      setStep(5);
      onComplete?.(result);
    } catch {
      // 降级到本地模板生成
      const model = selectedModel!;
      const features = model.features.length > 0 ? model.features : ['品质可靠', '动力充沛', '操控灵活'];
      const primaryChannel = selectedChannels[0];

      const fallbackContent: GeneratedContent = {
        modelId: model.id,
        modelName: `${model.brandName} ${model.modelName}`,
        style: selectedStyle,
        channel: primaryChannel,
        versions: [
          {
            version: 'A',
            title: `${model.modelName} — ${selectedStyle === '运动激情' ? '听见心跳，感受自由' : selectedStyle === '科技质感' ? '科技重塑驾驭' : '生活，本该如此自在'}`,
            body: `${model.displacement}cc的引擎在脚下苏醒。${features[0]}，${features[1]}，${features[2]}。${model.brandName}${model.modelName}，为热爱而生。`,
            tags: [model.brandName, model.modelName, selectedStyle, channelLabels[primaryChannel]],
          },
          {
            version: 'B',
            title: `${model.modelName} | ${model.displacement}cc的${selectedStyle === '运动激情' ? '肾上腺素' : selectedStyle === '科技质感' ? '智慧之选' : '日常小确幸'}`,
            body: `你听，那是${model.displacement}cc引擎的低吼。${model.modelName}用${features[0]}告诉你什么叫真正的驾驶快感。${features[1]}让你信心十足，${features[2]}让每次骑行都值得期待。`,
            tags: [model.brandName, model.modelName, '摩托车推荐', channelLabels[primaryChannel]],
          },
          {
            version: 'C',
            title: `骑上${model.modelName}，${selectedStyle === '运动激情' ? '整条街都是你的赛道' : selectedStyle === '科技质感' ? '比你更懂你的骑行' : '通勤都变成享受了'}`,
            body: `有人说，骑摩托车是为了自由。我说，骑${model.modelName}是为了证明自由是有速度的。${model.displacement}cc的澎湃动力，${features[0]}的精准操控，${features[1]}的极致安全，${features[2]}的视觉冲击——当你跨上它的那一刻，你就懂了。`,
            tags: [model.brandName, model.modelName, '骑行', channelLabels[primaryChannel]],
          },
        ],
        generatedAt: new Date().toISOString(),
      };
      setGeneratedContent(fallbackContent);
      setActiveVersion('A');
      setAnimateResult(true);
      setStep(5);
      onComplete?.(fallbackContent);
    } finally {
      setIsGenerating(false);
      stageTimers.forEach(clearTimeout);
    }
  };

  const toggleChannel = (channel: ContentChannel) => {
    setSelectedChannels((prev) =>
      prev.includes(channel)
        ? prev.filter((c) => c !== channel)
        : [...prev, channel]
    );
  };

  const currentVersion = generatedContent?.versions.find((v) => v.version === activeVersion);

  return (
    <div className="flex flex-col gap-6">
      {/* 步骤指示器 */}
      <div className="flex items-center gap-2">
        {[
          { num: 1, label: '选择车型' },
          { num: 2, label: '选择风格' },
          { num: 3, label: '选择渠道' },
          { num: 4, label: '关键词' },
        ].map((s, i) => (
          <div key={s.num} className="flex items-center gap-2">
            <div
              className={cn(
                'flex size-7 items-center justify-center rounded-full text-xs font-medium transition-all duration-300',
                step >= s.num
                  ? 'bg-primary text-primary-foreground scale-100'
                  : 'bg-muted text-muted-foreground scale-90'
              )}
            >
              {step > s.num ? '✓' : s.num}
            </div>
            <span
              className={cn(
                'text-xs transition-colors duration-300',
                step >= s.num ? 'text-foreground' : 'text-muted-foreground'
              )}
            >
              {s.label}
            </span>
            {i < 3 && (
              <div
                className={cn(
                  'h-px w-6 transition-colors duration-500',
                  step > s.num ? 'bg-primary' : 'bg-muted'
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: 选择车型 */}
      {step === 1 && (
        <div className="space-y-3 animate-fade-in-up">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="搜索车型名称、品牌或类型..."
              value={modelSearch}
              onChange={(e) => setModelSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {filteredModels.map((model, idx) => (
              <button
                key={model.id}
                className={cn(
                  'rounded-lg border p-3 text-left transition-all duration-200 hover:shadow-sm',
                  selectedModelId === model.id
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/20 scale-[1.02]'
                    : 'border-border hover:border-primary/50'
                )}
                style={{ animationDelay: `${idx * 60}ms` }}
                onClick={() => setSelectedModelId(model.id)}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {model.brandName} {model.modelName}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {model.category}
                  </Badge>
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{model.displacement}cc</span>
                  {model.price && (
                    <span>¥{(model.price / 10000).toFixed(2)}万</span>
                  )}
                </div>
                {model.features.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {model.features.slice(0, 3).map((f) => (
                      <span
                        key={f}
                        className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: 选择风格 */}
      {step === 2 && (
        <div className="grid grid-cols-3 gap-3 animate-fade-in-up">
          {styleOptions.map((opt, idx) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.value}
                className={cn(
                  'rounded-xl border p-4 text-center transition-all duration-200 hover:shadow-sm',
                  selectedStyle === opt.value
                    ? 'border-primary ring-2 ring-primary/20 scale-[1.03]'
                    : 'border-border hover:border-primary/50'
                )}
                style={{ animationDelay: `${idx * 80}ms` }}
                onClick={() => setSelectedStyle(opt.value)}
              >
                <div
                  className={cn(
                    'mx-auto mb-2 flex size-10 items-center justify-center rounded-lg transition-transform duration-200',
                    opt.color,
                    selectedStyle === opt.value && 'scale-110'
                  )}
                >
                  <Icon className="size-5" />
                </div>
                <div className="text-sm font-medium">{opt.label}</div>
                <div className="mt-1 text-[11px] text-muted-foreground">
                  {opt.description}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Step 3: 选择渠道 */}
      {step === 3 && (
        <div className="space-y-3 animate-fade-in-up">
          <p className="text-sm text-muted-foreground">
            选择目标发布渠道（可多选，将为首选渠道生成内容）
          </p>
          <div className="grid grid-cols-2 gap-2">
            {channelOptions.map((opt, idx) => (
              <button
                key={opt.value}
                className={cn(
                  'rounded-lg border p-3 text-center text-sm transition-all duration-200',
                  selectedChannels.includes(opt.value)
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/20 scale-[1.02]'
                    : 'border-border hover:border-primary/50'
                )}
                style={{ animationDelay: `${idx * 60}ms` }}
                onClick={() => toggleChannel(opt.value)}
              >
                <div className="font-medium">{opt.label}</div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">
                  {channelLabels[opt.value]}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 4: 关键词 */}
      {step === 4 && (
        <div className="space-y-3 animate-fade-in-up">
          <p className="text-sm text-muted-foreground">
            添加关键词，让内容更贴合需求（可选，用逗号或空格分隔）
          </p>
          <Input
            placeholder="例如：新车上市, 618促销, 试驾体验"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
          <div className="flex flex-wrap gap-1.5">
            {['新车上市', '618大促', '试驾体验', '限时优惠', '骑行攻略'].map(
              (kw) => (
                <button
                  key={kw}
                  className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  onClick={() =>
                    setKeywords((prev) =>
                      prev ? `${prev}, ${kw}` : kw
                    )
                  }
                >
                  + {kw}
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* 生成动画中间态 */}
      {step === 4.5 && isGenerating && (
        <GeneratingAnimation stage={generateStage} />
      )}

      {/* Step 5: 生成结果 */}
      {step === 5 && generatedContent && (
        <div className="space-y-4 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium">
                {generatedContent.modelName} · {generatedContent.style}
              </h3>
              <p className="text-xs text-muted-foreground">
                {channelLabels[generatedContent.channel as ContentChannel]} · 已生成3个版本
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setStep(1);
                setGeneratedContent(null);
                setAnimateResult(false);
              }}
            >
              重新生成
            </Button>
          </div>

          <Tabs value={activeVersion} onValueChange={(v) => { setActiveVersion(v as 'A' | 'B' | 'C'); setAnimateResult(false); }}>
            <TabsList>
              <TabsTrigger value="A">版本A</TabsTrigger>
              <TabsTrigger value="B">版本B</TabsTrigger>
              <TabsTrigger value="C">版本C</TabsTrigger>
            </TabsList>

            {(['A', 'B', 'C'] as const).map((v) => {
              const version = generatedContent.versions.find((ver) => ver.version === v);
              if (!version) return null;
              return (
                <TabsContent key={v} value={v}>
                  <VersionContent version={version} animate={animateResult && activeVersion === v} />
                  <div className="flex gap-2 pt-3">
                    <Button variant="outline" size="sm">
                      预览
                    </Button>
                    <Button variant="outline" size="sm">
                      编辑
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onPublish?.(generatedContent, version)}
                    >
                      发布
                    </Button>
                  </div>
                </TabsContent>
              );
            })}
          </Tabs>
        </div>
      )}

      {/* 底部操作按钮 */}
      {step < 5 && step !== 4.5 && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 1}
          >
            <ChevronLeft className="mr-1 size-4" />
            上一步
          </Button>

          {step < 4 ? (
            <Button onClick={handleNext} disabled={!canProceed()}>
              下一步
              <ChevronRight className="ml-1 size-4" />
            </Button>
          ) : (
            <Button onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <Loader2 className="mr-1 size-4 animate-spin" />
                  生成中...
                </>
              ) : (
                <>
                  <Sparkles className="mr-1 size-4" />
                  生成内容
                </>
              )}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
