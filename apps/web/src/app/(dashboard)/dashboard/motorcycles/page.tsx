'use client';

import { useState } from 'react';
import { Bike, Search, Gauge, DollarSign, Tag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface MotorcycleModel {
  id: string;
  name: string;
  brand: string;
  displacement: string;
  price: string;
  type: string;
  features: string[];
  color: string;
}

const mockMotorcycles: MotorcycleModel[] = [
  {
    id: '1',
    name: '春风450SR',
    brand: '春风',
    displacement: '450cc',
    price: '3.78万',
    type: '仿赛',
    features: ['双缸水冷', '滑动离合', 'TFT仪表', 'ABS'],
    color: 'from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10',
  },
  {
    id: '2',
    name: '春风250SR',
    brand: '春风',
    displacement: '250cc',
    price: '1.99万',
    type: '仿赛',
    features: ['单缸水冷', '滑动离合', '液晶仪表', 'ABS'],
    color: 'from-red-500/10 to-red-600/5 dark:from-red-500/20 dark:to-red-600/10',
  },
  {
    id: '3',
    name: '贝纳利502C',
    brand: '贝纳利',
    displacement: '500cc',
    price: '3.98万',
    type: '巡航',
    features: ['双缸水冷', '皮带传动', '大油箱', 'LED灯组'],
    color: 'from-amber-500/10 to-amber-600/5 dark:from-amber-500/20 dark:to-amber-600/10',
  },
  {
    id: '4',
    name: 'QJMOTOR赛600',
    brand: '钱江',
    displacement: '600cc',
    price: '4.99万',
    type: '仿赛',
    features: ['四缸水冷', '滑动离合', 'TFT仪表', 'ABS+TCS'],
    color: 'from-violet-500/10 to-violet-600/5 dark:from-violet-500/20 dark:to-violet-600/10',
  },
  {
    id: '5',
    name: '无极300AC',
    brand: '隆鑫',
    displacement: '300cc',
    price: '1.79万',
    type: '复古',
    features: ['单缸水冷', '复古造型', '圆形仪表', 'ABS'],
    color: 'from-emerald-500/10 to-emerald-600/5 dark:from-emerald-500/20 dark:to-emerald-600/10',
  },
  {
    id: '6',
    name: '豪爵UHR150',
    brand: '豪爵',
    displacement: '150cc',
    price: '1.59万',
    type: '踏板',
    features: ['单缸水冷', '大储物空间', 'CBS', 'LED灯组'],
    color: 'from-sky-500/10 to-sky-600/5 dark:from-sky-500/20 dark:to-sky-600/10',
  },
];

export default function MotorcyclesPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMotorcycles = mockMotorcycles.filter(
    (m) =>
      !searchQuery ||
      m.name.includes(searchQuery) ||
      m.brand.includes(searchQuery) ||
      m.type.includes(searchQuery) ||
      m.displacement.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Bike className="size-6 text-orange-500" />
            车型库
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            摩托车车型知识库，快速查询车型参数与卖点
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="搜索车型名称、品牌、排量..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-8"
        />
      </div>

      {/* Motorcycle Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredMotorcycles.map((moto) => (
          <Card
            key={moto.id}
            className="group overflow-hidden transition-shadow hover:shadow-md"
          >
            {/* Image Placeholder */}
            <div
              className={`flex h-40 items-center justify-center bg-gradient-to-br ${moto.color}`}
            >
              <div className="flex flex-col items-center gap-2">
                <Bike className="size-12 text-foreground/20" />
                <span className="text-xs text-foreground/30">车型图片</span>
              </div>
            </div>
            <CardContent className="pt-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold">{moto.name}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {moto.brand} · {moto.type}
                  </p>
                </div>
                <Badge variant="outline" className="shrink-0">
                  {moto.type}
                </Badge>
              </div>

              <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Gauge className="size-3.5" />
                  {moto.displacement}
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="size-3.5" />
                  {moto.price}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {moto.features.map((feature) => (
                  <span
                    key={feature}
                    className="inline-flex items-center gap-0.5 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
                  >
                    <Tag className="size-2.5" />
                    {feature}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredMotorcycles.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Bike className="mb-3 size-12 text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">未找到匹配的车型</p>
          <p className="mt-1 text-xs text-muted-foreground/70">
            尝试更换搜索关键词
          </p>
        </div>
      )}
    </div>
  );
}
