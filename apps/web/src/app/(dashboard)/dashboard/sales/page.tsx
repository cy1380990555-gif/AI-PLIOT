'use client';

import { useState } from 'react';
import {
  TrendingUp,
  Users,
  Target,
  Star,
  Filter,
  MoreHorizontal,
  UserCheck,
  Phone,
  Mail,
} from 'lucide-react';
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
import { useCopilotStore } from '@/stores/copilot-store';

interface Lead {
  id: string;
  customerName: string;
  model: string;
  status: '新线索' | '跟进中' | '已预约' | '已成交' | '已流失';
  score: number;
  assignee: string;
  lastContact: string;
  source: string;
}

const mockLeads: Lead[] = [
  { id: '1', customerName: '张伟', model: 'CB400X', status: '跟进中', score: 92, assignee: '李明远', lastContact: '2小时前', source: '抖音留资' },
  { id: '2', customerName: '王芳', model: '春风250SR', status: '新线索', score: 85, assignee: '张销售', lastContact: '未联系', source: '官网咨询' },
  { id: '3', customerName: '刘强', model: 'QJ赛600', status: '已预约', score: 78, assignee: '李明远', lastContact: '1天前', source: '线下活动' },
  { id: '4', customerName: '陈静', model: '无极300AC', status: '跟进中', score: 65, assignee: '王小红', lastContact: '3天前', source: '小红书' },
  { id: '5', customerName: '赵明', model: '春风450SR', status: '已成交', score: 95, assignee: '张销售', lastContact: '5天前', source: '抖音留资' },
  { id: '6', customerName: '孙丽', model: '豪爵UHR150', status: '新线索', score: 72, assignee: '待分配', lastContact: '未联系', source: '官网咨询' },
  { id: '7', customerName: '周杰', model: '贝纳利502C', status: '已流失', score: 45, assignee: '王小红', lastContact: '7天前', source: '线下活动' },
];

const statusColors: Record<string, string> = {
  新线索: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
  跟进中: 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400',
  已预约: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
  已成交: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
  已流失: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
};

const statCards = [
  { title: '总线索数', value: '156', icon: Users, color: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/30' },
  { title: '本周新增', value: '23', icon: TrendingUp, color: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30' },
  { title: '转化率', value: '15.4%', icon: Target, color: 'text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-950/30' },
  { title: '平均评分', value: '76', icon: Star, color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/30' },
];

export default function SalesPage() {
  const { setOpen, setActiveTab, executeCommand } = useCopilotStore();
  const [statusFilter, setStatusFilter] = useState<string>('全部');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLeads = mockLeads.filter((lead) => {
    const matchesStatus = statusFilter === '全部' || lead.status === statusFilter;
    const matchesSearch =
      !searchQuery ||
      lead.customerName.includes(searchQuery) ||
      lead.model.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  const handleAiFollowUp = () => {
    setOpen(true);
    setActiveTab('chat');
    executeCommand('cmd-follow-lead');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <TrendingUp className="size-6 text-blue-500" />
            销售中心
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            线索管理、客户跟进与销售转化分析
          </p>
        </div>
        <Button className="gap-2" onClick={handleAiFollowUp}>
          <UserCheck className="size-4" />
          AI跟进
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`rounded-lg p-1.5 ${card.color}`}>
                <card.icon className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <span className="text-2xl font-bold">{card.value}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter Bar */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle>线索列表</CardTitle>
            <div className="flex items-center gap-2">
              <Input
                placeholder="搜索客户或车型..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-60"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <Filter className="size-4 text-muted-foreground" />
            {['全部', '新线索', '跟进中', '已预约', '已成交', '已流失'].map(
              (status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? 'default' : 'outline'}
                  size="xs"
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </Button>
              )
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>客户</TableHead>
                <TableHead>意向车型</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>评分</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>最近联系</TableHead>
                <TableHead className="w-10">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell className="font-medium">
                    {lead.customerName}
                  </TableCell>
                  <TableCell>{lead.model}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        statusColors[lead.status]
                      }`}
                    >
                      {lead.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <div className="h-1.5 w-12 rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${lead.score}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {lead.score}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span
                      className={
                        lead.assignee === '待分配'
                          ? 'text-amber-600'
                          : ''
                      }
                    >
                      {lead.assignee}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {lead.lastContact}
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
                        <DropdownMenuItem className="gap-2">
                          <UserCheck className="size-3.5" />
                          分配跟进
                        </DropdownMenuItem>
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
