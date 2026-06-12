'use client';

import { useState } from 'react';
import { Shield, ChevronRight, Check, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { ExecutionConfirm, ExecutionItem } from './types';

const riskConfig = {
  low: {
    label: '低风险',
    variant: 'secondary' as const,
    colorClass: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30',
  },
  medium: {
    label: '中风险',
    variant: 'outline' as const,
    colorClass: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/30',
  },
  high: {
    label: '高风险',
    variant: 'destructive' as const,
    colorClass: 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/30',
  },
};

interface ConfirmDialogProps {
  confirm: ExecutionConfirm | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm?: (id: string, editedItems?: ExecutionItem[]) => void;
  onCancel?: (id: string) => void;
  onModify?: (id: string) => void;
}

export function ConfirmDialog({
  confirm,
  open,
  onOpenChange,
  onConfirm,
  onCancel,
  onModify,
}: ConfirmDialogProps) {
  const [mode, setMode] = useState<'overview' | 'step-by-step'>('overview');
  const [currentStep, setCurrentStep] = useState(0);
  const [stepResults, setStepResults] = useState<
    Record<number, 'confirmed' | 'skipped'>
  >({});

  if (!confirm) return null;

  const risk = riskConfig[confirm.riskLevel];

  const handleStepConfirm = (index: number, action: 'confirmed' | 'skipped') => {
    setStepResults((prev) => ({ ...prev, [index]: action }));
    if (index < confirm.items.length - 1) {
      setCurrentStep(index + 1);
    }
  };

  const handleConfirmAll = () => {
    onConfirm?.(confirm.id);
    onOpenChange(false);
  };

  const handleCancel = () => {
    onCancel?.(confirm.id);
    onOpenChange(false);
  };

  const handleModify = () => {
    onModify?.(confirm.id);
  };

  const allStepsDone =
    Object.keys(stepResults).length === confirm.items.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Shield className="size-4 text-muted-foreground" />
            <DialogTitle className="text-base">{confirm.title}</DialogTitle>
          </div>
          <DialogDescription>{confirm.description}</DialogDescription>
        </DialogHeader>

        {/* Risk Level */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">风险等级</span>
          <Badge
            variant={risk.variant}
            className={cn('text-[10px]', risk.colorClass)}
          >
            {risk.label}
          </Badge>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-2">
          <Button
            variant={mode === 'overview' ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => setMode('overview')}
          >
            总览
          </Button>
          <Button
            variant={mode === 'step-by-step' ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => {
              setMode('step-by-step');
              setCurrentStep(0);
              setStepResults({});
            }}
          >
            逐条审核
          </Button>
        </div>

        <Separator />

        {/* Items */}
        {mode === 'overview' ? (
          <div className="space-y-2">
            {confirm.items.map((item, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2"
              >
                <span className="text-xs text-muted-foreground">
                  {item.label}
                </span>
                <span className="text-xs font-medium text-foreground">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Progress */}
            <div className="flex gap-1">
              {confirm.items.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    'h-1 flex-1 rounded-full transition-colors',
                    i === currentStep
                      ? 'bg-primary'
                      : stepResults[i] === 'confirmed'
                        ? 'bg-emerald-500'
                        : stepResults[i] === 'skipped'
                          ? 'bg-muted-foreground/30'
                          : 'bg-muted'
                  )}
                />
              ))}
            </div>

            {/* Current Item */}
            {currentStep < confirm.items.length && (
              <div className="rounded-lg border border-border p-3">
                <div className="mb-2 text-[10px] text-muted-foreground">
                  第 {currentStep + 1} / {confirm.items.length} 项
                </div>
                <div className="space-y-2">
                  <div>
                    <span className="text-xs text-muted-foreground">
                      {confirm.items[currentStep].label}
                    </span>
                    <div className="text-sm font-medium">
                      {confirm.items[currentStep].value}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() =>
                      handleStepConfirm(currentStep, 'confirmed')
                    }
                  >
                    <Check className="mr-1 size-3" />
                    确认
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() =>
                      handleStepConfirm(currentStep, 'skipped')
                    }
                  >
                    <SkipForward className="mr-1 size-3" />
                    跳过
                  </Button>
                </div>
              </div>
            )}

            {/* All Done */}
            {allStepsDone && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-center dark:border-emerald-800 dark:bg-emerald-950/30">
                <p className="text-sm text-emerald-700 dark:text-emerald-400">
                  审核完成
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  已确认{' '}
                  {Object.values(stepResults).filter((r) => r === 'confirmed').length}{' '}
                  项，跳过{' '}
                  {Object.values(stepResults).filter((r) => r === 'skipped').length}{' '}
                  项
                </p>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <DialogClose render={<Button variant="ghost" size="sm" />}>
            取消
          </DialogClose>
          <Button
            variant="outline"
            size="sm"
            onClick={handleModify}
          >
            修改参数
          </Button>
          <Button
            size="sm"
            onClick={handleConfirmAll}
            disabled={mode === 'step-by-step' && !allStepsDone}
          >
            确认执行
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
