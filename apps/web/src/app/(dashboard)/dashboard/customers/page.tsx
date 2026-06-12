'use client';

import { useState } from 'react';
import { Users, Search, MoreHorizontal, Phone, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Customer {
  id: string;
  name: string;
  phone: string;
  model: string;
  status: '潜在客户' | '意向客户' | '成交客户' | '复购客户';
  source: string;
  lastActivity: string;
  tags: string[];
}

const mockCustomers: Customer[] = [
  { id: '1', name: '张伟', phone: '138****6789', model: 'CB400X', status: '意向客户', source: '抖音留资', lastActivity: '2小时前', tags: ['高意向', '试驾预约'] },
  { id: '2', name: '王芳', phone: '139****2345', model: '春风250SR', status: '潜在客户', source: '官网咨询', lastActivity: '1天前', tags: ['新手'] },
  { id: '3', name: '刘强', phone: '136****8901', model: 'QJ赛600', status: '成交客户', source: '线下活动', lastActivity: '3天前', tags: ['已购', '老客户'] },
  { id: '4', name: '陈静', phone: '137****5678', model: '无极300AC', status: '意向客户', source: '小红书', lastActivity: '5天前', tags: ['通勤需求'] },
  { id: '5', name: '赵明', phone: '135****3456', model: '春风450SR', status: '复购客户', source: '抖音留资', lastActivity: '1周前', tags: ['已购', '复购意向', '老客户'] },
  { id: '6', name: '孙丽', phone: '133****7890', model: '豪爵UHR150', status: '潜在客户', source: '官网咨询', lastActivity: '2周前', tags: ['踏板偏好'] },
  { id: '7', name: '周杰', phone: '131****1234', model: '贝纳利502C', status: '成交客户', source: '线下活动', lastActivity: '1月前', tags: ['已购', '摩旅'] },
  { id: '8', name: '吴敏', phone: '132****5678', model: '春风450SR', status: '意向客户', source: '抖音留资', lastActivity: '3天前', tags: ['高意向', '性能控'] },
];

const statusColors: Record<string, string> = {
  潜在客户: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  意向客户: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
  成交客户: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
  复购客户: 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400',
};

export default function CustomersPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCustomers = mockCustomers.filter(
    (c) =>
      !searchQuery ||
      c.name.includes(searchQuery) ||
      c.model.includes(searchQuery) ||
      c.phone.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Users className="size-6 text-emerald-500" />
            客户管理
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            客户信息管理、画像分析与生命周期跟踪
          </p>
        </div>
      </div>

      {/* Customer List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>客户列表</CardTitle>
              <CardDescription>共 {filteredCustomers.length} 位客户</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="搜索客户姓名、车型、手机号..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-72 pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>姓名</TableHead>
                <TableHead>手机号</TableHead>
                <TableHead>意向车型</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>来源</TableHead>
                <TableHead>标签</TableHead>
                <TableHead>最近活跃</TableHead>
                <TableHead className="w-10">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium">
                    {customer.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {customer.phone}
                  </TableCell>
                  <TableCell>{customer.model}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        statusColors[customer.status]
                      }`}
                    >
                      {customer.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {customer.source}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {customer.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-[10px]">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {customer.lastActivity}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button variant="ghost" size="icon-xs">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem className="gap-2">
                          <Phone className="size-3.5" />
                          拨打电话
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2">
                          <Mail className="size-3.5" />
                          发送消息
                        </DropdownMenuItem>
                        <DropdownMenuItem>查看详情</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
